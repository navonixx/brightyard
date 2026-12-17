import "server-only";
import { bump } from "@/lib/leadengine/db";
import { getLead } from "@/lib/leadengine/leads";
import { checksKey, checksThisMonth, MONTHLY_CHECKS, verifyLead } from "@/lib/leadengine/verify";
import { isRecent, readSite } from "./site";
import { claimNext, drop, getSx, later, READY_AHEAD, readyCount, saveReady, saveTexts, type SxLead } from "./store";
import { chooseOffer, firstTexts, laterTexts, readFor } from "./texts";

/**
 * Everything the user used to do by hand, done before a business is shown: read their website, see
 * that they are active this year, drop chains and closed ones, pick what to offer, write the message.
 */
const PARALLEL = 4;
/** Counts the messages written, so the sentences take turns. */
const TURN = "sxTurn";

export type Prepared = { ready: number; want: number; left: boolean; error?: string };

async function prepareOne(x: SxLead): Promise<void> {
  const lead = await getLead(x.lead_id);
  if (!lead?.website) return drop(x.lead_id, "no website");
  const site = await readSite(lead.website);
  if (!site.ok && !site.blocked) return drop(x.lead_id, site.why);

  // Proof of life: their own website first, because that is free. Google only when it says nothing.
  let proof = site.ok && isRecent(site.changed) ? `Website updated ${month(site.changed!)}` : null;
  if (!proof) {
    if ((await checksThisMonth()) >= MONTHLY_CHECKS) return later(x.lead_id, nextMonth());
    await bump(checksKey());
    const g = await verifyLead(lead);
    if (!g.ok) return drop(x.lead_id, g.why);
    proof = `Google review this year`;
  }

  const offer = chooseOffer(x.lead_id, (lead.pain_signals ?? []).map((p) => p.key), x.version);
  const read = site.ok && site.text.length > 200 ? await readFor({ name: lead.name, niche: x.niche, city: lead.city, site: site.text }) : ({ fit: true, found: null } as const);
  if (!read.fit) return drop(x.lead_id, read.why);
  const first = firstTexts(offer, x.niche, read.found, await bump(TURN));
  await saveReady(x.lead_id, { offer, hook: read.found?.thing, who: read.found?.who, proof, readyAt: new Date().toISOString() }, { ...first, ...laterTexts(offer) }, x.version + 1);
}

const month = (d: Date) => d.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
const nextMonth = () => {
  const d = new Date();
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1, 1));
};

/** One round: gets up to four more businesses ready. The page calls it again until enough are. */
export async function prepareRound(niches: readonly string[], cap: number): Promise<Prepared> {
  const want = cap + READY_AHEAD;
  const have = await readyCount(niches);
  if (have >= want) return { ready: have, want, left: true };
  const batch = await claimNext(niches, PARALLEL);
  let error: string | undefined;
  await Promise.all(
    batch.map((x) =>
      Promise.race([prepareOne(x), new Promise<never>((_, no) => setTimeout(() => no(new Error("It took too long.")), 50_000))]).catch((e) => {
        console.error("social clients: preparing failed", x.lead_id, e);
        error = e instanceof Error ? e.message : "Something went wrong.";
      }),
    ),
  );
  return { ready: await readyCount(niches), want, left: batch.length > 0, error };
}

/** Another message for the same business, with the next thing to offer. Same facts, so it takes no time. */
export async function rewrite(id: number): Promise<{ ok: boolean; message: string }> {
  const [x, lead] = await Promise.all([getSx(id), getLead(id)]);
  if (!x || !lead || x.stage !== "new") return { ok: false, message: "This message can't be changed any more." };
  const offer = chooseOffer(id, (lead.pain_signals ?? []).map((p) => p.key), x.version);
  const found = x.post.hook && x.post.who ? { thing: x.post.hook, who: x.post.who } : null;
  await saveTexts(id, { ...x.post, offer }, { ...firstTexts(offer, x.niche, found, await bump(TURN)), ...laterTexts(offer) }, x.version + 1);
  return { ok: true, message: "New message written." };
}
