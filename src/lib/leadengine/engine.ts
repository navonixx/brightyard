import "server-only";
import { ACTIVE_SQL } from "./active";
import { getSetting, log, one, q, setSetting } from "./db";
import { aliveBatch } from "./alive";
import { importNewRegistrations } from "./registry";
import { enrichBatch, WORTH_READING } from "./enrich";
import { saveLeads } from "./leads";
import { RUNNERS, type SourceKey } from "./sources";
import { autoProgress, queueGoogleFor, queueNextAuto } from "./autopilot";

/**
 * One small unit of work, called again and again by the runner on the Lead Engine page
 * (the app runs on Vercel, where nothing can loop in the background).
 * Each step runs one queued source search, or checks/scores a batch of new leads.
 */
const TRANSIENT = /fetch failed|timeout|timed out|aborted|busy|429|ECONN|ENOTFOUND|socket|network|5\d\d\)/i;

export type EngineStatus = {
  queued: number;
  failed: number;
  done: number;
  pending: number;
  scored: number;
  total: number;
  email: number;
  hot: number;
  idle: boolean;
  did: string | null;
  auto: Awaited<ReturnType<typeof autoProgress>>;
  log: string[];
  /** Why it stopped by itself (for example: this month's free Google checks are used). */
  stopped?: string;
};

export async function engineStatus(): Promise<Omit<EngineStatus, "idle" | "did" | "log" | "stopped">> {
  const auto = await autoProgress();
  const j = await q<{ status: string; n: number }>("SELECT status, count(*)::int n FROM le_jobs GROUP BY status");
  const c = Object.fromEntries(j.map((x) => [x.status, Number(x.n)])) as Record<string, number>;
  const l = await one<{ total: number; pending: number; scored: number; email: number; hot: number }>(
    `SELECT count(*)::int total,
       count(*) FILTER (WHERE enrich_status IN ('pending','working') AND ${WORTH_READING})::int pending,
       count(*) FILTER (WHERE enrich_status IN ('done','no_site','failed'))::int scored,
       count(email)::int email,
       count(*) FILTER (WHERE ${ACTIVE_SQL} AND status = 'new')::int hot
     FROM le_leads`,
  );
  return {
    queued: (c.queued ?? 0) + (c.running ?? 0),
    failed: c.failed ?? 0,
    done: c.done ?? 0,
    total: Number(l?.total ?? 0),
    pending: Number(l?.pending ?? 0),
    scored: Number(l?.scored ?? 0),
    email: Number(l?.email ?? 0),
    hot: Number(l?.hot ?? 0),
    auto,
  };
}

/**
 * One step of the Google searches for the city the engine is on, or null when they're finished.
 * Searches queued by hand on the Business Finder page stay there and run from that page.
 */
async function googlePass(): Promise<{ lines: string[]; did: string; stopped?: string } | null> {
  const waiting = await one<{ label: string | null }>("SELECT niche || ' · ' || market AS label FROM harvest_jobs WHERE status = 'queued' AND market = $1 ORDER BY position, id LIMIT 1", [await getSetting("autoGoogleCity")]).catch(() => null);
  if (!waiting?.label) return null;
  const { checksThisMonth, MONTHLY_CHECKS } = await import("./verify");
  if ((await checksThisMonth()) >= MONTHLY_CHECKS) {
    return { lines: [], did: waiting.label, stopped: `This month's ${MONTHLY_CHECKS} free Google activity checks are used. It continues on the 1st.` };
  }
  const { harvestStep } = await import("@/lib/harvest");
  const r = await harvestStep();
  return { lines: r.log, did: `Google · ${waiting.label}`, stopped: r.error };
}

export async function engineStep(budgetMs = 30_000): Promise<EngineStatus> {
  const started = Date.now();
  const lines: string[] = [];
  let did: string | null = null;

  // A search that was cut off (server time limit) goes back in the queue.
  await q("UPDATE le_jobs SET status = 'queued' WHERE status = 'running' AND started_at < now() - interval '3 minutes' AND attempts < 3");
  await q("UPDATE le_jobs SET status = 'failed', error = 'Took too long three times' WHERE status = 'running' AND started_at < now() - interval '3 minutes'");

  // Google searches for the current city come first: they are what produces leads.
  const google = await googlePass();
  if (google) {
    for (const line of google.lines) await log(line);
    const status = await engineStatus();
    return { ...status, idle: false, did: google.did, log: google.lines, stopped: google.stopped };
  }

  // Once a day: businesses newly registered with the state (free, and certainly active this year).
  const today = new Date().toISOString().slice(0, 10);
  if ((await getSetting("ctImportedOn")) !== today) {
    try {
      const line = await importNewRegistrations();
      await log(line);
      const status = await engineStatus();
      return { ...status, idle: false, did: "New businesses · Connecticut", log: [line] };
    } catch (e) {
      await setSetting("ctImportedOn", today);
      lines.push(`New businesses (Connecticut) skipped today: ${e instanceof Error ? e.message : String(e)}`);
    }
  }

  // Autopilot: nothing queued and the website checks have caught up → queue the next city / business group.
  let autoDone = false;
  const waiting = await one<{ queued: number; pending: number }>(
    "SELECT (SELECT count(*)::int FROM le_jobs WHERE status = 'queued') queued, (SELECT count(*)::int FROM le_leads WHERE enrich_status = 'pending' AND " + WORTH_READING + ") pending",
  );
  if (!Number(waiting?.queued) && Number(waiting?.pending ?? 0) < 150) {
    const city = await queueGoogleFor();
    if (city) {
      const status = await engineStatus();
      return { ...status, idle: false, did: `Google · ${city}`, log: [`Map data for ${city} is in. Now searching Google there for active businesses.`] };
    }
    autoDone = !(await queueNextAuto());
  }

  const job = await one<{ id: number; source: SourceKey; label: string; params: Record<string, unknown>; attempts: number }>(
    `UPDATE le_jobs SET status = 'running', attempts = attempts + 1, started_at = now()
     WHERE id = (SELECT id FROM le_jobs WHERE status = 'queued' ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED)
     RETURNING id, source, label, params, attempts`,
  );
  if (job) {
    did = job.label;
    try {
      const runner = RUNNERS[job.source];
      if (!runner) throw new Error(`Unknown source ${job.source}`);
      const params = typeof job.params === "string" ? JSON.parse(job.params) : job.params;
      const { leads, note } = await runner(params);
      // A search you set up yourself gets its websites read right away.
      const manual = !job.label.startsWith("Auto ·");
      const { added, merged } = await saveLeads(manual ? leads.map((l) => ({ ...l, extra: { ...l.extra, manual: true } })) : leads);
      await q("UPDATE le_jobs SET status = 'done', found = $2, added = $3, merged = $4, error = NULL, finished_at = now() WHERE id = $1", [job.id, leads.length, added, merged]);
      lines.push(`✓ ${job.label} — ${note}. +${added} new, ${merged} merged`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      const retry = TRANSIENT.test(msg) && job.attempts < 3;
      await q("UPDATE le_jobs SET status = $2, error = $3, finished_at = now() WHERE id = $1", [job.id, retry ? "queued" : "failed", msg.slice(0, 400)]);
      lines.push(`${retry ? "↻ Will retry" : "✗ Failed"}: ${job.label} — ${msg}`);
    }
  }

  // Use the rest of the time to check websites and score.
  let checked = 0;
  let alive = 0;
  let fresh = 0;
  // Start a new batch only while there is time for it to finish inside the 60 s server limit.
  while (Date.now() - started < budgetMs) {
    try {
      // On a home connection (running locally) 36 sites at once choke the line and the database
      // connection drops; 12 at a time keeps it steady. Vercel's network handles the full batch.
      const n = process.env.VERCEL ? await enrichBatch(36, 36) : await enrichBatch(24, 12);
      checked += n;
      if (n) continue;
      // Every website read: then the "active this year?" check (is the website updated this year?).
      const a = process.env.VERCEL ? await aliveBatch(30, 30) : await aliveBatch(24, 12);
      alive += a.checked;
      fresh += a.fresh;
      if (!a.checked) break;
    } catch (e) {
      lines.push(e instanceof Error ? e.message : String(e));
      break;
    }
  }
  if (checked) lines.push(`Checked and scored ${checked} leads`);
  if (alive) lines.push(`Checked ${alive} websites for activity this year: ${fresh} updated this year`);
  for (const line of lines) await log(line);

  const status = await engineStatus();
  return { ...status, idle: autoDone && !job && !checked && !alive && status.queued === 0, did, log: lines };
}
