import "server-only";
import { z } from "zod";
import { aiEnabled, parse } from "@/lib/ai";
import { senderFirstName, STUDIO } from "@/lib/brand";
import { shortBusinessName as shortName } from "@/lib/business-name";
import { getLead as getMainLead, getSettings, type AppSettings } from "@/lib/data";
import { one, q } from "./db";
import { previewFor, segmentOf } from "./hot";
import type { Lead } from "./leads";
import { nicheLabel } from "./niches";

/**
 * Everything we say to one lead, written together so it reads like one person:
 *   email + DM (no link: strangers' links look like scams, and Instagram hides them),
 *   a light follow-up for each, and the answer with the link once they say yes.
 */
export type Pitch = { subject: string; email: string; dm: string; followEmail: string; followDm: string; yes: string };

export type SavedPitch = Pitch & { at: string | null; built: boolean; source: string };

const LINK = "{link}";

const PitchSchema = z.object({
  subject: z.string().describe("Email subject, lowercase, 2 to 5 words"),
  email: z.string().describe("First email body, plain text, no greeting-only lines, no signature"),
  dm: z.string().describe("First Facebook or Instagram message"),
  followEmail: z.string().describe("Second email, a few days later"),
  followDm: z.string().describe("Last message, about a week later"),
  yes: z.string().describe(`Answer once they say yes. Contains ${LINK} alone on its own line`),
});

const SYSTEM = `You write short notes that one web designer sends by hand to the owners of small businesses in the United States. The owners are busy, get pitched every day, and spot a template or AI text at once. A note only works if it sounds like a real person typed it on a phone after actually looking at this business.

WHO IS WHO. The SENDER writes as "I". The RECIPIENT is the owner. Never greet the sender's own name. Greet by name only when a RECIPIENT name is given. Otherwise "Hi," or "Hey," or "Hi there,".

THE FIRST NOTE (email and dm). Its only job is to get a "sure". In natural words:
1. One small true thing that shows you looked at this business.
2. The one situation you are given, in plain kind words.
3. One easy yes or no question.
No link, no price, no "free website" pitch, no list of what you do. The dm is shorter than the email and is not a copy of it.

THE TWO SITUATIONS
- NO WEBSITE: you looked for their website and could not find one. You have NOT made anything yet, so never say or hint that you did. Ask whether you can put a homepage together for them to look at. It costs nothing to look.
- WEAK WEBSITE: you visited their site and one thing made it hard to use. If BUILT is yes, you already redid their homepage and ask if you can send it over. If BUILT is no, you have NOT made anything: ask if you can show them how it could look.

followEmail and followDm: one or two relaxed sentences. No guilt, no "just following up". Say something new and small, or make it easy to say no.

yes: they said yes and now get the link. Start with a short thanks, then ${LINK} alone on its own line, then say it works on a phone too, that they should say what's off, and that if they want to keep it they decide what it's worth. Say that last part your own way. No prices.

LENGTH. email 40 to 75 words. dm 25 to 50 words. followEmail 15 to 35. followDm 12 to 28. yes 30 to 60.

STYLE
- Plain American English, the way a friendly tradesperson texts. Short sentences. Contractions.
- Blank line between paragraphs.
- No exclamation marks, emoji, hashtags, bullet points, semicolons or dashes used as punctuation.
- No flattery ("love what you do"). No pressure. No promises about more customers or Google rankings.
- Call the business what people call it out loud: use the SHORT NAME.
- Truth only. Use only the facts given. Do not claim to be local, to be a customer, or to have talked to anyone. Never mention error codes or technical words (SEO, HTTPS, tracking, footer, load time).
- Never use: hope this finds you, came across, stumbled upon, reach out, reaching out, touch base, circle back, circling back, following up, quick question, checking in, bumping, online presence, digital, elevate, enhance, boost, leverage, seamless, stunning, sleek, modern, game changer, next level, unlock, transform, cutting edge, solution, tailored, robust, passionate, I noticed, wanted to, got buried, take a look at what.
- Never describe their own business back to them ("X is a roofing company in Y"). When the name is a person's name, just say "you".
- "Mock up" is fine for something not made yet. Never say "it" about a business or a person.
- Do not open like any of the RECENT OPENINGS.

EXAMPLES OF THE RIGHT SOUND. Copy the sound, never the sentences.

NO WEBSITE, a plumber with reviews:
email: Hi,

Tried to find a website for Baxter Plumbing and came up empty. 61 people took the time to review you on Google, so I figured there had to be one.

I build sites for plumbers. Mind if I mock up a homepage for you? You look at it, and if it's not your thing, no harm done.
dm: Hi, does Baxter Plumbing have a website? I looked and only found this page. I build them for plumbers and could mock one up for you to see. Okay with you?
followEmail: Hi,

Still glad to mock up that homepage. And if you get all the work you need from word of mouth, I get it, just say so.
followDm: Last one from me. If you ever want to see what a Baxter Plumbing site could look like, I'm here.

WEAK WEBSITE, BUILT no, a roofer:
email: Hi,

I opened the Summit Roofing site on my phone and had to pinch and zoom to read it. Most people checking a roofer are on their phone, so that stuck with me.

I make websites. Want me to show you how your homepage could look? No cost to look, and you can tell me it's not for you.
dm: Hi, I opened your site on my phone and had to zoom in a lot to read it. I make websites for roofers. Want me to show you how the homepage could look?

WEAK WEBSITE, BUILT yes, a law office:
email: Hi Dana,

I opened your site on my phone and had to pinch and zoom to read it. The free first visit is a nice touch, it's just hard to find.

So I redid the homepage to see if it could read easier. Can I send it to you?
dm: Hi Dana, I opened your site on my phone and had to zoom in a lot. I redid the homepage so it reads easier. Want to see it?
followEmail: Hi Dana,

That homepage is still here if you'd like a look. If you're happy with the one you have, tell me and I'll leave you be.
followDm: Last one from me. The homepage is yours to look at any time, just say the word.
yes: Glad you want to see it. Here it is:

${LINK}

Try it on your phone too. Anything that's off, tell me and I'll change it. If you'd like to keep it, you name the price.`;

/** Different ways in, so twenty notes in a day don't share a skeleton. */
const ANGLES = [
  "Start with what they do and where, as a plain observation.",
  "Start with what a customer in their city would see when looking them up on a phone.",
  "Start with the situation itself in one short sentence, then say why you are writing.",
  "Start with a short real question about how new customers find them today.",
  "Start by saying what you do in five words or fewer, then get to them.",
];

const BANNED =
  /hope this finds|came across|stumbled upon|reach(ing)? out|touch base|circl(e|ing) back|following up|quick question|checking in|bumping|online presence|\bdigital\b|elevate|enhance|\bboost|leverage|seamless|stunning|sleek|\bmodern\b|game.?changer|next level|unlock|transform|cutting.edge|\bsolutions?\b|tailored|robust|passionate|delve|wanted to|\bi noticed\b|got buried|\bjust (leaving|sending|dropping|thought)|thought i'd/i;

/** Stable pseudo-random pick. */
function pick<T>(list: T[], key: string): T {
  let h = 2166136261;
  for (const ch of key) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return list[(h >>> 0) % list.length];
}

/** Takes out the giveaways that slip through anyway. */
export function humanize(text: string) {
  return text
    .replace(/\s*[—–]\s*/g, ", ")
    .replace(/(\w) - (\w)/g, "$1, $2")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/…/g, "...")
    .replace(/!/g, ".")
    .replace(/;/g, ",")
    .replace(/,\s*,/g, ",")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** The one thing to say about their site, as the owner would see it. */
const SEEN: Record<string, string> = {
  not_mobile: "it was hard to read on my phone",
  no_https: "my browser put a \"Not secure\" warning on it",
  stale: "it still shows an old year at the bottom, so people may wonder if you're open",
  missed_leads: "there was only a phone number, so nobody can send you a message after hours",
  no_booking: "there was no way to book online",
  slow: "it took a long while to open",
  thin: "it doesn't say much about what you do",
  no_tap_call: "I couldn't tap the phone number to call",
};

const ISSUES: [RegExp, string][] = [
  [/not built for phones/i, SEEN.not_mobile],
  [/no https/i, SEEN.no_https],
  [/footer still/i, SEEN.stale],
  [/no clear call to action/i, "I had to look around to find how to ask for a quote"],
  [/very little information/i, SEEN.thin],
  [/only a single page/i, "everything sits on one page, so it's hard to find one service"],
  [/tap-to-call/i, SEEN.no_tap_call],
];

export function mainProblem(lead: Lead): string | null {
  for (const p of lead.pain_signals ?? []) {
    if (p.key === "site_broken") {
      if (/parked/i.test(p.label)) return "the web address on your listing doesn't go to a real website";
      if (/\((404|410)\)/.test(p.label)) return "the page wouldn't open for me";
      continue; // other errors are often a firewall that only blocks our checker
    }
    if (["not_mobile", "no_https", "stale"].includes(p.key)) return SEEN[p.key];
  }
  // Business Finder read the same site and wrote down what it saw in words.
  const issues = (lead.extra?.siteIssues as string[] | undefined) ?? [];
  for (const [re, said] of ISSUES) if (issues.some((i) => re.test(i))) return said;
  const other = (lead.pain_signals ?? []).find((p) => SEEN[p.key]);
  return other ? SEEN[other.key] : null;
}

type Main = Awaited<ReturnType<typeof getMainLead>>;

function recipientName(lead: Lead, main: Main) {
  const person = main?.ownerName?.trim() || (lead.extra?.people as string[] | undefined)?.[0]?.trim();
  return person ? person.split(/\s+/)[0] : null;
}

const noteLine = (notes: string | null | undefined, label: string) => notes?.match(new RegExp(`${label}:\\s*(.+)`))?.[1]?.trim() ?? null;

function facts(lead: Lead, main: Main, built: boolean) {
  const loved = lead.rating != null && (lead.review_count ?? 0) >= 10 && lead.rating >= 4.3;
  const hook = noteLine(main?.notes, "Hook");
  const seg = segmentOf(lead);
  const problem = mainProblem(lead);
  return [
    `SITUATION: ${seg === "nosite" ? "NO WEBSITE" : "WEAK WEBSITE"}`,
    `BUILT: ${seg === "weak" && built ? "yes" : "no"}`,
    seg === "weak" ? (problem ? `What you saw on their site: ${problem}` : "What you saw on their site: nothing broken. Do NOT claim a problem. Say only that you have an idea for their homepage.") : null,
    `SHORT NAME: ${shortName(lead.name)}`,
    `What they do: ${nicheLabel(lead.niche)}`,
    lead.city ? `City: ${lead.city}${lead.state ? `, ${lead.state}` : ""}` : null,
    loved ? `Google reviews: ${lead.rating} stars from ${lead.review_count} reviews` : null,
    seg === "nosite" && lead.socials?.facebook ? "They do have a Facebook page (you are fine to mention it)." : null,
    hook ? `Something particular on their site: ${hook}` : null,
    lead.extra?.about ? `About them: ${String(lead.extra.about).slice(0, 250)}` : null,
  ]
    .filter(Boolean)
    .join("\n");
}

const TRADE_WORD: Record<string, string> = {
  remodeling: "contractors", roofing: "roofers", plumbing: "plumbers", electrician: "electricians", hvac: "heating and air companies", landscaping: "landscapers",
  painting: "painters", pool: "pool companies", flooring: "flooring companies", fencing: "fence companies", concrete: "concrete crews", cleaning: "cleaning companies",
  auto_repair: "auto shops", auto_dealer: "car dealers", lawyer: "law firms", dentist: "dental offices", salon: "salons", spa: "spas", restaurant: "restaurants",
  gym: "gyms", insurance: "insurance agents", real_estate: "real estate offices", senior_care: "care companies",
};

/** Used when AI is off, and by the batch email page: still specific, still honest. */
export function templatePitch(lead: Lead, built: boolean): Pitch {
  const name = shortName(lead.name);
  const where = lead.city ? ` in ${lead.city}` : "";
  const who = TRADE_WORD[lead.niche ?? ""] ?? "small businesses";
  const loved = lead.rating != null && (lead.review_count ?? 0) >= 10 && lead.rating >= 4.3;
  const yes = `Thanks for saying yes. Here it is:\n\n${LINK}\n\nIt works on a phone too. Tell me what's off and I'll change it. If you want to keep it, you decide what it's worth and I'll put it on your own web address.`;
  if (segmentOf(lead) === "nosite") {
    const open = loved
      ? `${name} has ${lead.review_count} Google reviews, but I couldn't find a website for you.`
      : lead.socials?.facebook
        ? `I looked up ${name}${where} and found your Facebook page, but no website.`
        : `I looked up ${name}${where} and couldn't find a website.`;
    return {
      subject: `${name} website`,
      email: `Hi,\n\n${open} People who search on Google may not find you at all.\n\nI make websites for ${who}. I could put a homepage together so you can see what yours might look like. It costs nothing to look.\n\nShould I?`,
      dm: `Hi, ${open} I make websites for ${who}. Okay if I put a homepage together for you to look at? No cost to look.`,
      followEmail: `Hi,\n\nStill happy to make that homepage for ${name}. A yes or a no is fine either way.`,
      followDm: `Hi again. If a website isn't on your list right now, no problem at all. The offer stands if that changes.`,
      yes,
    };
  }
  const found = mainProblem(lead);
  const saw = found ?? "had an idea for the homepage";
  const ask = built ? "So I redid the homepage to see how it could look.\n\nOkay if I send it over?" : "I make websites, and I could show you how it might look instead.\n\nWant me to?";
  return {
    subject: `${name} website`,
    email: `Hi,\n\nI was on the ${name} website and ${saw}.\n\n${ask}`,
    dm: `Hi, I was on your website and ${saw}. ${built ? "I redid the homepage to see how it could look. Okay if I send it over?" : "I make websites and could show you how it might look. Want me to?"}`,
    followEmail: built ? `Hi,\n\nThe new homepage for ${name} is still here if you'd like to see it. If not, no worries.` : `Hi,\n\nHappy to show you an idea for the ${name} website whenever it suits. If not, no worries.`,
    followDm: `Hi again. No problem if the timing's off. I'll leave it with you.`,
    yes,
  };
}

function problemsIn(p: Pitch, me: string, built: boolean): string[] {
  const out: string[] = [];
  const firsts = `${p.email}\n${p.dm}\n${p.followEmail}\n${p.followDm}`;
  const all = `${p.subject}\n${firsts}\n${p.yes}`;
  const hit = all.match(BANNED);
  if (hit) out.push(`the phrase "${hit[0]}" is banned`);
  if (/https?:|www\.|\{link\}/i.test(firsts)) out.push("only the yes note may contain a link");
  if (!p.yes.includes(LINK)) out.push(`the yes note must contain ${LINK} on its own line`);
  if (/!/.test(all)) out.push("no exclamation marks");
  const greet = new RegExp(`^\\s*(hi|hey|hello)\\s+${me.replace(/[^A-Za-z]/g, "")}\\b`, "i");
  if (me && [p.email, p.dm, p.followEmail, p.followDm, p.yes].some((t) => greet.test(t))) out.push(`${me} is the sender, never greet that name`);
  const claims = /\b(i|we)('ve| have)?\s+(already\s+)?(made|built|redid|redesigned|put together|created|rebuilt)\b/i;
  if (!built && claims.test(firsts)) out.push("nothing has been built yet, so never say you made, built or redid anything");
  if (!p.email.includes("?") || !p.dm.includes("?")) out.push("the email and the dm must each end with one question");
  if (p.email.split(/\s+/).length > 95) out.push("the email is too long");
  if (p.dm.split(/\s+/).length > 65) out.push("the dm is too long");
  return out;
}

/** Writes the whole set. No database writes. */
export async function composePitch(input: { lead: Lead; main: Main; built: boolean; me: string; version: number; openings: string[] }): Promise<Pitch & { source: "ai" | "template" }> {
  const { lead, main, me, version, openings } = input;
  const built = input.built && segmentOf(lead) === "weak";
  const clean = (p: Pitch): Pitch => ({
    subject: humanize(p.subject).replace(/\.$/, "").slice(0, 80),
    email: humanize(p.email),
    dm: humanize(p.dm),
    followEmail: humanize(p.followEmail),
    followDm: humanize(p.followDm),
    yes: humanize(p.yes).replace(/[ \t]*\n*[ \t]*\{link\}[.,]?[ \t]*\n*/g, `\n\n${LINK}\n\n`).trim(),
  });
  if (aiEnabled()) {
    const prompt = `SENDER: ${me}
RECIPIENT name: ${recipientName(lead, main) ?? "unknown, so no name in the greeting"}

${facts(lead, main, built)}

ANGLE for the first note: ${pick(ANGLES, `${lead.id}:${version}`)}
${openings.length ? `\nRECENT OPENINGS (start differently):\n${openings.map((o) => `- ${o}`).join("\n")}` : ""}`;
    try {
      const first = await parse(PitchSchema, "outreach_notes", SYSTEM, prompt, [], "medium");
      let best = first ? clean(first) : null;
      let broken = best ? problemsIn(best, me, built) : [];
      if (best && broken.length) {
        const again = await parse(PitchSchema, "outreach_notes", SYSTEM, `${prompt}\n\nYour last version broke these rules. Write all six again without them:\n${broken.map((b) => `- ${b}`).join("\n")}`, [], "medium");
        const next = again ? clean(again) : null;
        const left = next ? problemsIn(next, me, built) : broken;
        if (next && left.length < broken.length) {
          best = next;
          broken = left;
        }
      }
      // A false claim or a missing link is worse than a plain template.
      if (best && !broken.some((b) => /nothing has been built|only the yes note|must contain/.test(b))) {
        // One stiff line doesn't cost the whole set: that message alone falls back to ours.
        const spare = clean(templatePitch(lead, built));
        const keys = Object.keys(spare) as (keyof Pitch)[];
        const mended = Object.fromEntries(keys.map((k) => [k, !best[k].trim() || BANNED.test(best[k]) ? spare[k] : best[k]])) as Pitch;
        return { ...mended, source: "ai" };
      }
    } catch (e) {
      console.error("composePitch failed", e);
    }
  }
  return { ...clean(templatePitch(lead, built)), source: "template" };
}

/** Writes (or rewrites) every message for a lead and saves it on the lead. */
export async function writePitch(id: number): Promise<{ ok: boolean; message: string }> {
  const lead = await one<Lead>("SELECT * FROM le_leads WHERE id = $1", [id]);
  if (!lead) return { ok: false, message: "Lead not found." };
  const preview = await previewFor(lead);
  const settings = await getSettings();
  const me = senderFirstName(settings.senderName);
  const version = Number(lead.extra?.pitchVersion ?? 0) + 1;
  const recent = await q<{ t: string | null }>(
    `SELECT extra->'pitch'->>'dm' AS t FROM le_leads WHERE extra ? 'pitch' AND id <> $1 ORDER BY extra->>'pitchAt' DESC LIMIT 8`,
    [lead.id],
  );
  const openings = recent.map((r) => (r.t ?? "").replace(/^\s*(hi|hey|hello)( there)?[,.]?\s*/i, "").split(/(?<=[.?])\s/)[0]).filter(Boolean);
  const p = await composePitch({ lead, main: preview?.main, built: Boolean(preview), me, version, openings });
  await savePitch(id, p, { built: Boolean(preview), source: p.source, version });
  return { ok: true, message: p.source === "ai" ? "Messages written. Read them once before sending." : "Used a ready-made version (AI is off). Read it before sending." };
}

export async function savePitch(id: number, p: Pitch, meta: { built: boolean; source: string; version: number }) {
  await q(
    `UPDATE le_leads SET updated_at = now(), extra = extra || jsonb_build_object(
       'pitch', jsonb_build_object('subject', $2::text, 'email', $3::text, 'dm', $4::text, 'followEmail', $5::text, 'followDm', $6::text, 'yes', $7::text),
       'pitchAt', now(), 'pitchBuilt', $8::boolean, 'pitchSource', $9::text, 'pitchVersion', $10::int)
     WHERE id = $1`,
    [id, p.subject, p.email, p.dm, p.followEmail, p.followDm, p.yes, meta.built, meta.source, meta.version],
  );
}

export function readPitch(lead: Lead): SavedPitch | null {
  const p = lead.extra?.pitch as Partial<Pitch> | undefined;
  if (!p?.email || !p.dm) return null;
  return {
    subject: p.subject ?? "",
    email: p.email,
    dm: p.dm,
    followEmail: p.followEmail ?? "",
    followDm: p.followDm ?? "",
    yes: p.yes ?? "",
    at: lead.extra.pitchAt ? String(lead.extra.pitchAt) : null,
    built: Boolean(lead.extra.pitchBuilt),
    source: String(lead.extra.pitchSource ?? ""),
  };
}

/** Name, studio, postal address and a way to say stop: required on every US commercial email. */
export function emailFooter(settings: Pick<AppSettings, "senderName" | "businessAddress">): string {
  return ["", senderFirstName(settings.senderName), STUDIO.name, "", settings.businessAddress, "If you'd rather not hear from me, just reply \"no\"."].join("\n");
}

/** A ready first email for the batch page. */
export function batchEmail(lead: Lead, settings: Pick<AppSettings, "senderName" | "businessAddress">): { subject: string; body: string } {
  const saved = readPitch(lead);
  const p = saved ?? humanizeTemplate(lead);
  return { subject: p.subject, body: `${p.email}\n${emailFooter(settings)}` };
}

const humanizeTemplate = (lead: Lead) => {
  const t = templatePitch(lead, false);
  return { ...t, email: humanize(t.email) };
};

/** The email follow-up for a lead (step 2 is the last one). */
export function followEmail(lead: Lead, step: 1 | 2, settings: Pick<AppSettings, "senderName" | "businessAddress">): { subject: string; body: string } {
  const p = readPitch(lead) ?? humanizeTemplate(lead);
  const text = step === 1 ? p.followEmail : `Hi,\n\nLast note from me about the ${shortName(lead.name)} website. If it's ever on your list, you have my email.`;
  return { subject: `Re: ${String(lead.extra?.subject ?? p.subject).replace(/^re:\s*/i, "")}`, body: `${text}\n${emailFooter(settings)}` };
}
