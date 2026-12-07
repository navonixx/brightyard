"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { siteUrl } from "@/lib/brand";
import { dummyHash, hashPassword, newToken, tokenHash, verifyPassword } from "@/lib/accounts/crypto";
import { one, q } from "@/lib/accounts/db";
import { currentUser, endAllSessions, endSession, safeNext, startSession } from "@/lib/accounts/session";
import { createUser, deleteUser, findUserByEmail, isLibraryItem, toggleFavoriteRow, touchLogin, updateUser } from "@/lib/accounts/users";
import { mailReady, sendMail } from "@/lib/leadengine/mailer";
import { notify } from "@/lib/notify";
import { COMPANY } from "@/data/site/company";

export type FormState = { error?: string; fields?: Record<string, string>; values?: Record<string, string>; ok?: string } | null;

/* ── Rate limits (per server instance; enough to stop a burst from one client) ── */
const hits = new Map<string, number[]>();
async function limited(bucket: string, max: number, windowMs = 10 * 60 * 1000) {
  const ip = ((await headers()).get("x-forwarded-for") ?? "local").split(",")[0].trim();
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > max;
}

const email = z.string().trim().toLowerCase().max(200, "Keep the email under 200 characters.").email("Enter an email address such as name@example.com.");
const password = z.string().min(8, "Use at least 8 characters.").max(200, "Keep the password under 200 characters.");
const name = z.string().trim().min(2, "Enter your name.").max(80, "Keep your name under 80 characters.");

function fieldErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const k = String(issue.path[0] ?? "");
    out[k] ??= issue.message;
  }
  return out;
}
const text = (form: FormData, key: string) => String(form.get(key) ?? "").slice(0, 400);

/* ── Sign up / log in / log out ─────────────────────────── */

export async function signUp(_: FormState, form: FormData): Promise<FormState> {
  const values = { name: text(form, "name"), email: text(form, "email") };
  if (text(form, "website")) return { error: "We could not create this account. Please try again.", values };
  if (await limited("signup", 5)) return { error: "Too many attempts from this connection. Please wait a few minutes.", values };

  const parsed = z.object({ name, email, password, terms: z.literal("on", { message: "Please accept the terms to continue." }) }).safeParse({
    ...values,
    password: String(form.get("password") ?? ""),
    terms: form.get("terms") ?? undefined,
  });
  if (!parsed.success) return { error: "Please correct the highlighted fields.", fields: fieldErrors(parsed.error), values };

  let user;
  try {
    user = await createUser({ email: parsed.data.email, name: parsed.data.name, passwordHash: await hashPassword(parsed.data.password), marketing: form.get("marketing") === "on" });
  } catch (error) {
    console.error("Sign-up failed", error instanceof Error ? error.message : "unknown error");
    return { error: "We couldn’t create your account right now. Please try again in a moment.", values };
  }
  if (!user) return { error: "An account with this email already exists.", fields: { email: "This email is already registered — log in instead." }, values };

  await startSession(user.id);
  await touchLogin(user.id);
  await notify(`🆕 New site account: ${user.name}`).catch(() => undefined);
  redirect(safeNext(form.get("next"), "/account?welcome=1"));
}

export async function logIn(_: FormState, form: FormData): Promise<FormState> {
  const values = { email: text(form, "email") };
  if (await limited("login", 10)) return { error: "Too many attempts from this connection. Please wait a few minutes.", values };
  const parsed = z.object({ email, password: z.string().min(1, "Enter your password.").max(200) }).safeParse({ ...values, password: String(form.get("password") ?? "") });
  if (!parsed.success) return { error: "Please correct the highlighted fields.", fields: fieldErrors(parsed.error), values };

  const user = await findUserByEmail(parsed.data.email);
  const ok = await verifyPassword(parsed.data.password, user?.password_hash ?? (await dummyHash()));
  if (!user || !ok) return { error: "Email or password is incorrect.", values };
  if (user.status !== "active") return { error: `This account is suspended. Contact ${COMPANY.email} for help.`, values };

  await startSession(user.id);
  await touchLogin(user.id);
  redirect(safeNext(form.get("next")));
}

export async function logOut() {
  await endSession();
  redirect("/");
}

/* ── Password reset ─────────────────────────────────────── */

export async function requestReset(_: FormState, form: FormData): Promise<FormState> {
  const values = { email: text(form, "email") };
  if (await limited("reset", 3)) return { error: "Too many attempts from this connection. Please wait a few minutes.", values };
  const parsed = email.safeParse(values.email);
  if (!parsed.success) return { error: "Please correct the highlighted fields.", fields: { email: parsed.error.issues[0].message }, values };
  if (!mailReady()) return { error: `Password reset by email isn’t available yet. Email ${COMPANY.email} from your account address and we’ll help.`, values };

  const user = await findUserByEmail(parsed.data);
  if (user && user.status === "active") {
    const { token, hash } = newToken();
    await q("INSERT INTO acct_password_resets (token_hash, user_id, expires_at) VALUES ($1, $2, now() + interval '1 hour')", [hash, user.id]);
    try {
      await sendMail({
        to: user.email,
        fromName: "Alderwell Creative",
        subject: "Reset your Alderwell Creative password",
        text: [`Hi ${user.name},`, "", "Use this link to choose a new password. It works once and expires in one hour:", `${siteUrl()}/reset-password?token=${token}`, "", "If you didn’t ask for this, you can ignore this email — your password stays the same."].join("\n"),
      });
    } catch (error) {
      console.error("Reset email failed", error instanceof Error ? error.message : "unknown error");
      return { error: "We couldn’t send the email right now. Please try again in a few minutes.", values };
    }
  }
  // Same answer whether or not the email has an account, so the form can't be used to find accounts.
  return { ok: "If an account uses that email, a reset link is on its way. Check your inbox (and spam) in the next few minutes." };
}

export async function resetPassword(_: FormState, form: FormData): Promise<FormState> {
  const token = text(form, "token");
  const parsed = password.safeParse(String(form.get("password") ?? ""));
  if (!parsed.success) return { error: "Please correct the highlighted fields.", fields: { password: parsed.error.issues[0].message } };
  const row = await one<{ user_id: string }>(
    "UPDATE acct_password_resets SET used_at = now() WHERE token_hash = $1 AND used_at IS NULL AND expires_at > now() RETURNING user_id",
    [tokenHash(token)],
  );
  if (!row) return { error: "This reset link has expired or was already used. Ask for a new one." };
  await updateUser(row.user_id, { passwordHash: await hashPassword(parsed.data) });
  await endAllSessions(row.user_id);
  await startSession(row.user_id);
  redirect("/account?reset=1");
}

/* ── Account settings ───────────────────────────────────── */

export async function updateProfile(_: FormState, form: FormData): Promise<FormState> {
  const user = await currentUser();
  if (!user) redirect("/login?next=/account/settings");
  const parsed = name.safeParse(text(form, "name"));
  if (!parsed.success) return { error: "Please correct the highlighted fields.", fields: { name: parsed.error.issues[0].message } };
  await updateUser(user.id, { name: parsed.data, marketing: form.get("marketing") === "on" });
  return { ok: "Profile saved." };
}

export async function changePassword(_: FormState, form: FormData): Promise<FormState> {
  const user = await currentUser();
  if (!user) redirect("/login?next=/account/settings");
  const full = await findUserByEmail(user.email);
  if (!full || !(await verifyPassword(String(form.get("current") ?? ""), full.password_hash))) return { error: "Your current password is incorrect.", fields: { current: "Incorrect password." } };
  const parsed = password.safeParse(String(form.get("password") ?? ""));
  if (!parsed.success) return { error: "Please correct the highlighted fields.", fields: { password: parsed.error.issues[0].message } };
  await updateUser(user.id, { passwordHash: await hashPassword(parsed.data) });
  // Sign out every other device, keep this one signed in.
  await endAllSessions(user.id);
  await startSession(user.id);
  return { ok: "Password changed. Other devices have been signed out." };
}

export async function deleteAccount(_: FormState, form: FormData): Promise<FormState> {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (text(form, "confirm").trim().toUpperCase() !== "DELETE") return { error: "Type DELETE to confirm.", fields: { confirm: "Type DELETE to confirm." } };
  await deleteUser(user.id);
  await endSession();
  redirect("/?deleted=1");
}

/* ── Favorites (called from Save buttons) ───────────────── */

export async function toggleFavorite(type: string, id: string): Promise<{ saved: boolean } | { error: "login" | "invalid" }> {
  const user = await currentUser();
  if (!user) return { error: "login" };
  if (!isLibraryItem(type, id)) return { error: "invalid" };
  return { saved: await toggleFavoriteRow(user.id, type, id) };
}
