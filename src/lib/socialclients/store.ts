import "server-only";
import { getSetting, one, q, setSetting } from "@/lib/leadengine/db";

/**
 * Social Clients: businesses set up for Facebook/Instagram ads (Meta Pixel on their site; that
 * alone doesn't prove an ad is running today) and with an Instagram account. They are won in small steps, all by hand:
 *   comment on a post, message a day later, one follow-up, free sample, monthly work.
 *
 * It has its own table and its own numbers. The moment one is touched, `extra.sxAt` is set on the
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

export type Stage = "new" | "warm" | "messaged" | "replied" | "sample" | "client" | "no" | "skip";
export type Task = "warm" | "dm" | "follow";
export type PostKind = "video" | "result" | "offer" | "event" | "team" | "photo";
export type Post = { kind?: PostKind; detail?: string; ads?: "yes" | "no"; offer?: string };
export type SxTexts = { comment?: string; dm?: string; follow?: string; yes?: string; sample?: string; monthly?: string };

export type SxLead = {
  lead_id: number;
  handle: string;
  niche: string | null;
  stage: Stage;
  post: Post;
  texts: SxTexts;
  version: number;
  via: string | null;
  warmed_at: Date | string | null;
  dm_from: Date | string | null;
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
  socials: Record<string, string>;
  fb_dead: boolean;
};

const COLS = `x.lead_id, x.handle, x.niche, x.stage, x.post, x.texts, x.version, x.via, x.warmed_at, x.dm_from, x.dm_at, x.follow_at, x.replied_at, x.sample_at, x.client_at, x.closed_at,
  l.name, l.city, l.state, l.website, l.socials, (l.extra ? 'fbDead') AS fb_dead`;
const FROM = `sx_leads x JOIN le_leads l ON l.id = x.lead_id`;
/** They asked us to stop, anywhere in the app. */
const ALLOWED = `NOT (l.extra ? 'optedOutAt') AND l.status <> 'lost'`;
/** Never start with someone another page already wrote to, also not through a second entry of the same business. */
const UNTOUCHED = `l.status = 'new' AND l.contacted_at IS NULL AND NOT EXISTS (SELECT 1 FROM le_leads s WHERE s.domain = l.domain AND s.id <> l.id AND (s.status <> 'new' OR s.extra ? 'optedOutAt'))`;

export const FOLLOW_AFTER_DAYS = 3;
/** Message the day after the comment: long enough to look natural, short enough to be remembered. */
const DM_AFTER = "20 hours";

const TASK_WHERE: Record<Task, string> = {
  warm: `x.stage = 'new' AND ${ALLOWED} AND ${UNTOUCHED}`,
  dm: `x.stage = 'warm' AND x.dm_from <= now() AND ${ALLOWED}`,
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
  const rows = await q<{ niche: string; n: number }>(`SELECT x.niche, count(*)::int AS n FROM ${FROM} WHERE ${TASK_WHERE.warm} AND x.niche IS NOT NULL GROUP BY 1 ORDER BY 2 DESC`);
  return rows.map((r) => ({ niche: r.niche, n: Number(r.n) }));
}

// ── Today ──────────────────────────────────────────────────────────────

export const DM_CAPS = [5, 10, 15] as const;
export const WARM_CAPS = [10, 20, 30] as const;

export async function caps() {
  const [dm, warm] = await Promise.all([getSetting("sxDmCap", "5"), getSetting("sxWarmCap", "20")]);
  return { dm: Number(dm) || 5, warm: Number(warm) || 20 };
}

export async function setCap(which: "dm" | "warm", n: number) {
  const ok = which === "dm" ? (DM_CAPS as readonly number[]).includes(n) : (WARM_CAPS as readonly number[]).includes(n);
  if (ok) await setSetting(which === "dm" ? "sxDmCap" : "sxWarmCap", String(n));
  return ok;
}

export type QueueItem = { lead: SxLead; task: Task };

const pick = (task: Task, extra: string, order: string, limit: number, params: unknown[] = []) =>
  limit > 0 ? q<SxLead>(`SELECT ${COLS} FROM ${FROM} WHERE ${TASK_WHERE[task]} ${extra} ORDER BY ${order} LIMIT ${Math.floor(limit)}`, params) : Promise.resolve([] as SxLead[]);

export async function today(niches: readonly string[]) {
  await ready();
  const cap = await caps();
  const [used, due] = await Promise.all([
    one<{ dm: number; warm: number }>(
      `SELECT (count(*) FILTER (WHERE dm_at >= date_trunc('day', now())) + count(*) FILTER (WHERE follow_at >= date_trunc('day', now())))::int AS dm,
              count(*) FILTER (WHERE warmed_at >= date_trunc('day', now()))::int AS warm FROM sx_leads`,
    ),
    one<{ dm: number; follow: number }>(`SELECT count(*) FILTER (WHERE ${TASK_WHERE.dm})::int AS dm, count(*) FILTER (WHERE ${TASK_WHERE.follow})::int AS follow FROM ${FROM}`),
  ]);
  const done = { dm: Number(used?.dm ?? 0), warm: Number(used?.warm ?? 0) };
  const waiting = Number(due?.dm ?? 0) + Number(due?.follow ?? 0);
  const left = { dm: Math.max(0, cap.dm - done.dm), warm: Math.max(0, cap.warm - done.warm) };
  const follows = await pick("follow", "", "x.dm_at, x.lead_id", left.dm);
  const [dms, warms] = await Promise.all([
    pick("dm", "", "x.dm_from, x.lead_id", left.dm - follows.length),
    pick("warm", `AND x.niche = ANY(string_to_array($1, ','))`, "x.score DESC, x.lead_id", left.warm, [niches.join(",")]),
  ]);
  const queue: QueueItem[] = [
    ...follows.map((lead) => ({ lead, task: "follow" as const })),
    ...dms.map((lead) => ({ lead, task: "dm" as const })),
    ...warms.map((lead) => ({ lead, task: "warm" as const })),
  ];
  return { queue, cap, done, heldBack: Math.max(0, waiting - follows.length - dms.length) };
}

/** One lead opened by its link, if there is something to do for it right now. */
export async function taskFor(id: number): Promise<QueueItem | null> {
  await ready();
  for (const task of ["follow", "dm", "warm"] as const) {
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
    `SELECT count(*)::int AS total, count(*) FILTER (WHERE x.stage IN ('warm','messaged') AND ${ALLOWED})::int AS waiting, count(*) FILTER (WHERE x.stage IN ('replied','sample'))::int AS replies FROM ${FROM}`,
  );
  return { total: Number(r?.total ?? 0), waiting: Number(r?.waiting ?? 0), replies: Number(r?.replies ?? 0) };
}

export async function waitingList(search: string, limit = 200): Promise<SxLead[]> {
  await ready();
  const s = search.trim().replace(/^@/, "");
  return q<SxLead>(
    `SELECT ${COLS} FROM ${FROM} WHERE x.stage IN ('warm','messaged') AND ${ALLOWED} ${s ? "AND (l.name ILIKE $1 OR x.handle ILIKE $1)" : ""} ORDER BY COALESCE(x.dm_at, x.warmed_at, x.dm_from) DESC LIMIT ${limit}`,
    s ? [`%${s.replace(/[%_\\]/g, "\\$&")}%`] : [],
  );
}

export async function replyList(): Promise<SxLead[]> {
  await ready();
  return q<SxLead>(`SELECT ${COLS} FROM ${FROM} WHERE x.stage IN ('replied','sample') ORDER BY (x.stage = 'replied') DESC, x.updated_at LIMIT 100`);
}

export type ResultRow = { key: string; commented: number; messaged: number; replied: number; samples: number; clients: number };
const RESULT = `count(x.warmed_at)::int AS commented, count(x.dm_at)::int AS messaged, count(*) FILTER (WHERE x.dm_at IS NOT NULL AND x.replied_at IS NOT NULL)::int AS replied, count(x.sample_at)::int AS samples, count(x.client_at)::int AS clients`;

export async function results() {
  await ready();
  const touched = `(x.warmed_at IS NOT NULL OR x.dm_at IS NOT NULL)`;
  const [total, niche, start, offer] = await Promise.all([
    q<ResultRow>(`SELECT 'all' AS key, ${RESULT} FROM sx_leads x`),
    q<ResultRow>(`SELECT x.niche AS key, ${RESULT} FROM sx_leads x WHERE ${touched} GROUP BY 1 ORDER BY 3 DESC, 2 DESC`),
    q<ResultRow>(`SELECT CASE WHEN x.warmed_at IS NULL THEN 'cold' ELSE 'warm' END AS key, ${RESULT} FROM sx_leads x WHERE x.dm_at IS NOT NULL GROUP BY 1 ORDER BY 1 DESC`),
    q<ResultRow>(`SELECT COALESCE(x.post->>'offer', 'video') AS key, ${RESULT} FROM sx_leads x WHERE x.dm_at IS NOT NULL GROUP BY 1 ORDER BY 3 DESC`),
  ]);
  return { total: total[0], niche, start, offer };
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
const isFresh = async (id: number) => Boolean(await one(`SELECT 1 AS ok FROM ${FROM} WHERE x.lead_id = $1 AND ${TASK_WHERE.warm}`, [id]));

export async function markWarmed(id: number) {
  if (!(await isFresh(id))) return false;
  const ok = await step(id, ["new"], `stage = 'warm', warmed_at = now(), dm_from = now() + interval '${DM_AFTER}'`);
  if (ok) await claim(id);
  return ok;
}

/** Straight to the message, without a comment first. */
export async function skipComment(id: number) {
  if (!(await isFresh(id))) return false;
  const ok = await step(id, ["new"], `stage = 'warm', dm_from = now()`);
  if (ok) await claim(id);
  return ok;
}

export const VIAS = ["instagram", "facebook"] as const;
export type Via = (typeof VIAS)[number];

export async function markDm(id: number, via: Via) {
  return (await isAllowed(id)) && step(id, ["warm"], `stage = 'messaged', dm_at = now(), via = $2`, [via]);
}
export async function markFollow(id: number) {
  return (await isAllowed(id)) && step(id, ["messaged"], `follow_at = now()`);
}
export const markReplied = (id: number) => step(id, ["warm", "messaged"], `stage = 'replied', replied_at = now()`);
export const markSample = (id: number) => step(id, ["replied"], `stage = 'sample', sample_at = now()`);

export async function markClient(id: number) {
  const ok = await step(id, ["replied", "sample"], `stage = 'client', client_at = now()`);
  if (ok) await q(`UPDATE le_leads SET status = 'won', updated_at = now() WHERE id = $1`, [id]);
  return ok;
}

/** They said no. Closed everywhere: no other page may write to them again. */
export async function markNo(id: number) {
  const ok = await step(id, ["warm", "messaged", "replied", "sample"], `stage = 'no', closed_at = now(), replied_at = COALESCE(x.replied_at, now())`);
  if (ok) await q(`UPDATE le_leads SET status = 'lost', updated_at = now() WHERE ${SAME}`, [id]);
  return ok;
}

export const SKIP_REASONS = ["quiet", "wrong", "nochat"] as const;
export const markSkip = (id: number, why: (typeof SKIP_REASONS)[number]) => step(id, ["new", "warm"], `stage = 'skip', closed_at = now(), why = $2`, [why]);

export async function undo(id: number): Promise<boolean> {
  await ready();
  const at = (c: string) => `${c} = (x.prev->>'${c}')::timestamptz`;
  const before = await one<{ stage: Stage }>(`SELECT stage FROM sx_leads WHERE lead_id = $1 AND prev IS NOT NULL`, [id]);
  if (!before) return false;
  const row = await one<{ stage: Stage }>(
    `UPDATE sx_leads x SET stage = x.prev->>'stage', via = x.prev->>'via', why = x.prev->>'why', ${["warmed_at", "dm_from", "dm_at", "follow_at", "replied_at", "sample_at", "client_at", "closed_at"].map(at).join(", ")},
       prev = NULL, updated_at = now() WHERE x.lead_id = $1 RETURNING x.stage`,
    [id],
  );
  if (before.stage === "no") await q(`UPDATE le_leads SET status = 'new', updated_at = now() WHERE ${SAME} AND status = 'lost' AND NOT (extra ? 'optedOutAt')`, [id]);
  if (before.stage === "client") await q(`UPDATE le_leads SET status = 'new', updated_at = now() WHERE id = $1 AND status = 'won'`, [id]);
  if (row?.stage === "new") await q(`UPDATE le_leads SET extra = extra - 'sxAt', updated_at = now() WHERE ${SAME}`, [id]);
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

export async function recentOpenings(id: number): Promise<string[]> {
  const rows = await q<{ t: string | null }>(`SELECT texts->>'dm' AS t FROM sx_leads WHERE texts ? 'dm' AND lead_id <> $1 ORDER BY updated_at DESC LIMIT 8`, [id]);
  return rows.map((r) => (r.t ?? "").split(/(?<=[.?])\s/)[0]).filter(Boolean);
}
