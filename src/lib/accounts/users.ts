import "server-only";
import { randomUUID } from "node:crypto";
import { GALLERY, PROMPTS, TEMPLATES } from "@/data/site/library";
import { one, q } from "./db";

export const PLANS = ["free", "pro", "business"] as const;
export type PlanId = (typeof PLANS)[number];
export const STATUSES = ["active", "suspended"] as const;
export type UserStatus = (typeof STATUSES)[number];

export type User = {
  id: string;
  email: string;
  name: string;
  plan: PlanId;
  status: UserStatus;
  marketing_opt_in: boolean;
  admin_note: string | null;
  last_login_at: string | null;
  created_at: string;
};

const COLS = "id, email, name, plan, status, marketing_opt_in, admin_note, last_login_at, created_at";

export const normalizeEmail = (email: string) => email.trim().toLowerCase();

export async function findUserByEmail(email: string): Promise<(User & { password_hash: string }) | null> {
  return one(`SELECT ${COLS}, password_hash FROM acct_users WHERE email = $1`, [normalizeEmail(email)]);
}

export async function getUser(id: string): Promise<User | null> {
  return one(`SELECT ${COLS} FROM acct_users WHERE id = $1`, [id]);
}

/** Returns null when the email is already registered. */
export async function createUser(input: { email: string; name: string; passwordHash: string; marketing: boolean }): Promise<User | null> {
  return one<User>(
    `INSERT INTO acct_users (id, email, name, password_hash, marketing_opt_in) VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (email) DO NOTHING RETURNING ${COLS}`,
    [randomUUID(), normalizeEmail(input.email), input.name.trim(), input.passwordHash, input.marketing],
  );
}

export async function touchLogin(id: string) {
  await q("UPDATE acct_users SET last_login_at = now() WHERE id = $1", [id]);
}

export async function updateUser(id: string, patch: { name?: string; passwordHash?: string; marketing?: boolean; plan?: PlanId; status?: UserStatus; adminNote?: string | null }) {
  const sets: string[] = [];
  const params: unknown[] = [];
  const add = (col: string, v: unknown) => {
    params.push(v);
    sets.push(`${col} = $${params.length}`);
  };
  if (patch.name !== undefined) add("name", patch.name.trim());
  if (patch.passwordHash !== undefined) add("password_hash", patch.passwordHash);
  if (patch.marketing !== undefined) add("marketing_opt_in", patch.marketing);
  if (patch.plan !== undefined) add("plan", patch.plan);
  if (patch.status !== undefined) add("status", patch.status);
  if (patch.adminNote !== undefined) add("admin_note", patch.adminNote);
  if (!sets.length) return;
  params.push(id);
  await q(`UPDATE acct_users SET ${sets.join(", ")}, updated_at = now() WHERE id = $${params.length}`, params);
}

export async function deleteUser(id: string) {
  await q("DELETE FROM acct_users WHERE id = $1", [id]);
}

/* ── Favorites ─────────────────────────────────────────── */

export const FAVORITE_TYPES = ["image", "prompt", "template"] as const;
export type FavoriteType = (typeof FAVORITE_TYPES)[number];

/** Only items that exist in the Library can be saved. */
export function isLibraryItem(type: string, id: string): type is FavoriteType {
  if (type === "image") return GALLERY.some((g) => g.id === id);
  if (type === "prompt") return PROMPTS.some((p) => p.slug === id);
  if (type === "template") return TEMPLATES.some((t) => t.slug === id);
  return false;
}

export async function listFavorites(userId: string): Promise<{ item_type: FavoriteType; item_id: string; created_at: string }[]> {
  return q("SELECT item_type, item_id, created_at FROM acct_favorites WHERE user_id = $1 ORDER BY created_at DESC", [userId]);
}

/** Adds or removes a favorite; returns whether it is saved afterwards. */
export async function toggleFavoriteRow(userId: string, type: FavoriteType, id: string): Promise<boolean> {
  const removed = await q("DELETE FROM acct_favorites WHERE user_id = $1 AND item_type = $2 AND item_id = $3 RETURNING item_id", [userId, type, id]);
  if (removed.length) return false;
  await q("INSERT INTO acct_favorites (user_id, item_type, item_id) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING", [userId, type, id]);
  return true;
}

/* ── Admin ─────────────────────────────────────────────── */

export type AdminUserRow = User & { favorites: number; sessions: number };

export async function adminListUsers(opts: { search?: string; plan?: string; status?: string; limit?: number; offset?: number }) {
  const where: string[] = [];
  const params: unknown[] = [];
  if (opts.search) {
    params.push(`%${opts.search.trim().toLowerCase()}%`);
    where.push(`(lower(u.email) LIKE $${params.length} OR lower(u.name) LIKE $${params.length})`);
  }
  if (opts.plan && (PLANS as readonly string[]).includes(opts.plan)) {
    params.push(opts.plan);
    where.push(`u.plan = $${params.length}`);
  }
  if (opts.status && (STATUSES as readonly string[]).includes(opts.status)) {
    params.push(opts.status);
    where.push(`u.status = $${params.length}`);
  }
  const w = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const total = await one<{ n: number }>(`SELECT count(*)::int AS n FROM acct_users u ${w}`, params);
  params.push(opts.limit ?? 50, opts.offset ?? 0);
  const rows = await q<AdminUserRow>(
    `SELECT ${COLS.split(", ").map((c) => `u.${c}`).join(", ")},
       (SELECT count(*)::int FROM acct_favorites f WHERE f.user_id = u.id) AS favorites,
       (SELECT count(*)::int FROM acct_sessions s WHERE s.user_id = u.id AND s.expires_at > now()) AS sessions
     FROM acct_users u ${w} ORDER BY u.created_at DESC LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params,
  );
  return { rows, total: total?.n ?? 0 };
}

export async function adminStats() {
  return (await one<{ total: number; today: number; week: number; active7: number; pro: number; suspended: number }>(
    `SELECT count(*)::int AS total,
       count(*) FILTER (WHERE created_at > now() - interval '1 day')::int AS today,
       count(*) FILTER (WHERE created_at > now() - interval '7 days')::int AS week,
       count(*) FILTER (WHERE last_login_at > now() - interval '7 days')::int AS active7,
       count(*) FILTER (WHERE plan <> 'free')::int AS pro,
       count(*) FILTER (WHERE status = 'suspended')::int AS suspended
     FROM acct_users`,
  ))!;
}

export async function adminUserSessions(userId: string) {
  return q<{ user_agent: string | null; created_at: string; expires_at: string }>(
    "SELECT user_agent, created_at, expires_at FROM acct_sessions WHERE user_id = $1 AND expires_at > now() ORDER BY created_at DESC",
    [userId],
  );
}
