"use server";

import { refresh } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { q } from "@/lib/leadengine/db";
import type { ActionState } from "./actions";

/** Builds the free website for a hot lead (copies it into Leads first if needed). */
export async function hlBuild(id: number): Promise<ActionState> {
  await requireAdmin();
  const { buildPreview } = await import("@/lib/leadengine/preview");
  const r = await buildPreview(Number(id));
  return { ok: r.ok, message: r.message };
}

/** Writes a new DM (and its follow-up) for the lead. */
export async function hlWriteDm(id: number): Promise<ActionState> {
  await requireAdmin();
  const { writeDm } = await import("@/lib/leadengine/dm");
  const r = await writeDm(Number(id));
  refresh();
  return { ok: r.ok, message: r.message };
}

export async function hlSaveDm(id: number, text: string): Promise<ActionState> {
  await requireAdmin();
  if (!text.trim()) return { message: "The message is empty." };
  await q(`UPDATE le_leads SET updated_at = now(), extra = extra || jsonb_build_object('dm', $2::text) WHERE id = $1`, [Number(id), text.slice(0, 3000)]);
  return { ok: true, message: "Saved." };
}

export async function hlMarkSent(id: number, via: string, text: string): Promise<ActionState> {
  await requireAdmin();
  if (!["facebook", "instagram", "linkedin", "other"].includes(via)) return { message: "Unknown platform." };
  const { markDmSent } = await import("@/lib/leadengine/dm");
  await markDmSent(Number(id), via, text.trim() ? text.slice(0, 3000) : undefined);
  refresh();
  return { ok: true, message: "Marked as sent. The follow-up shows up here in 3 days." };
}

export async function hlUndoSent(id: number): Promise<ActionState> {
  await requireAdmin();
  const { undoDmSent } = await import("@/lib/leadengine/dm");
  await undoDmSent(Number(id));
  refresh();
  return { ok: true, message: "Undone." };
}

export async function hlFollowUpSent(id: number): Promise<ActionState> {
  await requireAdmin();
  const { markDmFollowUp } = await import("@/lib/leadengine/dm");
  await markDmFollowUp(Number(id));
  refresh();
  return { ok: true, message: "Follow-up marked as sent." };
}

export async function hlSetStatus(id: number, status: string): Promise<ActionState> {
  await requireAdmin();
  if (!["replied", "won", "lost", "skip", "new"].includes(status)) return { message: "Not allowed." };
  const [row] = await q<{ lead_id: string | null }>(
    `UPDATE le_leads SET status = $2, updated_at = now(),
       contacted_at = CASE WHEN $2 IN ('replied','won') THEN COALESCE(contacted_at, now()) ELSE contacted_at END
     WHERE id = $1 RETURNING lead_id`,
    [Number(id), status],
  );
  // Keep the main Leads row in step for the Email Tracker.
  if (row?.lead_id && ["replied", "won", "lost"].includes(status)) {
    const { setOutcome } = await import("@/lib/tracker");
    await setOutcome("le", String(id), status as "replied" | "won" | "lost").catch(() => {});
  }
  refresh();
  const said: Record<string, string> = { replied: "Marked replied.", won: "Marked won. Nice.", lost: "Marked not interested.", skip: "Skipped. It won't show up again.", new: "Back in the list." };
  return { ok: true, message: said[status] };
}
