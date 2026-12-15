"use server";

import { refresh } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { q } from "@/lib/leadengine/db";
import type { FinderStep } from "@/lib/leadengine/verify";
import type { ActionState } from "./actions";
import { leSendFollowUp, leSendOne } from "./lead-engine-actions";

/**
 * Checks how their current site looks before we spend a minute rebuilding it. A site that already
 * looks good is not worth pitching: it drops out of the list and nothing is built.
 */
export async function hlCheckLook(id: number): Promise<{ ok: boolean; score: number | null; message: string }> {
  await requireAdmin();
  const { checkLook } = await import("@/lib/leadengine/look");
  const r = await checkLook(Number(id));
  refresh();
  return r;
}

/** Builds the free website for a hot lead (copies it into Leads first if needed). */
export async function hlBuild(id: number, rebuild = false): Promise<ActionState> {
  await requireAdmin();
  const { buildPreview } = await import("@/lib/leadengine/preview");
  const r = await buildPreview(Number(id), rebuild);
  refresh();
  return { ok: r.ok, message: r.message };
}

/** Writes every message for the lead: email, DM, follow-ups and the answer to a yes. */
export async function hlWrite(id: number): Promise<ActionState> {
  await requireAdmin();
  const { writePitch } = await import("@/lib/leadengine/pitch");
  const r = await writePitch(Number(id));
  refresh();
  return { ok: r.ok, message: r.message };
}

/** Keeps an edited message. */
export async function hlSave(id: number, field: string, text: string): Promise<ActionState> {
  await requireAdmin();
  if (!["subject", "email", "dm", "followEmail", "followDm", "yes"].includes(field)) return { message: "Not allowed." };
  if (!text.trim()) return { message: "The message is empty." };
  await q(
    `UPDATE le_leads SET updated_at = now(), extra = jsonb_set(extra, ARRAY['pitch', $2::text], to_jsonb($3::text)) WHERE id = $1 AND extra ? 'pitch'`,
    [Number(id), field, text.slice(0, 4000)],
  );
  return { ok: true, message: "Saved." };
}

/** Sends the first email, or a follow-up, from the studio Gmail. */
export async function hlSendEmail(id: number, kind: "first" | "follow", subject: string, body: string): Promise<ActionState> {
  await requireAdmin();
  const r = kind === "first" ? await leSendOne(Number(id), subject, body) : await leSendFollowUp(Number(id), body);
  refresh();
  return { ok: r.ok, message: r.message };
}

export async function hlMarkSent(id: number, via: string): Promise<ActionState> {
  await requireAdmin();
  if (!["facebook", "instagram", "linkedin", "other"].includes(via)) return { message: "Unknown platform." };
  const { markDmSent } = await import("@/lib/leadengine/hot");
  await markDmSent(Number(id), via);
  refresh();
  return { ok: true, message: "Marked as sent." };
}

export async function hlUndoSent(id: number): Promise<ActionState> {
  await requireAdmin();
  const { undoDmSent } = await import("@/lib/leadengine/hot");
  await undoDmSent(Number(id));
  refresh();
  return { ok: true, message: "Undone." };
}

export async function hlFollowUpSent(id: number): Promise<ActionState> {
  await requireAdmin();
  const { markDmFollowUp } = await import("@/lib/leadengine/hot");
  await markDmFollowUp(Number(id));
  refresh();
  return { ok: true, message: "Marked as sent." };
}

export async function hlCalled(id: number): Promise<ActionState> {
  await requireAdmin();
  const { markCalled } = await import("@/lib/leadengine/hot");
  await markCalled(Number(id));
  refresh();
  return { ok: true, message: "Call saved." };
}

/** Checks the next business on Google. The page calls this again and again until the daily limit. */
export async function hlFindNext(): Promise<FinderStep> {
  await requireAdmin();
  const { finderStep } = await import("@/lib/leadengine/verify");
  return finderStep();
}

export async function hlPageInactive(id: number, inactive: boolean): Promise<ActionState> {
  await requireAdmin();
  const { markPageInactive } = await import("@/lib/leadengine/hot");
  await markPageInactive(Number(id), inactive);
  refresh();
  return { ok: true, message: inactive ? "Facebook is off for this lead. Use email or the phone." : "Facebook is back on for this lead." };
}

/** You found their Facebook page by hand. */
export async function hlHasFacebook(id: number, url: string): Promise<ActionState> {
  await requireAdmin();
  const clean = url.trim().replace(/^(?!https?:)/i, "https://").replace(/^https?:\/\/(m|web|mbasic)\.facebook/i, "https://www.facebook");
  if (!/^https:\/\/(www\.)?(facebook|fb)\.com\/[^\s?#]{2,}/i.test(clean)) return { message: "Paste the link of their Facebook page." };
  await q(`UPDATE le_leads SET updated_at = now(), socials = socials || jsonb_build_object('facebook', $2::text), extra = (extra - 'fbDead') || jsonb_build_object('fbFrom', 'hand') WHERE id = $1`, [Number(id), clean.slice(0, 300)]);
  refresh();
  return { ok: true, message: "Saved. The message button now opens their page." };
}

/** The lead turned out to have a website: it leaves the "No website" list. */
export async function hlHasSite(id: number, url: string): Promise<ActionState> {
  await requireAdmin();
  const { domainOf, isRealSite } = await import("@/lib/leadengine/web");
  const clean = /^https?:\/\//i.test(url.trim()) ? url.trim() : `https://${url.trim()}`;
  if (!/^https?:\/\/[^\s/]+\.[a-z]{2,}/i.test(clean) || !isRealSite(clean)) return { message: "That doesn't look like a website address." };
  await q("UPDATE le_leads SET website = $2, domain = $3, enrich_status = 'pending', updated_at = now() WHERE id = $1", [Number(id), clean.slice(0, 300), domainOf(clean)]);
  refresh();
  return { ok: true, message: "Saved. The Lead Engine will check that site next time it runs." };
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
