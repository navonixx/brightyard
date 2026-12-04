import "server-only";
import { q } from "@/lib/leadengine/db";

/**
 * Read-only "Leads Database" view: every row and every column of the two lead stores —
 * Business Finder (prospects) and Lead Engine (le_leads) — fetched a page at a time
 * (keyset pagination on id, so page 300 is as fast as page 1).
 */
export const LEAD_TABLES = {
  engine: { table: "le_leads", label: "Lead Engine" },
  finder: { table: "prospects", label: "Business Finder" },
} as const;
export type LeadTab = keyof typeof LEAD_TABLES;
export const isLeadTab = (v: unknown): v is LeadTab => typeof v === "string" && v in LEAD_TABLES;

export type Column = { name: string; numeric: boolean };
export type LeadPage = { rows: { id: number; cells: string[] }[]; nextAfter: number | null };

export const PAGE_ROWS = 300;
const MAX_CELL = 400;
// Columns searched by the box above the table (present in both tables).
const SEARCH = ["name", "email", "city", "state", "website", "phone"];
const FIRST = ["id", "name", "email", "phone", "website", "socials", "city", "state", "niche", "market", "category", "status", "pay_score", "pain_score", "site_score", "rating", "review_count"];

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

function where(search: string, after: number) {
  const params: unknown[] = [after];
  let sql = "id > $1";
  const s = search.trim();
  if (s) {
    params.push(`%${s.replace(/[\\%_]/g, "\\$&")}%`);
    sql += ` AND (${SEARCH.map((c) => `${c}::text ILIKE $2`).join(" OR ")})`;
  }
  return { sql, params };
}

export async function leadCount(tab: LeadTab, search = ""): Promise<number> {
  const w = where(search, 0);
  const [r] = await q<{ n: number }>(`SELECT count(*)::int n FROM ${LEAD_TABLES[tab].table} WHERE ${w.sql}`, w.params);
  return Number(r?.n ?? 0);
}

function cell(v: unknown): string {
  if (v === null || v === undefined) return "";
  let s: string;
  if (v instanceof Date) s = v.toISOString().replace("T", " ").slice(0, 16);
  else if (Array.isArray(v)) s = v.map((x) => (typeof x === "object" && x !== null ? JSON.stringify(x) : String(x))).join(", ");
  else if (typeof v === "object") {
    const entries = Object.entries(v as Record<string, unknown>);
    s = entries.length ? JSON.stringify(v) : "";
  } else s = String(v);
  return s.length > MAX_CELL ? `${s.slice(0, MAX_CELL)}…` : s;
}

export async function leadPage(tab: LeadTab, columns: Column[], after = 0, search = ""): Promise<LeadPage> {
  const w = where(search, after);
  const rows = await q<Record<string, unknown>>(`SELECT * FROM ${LEAD_TABLES[tab].table} WHERE ${w.sql} ORDER BY id LIMIT ${PAGE_ROWS}`, w.params);
  return {
    rows: rows.map((r) => ({ id: Number(r.id), cells: columns.map((c) => cell(r[c.name])) })),
    nextAfter: rows.length === PAGE_ROWS ? Number(rows[rows.length - 1].id) : null,
  };
}
