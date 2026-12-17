"use server";

import { refresh } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import type { Post, SxTexts } from "@/lib/socialclients/store";
import type { ActionState } from "./actions";

const store = () => import("@/lib/socialclients/store");
const MOVED = "This business was changed somewhere else meanwhile. The page is up to date now.";

/** Adds every business that is set up for Meta ads and has an Instagram account. Safe to run again. */
export async function sxFill(): Promise<ActionState> {
  await requireAdmin();
  const n = await (await store()).fillList();
  refresh();
  return { ok: true, message: n ? `Added ${n.toLocaleString("en-US")} businesses.` : "Nothing new to add yet. Run the Lead Engine to collect more." };
}

/** Writes the comment, message and follow-up from what you saw on their page. */
export async function sxWrite(id: number, post: Post): Promise<{ ok: boolean; message: string; texts?: SxTexts }> {
  await requireAdmin();
  const { writeTexts } = await import("@/lib/socialclients/texts");
  return writeTexts(Number(id), post ?? {});
}

/** Keeps a message you changed. */
export async function sxSaveText(id: number, key: string, text: string): Promise<ActionState> {
  await requireAdmin();
  if (!["comment", "dm", "follow", "yes", "sample", "monthly"].includes(key)) return { message: "Not allowed." };
  if (!text.trim()) return { message: "The message is empty." };
  await (await store()).saveText(Number(id), key as keyof SxTexts, text.trim().slice(0, 1000));
  return { ok: true, message: "Saved." };
}

export type SxStep = "warmed" | "nocomment" | "dm:instagram" | "dm:facebook" | "follow" | "replied" | "sample" | "client" | "no" | "skip:quiet" | "skip:wrong" | "skip:nochat";

/** One step forward for one business. */
export async function sxStep(id: number, what: SxStep): Promise<ActionState> {
  await requireAdmin();
  const s = await store();
  const n = Number(id);
  let ok = false;
  if (what === "warmed") ok = await s.markWarmed(n);
  else if (what === "nocomment") ok = await s.skipComment(n);
  else if (what === "dm:instagram") ok = await s.markDm(n, "instagram");
  else if (what === "dm:facebook") ok = await s.markDm(n, "facebook");
  else if (what === "follow") ok = await s.markFollow(n);
  else if (what === "replied") ok = await s.markReplied(n);
  else if (what === "sample") ok = await s.markSample(n);
  else if (what === "client") ok = await s.markClient(n);
  else if (what === "no") ok = await s.markNo(n);
  else if (what === "skip:quiet") ok = await s.markSkip(n, "quiet");
  else if (what === "skip:wrong") ok = await s.markSkip(n, "wrong");
  else if (what === "skip:nochat") ok = await s.markSkip(n, "nochat");
  refresh();
  return ok ? { ok: true } : { message: MOVED };
}

export async function sxUndo(id: number): Promise<ActionState> {
  await requireAdmin();
  const ok = await (await store()).undo(Number(id));
  refresh();
  return ok ? { ok: true, message: "Taken back." } : { message: "Nothing to take back." };
}

export async function sxSetCap(which: "dm" | "warm", n: number): Promise<ActionState> {
  await requireAdmin();
  const ok = await (await store()).setCap(which === "dm" ? "dm" : "warm", Number(n));
  refresh();
  return ok ? { ok: true } : { message: "Not allowed." };
}
