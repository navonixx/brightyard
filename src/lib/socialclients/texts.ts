import "server-only";
import { z } from "zod";
import { aiEnabled, parse } from "@/lib/ai";
import { senderFirstName } from "@/lib/brand";
import { shortBusinessName } from "@/lib/business-name";
import { getSettings } from "@/lib/data";
import { nicheLabel } from "@/lib/leadengine/niches";
import { BANNED, humanize } from "@/lib/leadengine/pitch";
import { OFFERS, offerKey, POSTS, type OfferKey } from "./offers";
import { getSx, recentOpenings, saveTexts, type Post, type SxTexts } from "./store";

/**
 * The words for one business. Everything rests on the one thing the user saw on their page: we
 * never look at Instagram by machine, so the text may not claim more than the user typed.
 */
type First = { comment: string; dm: string; follow: string };

const Schema = z.object({
  comment: z.string().describe("Public comment under their post"),
  dm: z.string().describe("First private message, sent a day later"),
  follow: z.string().describe("One last message, a few days after that"),
});

const SYSTEM = `You write three very short Instagram texts that one person sends by hand to a small business in the United States. The owner gets pitched every day and spots AI text or a template at once. It only works if it sounds like a real person typing on a phone.

You are told what the SENDER saw on the business's page. That is all you know. You have not seen the post yourself.

comment: a public comment under that post. 4 to 14 words. Friendly and about the post only. It can be a remark or a small real question. Never sell, never say what the sender does, never mention a message.

dm: the first private message, a day later. 22 to 45 words, in this order:
1. The post, in a few words.
2. What the sender does, in one short plain sentence.
3. The free sample, as ONE yes or no question, with the fact that it costs nothing.

follow: the last message, a few days later. 12 to 28 words. Says it is about that post, the sample is still on offer, and that no is a fine answer. It must make sense on its own, since it may go to their Facebook page.

The post and the sample often have nothing to do with each other (a class post, and a logo). That is fine: say one, then the other. Never explain how they fit, never say the post made you think of the offer.

TRUTH
- Use only what you are given. Never add a detail about the post: no names, colors, numbers, weights, people or places that were not given.
- Never claim to be a customer, a member, local, or to have talked to them. Never say you already made something.
- Never promise more customers, bookings, sales or followers.
- Mention their ads only when ADS says yes.

STYLE
- Plain American English, contractions, short sentences.
- No exclamation marks, emoji, hashtags, links, semicolons or dashes as punctuation.
- No gushing: never amazing, awesome, love, loving, obsessed, incredible, fire, killer, vibe, energy.
- Never use: reach out, came across, stumbled upon, quick question, I noticed, wanted to, just checking, following up, content, engagement, brand, audience, scroll-stopping, elevate, boost, next level, solution, digital.
- Skip the stock remarks: solid, sharp, clean, really good. A plain "saw your ..." is better than a hollow compliment.
- End the follow text in your own words, like a person would: "if you're all set, just say so", "not a problem if you don't need it". Never "no is fine" or "no is totally fine".
- Do not name the business in the comment. In the dm you may, but you don't have to.
- Never open like any of the RECENT OPENINGS.

EXAMPLES OF THE RIGHT SOUND. Copy the sound, never the sentences.

Saw: deadlift clip. Offer: short video ads, sample "turn it into a 10 second ad for you".
comment: Good clip. Is that the morning class?
dm: Hey, that deadlift clip you posted was good. I make short video ads. Want me to turn it into a 10 second one for you? No charge, so you can see if it's any use.
follow: Hi, I wrote to you about that deadlift clip. I can still make the 10 second ad from it, free. If it's not for you, that's fine.

Saw: balayage result. ADS yes. Offer: ad images, sample "make you two ad images from it".
comment: That blend came out really clean.
dm: Hi, I saw you run ads, and that balayage result would make a good one. I make ad images. Can I make you two from it? Costs nothing, and you can tell me if they're not right.
follow: Hi, it's about the balayage result you posted. Still happy to make two ad images from it for free. And if you're all set, just say so.

Saw: new trainer post. Offer: websites, sample "mock up a new homepage for you".
comment: Nice to see who we'd be training with.
dm: Hey, saw the post about your new trainer. I build websites. Would you like me to mock up a new homepage for you? It's free to look at, and you can say no.
follow: Hi, I wrote to you after your new trainer post. The offer to mock up a homepage still stands, free. If you don't need one, no problem.

Saw: Saturday bootcamp post. Offer: logos, sample "draw you a cleaner version of your logo".
comment: Is this one open to anyone?
dm: Hi, saw your post about the Saturday bootcamp. I design logos, and I'd like to draw you a cleaner version of yours. It's free and you don't have to use it. Okay if I send you one?
follow: Hi, I wrote after your Saturday bootcamp post about drawing a cleaner version of your logo. Still free, and not a problem if you like the one you have.

Saw: class post. Offer: apps, sample "mock up how a booking app with your name on it could look".
comment: How long is this class?
dm: Hey, saw the class post on your page. I build small apps for businesses. Want me to mock up how a booking app with your name on it could look? No cost, it's just something to look at.
follow: Hi, it's about the booking app idea I sent you. I can still mock one up with your name on it for free. If it's not for you, just say so.`;

/** Different ways in, so ten messages in a day don't share a skeleton. */
const ANGLES = [
  "Start the dm with Hey, then the post.",
  "Start the dm with Hi, then the post.",
  "Start the dm with the post right away, no greeting word.",
  "Start the dm with Hi, then what the sender does, then the post.",
];

function pick<T>(list: readonly T[], key: string): T {
  let h = 2166136261;
  for (const ch of key) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return list[(h >>> 0) % list.length];
}

const cleanDetail = (s: string | undefined) =>
  (s ?? "")
    .replace(/[\r\n"“”<>{}]/g, " ")
    .replace(/https?:\S+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^(that|the|this|a|an|their|your)\s+/i, "")
    .replace(/[.!?,]+$/, "")
    .slice(0, 60);

/** "deadlift clip", or the everyday word for that kind of post. */
const nounFor = (post: Post) => cleanDetail(post.detail) || POSTS[post.kind ?? "photo"].noun;

/** Hand-written, for when the AI is off or breaks a rule twice. */
export function templateFirst(id: number, post: Post, offer: OfferKey, version: number): First {
  const d = nounFor(post);
  const o = OFFERS[offer];
  const key = `${id}:${version}`;
  const comments: Record<string, readonly string[]> = {
    video: ["Good clip, easy to follow.", "This one came out well.", "Nicely filmed, this one."],
    result: ["That came out really clean.", "Big difference. Nice work.", "Nice work on this one."],
    offer: ["Good offer. How long is it on for?", "Is this one still on?", "That's a fair deal."],
    event: ["Looks like a good one. Do you run it often?", "Hope it goes well.", "Is this one open to anyone?"],
    team: ["Nice to put faces to the place.", "Good to see who's behind it.", "Looks like a good team to work with."],
    photo: ["Nice shot of the place.", "Good photo, clear and simple.", "This is a nice one."],
  };
  const ads = post.ads === "yes";
  const dms = [
    `Hey, that ${d} was good. I ${o.make}. Want me to ${o.sample}? No charge, so you can see if it's any use.`,
    `Hi, I ${o.make} and saw that ${d} on your page. Can I ${o.sample}? It's free, and you can tell me if it's not right.`,
    ads ? `Hi, I saw you run ads. I ${o.make}, and that ${d} would work well as one. Want me to ${o.sample}? Costs nothing to look.` : `Hey, saw that ${d} on your page. I ${o.make}. Would you like me to ${o.sample}? Costs nothing to look.`,
  ];
  const follows = [
    `Hi, I wrote to you about that ${d}. Still happy to ${o.sample}, free. If it's not for you, that's fine.`,
    `Hi, it's about that ${d} on your page. I can still ${o.sample} for free. If you're all set, just say so.`,
  ];
  // "turn it into", "from it": with "that clip" already named, the sentence still reads right.
  return { comment: pick(comments[post.kind ?? "photo"], key), dm: pick(dms, key), follow: pick(follows, key) };
}

/** What comes after a reply. Fixed wording: these are promises, so no AI here. */
export function laterTexts(offer: OfferKey): Required<Pick<SxTexts, "yes" | "sample" | "monthly">> {
  const o = OFFERS[offer];
  const many = offer === "images" || offer === "ads" || offer === "advice";
  return {
    yes: `Great, I'll get it done and send it to you here. ${o.ask}`,
    sample: `Here ${many ? "they are" : "it is"}. Tell me what you'd change and I'll fix it.`,
    monthly: `Glad you like ${many ? "them" : "it"}. If you want, I can ${o.monthly}. Should I send you a price?`,
  };
}

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
const STOP = new Set(["the", "and", "for", "with", "your", "their", "that", "this", "post", "photo", "video", "new", "from", "about"]);
const GUSH = /\b(amazing|awesome|lov(e|es|ing)|obsessed|incredible|killer|vibes?|energy|engagement|audience|content|scroll.?stopping)\b/i;
const STIFF = /made me think|good fit|great fit|looked like a|caught my eye|stood out|perfect for|showcase|gave me an idea|class or event|result or before|no is (totally |also )?fine|say yes or no/i;
const FALSE = /\b(i|we)('ve| have)?\s+(already|just)?\s*(made|built|designed|created|put together|visited|tried|trained|been to|been coming)\b|\bmy (wife|husband|friend|sister|brother|daughter|son)\b|\b(more|new) (customers|clients|members|bookings|sales|followers)\b|as a (customer|client|member)/i;

function problems(t: First, post: Post): string[] {
  const out: string[] = [];
  const all = `${t.comment}\n${t.dm}\n${t.follow}`;
  const hit = all.match(BANNED) ?? all.match(GUSH) ?? all.match(STIFF);
  if (hit) out.push(`"${hit[0]}" is not allowed`);
  const lie = all.match(FALSE);
  if (lie) out.push(`"${lie[0]}" is a claim we can't make`);
  if (/https?:|www\.|\.com\b|#|@/i.test(all)) out.push("no links, tags or hashtags");
  if (/\p{Extended_Pictographic}/u.test(all)) out.push("no emoji");
  if (words(t.comment) < 3 || words(t.comment) > 18) out.push("the comment must be 4 to 14 words");
  if (/\b(i (make|build|design|work|help)|dm|message|ads?)\b/i.test(t.comment)) out.push("the comment must not sell anything or mention a message");
  if ((t.dm.match(/\?/g) ?? []).length !== 1) out.push("the dm needs exactly one question");
  if (words(t.dm) < 18 || words(t.dm) > 52) out.push("the dm must be 22 to 45 words");
  if (words(t.follow) > 34) out.push("the follow text is too long");
  if (!/\b(free|no charge|no cost|costs? (you )?nothing)\b/i.test(t.dm)) out.push("the dm must say the sample costs nothing");
  if (post.ads !== "yes" && /\b(you|you're|your)\b[^.?]{0,25}\b(run|running)\b[^.?]{0,15}\bads\b|\byour ads\b/i.test(t.dm) && offerKey(post.offer) !== "ads") out.push("do not mention their ads");
  const keys = cleanDetail(post.detail).toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 3 && !STOP.has(w));
  if (keys.length && !keys.some((k) => t.dm.toLowerCase().includes(k.slice(0, Math.max(4, k.length - 2))))) out.push("the dm must name the post they saw");
  return out;
}

const tidy = (t: First): First => ({ comment: humanize(t.comment), dm: humanize(t.dm).replace(/\s*\n+\s*/g, " "), follow: humanize(t.follow).replace(/\s*\n+\s*/g, " ") });

/** AI text, or null when it is off or broke a rule twice. No database. */
export async function composeFirst(x: { id: number; version: number; name: string; niche: string | null; city: string | null; post: Post; offer: OfferKey; me: string; openings: string[] }): Promise<First | null> {
  const { id, version, post, offer, openings } = x;
  const prompt = `SENDER: ${x.me}
BUSINESS: ${shortBusinessName(x.name)} (${nicheLabel(x.niche)}${x.city ? `, ${x.city}` : ""})
SAW: ${post.detail || `${POSTS[post.kind ?? "photo"].noun} (nothing more is known about it)`}
ADS: ${post.ads === "yes" ? "yes, they run ads right now" : "unknown, do not mention ads they run"}
THE SENDER: "I ${OFFERS[offer].make}"
THE FREE SAMPLE: "${OFFERS[offer].sample}"
ANGLE: ${pick(ANGLES, `${id}:${version}`)}
${openings.length ? `\nRECENT OPENINGS (start differently):\n${openings.map((o) => `- ${o}`).join("\n")}` : ""}`;
  try {
    const one = await parse(Schema, "social_texts", SYSTEM, prompt, [], "medium");
    let best = one ? tidy(one) : null;
    let broken = best ? problems(best, post) : ["nothing written"];
    if (best && broken.length) {
      const two = await parse(Schema, "social_texts", SYSTEM, `${prompt}\n\nYour last version broke these rules. Write all three again without them:\n${broken.map((b) => `- ${b}`).join("\n")}`, [], "medium");
      if (two) {
        best = tidy(two);
        broken = problems(best, post);
      }
    }
    return broken.length ? null : best;
  } catch (e) {
    console.error("social texts failed", e);
    return null;
  }
}

/** Writes the comment, the message and the follow-up for what the user saw, and saves them. */
export async function writeTexts(id: number, input: Post): Promise<{ ok: boolean; message: string; texts?: SxTexts }> {
  const lead = await getSx(id);
  if (!lead) return { ok: false, message: "This business is not on the list." };
  const offer = offerKey(input.offer);
  const kind = input.kind && input.kind in POSTS ? input.kind : "photo";
  const post: Post = { kind, detail: cleanDetail(input.detail), ads: input.ads === "yes" || input.ads === "no" ? input.ads : undefined, offer };
  const version = lead.version + 1;
  let first: First | null = null;

  if (aiEnabled()) {
    const me = senderFirstName((await getSettings()).senderName);
    first = await composeFirst({ id, version, name: lead.name, niche: lead.niche, city: lead.city, post, offer, me, openings: await recentOpenings(id) });
  }

  // A comment that is already posted stays as it was: it is the record of what they read.
  const keep = lead.warmed_at && lead.texts.comment ? { comment: lead.texts.comment } : {};
  const texts: SxTexts = { ...tidy(first ?? templateFirst(id, post, offer, version)), ...keep, ...laterTexts(offer) };
  await saveTexts(id, post, texts, version);
  return { ok: true, message: first ? "Written. Read it once before you send it." : "Ready-made text. Read it once before you send it.", texts };
}
