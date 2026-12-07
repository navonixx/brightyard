import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { newToken, tokenHash } from "./crypto";
import { one, q } from "./db";
import { getUser, type User } from "./users";

/**
 * Visitor sessions. The browser holds a random token in an httpOnly cookie; the database stores
 * only its SHA-256, so a leaked database cannot be used to sign in. Separate from the admin
 * session (by_admin), which uses its own password and cookie.
 */
export const USER_COOKIE = "aw_session";
const DAYS = 30;

export async function startSession(userId: string) {
  const { token, hash } = newToken();
  const expires = new Date(Date.now() + DAYS * 864e5);
  const h = await headers();
  const ua = (h.get("user-agent") ?? "").slice(0, 200) || null;
  // Secure (HTTPS-only) in production, except on a local production build served over plain http.
  const local = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(h.get("host") ?? "");
  await q("INSERT INTO acct_sessions (token_hash, user_id, user_agent, expires_at) VALUES ($1, $2, $3, $4)", [hash, userId, ua, expires.toISOString()]);
  // Housekeeping: drop this user's expired sessions.
  await q("DELETE FROM acct_sessions WHERE user_id = $1 AND expires_at < now()", [userId]);
  (await cookies()).set(USER_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" && !local,
    sameSite: "lax",
    path: "/",
    expires,
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(USER_COOKIE)?.value;
  if (token) await q("DELETE FROM acct_sessions WHERE token_hash = $1", [tokenHash(token)]).catch(() => undefined);
  jar.delete(USER_COOKIE);
}

export async function endAllSessions(userId: string) {
  await q("DELETE FROM acct_sessions WHERE user_id = $1", [userId]);
}

/** The signed-in visitor, or null. Suspended accounts count as signed out. */
export async function currentUser(): Promise<User | null> {
  await connection();
  const token = (await cookies()).get(USER_COOKIE)?.value;
  if (!token || token.length > 100) return null;
  const row = await one<{ user_id: string }>("SELECT user_id FROM acct_sessions WHERE token_hash = $1 AND expires_at > now()", [tokenHash(token)]);
  if (!row) return null;
  const user = await getUser(row.user_id);
  return user && user.status === "active" ? user : null;
}

/** Top of every account page: signed-out visitors go to the login page and come back afterwards. */
export async function requireUser(next = "/account"): Promise<User> {
  const user = await currentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return user;
}

/** Only same-site paths are allowed as a post-login destination. */
export function safeNext(value: unknown, fallback = "/account"): string {
  const s = typeof value === "string" ? value : "";
  return s.startsWith("/") && !s.startsWith("//") && !s.startsWith("/\\") && !s.startsWith("/admin") ? s : fallback;
}
