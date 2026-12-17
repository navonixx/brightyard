import "server-only";
import { previewBase } from "@/lib/brand";
import { getLead as getMainLead } from "@/lib/data";
import { ACTIVE_SQL, MIN_RATING, MIN_REVIEWS, WEAK_SITE } from "./active";
import { hasSocial, nextTouch, type Touch } from "./cadence";
import { getSetting, one, q } from "./db";
import type { Lead } from "./leads";

/**
 * Hot Leads, in two kinds that need different messages:
 *   nosite — no website at all: we ask first and build after they say yes
 *   weak   — a website with problems you can SEE: we rebuild it, then offer to show it
 * Email goes out from the app; social messages are always sent by hand.
 */

// People with an address at a free provider rarely have their own site. An address at their own
// domain usually means there IS a website the map data missed, so those are left out of "nosite".
const FREE_MAIL = [
  "gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "aol.com", "icloud.com", "msn.com", "live.com", "ymail.com", "me.com", "mac.com", "protonmail.com",
  "comcast.net", "att.net", "sbcglobal.net", "bellsouth.net", "verizon.net", "cox.net", "charter.net", "earthlink.net", "frontier.com", "windstream.net",
];
const FREE = `split_part(lower(email), '@', 2) IN (${FREE_MAIL.map((d) => `'${d}'`).join(",")})`;
// 'sxAt' = being worked on the Social Clients page. One business, one conversation.
const OPEN = `kind = 'business' AND status NOT IN ('lost','skip') AND NOT (extra ? 'optedOutAt') AND NOT (extra ? 'sxAt')`;
/** Good Google reviews: worth a call even without a social page. */
const LOVED = `(rating >= 4.3 AND review_count >= 10)`;

const NOSITE = `${OPEN} AND ${ACTIVE_SQL} AND website IS NULL AND (email IS NULL OR ${FREE})`;

// Only problems an owner can see with their own eyes. "No analytics" never convinced anyone.
const WEAK = `${OPEN} AND ${ACTIVE_SQL} AND website IS NOT NULL AND COALESCE(domain, '') NOT LIKE '%.gov' AND COALESCE((extra->>'lookScore')::int, 0) <= 6
  AND (COALESCE((extra->>'siteScore')::int, 0) >= ${WEAK_SITE} OR EXISTS (SELECT 1 FROM jsonb_array_elements(pain_signals) p WHERE p->>'key' IN ('not_mobile','stale','no_https','cheap_template','thin')
    OR (p->>'key' = 'site_broken' AND p->>'label' ~* 'parked|404|410')))`;

const YES = `(status IN ('replied','won') OR extra ? 'claimAt') AND status NOT IN ('lost','skip') AND NOT (extra ? 'sxAt')`;

export const TABS = {
  today: { label: "Send today" },
  yes: { label: "Said yes / replied" },
  nosite: { label: "No website" },
  weak: { label: "Weak website" },
  sent: { label: "Waiting for reply" },
} as const;
export type Tab = keyof typeof TABS;
export type Segment = "nosite" | "weak";

export const segmentOf = (l: Lead): Segment => (l.website ? "weak" : "nosite");

// The trades whose site shows best, and who earn the most from one new job.
const HOME = `(niche IN ('remodeling','roofing','hvac','plumbing','electrician','landscaping','painting','concrete','fencing','flooring','pool','solar','restoration','garage_door','cleaning','pest_control'))`;
/** Facebook counts only while their page is alive (see "This page is inactive" on a lead). */
const CAN_DM = `(socials ?| array['instagram','linkedin'] OR (socials ? 'facebook' AND NOT (extra ? 'fbDead')))`;
const REACH = `(CASE WHEN email IS NOT NULL THEN 2 ELSE 0 END + CASE WHEN ${CAN_DM} THEN 1 ELSE 0 END)`;
const ORDER: Record<"nosite" | "weak" | "sent" | "yes", string> = {
  nosite: `${REACH} DESC, COALESCE(${HOME}, false) DESC, extra->>'gReviewAt' DESC, id DESC`,
  weak: `(lead_id IS NOT NULL) DESC, ${REACH} DESC, COALESCE(${HOME}, false) DESC, extra->>'gReviewAt' DESC, id DESC`,
  sent: `contacted_at DESC NULLS LAST`,
  yes: `(extra ? 'claimAt') DESC, (status = 'won') ASC, updated_at DESC`,
};
const WHERE: Record<"nosite" | "weak" | "sent" | "yes", string> = {
  nosite: `${NOSITE} AND status = 'new'`,
  weak: `${WEAK} AND status = 'new'`,
  sent: `${OPEN} AND status = 'contacted' AND NOT (extra ? 'claimAt')`,
  yes: YES,
};

export type HotFilter = { tab: "nosite" | "weak" | "sent" | "yes"; channel?: string; state?: string; niche?: string; q?: string; page?: number };
export const HOT_PAGE = 50;

export async function listHot(f: HotFilter) {
  const params: unknown[] = [];
  const parts = [WHERE[f.tab]];
  if (f.tab === "sent") {
    // Here the question is where we wrote to them, not how they could be reached.
    if (f.channel === "email") parts.push(`(extra ? 'emailAt' OR (email IS NOT NULL AND COALESCE(extra->>'contactVia', 'email') = 'email'))`);
    else if (f.channel && f.channel in SOCIAL_CAPS) parts.push(`(extra ? 'dmSentAt' AND extra->>'dmVia' = '${f.channel}')`);
  } else if (f.channel === "email") parts.push("email IS NOT NULL");
  else if (f.channel === "loved") parts.push(LOVED);
  else if (f.channel && f.channel in SOCIAL_CAPS) parts.push(`socials ? '${f.channel}'`);
  if (f.state && /^[A-Z]{2}$/.test(f.state)) {
    params.push(f.state);
    parts.push(`state = $${params.length}`);
  }
  if (f.niche && /^[a-z_]+$/.test(f.niche)) {
    params.push(f.niche);
    parts.push(`niche = $${params.length}`);
  }
  if (f.q?.trim()) {
    params.push(`%${f.q.trim()}%`);
    parts.push(`(name ILIKE $${params.length} OR city ILIKE $${params.length})`);
  }
  const where = parts.join(" AND ");
  const page = Math.max(1, f.page ?? 1);
  const [rows, total] = await Promise.all([
    q<Lead>(`SELECT * FROM le_leads WHERE ${where} ORDER BY ${ORDER[f.tab]} LIMIT ${HOT_PAGE} OFFSET ${(page - 1) * HOT_PAGE}`, params),
    one<{ n: number }>(`SELECT count(*)::int n FROM le_leads WHERE ${where}`, params),
  ]);
  return { rows, total: Number(total?.n ?? 0), page };
}

export async function hotCounts(): Promise<Record<"nosite" | "weak" | "sent" | "yes", number>> {
  const cols = (Object.keys(WHERE) as (keyof typeof WHERE)[]).map((k) => `count(*) FILTER (WHERE ${WHERE[k]})::int AS ${k}`).join(", ");
  const r = await one<Record<string, number>>(`SELECT ${cols} FROM le_leads`);
  return { nosite: Number(r?.nosite ?? 0), weak: Number(r?.weak ?? 0), sent: Number(r?.sent ?? 0), yes: Number(r?.yes ?? 0) };
}

export type YesOnlyMain = { id: string; business_name: string; city: string | null; state: string | null; offer_amount: number | null; email: string | null; phone: string | null };

/** People who said yes on a preview that was not built from a Lead Engine lead. */
export const yesFromLeads = () =>
  q<YesOnlyMain>(
    `SELECT m.id, m.business_name, m.city, m.state, m.offer_amount, m.email, m.phone FROM leads m
     WHERE m.status = 'interested' AND NOT EXISTS (SELECT 1 FROM le_leads l WHERE l.lead_id = m.id) ORDER BY m.updated_at DESC LIMIT 50`,
  );

// ── Today's list ───────────────────────────────────────────────────────

/** Safe daily amounts for a young account. Email uses the limit set on the Send emails page. */
export const SOCIAL_CAPS = { facebook: 10, instagram: 5, linkedin: 5 } as const;

export type TodayRow = { lead: Lead; touch: Touch };

export async function todayList(now: number) {
  const [cap, usage, waiting] = await Promise.all([
    getSetting("dailyCap", "10").then(Number),
    one<{ email: number; facebook: number; instagram: number; linkedin: number }>(
      `WITH t AS (SELECT date_trunc('day', now()) AS d)
       SELECT count(*) FILTER (WHERE (extra->>'emailAt')::timestamptz >= d OR (NOT extra ? 'emailAt' AND contacted_at >= d AND email IS NOT NULL AND COALESCE(extra->>'contactVia','email') = 'email'))::int
              + count(*) FILTER (WHERE (extra->>'lastFollowUp')::timestamptz >= d)::int AS email,
              count(*) FILTER (WHERE extra->>'dmVia' = 'facebook' AND ((extra->>'dmSentAt')::timestamptz >= d OR (extra->>'dmFollowAt')::timestamptz >= d))::int AS facebook,
              count(*) FILTER (WHERE extra->>'dmVia' = 'instagram' AND ((extra->>'dmSentAt')::timestamptz >= d OR (extra->>'dmFollowAt')::timestamptz >= d))::int AS instagram,
              count(*) FILTER (WHERE extra->>'dmVia' = 'linkedin' AND ((extra->>'dmSentAt')::timestamptz >= d OR (extra->>'dmFollowAt')::timestamptz >= d))::int AS linkedin
       FROM le_leads, t WHERE contacted_at IS NOT NULL`,
    ),
    q<Lead>(
      `SELECT l.* FROM le_leads l LEFT JOIN leads m ON m.id = l.lead_id
       WHERE l.status = 'contacted' AND l.kind = 'business' AND NOT (l.extra ? 'optedOutAt') AND NOT (l.extra ? 'claimAt')
         AND COALESCE(l.extra->>'gOk', 'true') <> 'false'
         AND COALESCE(m.status, '') NOT IN ('opted_out','interested','won','lost') AND l.contacted_at > now() - interval '31 days'
       ORDER BY l.contacted_at LIMIT 400`,
    ),
  ]);
  const used = { email: Number(usage?.email ?? 0), facebook: Number(usage?.facebook ?? 0), instagram: Number(usage?.instagram ?? 0), linkedin: Number(usage?.linkedin ?? 0) };

  const due: TodayRow[] = waiting.flatMap((lead) => {
    const touch = nextTouch(lead, now);
    return touch && touch.due <= now ? [{ lead, touch }] : [];
  });
  const isEmail = (r: TodayRow) => r.touch.key === "email" || r.touch.key === "emailFollow" || r.touch.key === "emailLast";
  const emailLeft = Math.max(0, cap - used.email - due.filter(isEmail).length);
  const socialLeft = Math.max(0, SOCIAL_CAPS.facebook - used.facebook - due.filter((r) => !isEmail(r)).length);

  // New people: half without a website (easiest to impress), half with a weak one.
  const half = Math.ceil(emailLeft / 2);
  const [a, b, c] = await Promise.all([
    emailLeft ? q<Lead>(`SELECT * FROM le_leads WHERE ${WHERE.nosite} AND email IS NOT NULL ORDER BY ${ORDER.nosite} LIMIT ${half}`) : [],
    emailLeft - half > 0 ? q<Lead>(`SELECT * FROM le_leads WHERE ${WHERE.weak} AND email IS NOT NULL ORDER BY ${ORDER.weak} LIMIT ${emailLeft - half}`) : [],
    socialLeft ? q<Lead>(`SELECT * FROM le_leads WHERE ${WHERE.nosite} AND email IS NULL AND ${CAN_DM} ORDER BY ${ORDER.nosite} LIMIT ${socialLeft}`) : [],
  ]);
  const fresh: TodayRow[] = [...a, ...b, ...c].flatMap((lead) => {
    const touch = nextTouch(lead, now);
    return touch ? [{ lead, touch }] : [];
  });
  return { due, fresh, used, cap };
}

/** One way to reach people, for working through Send today one app at a time. */
export const CHANNELS = {
  facebook: { label: "Facebook", sql: "(socials ? 'facebook' AND NOT (extra ? 'fbDead'))" },
  instagram: { label: "Instagram", sql: "socials ? 'instagram'" },
  linkedin: { label: "LinkedIn", sql: "socials ? 'linkedin'" },
  email: { label: "Email", sql: "email IS NOT NULL" },
  phone: { label: "Phone only", sql: `(email IS NULL AND NOT ${CAN_DM} AND phone IS NOT NULL)` },
} as const;
export type Channel = keyof typeof CHANNELS;

const reaches = (l: Lead, c: Channel) =>
  c === "email" ? Boolean(l.email) : c === "phone" ? !l.email && !hasSocial(l) && Boolean(l.phone) : Boolean(l.socials?.[c]) && !(c === "facebook" && l.extra?.fbDead);

/** A follow-up belongs to a channel when its next step can really be done there. */
export function dueOn(r: TodayRow, c: Channel): boolean {
  const key = r.touch.key;
  if (c === "email") return key === "email" || key === "emailFollow" || key === "emailLast";
  if (c === "phone") return key === "call";
  return (key === "social" || key === "socialFollow") && reaches(r.lead, c);
}

const FRESH = `((${WHERE.nosite}) OR (${WHERE.weak}))`;

/** How many new businesses each channel reaches. One business can count under several. */
export async function channelCounts(): Promise<Record<Channel, number>> {
  const keys = Object.keys(CHANNELS) as Channel[];
  const r = await one<Record<string, number>>(`SELECT ${keys.map((k) => `count(*) FILTER (WHERE ${CHANNELS[k].sql})::int AS ${k}`).join(", ")} FROM le_leads WHERE ${FRESH}`);
  return Object.fromEntries(keys.map((k) => [k, Number(r?.[k] ?? 0)])) as Record<Channel, number>;
}

/** New businesses on one channel, most recently reviewed first. */
export const freshOn = (c: Channel, limit: number) => q<Lead>(`SELECT * FROM le_leads WHERE ${FRESH} AND ${CHANNELS[c].sql} ORDER BY extra->>'gReviewAt' DESC, id DESC LIMIT ${Math.min(500, Math.max(1, Math.floor(limit)))}`);

// ── Links ──────────────────────────────────────────────────────────────

export async function previewFor(lead: Lead) {
  if (!lead.lead_id) return null;
  const main = await getMainLead(lead.lead_id);
  if (!main?.sample) return null;
  return { main, url: `${previewBase()}/p/${main.token}` };
}

export type SocialLink = { key: string; label: string; page: string; chat: string | null };

/** "Message" links that open the chat directly (m.me for Facebook pages, ig.me for Instagram). */
export function socialLinks(socials: Record<string, string>): SocialLink[] {
  const out: SocialLink[] = [];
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

// ── Remembering what was sent ──────────────────────────────────────────

/** You sent the message yourself on a platform. */
export async function markDmSent(id: number, via: string) {
  await q(
    `UPDATE le_leads SET updated_at = now(),
       extra = extra || jsonb_build_object('dmSentAt', now(), 'dmVia', $2::text)
         || CASE WHEN status = 'new' THEN jsonb_build_object('contactVia', 'dm') ELSE '{}'::jsonb END,
       status = CASE WHEN status = 'new' THEN 'contacted' ELSE status END,
       contacted_at = COALESCE(contacted_at, now())
     WHERE id = $1 AND NOT (extra ? 'optedOutAt')`,
    [id, via],
  );
}

export async function undoDmSent(id: number) {
  await q(
    `UPDATE le_leads SET updated_at = now(),
       status = CASE WHEN extra->>'contactVia' = 'dm' AND status = 'contacted' AND NOT (extra ? 'emailAt') THEN 'new' ELSE status END,
       contacted_at = CASE WHEN extra->>'contactVia' = 'dm' AND status = 'contacted' AND NOT (extra ? 'emailAt') THEN NULL ELSE contacted_at END,
       extra = extra - 'dmSentAt' - 'dmVia' - 'dmFollowAt' - 'contactVia'
     WHERE id = $1`,
    [id],
  );
}

export async function markDmFollowUp(id: number) {
  await q(`UPDATE le_leads SET updated_at = now(), extra = extra || jsonb_build_object('dmFollowAt', now()) WHERE id = $1`, [id]);
}

export async function markCalled(id: number) {
  await q(
    `UPDATE le_leads SET updated_at = now(),
       extra = extra || jsonb_build_object('calledAt', now()) || CASE WHEN status = 'new' THEN jsonb_build_object('contactVia', 'call') ELSE '{}'::jsonb END,
       status = CASE WHEN status = 'new' THEN 'contacted' ELSE status END,
       contacted_at = COALESCE(contacted_at, now())
     WHERE id = $1`,
    [id],
  );
}

/** True when a lead shows up under No website or Weak website. */
export async function isListed(id: number): Promise<boolean> {
  const r = await one<{ ok: boolean }>(`SELECT ((${NOSITE}) OR (${WEAK})) AS ok FROM le_leads WHERE id = $1`, [id]);
  return Boolean(r?.ok);
}

/**
 * Brings over what Business Finder found on Google itself: real businesses with at least ten
 * reviews and either no website (or only a Facebook page) or a weak one. The same business in the
 * map data is merged by website or phone, which often adds an email or a Facebook page.
 */
export async function importFromGoogle(): Promise<{ added: number; merged: number }> {
  const rows = await q<{ place_id: string; niche: string; name: string; phone: string | null; website: string | null; email: string | null; address: string | null; city: string | null; state: string | null; rating: number | null; review_count: number; site_score: number | null; site_issues: string[] | null }>(
    `SELECT p.place_id, p.niche, p.name, p.phone, p.website, p.email, p.address, p.city, p.state, p.rating, p.review_count, p.site_score, p.site_issues FROM prospects p
     WHERE p.review_count >= ${MIN_REVIEWS} AND COALESCE(p.rating, 5) >= ${MIN_RATING} AND (p.enrich_status IN ('no_site','social') OR p.site_score >= ${WEAK_SITE})
       AND NOT EXISTS (SELECT 1 FROM le_leads l WHERE l.extra->>'placeId' = p.place_id) LIMIT 3000`,
  );
  if (!rows.length) return { added: 0, merged: 0 };
  const { saveLeads } = await import("./leads");
  const { NICHES } = await import("./niches");
  const known = new Set(NICHES.map((n) => n.key));
  const alias: Record<string, string> = {
    tree_service: "landscaping", irrigation: "landscaping", house_cleaning: "cleaning", carpet_cleaning: "cleaning", pressure_washing: "cleaning", window_cleaning: "cleaning",
    handyman: "remodeling", deck_patio: "remodeling", siding: "remodeling", windows_doors: "remodeling", drywall: "remodeling", insulation: "remodeling", foundation: "remodeling",
    tile: "flooring", epoxy: "flooring", cabinets: "remodeling", gutters: "roofing", masonry: "concrete", paving: "concrete", pool_service: "pool", septic: "plumbing",
    hair_salon: "salon", barber: "salon", nail_salon: "spa", massage: "spa", auto_body: "auto_repair", tires: "auto_repair", bakery: "cafe", yoga: "gym", martial_arts: "gym",
    vet: "veterinarian", pet_grooming: "pet", optometrist: "optometry", financial: "financial_advisor",
  };
  const r = await saveLeads(
    rows.map((p) => ({
      source: "google",
      sourceId: p.place_id,
      name: p.name,
      niche: known.has(p.niche) ? p.niche : (alias[p.niche] ?? null),
      city: p.city,
      state: p.state,
      address: p.address,
      phone: p.phone,
      website: p.website,
      email: p.email,
      rating: p.rating,
      reviewCount: p.review_count,
      extra: { placeId: p.place_id, ...(p.site_score != null ? { siteScore: p.site_score, siteIssues: p.site_issues ?? [] } : {}) },
    })),
  );
  return { added: r.added, merged: r.merged };
}

/** How many businesses are still waiting for their Google check. */
export async function uncheckedCount(): Promise<number> {
  const r = await one<{ n: number }>(`SELECT count(*)::int n FROM le_leads WHERE ${OPEN} AND status = 'new' AND NOT (extra ? 'gAt') AND (extra ? 'placeId' OR (website IS NULL AND phone IS NOT NULL AND pay_score >= 10))`);
  return Number(r?.n ?? 0);
}

/** Their Facebook page is dead: leave it alone and use email or the phone instead. */
export async function markPageInactive(id: number, inactive: boolean) {
  await q(
    inactive
      ? "UPDATE le_leads SET updated_at = now(), extra = extra || jsonb_build_object('fbDead', now()) WHERE id = $1"
      : "UPDATE le_leads SET updated_at = now(), extra = extra - 'fbDead' WHERE id = $1",
    [id],
  );
}
