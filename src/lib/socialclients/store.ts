import "server-only";
import { getSetting, one, q, setSetting } from "@/lib/leadengine/db";

/**
 * Social Clients: businesses set up for Facebook/Instagram ads (Meta Pixel on their site; that
 * alone doesn't prove an ad is running today) and with an Instagram account. The app does the
 * looking and the writing (prepare.ts); the user presses one button per business and sends by hand:
 *   message, one follow-up, free sample, monthly work.
 *
 * It has its own table and its own numbers. Once a message is ready, `extra.sxAt` is set on the
 * Lead Engine row, which takes the business out of Hot Leads and the email list: nobody hears from
 * us twice.
 */
const BOOTSTRAP = [
  `CREATE TABLE IF NOT EXISTS sx_leads (
    lead_id integer PRIMARY KEY REFERENCES le_leads(id) ON DELETE CASCADE,
    handle text NOT NULL UNIQUE,
    niche text,
    score integer NOT NULL DEFAULT 0,
    stage text NOT NULL DEFAULT 'new',
    post jsonb NOT NULL DEFAULT '{}',
    texts jsonb NOT NULL DEFAULT '{}',
    version integer NOT NULL DEFAULT 0,
    via text,
    warmed_at timestamptz,
    dm_from timestamptz,
    dm_at timestamptz,
    follow_at timestamptz,
    replied_at timestamptz,
    sample_at timestamptz,
    client_at timestamptz,
    closed_at timestamptz,
    why text,
    prev jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS sx_leads_stage ON sx_leads (stage, niche)`,
];

const g = globalThis as unknown as { __sxReady?: Promise<void> };
function ready(): Promise<void> {
  g.__sxReady ??= (async () => {
    for (const sql of BOOTSTRAP) await q(sql);
  })().catch((e) => {
    g.__sxReady = undefined;
    throw e;
  });
  return g.__sxReady;
}

export type Stage = "new" | "messaged" | "replied" | "sample" | "client" | "no" | "skip";
export type Task = "dm" | "follow";
/** What the app found out: what to offer, the thing on their website the message names, why we think they are active. */
export type Post = { offer?: string; hook?: string; who?: string; proof?: string; readyAt?: string; prepAt?: string; notBefore?: string; tries?: number };
export type SxTexts = { dm?: string; follow?: string; yes?: string; sample?: string; monthly?: string };

export type SxLead = {
  lead_id: number;
  handle: string;
  niche: string | null;
  stage: Stage;
  post: Post;
  texts: SxTexts;
  version: number;
  via: string | null;
  dm_at: Date | string | null;
  follow_at: Date | string | null;
  replied_at: Date | string | null;
  sample_at: Date | string | null;
  client_at: Date | string | null;
  closed_at: Date | string | null;
  // from the Lead Engine row
  name: string;
  city: string | null;
  state: string | null;
  website: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  rating: number | null;
  review_count: number | null;
  pay_signals: { key: string; label: string }[] | null;
  socials: Record<string, string>;
  fb_dead: boolean;
};

const COLS = `x.lead_id, x.handle, x.niche, x.stage, x.post, x.texts, x.version, x.via, x.dm_at, x.follow_at, x.replied_at, x.sample_at, x.client_at, x.closed_at,
  l.name, l.city, l.state, l.website, l.phone, l.email, l.address, l.rating, l.review_count, l.pay_signals, l.socials, (l.extra ? 'fbDead') AS fb_dead`;
const FROM = `sx_leads x JOIN le_leads l ON l.id = x.lead_id`;
/** They asked us to stop, anywhere in the app. */
const ALLOWED = `NOT (l.extra ? 'optedOutAt') AND l.status <> 'lost'`;
/** Never start with someone another page already wrote to, also not through a second entry of the same business. */
const UNTOUCHED = `l.status = 'new' AND l.contacted_at IS NULL AND NOT EXISTS (SELECT 1 FROM le_leads s WHERE s.domain = l.domain AND s.id <> l.id AND (s.status <> 'new' OR s.extra ? 'optedOutAt'))`;

export const FOLLOW_AFTER_DAYS = 3;

const FRESH = `x.stage = 'new' AND ${ALLOWED} AND ${UNTOUCHED}`;
const TASK_WHERE: Record<Task, string> = {
  dm: `${FRESH} AND x.texts ? 'dm'`,
  follow: `x.stage = 'messaged' AND x.follow_at IS NULL AND x.dm_at <= now() - interval '${FOLLOW_AFTER_DAYS} days' AND x.dm_at > now() - interval '30 days' AND ${ALLOWED}`,
};

// ── Who is on the list ─────────────────────────────────────────────────

/** The kinds that post the most and need new videos and ads every month. */
export const START_NICHES = ["gym", "salon", "spa", "med_spa"] as const;

/**
 * Adds businesses from the Lead Engine. Left out: accounts that several different websites link to
 * (a web platform's own Instagram) and websites with many branches (chains buy from head office).
 */
export async function fillList(): Promise<number> {
  await ready();
  const rows = await q(
    `WITH pool AS (
       SELECT id, niche, domain, pay_score, lower(substring(socials->>'instagram' from 'instagram\\.com/([A-Za-z0-9._]+)')) AS h
       FROM le_leads l
       WHERE kind = 'business' AND status = 'new' AND contacted_at IS NULL AND NOT (extra ? 'optedOutAt') AND COALESCE(extra->>'gOk', 'true') <> 'false'
         AND domain IS NOT NULL AND domain !~ '\\.(gov|edu|mil)$' AND socials ? 'instagram'
         AND EXISTS (SELECT 1 FROM jsonb_array_elements(pay_signals) p WHERE p->>'key' = 'meta_pixel')),
     hc AS (SELECT h, count(DISTINCT domain) AS d FROM pool GROUP BY h),
     dc AS (SELECT domain, count(*) AS n FROM le_leads WHERE domain IN (SELECT domain FROM pool) GROUP BY domain)
     INSERT INTO sx_leads (lead_id, handle, niche, score)
     SELECT DISTINCT ON (pool.h) pool.id, pool.h, pool.niche, pool.pay_score
     FROM pool JOIN hc USING (h) JOIN dc USING (domain)
     WHERE hc.d = 1 AND dc.n <= 2 AND length(pool.h) > 2 AND pool.h NOT IN ('p','reel','reels','explore','stories','accounts')
     ORDER BY pool.h, pool.pay_score DESC, pool.id
     ON CONFLICT DO NOTHING RETURNING lead_id`,
  );
  return rows.length;
}

export async function nicheCounts(): Promise<{ niche: string; n: number }[]> {
  await ready();
  const rows = await q<{ niche: string; n: number }>(`SELECT x.niche, count(*)::int AS n FROM ${FROM} WHERE ${FRESH} AND x.niche IS NOT NULL GROUP BY 1 ORDER BY 2 DESC`);
  return rows.map((r) => ({ niche: r.niche, n: Number(r.n) }));
}

// ── Getting ready (see prepare.ts) ─────────────────────────────────────

const IN_NICHES = `x.niche = ANY(string_to_array($1, ','))`;

export async function readyCount(niches: readonly string[]): Promise<number> {
  await ready();
  return Number((await one<{ n: number }>(`SELECT count(*)::int AS n FROM ${FROM} WHERE ${TASK_WHERE.dm} AND ${IN_NICHES}`, [niches.join(",")]))?.n ?? 0);
}

/** Takes the next few to get ready. Marked while being worked on, so two open tabs don't do the same one twice. */
export async function claimNext(niches: readonly string[], n: number): Promise<SxLead[]> {
  await ready();
  const rows = await q<{ lead_id: number }>(
    `UPDATE sx_leads SET post = post || jsonb_build_object('prepAt', now(), 'tries', COALESCE((post->>'tries')::int, 0) + 1)
     WHERE lead_id IN (
       SELECT x.lead_id FROM ${FROM}
       WHERE ${FRESH} AND NOT (x.texts ? 'dm') AND ${IN_NICHES} AND COALESCE((x.post->>'tries')::int, 0) < 3
         AND COALESCE((x.post->>'prepAt')::timestamptz, '-infinity') < now() - interval '3 minutes' AND COALESCE((x.post->>'notBefore')::timestamptz, '-infinity') < now()
       ORDER BY COALESCE((x.post->>'tries')::int, 0), x.score DESC, x.lead_id LIMIT ${Math.floor(n)} FOR UPDATE OF x SKIP LOCKED)
     RETURNING lead_id`,
    [niches.join(",")],
  );
  return rows.length ? q<SxLead>(`SELECT ${COLS} FROM ${FROM} WHERE x.lead_id = ANY(string_to_array($1, ',')::int[])`, [rows.map((r) => r.lead_id).join(",")]) : [];
}

/** The message is written: from here on this business belongs to this page. */
export async function saveReady(id: number, post: Post, texts: SxTexts, version: number) {
  const rows = await q(`UPDATE sx_leads SET post = $2::text::jsonb, texts = $3::text::jsonb, version = $4, updated_at = now() WHERE lead_id = $1 AND stage = 'new' RETURNING lead_id`, [id, JSON.stringify(post), JSON.stringify(texts), version]);
  if (rows.length) await claim(id);
}

/** Not worth writing to: closed, quiet, a chain, or somebody else's website. */
export async function drop(id: number, why: string): Promise<void> {
  await q(`UPDATE sx_leads SET stage = 'skip', closed_at = now(), why = $2, updated_at = now() WHERE lead_id = $1 AND stage = 'new'`, [id, why]);
}

/** Can't be checked now; try again from this day on. */
export async function later(id: number, from: Date): Promise<void> {
  await q(`UPDATE sx_leads SET post = jsonb_build_object('notBefore', $2::text) WHERE lead_id = $1`, [id, from.toISOString()]);
}

// ── Today ──────────────────────────────────────────────────────────────

export const DM_CAPS = [5, 10, 15] as const;
/** Messages kept ready on top of today's, so nobody has to wait for one. */
export const READY_AHEAD = 4;

export const getCap = async () => Number(await getSetting("sxDmCap", "5")) || 5;

export async function setCap(n: number) {
  const ok = (DM_CAPS as readonly number[]).includes(n);
  if (ok) await setSetting("sxDmCap", String(n));
  return ok;
}

export type QueueItem = { lead: SxLead; task: Task };

export async function today(niches: readonly string[]) {
  await ready();
  const cap = await getCap();
  const used = await one<{ n: number }>(
    `SELECT (count(*) FILTER (WHERE dm_at >= date_trunc('day', now())) + count(*) FILTER (WHERE follow_at >= date_trunc('day', now())))::int AS n FROM sx_leads`,
  );
  const done = Number(used?.n ?? 0);
  const left = Math.max(0, cap - done);
  const follows = left ? await q<SxLead>(`SELECT ${COLS} FROM ${FROM} WHERE ${TASK_WHERE.follow} ORDER BY x.dm_at, x.lead_id LIMIT ${left}`) : [];
  const open = left - follows.length;
  // In the order they got ready: one that gets ready now must never replace the one on the screen.
  const dms = open > 0 ? await q<SxLead>(`SELECT ${COLS} FROM ${FROM} WHERE ${TASK_WHERE.dm} AND ${IN_NICHES} ORDER BY x.post->>'readyAt', x.lead_id LIMIT ${open}`, [niches.join(",")]) : [];
  const queue: QueueItem[] = [...follows.map((lead) => ({ lead, task: "follow" as const })), ...dms.map((lead) => ({ lead, task: "dm" as const }))];
  return { queue, cap, done, ready: await readyCount(niches) };
}

/** One lead opened by its link, if there is something to do for it right now. */
export async function taskFor(id: number): Promise<QueueItem | null> {
  await ready();
  for (const task of ["follow", "dm"] as const) {
    const lead = await one<SxLead>(`SELECT ${COLS} FROM ${FROM} WHERE x.lead_id = $1 AND ${TASK_WHERE[task]}`, [id]);
    if (lead) return { lead, task };
  }
  return null;
}

export async function getSx(id: number): Promise<SxLead | null> {
  await ready();
  return one<SxLead>(`SELECT ${COLS} FROM ${FROM} WHERE x.lead_id = $1`, [id]);
}

// ── Lists ──────────────────────────────────────────────────────────────

export async function tabCounts() {
  await ready();
  const r = await one<Record<string, number>>(
    `SELECT count(*)::int AS total, count(*) FILTER (WHERE x.stage = 'messaged' AND ${ALLOWED})::int AS waiting, count(*) FILTER (WHERE x.stage IN ('replied','sample'))::int AS replies FROM ${FROM}`,
  );
  return { total: Number(r?.total ?? 0), waiting: Number(r?.waiting ?? 0), replies: Number(r?.replies ?? 0) };
}

export async function waitingList(search: string, limit = 200): Promise<SxLead[]> {
  await ready();
  const s = search.trim().replace(/^@/, "");
  return q<SxLead>(
    `SELECT ${COLS} FROM ${FROM} WHERE x.stage = 'messaged' AND ${ALLOWED} ${s ? "AND (l.name ILIKE $1 OR x.handle ILIKE $1)" : ""} ORDER BY x.dm_at DESC LIMIT ${limit}`,
    s ? [`%${s.replace(/[%_\\]/g, "\\$&")}%`] : [],
  );
}

export async function replyList(): Promise<SxLead[]> {
  await ready();
  return q<SxLead>(`SELECT ${COLS} FROM ${FROM} WHERE x.stage IN ('replied','sample') ORDER BY (x.stage = 'replied') DESC, x.updated_at LIMIT 100`);
}

export type ResultRow = { key: string; messaged: number; replied: number; samples: number; clients: number };
const RESULT = `count(x.dm_at)::int AS messaged, count(*) FILTER (WHERE x.dm_at IS NOT NULL AND x.replied_at IS NOT NULL)::int AS replied, count(x.sample_at)::int AS samples, count(x.client_at)::int AS clients`;

export async function results() {
  await ready();
  const [total, niche, offer] = await Promise.all([
    q<ResultRow>(`SELECT 'all' AS key, ${RESULT} FROM sx_leads x`),
    q<ResultRow>(`SELECT x.niche AS key, ${RESULT} FROM sx_leads x WHERE x.dm_at IS NOT NULL GROUP BY 1 ORDER BY 2 DESC`),
    q<ResultRow>(`SELECT COALESCE(x.post->>'offer', 'video') AS key, ${RESULT} FROM sx_leads x WHERE x.dm_at IS NOT NULL GROUP BY 1 ORDER BY 2 DESC`),
  ]);
  return { total: total[0], niche, offer };
}

// ── Steps ──────────────────────────────────────────────────────────────

const SNAPSHOT = `prev = to_jsonb(x) - 'prev' - 'texts' - 'post'`;

/** Every step remembers how it was before, so one wrong press can be taken back. */
async function step(id: number, from: Stage[], set: string, params: unknown[] = []): Promise<boolean> {
  await ready();
  const rows = await q(`UPDATE sx_leads x SET ${SNAPSHOT}, updated_at = now(), ${set} WHERE x.lead_id = $1 AND x.stage IN (${from.map((s) => `'${s}'`).join(",")}) RETURNING x.lead_id`, [id, ...params]);
  return rows.length > 0;
}

/** Every entry of this business, so a second listing is not contacted from Hot Leads. */
const SAME = `(id = $1 OR (domain IS NOT NULL AND domain = (SELECT domain FROM le_leads WHERE id = $1)))`;
const claim = (id: number) => q(`UPDATE le_leads SET updated_at = now(), extra = extra || jsonb_build_object('sxAt', now()) WHERE ${SAME} AND NOT (extra ? 'sxAt')`, [id]);

const isAllowed = async (id: number) => Boolean(await one(`SELECT 1 AS ok FROM le_leads l WHERE l.id = $1 AND ${ALLOWED}`, [id]));
/** Checked again at the click: the same business may have been written to from Hot Leads meanwhile. */
const isFresh = async (id: number) => Boolean(await one(`SELECT 1 AS ok FROM ${FROM} WHERE x.lead_id = $1 AND ${FRESH}`, [id]));

export const VIAS = ["instagram", "facebook"] as const;
export type Via = (typeof VIAS)[number];

export async function markDm(id: number, via: Via) {
  if (!(await isFresh(id))) return false;
  const ok = await step(id, ["new"], `stage = 'messaged', dm_at = now(), via = $2`, [via]);
  if (ok) await claim(id);
  return ok;
}
export async function markFollow(id: number) {
  return (await isAllowed(id)) && step(id, ["messaged"], `follow_at = now()`);
}
export const markReplied = (id: number) => step(id, ["messaged"], `stage = 'replied', replied_at = now()`);
export const markSample = (id: number) => step(id, ["replied"], `stage = 'sample', sample_at = now()`);

export async function markClient(id: number) {
  const ok = await step(id, ["replied", "sample"], `stage = 'client', client_at = now()`);
  if (ok) await q(`UPDATE le_leads SET status = 'won', updated_at = now() WHERE id = $1`, [id]);
  return ok;
}

/** They said no. Closed everywhere: no other page may write to them again. */
export async function markNo(id: number) {
  const ok = await step(id, ["messaged", "replied", "sample"], `stage = 'no', closed_at = now(), replied_at = COALESCE(x.replied_at, now())`);
  if (ok) await q(`UPDATE le_leads SET status = 'lost', updated_at = now() WHERE ${SAME}`, [id]);
  return ok;
}

export const markSkip = (id: number) => step(id, ["new"], `stage = 'skip', closed_at = now(), why = 'skipped by you'`);
/** Pressed right after "Send": the chat could not be opened, so it doesn't count as a message. */
export const markNoChat = (id: number) => step(id, ["messaged"], `stage = 'skip', closed_at = now(), why = 'no chat', dm_at = NULL, via = NULL`);

export async function undo(id: number): Promise<boolean> {
  await ready();
  const at = (c: string) => `${c} = (x.prev->>'${c}')::timestamptz`;
  const before = await one<{ stage: Stage }>(`SELECT stage FROM sx_leads WHERE lead_id = $1 AND prev IS NOT NULL`, [id]);
  if (!before) return false;
  const row = await one<{ stage: Stage }>(
    `UPDATE sx_leads x SET stage = x.prev->>'stage', via = x.prev->>'via', why = x.prev->>'why', ${["dm_at", "follow_at", "replied_at", "sample_at", "client_at", "closed_at"].map(at).join(", ")},
       prev = NULL, updated_at = now() WHERE x.lead_id = $1 RETURNING x.stage`,
    [id],
  );
  if (before.stage === "no") await q(`UPDATE le_leads SET status = 'new', updated_at = now() WHERE ${SAME} AND status = 'lost' AND NOT (extra ? 'optedOutAt')`, [id]);
  if (before.stage === "client") await q(`UPDATE le_leads SET status = 'new', updated_at = now() WHERE id = $1 AND status = 'won'`, [id]);
  return Boolean(row);
}

// ── Texts ──────────────────────────────────────────────────────────────

export async function saveTexts(id: number, post: Post, texts: SxTexts, version: number) {
  await ready();
  await q(`UPDATE sx_leads SET post = $2::text::jsonb, texts = $3::text::jsonb, version = $4, updated_at = now() WHERE lead_id = $1`, [id, JSON.stringify(post), JSON.stringify(texts), version]);
}

export async function saveText(id: number, key: keyof SxTexts, text: string) {
  await ready();
  await q(`UPDATE sx_leads SET texts = texts || jsonb_build_object($2::text, $3::text), updated_at = now() WHERE lead_id = $1`, [id, key, text]);
}
