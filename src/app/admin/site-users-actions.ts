"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { endAllSessions } from "@/lib/accounts/session";
import { deleteUser, getUser, PLANS, STATUSES, updateUser, type PlanId, type UserStatus } from "@/lib/accounts/users";
import type { ActionState } from "./actions";

/** Admin: change a site account's plan, status or private note. Suspending also signs it out everywhere. */
export async function saveSiteUser(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = String(form.get("id") ?? "");
  const user = await getUser(id);
  if (!user) return { message: "This account no longer exists." };
  const plan = String(form.get("plan") ?? "");
  const status = String(form.get("status") ?? "");
  if (!(PLANS as readonly string[]).includes(plan) || !(STATUSES as readonly string[]).includes(status)) return { message: "Choose a valid plan and status." };
  const note = String(form.get("note") ?? "").trim().slice(0, 2000) || null;
  await updateUser(id, { plan: plan as PlanId, status: status as UserStatus, adminNote: note });
  if (status === "suspended" && user.status !== "suspended") await endAllSessions(id);
  refresh();
  return { ok: true, message: status === "suspended" && user.status !== "suspended" ? "Saved. The account is suspended and signed out everywhere." : "Saved." };
}

export async function signOutSiteUser(id: string): Promise<ActionState> {
  await requireAdmin();
  await endAllSessions(id);
  refresh();
  return { ok: true, message: "Signed out on every device." };
}

export async function deleteSiteUser(id: string): Promise<ActionState> {
  await requireAdmin();
  await deleteUser(id);
  redirect("/admin/site-users?deleted=1");
}
