import "server-only";
import { ACTIVE_SQL, BEST_SQL, INACTIVE_SQL, PROOF_SQL, UNPROVEN_SQL, type Proof } from "@/lib/leadengine/active";
import { q } from "@/lib/leadengine/db";

/**
 * Read-only "Leads Database" view: every row and every column of the two lead stores —
 * Business Finder (prospects) and Lead Engine (le_leads) — fetched a page at a time
 * (keyset pagination on id, so page 300 is as fast as page 1), with whitelisted filters.
 */
export const LEAD_TABLES = {
  engine: { table: "le_leads", label: "Lead Engine" },
  finder: { table: "prospects", label: "Business Finder" },
} as const;
export type LeadTab = keyof typeof LEAD_TABLES;
export const isLeadTab = (v: unknown): v is LeadTab => typeof v === "string" && v in LEAD_TABLES;

export type Column = { name: string; numeric: boolean };
export type LeadPage = { rows: { id: number; cells: string[] }[]; nextAfter: number | null; total?: number };

/** Dropdown filters per table: key → column. */
export const SELECT_FILTERS: Record<LeadTab, { key: string; col: string; label: string }[]> = {
  engine: [
    { key: "state", col: "state", label: "State" },
    { key: "city", col: "city", label: "City" },
    { key: "niche", col: "niche", label: "Business type" },
    { key: "source", col: "source", label: "Source" },
    { key: "status", col: "status", label: "Status" },
    { key: "enrich", col: "enrich_status", label: "Website check" },
  ],
  finder: [
    { key: "state", col: "state", label: "State" },
    { key: "city", col: "city", label: "City" },
    { key: "niche", col: "niche", label: "Business type" },
    { key: "market", col: "market", label: "Market" },
    { key: "enrich", col: "enrich_status", label: "Website check" },
  ],
};
export const SOCIALS = ["facebook", "instagram", "linkedin", "youtube", "tiktok", "x"] as const;

export type Filters = {
  q?: string;
  email?: "yes" | "no";
  website?: "yes" | "no";
  social?: string; // "any" | one of SOCIALS (Lead Engine only)
  hot?: boolean; // Lead Engine only
  activity?: "best" | "active" | "unproven" | "inactive"; // Lead Engine only
  proof?: Proof; // Lead Engine only: which kind of proof of activity this year
} & Record<string, string | boolean | undefined>;

export const PAGE_ROWS = 250;
const MAX_CELL = 200;
// Columns searched by the box above the table (present in both tables).
const SEARCH = ["name", "email", "city", "state", "website", "phone"];
const FIRST = ["id", "name", "socials", "email", "phone", "website", "city", "state", "niche", "market", "category", "status", "pay_score", "pain_score", "site_score", "rating", "review_count"];

export async function leadColumns(tab: LeadTab): Promise<Column[]> {
  const rows = await q<{ column_name: string; data_type: string }>(
    "SELECT column_name, data_type FROM information_schema.columns WHERE table_schema = current_schema() AND table_name = $1 ORDER BY ordinal_position",
    [LEAD_TABLES[tab].table],
  );
  const cols = rows.map((r) => ({ name: r.column_name, numeric: /int|numeric|real|double/.test(r.data_type) }));
  // Useful fields first; every other field follows in table order.
  const rank = (n: string) => (FIRST.includes(n) ? FIRST.indexOf(n) : FIRST.length);
  return cols.map((c, i) => ({ c, i })).sort((a, b) => rank(a.c.name) - rank(b.c.name) || a.i - b.i).map((x) => x.c);
}

/** Clean a filter object from the browser: only known keys, short strings. */
export function cleanFilters(tab: LeadTab, raw: unknown): Filters {
  const f = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim().slice(0, 120) : undefined);
  const out: Filters = { q: str(f.q) };
  for (const s of SELECT_FILTERS[tab]) out[s.key] = str(f[s.key]);
  if (f.email === "yes" || f.email === "no") out.email = f.email;
  if (f.website === "yes" || f.website === "no") out.website = f.website;
  if (tab === "engine") {
    const social = str(f.social);
    if (social === "any" || (SOCIALS as readonly string[]).includes(social ?? "")) out.social = social;
    if (f.hot === true) out.hot = true;
    if (f.activity === "best" || f.activity === "active" || f.activity === "unproven" || f.activity === "inactive") out.activity = f.activity;
    if (typeof f.proof === "string" && f.proof in PROOF_SQL) out.proof = f.proof as Proof;
  }
  return out;
}

function where(tab: LeadTab, f: Filters, after: number) {
  const params: unknown[] = [after];
  const parts = ["id > $1"];
  const add = (v: unknown) => {
    params.push(v);
    return `$${params.length}`;
  };
  if (f.q) {
    const p = add(`%${f.q.replace(/[\\%_]/g, "\\$&")}%`);
    parts.push(`(${SEARCH.map((c) => `${c}::text ILIKE ${p}`).join(" OR ")})`);
  }
  for (const s of SELECT_FILTERS[tab]) {
    const v = f[s.key];
    if (typeof v === "string") parts.push(`${s.col} = ${add(v)}`);
  }
  if (f.email === "yes") parts.push("coalesce(email, '') <> ''");
  if (f.email === "no") parts.push("coalesce(email, '') = ''");
  if (f.website === "yes") parts.push("coalesce(website, '') <> ''");
  if (f.website === "no") parts.push("coalesce(website, '') = ''");
  if (tab === "engine") {
    if (f.social === "any") parts.push("socials <> '{}'::jsonb");
    else if (f.social) parts.push(`jsonb_exists(socials, ${add(f.social)})`);
    if (f.hot) parts.push("pay_score >= 30 AND pain_score >= 30 AND coalesce(email, '') <> ''");
    if (f.activity) parts.push({ best: BEST_SQL, active: ACTIVE_SQL, unproven: UNPROVEN_SQL, inactive: INACTIVE_SQL }[f.activity]);
    if (f.proof) parts.push(PROOF_SQL[f.proof]);
  }
  return { sql: parts.join(" AND "), params };
}

/** Lead Engine rows matching the filters, as CSV, with a plain "why active" column. At most 50,000 rows. */
export async function leadCsv(f: Filters): Promise<string> {
  const w = where("engine", f, 0);
  const rows = await q<Record<string, unknown>>(`SELECT * FROM le_leads WHERE ${w.sql} ORDER BY id LIMIT 50000`, w.params);
  const day = (v: unknown) => (typeof v === "string" && v ? v.slice(0, 10) : "");
  const since = new Date(Date.UTC(new Date().getUTCFullYear(), 0, 1)).toISOString();
  const why = (x: Record<string, unknown>) =>
    [
      x.gOk === true || x.gOk === "true" ? `Google review ${day(x.gReviewAt)}` : "",
      typeof x.siteChanged === "string" && x.siteChanged >= since ? `Website updated ${day(x.siteChanged)}` : "",
      typeof x.registeredAt === "string" ? `Registered ${day(x.registeredAt)}` : "",
      typeof x.filed === "string" ? `SEC filing ${day(x.filed)}` : "",
      typeof x.igLastPost === "string" && x.igLastPost >= since ? `Instagram post ${day(x.igLastPost)}` : "",
    ]
      .filter(Boolean)
      .join("; ");
  const head = ["Name", "Business type", "Category", "City", "State", "Address", "Phone", "Email", "Website", "Instagram", "Facebook", "Why active", "Instagram followers", "Website state", "Google rating", "Google reviews", "Status"];
  const esc = (v: unknown) => {
    const s = v === null || v === undefined ? "" : String(v);
    // A leading = + - @ would run as a formula in Excel or Sheets.
    const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
    return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  const lines = rows.map((r) => {
    const x = (r.extra ?? {}) as Record<string, unknown>;
    const s = (r.socials ?? {}) as Record<string, string>;
    return [r.name, r.niche, r.category, r.city, r.state, r.address, r.phone, r.email, r.website, s.instagram, s.facebook, why(x), x.igFollowers, x.siteState, r.rating, r.review_count, r.status].map(esc).join(",");
  });
  return [head.join(","), ...lines].join("\r\n");
}

export async function leadCount(tab: LeadTab, f: Filters = {}): Promise<number> {
  const w = where(tab, f, 0);
  const [r] = await q<{ n: number }>(`SELECT count(*)::int n FROM ${LEAD_TABLES[tab].table} WHERE ${w.sql}`, w.params);
  return Number(r?.n ?? 0);
}

function cell(v: unknown, keepWhole = false): string {
  if (v === null || v === undefined) return "";
  let s: string;
  if (v instanceof Date) s = v.toISOString().replace("T", " ").slice(0, 16);
  else if (Array.isArray(v)) s = v.map((x) => (typeof x === "object" && x !== null ? JSON.stringify(x) : String(x))).join(", ");
  else if (typeof v === "object") {
    const entries = Object.entries(v as Record<string, unknown>);
    s = entries.length ? JSON.stringify(v) : "";
  } else s = String(v);
  return !keepWhole && s.length > MAX_CELL ? `${s.slice(0, MAX_CELL)}…` : s;
}

export async function leadPage(tab: LeadTab, columns: Column[], after = 0, f: Filters = {}): Promise<LeadPage> {
  const w = where(tab, f, after);
  const rows = await q<Record<string, unknown>>(`SELECT * FROM ${LEAD_TABLES[tab].table} WHERE ${w.sql} ORDER BY id LIMIT ${PAGE_ROWS}`, w.params);
  return {
    rows: rows.map((r) => ({ id: Number(r.id), cells: columns.map((c) => cell(r[c.name], c.name === "socials")) })),
    nextAfter: rows.length === PAGE_ROWS ? Number(rows[rows.length - 1].id) : null,
  };
}

export type Option = { v: string; n: number };

/** Values (with counts) for one dropdown; cities can be narrowed to a state. */
export async function filterOptions(tab: LeadTab, key: string, state?: string): Promise<Option[]> {
  const def = SELECT_FILTERS[tab].find((s) => s.key === key);
  if (!def) return [];
  const params: unknown[] = [];
  let extra = "";
  if (key === "city" && state) {
    params.push(state);
    extra = " AND state = $1";
  }
  const rows = await q<{ v: string; n: number }>(
    `SELECT ${def.col}::text v, count(*)::int n FROM ${LEAD_TABLES[tab].table} WHERE coalesce(${def.col}::text, '') <> ''${extra} GROUP BY 1 ORDER BY 2 DESC LIMIT 400`,
    params,
  );
  return rows.map((r) => ({ v: r.v, n: Number(r.n) }));
}
