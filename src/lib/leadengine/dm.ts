import "server-only";
import { z } from "zod";
import { aiEnabled, parse } from "@/lib/ai";
import { previewBase } from "@/lib/brand";
import { getLead as getMainLead, getSettings } from "@/lib/data";
import { one, q } from "./db";
import { getLead, type Lead } from "./leads";
import { nicheLabel } from "./niches";

/**
 * Hot Leads: businesses that can pay, have a real problem online and can be reached on social
 * media. For each one we build a free website, then write a short direct message (DM) that the
 * owner reads on Facebook / Instagram / LinkedIn. Messages are sent by hand, never automatically.
 */

export const HOT_WHERE = `pay_score >= 30 AND pain_score >= 30 AND socials ?| array['facebook','instagram','linkedin'] AND status NOT IN ('lost','skip')`;

export const STAGES = {
  todo: { label: "To do", where: `extra->>'dmSentAt' IS NULL AND status NOT IN ('replied','won')` },
  ready: { label: "Website ready", where: `extra->>'dmSentAt' IS NULL AND extra ? 'dm' AND status NOT IN ('replied','won')` },
  sent: { label: "Message sent", where: `extra->>'dmSentAt' IS NOT NULL AND status NOT IN ('replied','won')` },
  nudge: {
    label: "Follow-up due",
    where: `extra->>'dmSentAt' IS NOT NULL AND extra->>'dmFollowAt' IS NULL AND (extra->>'dmSentAt')::timestamptz <= now() - interval '3 days' AND status NOT IN ('replied','won')`,
  },
  replied: { label: "Replied / won", where: `status IN ('replied','won')` },
  all: { label: "All", where: `TRUE` },
} as const;
export type Stage = keyof typeof STAGES;

export type HotFilter = { stage?: string; platform?: string; state?: string; q?: string; page?: number };
export const HOT_PAGE = 50;

export async function listHot(f: HotFilter) {
  const params: unknown[] = [];
  const parts = [HOT_WHERE];
  const stage = (f.stage && f.stage in STAGES ? f.stage : "todo") as Stage;
  parts.push(STAGES[stage].where);
  if (f.platform && ["facebook", "instagram", "linkedin"].includes(f.platform)) parts.push(`socials ? '${f.platform}'`);
  if (f.state && /^[A-Z]{2}$/.test(f.state)) {
    params.push(f.state);
    parts.push(`state = $${params.length}`);
  }
  if (f.q?.trim()) {
    params.push(`%${f.q.trim()}%`);
    parts.push(`(name ILIKE $${params.length} OR city ILIKE $${params.length})`);
  }
  const where = parts.join(" AND ");
  const page = Math.max(1, f.page ?? 1);
  const [rows, total] = await Promise.all([
    q<Lead>(
      `SELECT * FROM le_leads WHERE ${where}
       ORDER BY ${stage === "sent" || stage === "nudge" ? "(extra->>'dmSentAt')::timestamptz DESC" : "(lead_id IS NOT NULL) DESC, (pay_score + pain_score) DESC, id DESC"}
       LIMIT ${HOT_PAGE} OFFSET ${(page - 1) * HOT_PAGE}`,
      params,
    ),
    one<{ n: number }>(`SELECT count(*)::int n FROM le_leads WHERE ${where}`, params),
  ]);
  return { rows, total: Number(total?.n ?? 0), page, stage };
}

export async function hotCounts(): Promise<Record<Stage, number>> {
  const cols = (Object.keys(STAGES) as Stage[]).map((k) => `count(*) FILTER (WHERE ${STAGES[k].where})::int AS ${k}`).join(", ");
  const r = await one<Record<Stage, number>>(`SELECT ${cols} FROM le_leads WHERE ${HOT_WHERE}`);
  return { todo: 0, ready: 0, sent: 0, nudge: 0, replied: 0, all: 0, ...(r ?? {}) };
}

export const stageOf = (l: Lead): Stage => {
  if (["replied", "won"].includes(l.status)) return "replied";
  const sent = l.extra?.dmSentAt ? new Date(String(l.extra.dmSentAt)).getTime() : 0;
  if (sent) return !l.extra?.dmFollowAt && Date.now() - sent >= 3 * 86_400_000 ? "nudge" : "sent";
  return l.extra?.dm ? "ready" : "todo";
};

// ── Links ──────────────────────────────────────────────────────────────

/**
 * The preview link that goes inside the message. The dev server runs on localhost/LAN, but it
 * shares the live database, so the same /p/<token> page works on the public site.
 */
export const publicSiteUrl = previewBase;

export async function previewFor(lead: Lead) {
  if (!lead.lead_id) return null;
  const main = await getMainLead(lead.lead_id);
  if (!main?.sample) return null;
  return { main, url: `${publicSiteUrl()}/p/${main.token}` };
}

/** "Message" links that open the chat directly (m.me for Facebook pages, ig.me for Instagram). */
export function socialLinks(socials: Record<string, string>) {
  const out: { key: string; label: string; page: string; chat: string | null }[] = [];
  const fb = socials.facebook;
  if (fb) {
    let handle: string | null = null;
    try {
      const u = new URL(fb);
      handle = u.searchParams.get("id") ?? u.pathname.split("/").filter(Boolean).filter((p) => !["pages", "pg", "people"].includes(p)).pop() ?? null;
      if (handle && !/^[A-Za-z0-9.\-_]+$/.test(handle)) handle = null;
    } catch {
      /* keep the page link only */
    }
    out.push({ key: "facebook", label: "Facebook", page: fb, chat: handle ? `https://m.me/${handle}` : null });
  }
  const ig = socials.instagram;
  if (ig) {
    const handle = ig.match(/instagram\.com\/([A-Za-z0-9._]+)/i)?.[1];
    out.push({ key: "instagram", label: "Instagram", page: ig, chat: handle ? `https://ig.me/m/${handle}` : null });
  }
  if (socials.linkedin) out.push({ key: "linkedin", label: "LinkedIn", page: socials.linkedin, chat: null });
  return out;
}

// ── Writing the message ────────────────────────────────────────────────

const DmSchema = z.object({
  message: z.string().describe("The first direct message, plain text, with the preview link on its own line"),
  followUp: z.string().describe("A short nudge sent 3 days later in the same chat if they have not answered"),
});

/** Different ways in, so 50 messages in a day don't share one skeleton. */
const ANGLES = [
  "Open with one specific, true detail about their business (what they do, a phrase from their site, how long they've been around, their reviews), then get to the website.",
  "Open by saying plainly what you did: you made a new homepage for them. Then one line on why.",
  "Open with what a customer sees: someone in their city looking them up on a phone and what they run into. Keep it kind.",
  "Open with a short, natural question about how they get customers or bookings, that the facts make relevant. Then explain the website.",
  "Open with the one problem you noticed, said gently in one sentence, then say you built a version that fixes it.",
  "Open with their good reviews or rating if they have them (otherwise their trade and city), and contrast that with what their website shows.",
];

/** How the message ends. Picked per message so endings don't repeat. */
const CLOSERS = [
  "ask if they'd like you to keep the page up for them",
  "ask whether it's close to what they'd want, or what they'd change",
  "ask if it's worth finishing for them",
  "ask who looks after their website, them or someone else",
  "ask if they'd want you to put their real photos in",
  "ask what they think of it, in a casual way",
  "ask if you should send a couple of changes, or leave it as is",
];

/** The pay-what-it's-worth deal, said a different way each time (the model rewrites it in its own words). */
const DEALS = [
  "looking costs nothing, and if they want it, they pick the price",
  "no charge to see it, and if they keep it they pay what they think it's worth",
  "it's theirs to look at for free, and if it's useful they decide what to pay",
  "nothing upfront, they only pay what it's worth to them if they want it live",
];

const SYSTEM = `You write short direct messages that a web designer sends by hand to small business owners in the United States on Facebook Messenger, Instagram or LinkedIn. Before writing, the designer already built a new homepage for the business, and the message shares the link.

The owners are busy, get pitched constantly and can smell a template or AI text instantly. The message only works if it reads like one real person typed it after actually looking at their business.

WHO IS WHO: the SENDER is the designer, writing in first person ("I"). The RECIPIENT is the business owner. Never greet the sender's name. Only greet a person by name if the request gives a RECIPIENT name; otherwise greet with "Hi," or "Hi there," or "Hey," and nothing else. Never "Hi <business name> team".

BUSINESS NAME: call the business the way a person would say it out loud. Use the short name given, drop LLC, Inc, Co, DDS-style suffixes and SEO junk ("Used Cars Dealership in Birmingham Al"). For a dentist or doctor named in the business, "Dr. <last name>'s office" is fine.

What the message contains, in natural words, in whatever order the ANGLE suggests:
- The opening that follows the ANGLE. It must include at least one detail only true for this business.
- The ONE problem given in the request, in plain kind words a non-technical owner understands ("hard to use on a phone", "there's no way to book or message you after hours", "I couldn't find a website, just your Facebook page"). Mention only that one problem. Never "outdated", "bad", "terrible", "broken", never error codes or technical words (SEO, HTTPS, tracking, meta, footer, load time numbers).
- That I made them a new version. Mention at most ONE thing about the new page, the one that fixes their problem, never a list of features. Then the link exactly once, alone on its own line with a blank line before and after it.
- The DEAL, in your own words, close to the meaning given. Never copy it word for word. No prices.
- Who I am, very short: my first name and that I make websites for small businesses (or "for local businesses", or for their kind of business).
- The ending: one easy question following the CLOSER given. Never ask for a call or meeting.

Style:
- 45 to 80 words. 2 to 4 short paragraphs separated by blank lines. Short sentences, a few very short. Contractions (I'm, it's, you'd).
- Plain American English. Friendly and professional, like a respectful local tradesperson. Not salesy, not cute, no flattery.
- No exclamation marks. No emoji. No hashtags. No bullet points. No dashes of any kind. No semicolons.
- Never use: hope this finds you, I came across, I stumbled upon, reaching out, reach out, touch base, circling back, circle back, following up, quick question, just checking in, bumping this, online presence, digital, elevate, enhance, boost, leverage, seamless, stunning, sleek, modern, game changer, next level, unlock, transform, revolutionize, cutting edge, solution, tailored, robust, passionate, delve, I wanted to, just wanted to, I noticed, I took a look, sending this back up, in case it got buried, busy season, front and center, costs nothing to look at, whatever you feel it's worth, Is this close to what you had in mind.
- Truth only: use only the facts provided. Don't claim to be local, a customer, or to have talked to anyone. Don't invent anything about their site or the new page. Only mention features of the new page that are listed in the facts.
- It must not start like any of the recent openings listed in the request.

The follow up: sent 3 days later in the same chat if they didn't answer. One or two sentences, 15 to 30 words. Same greeting rules. Relaxed, no guilt, no "just following up". It can mention one real thing from the new page's facts, or that you're happy to change anything. Don't repeat the first message's question. Don't ask if they saw it. No link.`;

/** Labels that are real for the owner (others are technical, or may only mean the site blocks bots). */
function mainProblem(lead: Lead) {
  const pains = (lead.pain_signals ?? []).filter((p) => {
    if (p.key === "site_unreachable") return false;
    // An HTTP error other than "not found" is often a firewall blocking our checker, not a broken site.
    if (p.key === "site_broken" && /\((?!404|410)\d{3}\)/.test(p.label)) return false;
    return !["no_tracking", "no_seo", "cheap_template", "no_https"].includes(p.key);
  });
  const plain: Record<string, string> = {
    no_website: "I couldn't find a website for them at all",
    facebook_only: "they only have a Facebook page, no website, so they barely show up when people search on Google",
    site_broken: /parked/i.test(pains.find((p) => p.key === "site_broken")?.label ?? "") ? "the web address on their listing doesn't show a real website" : "their website wasn't showing when I opened it",
    not_mobile: "their site is hard to use on a phone (it doesn't fit the screen)",
    missed_leads: "their site only gives a phone number, so people who find them after hours have no way to book or send a message",
    no_booking: "there's no way to book online on their site",
    stale: "the site shows an old year at the bottom, which makes people wonder if they're still open",
    slow: "the site takes a long time to open",
    thin: "the site says very little about what they actually do",
    no_tap_call: "on a phone you can't tap their number to call",
    few_reviews: "they have only a few Google reviews",
    low_rating: "their Google rating is lower than it should be",
  };
  const top = pains.find((p) => plain[p.key]);
  return top ? plain[top.key] : null;
}

/** "Joseph Bussell, Dds - Little Rock Pro Dental" → "Joseph Bussell"; strips LLC/Inc and SEO tails. */
function shortName(name: string) {
  const first = name.split(/\s+[-|–—]\s+|\s*\|\s*/)[0];
  return first.replace(/,?\s+(llc|l\.l\.c\.|inc|co|corp|ltd|pllc|pc|dds|dmd|md)\.?$/i, "").replace(/,\s*$/, "").trim() || name;
}

/** What the 3-day follow-up talks about. */
const FOLLOWS = [
  "offer to change one specific part of the page (the headline or the services list) if it doesn't sound like them",
  "say there's no pressure and the page stays up for a while if they want to show it to someone",
  "mention that putting it live on their own web address only takes a short while once they say yes",
  "ask one tiny yes or no question about a detail of the page (for example whether the services are right)",
  "mention their real photos can go in, and that you can do that whenever suits them",
];

const BANNED = /hope this finds|came across|stumbled upon|reach(ing)? out|touch base|circl(e|ing) back|following up|quick question|checking in|bumping|online presence|\bdigital\b|elevate|enhance|\bboost|leverage|seamless|stunning|sleek|\bmodern\b|game.?changer|next level|unlock|transform|revolutioni|cutting.edge|\bsolutions?\b|tailored|robust|passionate|delve|wanted to|i noticed|took a look|got buried|busy season|front and center/i;

/** Rules a draft must keep. Returns what it broke, in words the model can act on. */
function problemsIn(d: { message: string; followUp: string }, me: string): string[] {
  const out: string[] = [];
  const both = `${d.message}\n${d.followUp}`;
  const hit = both.match(BANNED);
  if (hit) out.push(`it used the banned phrase "${hit[0]}"`);
  if (!/\b(pay|price|free|cost|charge|worth|upfront)\b/i.test(d.message)) out.push("the deal (free to look, they pay what it's worth if they keep it) is missing");
  const greetsMe = new RegExp(`^\\s*(hi|hey|hello)\\s+${me.replace(/[^A-Za-z]/g, "")}\\b`, "i");
  if (me && (greetsMe.test(d.message) || greetsMe.test(d.followUp))) out.push(`it greeted ${me}, but ${me} is the sender`);
  if (/!/.test(both)) out.push("it used an exclamation mark");
  if (/\s[—–]\s|\s-\s/.test(both)) out.push("it used a dash");
  const words = d.message.split(/\s+/).length;
  if (words > 100) out.push(`it is ${words} words, keep it under 85`);
  if (/\bI can (look|see) it\b/i.test(d.message)) out.push('the deal must be about them looking ("you can look"), not me');
  return out;
}

/** Stable pseudo-random pick, independent per list (so angle, closer and deal don't move in lockstep). */
function pick<T>(list: T[], key: string): T {
  let h = 2166136261;
  for (const ch of key) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return list[(h >>> 0) % list.length];
}

/** Replace the usual AI giveaways that slip through anyway. */
function humanize(text: string) {
  return text
    .replace(/\s*[—–]\s*/g, ", ")
    .replace(/\s+-\s+/g, ", ")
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

/** The link exactly once, on its own line with a blank line around it (chat apps then show a clean preview card). */
function withLink(text: string, url: string) {
  const lines = text.split("\n");
  const at = lines.findIndex((l) => l.includes(url));
  if (at < 0) {
    const paras = text.split(/\n\n/);
    paras.splice(Math.max(1, paras.length - 1), 0, url);
    return paras.join("\n\n");
  }
  const line = lines[at];
  const before = line.slice(0, line.indexOf(url)).trim();
  const after = line.slice(line.indexOf(url) + url.length).replace(/^[.,]/, "").trim();
  const rest = [...lines.slice(0, at), ...(before ? [before] : []), "", url, "", ...(after ? [after] : []), ...lines.slice(at + 1)];
  return rest.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

const noteLine = (notes: string | null | undefined, label: string) => notes?.match(new RegExp(`${label}:\\s*(.+)`))?.[1]?.trim() ?? null;

/** A first name we can greet: the owner from their site, or a person named in the listing. */
function recipientName(lead: Lead, main: Awaited<ReturnType<typeof getMainLead>>) {
  const owner = main?.ownerName?.trim();
  if (owner) return owner.split(/\s+/)[0];
  const person = (lead.extra?.people as string[] | undefined)?.[0]?.trim();
  return person ? person.split(/\s+/)[0] : null;
}

function facts(lead: Lead, main: Awaited<ReturnType<typeof getMainLead>>, url: string) {
  const services = main?.sample?.services?.map((s) => s.title).slice(0, 4) ?? [];
  const hook = noteLine(main?.notes, "Hook");
  const weak = noteLine(main?.notes, "Weak spot on current site");
  return [
    `Business name as listed: ${lead.name}`,
    `Short name to use: ${shortName(lead.name)}`,
    `Type of business: ${lead.kind === "business" ? nicheLabel(lead.niche) : (lead.category ?? lead.kind)}`,
    lead.city ? `City: ${lead.city}${lead.state ? `, ${lead.state}` : ""}` : null,
    lead.rating != null && (lead.review_count ?? 0) >= 10 && lead.rating >= 4.3 ? `Google rating: ${lead.rating} from ${lead.review_count} reviews` : null,
    `Has a website: ${lead.website ? "yes" : "no, only social media"}`,
    hook ? `Most distinctive thing on their site: ${hook}` : null,
    lead.extra?.about ? `About them: ${String(lead.extra.about).slice(0, 300)}` : null,
    `THE ONE PROBLEM to mention: ${mainProblem(lead) ?? weak ?? "their website could make it easier for customers to contact them"}`,
    weak ? `Background only (don't list it as a second problem): ${weak}` : null,
    `The new homepage I built: fits phones, has a tap-to-call button and a clear button to get in touch${main?.sample?.headline ? `, headline "${main.sample.headline}"` : ""}${services.length ? `, shows these services: ${services.join(", ")}` : ""}. Photos are placeholders until theirs go in.`,
    `Preview link: ${url}`,
  ]
    .filter(Boolean)
    .join("\n");
}

function templateDm(lead: Lead, url: string, me: string, n: number) {
  const top = (lead.pain_signals ?? []).find((p) => p.key !== "site_unreachable");
  const said: Record<string, string> = {
    no_website: "I couldn't find a website for you, just your social page",
    facebook_only: "I couldn't find a website for you, just your Facebook page",
    not_mobile: "your current site is hard to use on a phone",
    no_https: "your site shows a \"Not secure\" warning in the browser",
    stale: "the footer on your site still shows an old year",
    slow: "your site takes a while to load",
    missed_leads: "there's no way to book or send a message on your site, only a phone number",
    no_booking: "there's no way to book online on your site",
    site_broken: "your website wasn't showing properly when I opened it",
    thin: "your site doesn't say much about what you offer",
  };
  const issue = (top && said[top.key]) ?? "your website could be doing more for you";
  const where = lead.city ? ` in ${lead.city}` : "";
  const name = me || "Ethan";
  const v = [
    `Hi,\n\nI was looking at ${shortName(lead.name)}${where} and saw ${issue}. So I put together a new homepage for you.\n\n${url}\n\nIt's free to look at. If you like it and want it live, you pay whatever you feel it's worth. I'm ${name}, I build websites for small businesses.\n\nWant me to keep it up for you?`,
    `Hey there,\n\nI'm ${name}. I build websites for small businesses and made a new homepage for ${shortName(lead.name)}, since ${issue}.\n\n${url}\n\nNo cost to look. If you want to keep it, you decide what it's worth and I'll put it live.\n\nWhat would you change?`,
    `Hi,\n\nSomeone looking up ${shortName(lead.name)}${where} on their phone would see that ${issue}. I built a new version to show what it could look like.\n\n${url}\n\nNothing to pay to look at it. If you want it live, you pay what you think it's worth. I'm ${name}, I do websites for local businesses.\n\nWorth keeping?`,
  ];
  return {
    message: v[n % v.length],
    followUp: ["Hi again, no worries if the timing's off. The page will stay up a few more days if you want another look.", "Just bumping this in case it got buried. Happy to change anything on the page if you'd like it different."][n % 2],
  };
}

/** Writes the message text only (no database writes). */
export async function composeDm(input: {
  lead: Lead;
  main: Awaited<ReturnType<typeof getMainLead>>;
  url: string;
  me: string;
  version: number;
  openings: string[];
}): Promise<{ message: string; followUp: string; source: "ai" | "template" }> {
  const { lead, main, url, me, version, openings } = input;
  const angle = pick(ANGLES, `${lead.id}:${version}:a`);
  const closer = pick(CLOSERS, `${lead.id}:${version}:c`);
  const deal = pick(DEALS, `${lead.id}:${version}:d`);
  const recipient = recipientName(lead, main);
  const follow = pick(FOLLOWS, `${lead.id}:${version}:f`);
  const prompt = `SENDER (me, first person, never greet this name): ${me}
RECIPIENT first name: ${recipient ?? "unknown, so no name in the greeting"}

ANGLE: ${angle}
CLOSER: ${closer}
DEAL (meaning only, say it your own way, addressed to them): ${deal}
FOLLOW UP idea: ${follow}

Facts about the business:
${facts(lead, main, url)}

${openings.length ? `Recent openings I already used with other businesses (start differently):\n${openings.map((o) => `- ${o}`).join("\n")}` : ""}`;

  let out: { message: string; followUp: string } | null = null;
  let source: "ai" | "template" = "ai";
  if (aiEnabled()) {
    try {
      out = await parse(DmSchema, "social_dm", SYSTEM, prompt);
      const broken = out ? problemsIn(out, me) : [];
      if (out && broken.length) {
        // One retry with the exact rules it broke; keep whichever draft breaks fewer.
        const again = await parse(DmSchema, "social_dm", SYSTEM, `${prompt}

Your last draft broke these rules, write it again without them:\n${broken.map((x) => `- ${x}`).join("\n")}`);
        if (again && problemsIn(again, me).length < broken.length) out = again;
      }
    } catch (e) {
      console.error("composeDm failed", e);
    }
  }
  if (!out?.message?.trim()) {
    out = templateDm(lead, url, me, lead.id + version);
    source = "template";
  }
  return { message: withLink(humanize(out.message), url), followUp: humanize(out.followUp), source };
}

/** Writes (or rewrites) the DM for one lead and saves it on the lead. Needs the website built first. */
export async function writeDm(id: number): Promise<{ ok: boolean; message: string }> {
  const lead = await getLead(id);
  if (!lead) return { ok: false, message: "Lead not found." };
  const preview = await previewFor(lead);
  if (!preview) return { ok: false, message: "Build the website first — the message needs its link." };
  const settings = await getSettings();
  const me = (settings.senderName || "").split(/\s+/)[0] || "Ethan";
  const version = Number(lead.extra?.dmVersion ?? 0) + 1;

  const recent = await q<{ dm: string }>(
    `SELECT extra->>'dm' AS dm FROM le_leads WHERE extra ? 'dm' AND id <> $1 ORDER BY extra->>'dmAt' DESC LIMIT 8`,
    [lead.id],
  );
  const openings = recent
    .map((r) => r.dm.split(/\n\n/).find((p, i) => i > 0 || !/^(hi|hey|hello)\b[^.]{0,30},?$/i.test(p.trim()))?.split(/(?<=[.?])\s/)[0])
    .filter((o): o is string => Boolean(o))
    .slice(0, 8);

  const { message, followUp, source } = await composeDm({ lead, main: preview.main, url: preview.url, me, version, openings });
  await q(
    `UPDATE le_leads SET updated_at = now(), extra = extra || jsonb_build_object('dm', $2::text, 'dmFollow', $3::text, 'dmAt', now(), 'dmVersion', $4::int, 'dmSource', $5::text) WHERE id = $1`,
    [lead.id, message, followUp, version, source],
  );
  return { ok: true, message: source === "ai" ? "Message written. Read it once before sending." : "AI unavailable, used a ready template. Read it before sending." };
}

/** You sent the DM yourself on a platform: remember it so the lead moves to "Message sent". */
export async function markDmSent(id: number, via: string, text?: string) {
  await q(
    `UPDATE le_leads SET updated_at = now(),
       extra = extra || jsonb_build_object('dmSentAt', now(), 'dmVia', $2::text) || CASE WHEN $3::text IS NOT NULL THEN jsonb_build_object('dm', $3::text) ELSE '{}'::jsonb END
         || CASE WHEN status = 'new' THEN jsonb_build_object('contactVia', 'dm') ELSE '{}'::jsonb END,
       status = CASE WHEN status = 'new' THEN 'contacted' ELSE status END,
       contacted_at = COALESCE(contacted_at, now())
     WHERE id = $1`,
    [id, via, text ?? null],
  );
}

export async function undoDmSent(id: number) {
  await q(
    `UPDATE le_leads SET updated_at = now(),
       status = CASE WHEN extra->>'contactVia' = 'dm' AND status = 'contacted' THEN 'new' ELSE status END,
       contacted_at = CASE WHEN extra->>'contactVia' = 'dm' AND status = 'contacted' THEN NULL ELSE contacted_at END,
       extra = extra - 'dmSentAt' - 'dmVia' - 'dmFollowAt' - 'contactVia'
     WHERE id = $1`,
    [id],
  );
}

export async function markDmFollowUp(id: number) {
  await q(`UPDATE le_leads SET updated_at = now(), extra = extra || jsonb_build_object('dmFollowAt', now()) WHERE id = $1`, [id]);
}
