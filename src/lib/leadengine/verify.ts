import "server-only";
import { activeSince } from "./active";
import { bump, getSetting, one, q, setSetting } from "./db";
import { enrichLead } from "./enrich";
import { importFromGoogle, isListed } from "./hot";
import { getLead, type Lead } from "./leads";
import { readyMessages } from "./pitch";
import { domainOf, isRealSite } from "./web";

/**
 * Map data lists every business that ever made a Facebook page, so most of those pages are years
 * old. Before a lead is shown, Google answers three questions: is it operating, when did the last
 * customer leave a review, and does it really have no website?
 */

/** Google gives about 1,000 review lookups a month for free; this stays under that. */
export const MONTHLY_CHECKS = 900;

const G = "https://maps.googleapis.com/maps/api/place";

async function google<T>(path: string, params: Record<string, string>): Promise<T & { status: string; error_message?: string }> {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key) throw new Error("GOOGLE_PLACES_API_KEY is not set.");
  const res = await fetch(`${G}/${path}/json?${new URLSearchParams({ ...params, key })}`, { cache: "no-store", signal: AbortSignal.timeout(12_000) });
  const data = (await res.json()) as T & { status: string; error_message?: string };
  if (!["OK", "ZERO_RESULTS", "NOT_FOUND"].includes(data.status)) throw new Error(data.error_message || `Google answered ${data.status}`);
  return data;
}

type Details = { result?: { business_status?: string; rating?: number; user_ratings_total?: number; website?: string; reviews?: { time: number }[] } };

export const checksKey = () => `googleChecks:${new Date().toISOString().slice(0, 7)}`;
export const checksThisMonth = async () => Number(await getSetting(checksKey(), "0"));

const save = (id: number, x: { ok: boolean; why: string; reviewAt: string | null; placeId: string | null }) =>
  q(
    `UPDATE le_leads SET updated_at = now(), extra = extra || jsonb_build_object('gAt', now(), 'gOk', $2::boolean, 'gWhy', $3::text, 'gReviewAt', $4::text, 'placeId', $5::text) WHERE id = $1`,
    [id, x.ok, x.why, x.reviewAt, x.placeId],
  );

/** Checks one lead and stores the answer on it. */
export async function verifyLead(lead: Lead): Promise<{ ok: boolean; why: string }> {
  let placeId = (lead.extra?.placeId as string | null) ?? (lead.source === "google" ? lead.source_id : null);
  // Business Finder already asked Google about the website, and that answer costs extra.
  const fromFinder = Boolean(placeId) && !lead.extra?.gAt;
  if (!placeId && lead.phone) {
    const digits = lead.phone.replace(/\D/g, "").slice(-10);
    const found = await google<{ candidates?: { place_id: string }[] }>("findplacefromtext", { input: `+1${digits}`, inputtype: "phonenumber", fields: "place_id" });
    placeId = found.candidates?.[0]?.place_id ?? null;
  }
  const no = async (why: string, reviewAt: string | null = null) => {
    await save(lead.id, { ok: false, why, reviewAt, placeId });
    return { ok: false, why };
  };
  if (!placeId) return no("not on Google");

  const { result: r } = await google<Details>("details", { place_id: placeId, reviews_sort: "newest", fields: `business_status,rating,user_ratings_total,reviews${fromFinder ? "" : ",website"}` });
  if (!r) return no("not on Google any more");
  const last = Math.max(0, ...(r.reviews ?? []).map((x) => x.time));
  const reviewAt = last ? new Date(last * 1000).toISOString() : null;

  // What Google knows beats the map data: the rating, and a website we thought was missing.
  const site = r.website && isRealSite(r.website) ? r.website : null;
  const facebook = r.website && /facebook\.com\//i.test(r.website) ? r.website : null;
  await q(
    `UPDATE le_leads SET rating = COALESCE($2::real, rating), review_count = COALESCE($3::int, review_count),
       website = COALESCE(website, $4::text), domain = COALESCE(domain, $5::text),
       enrich_status = CASE WHEN website IS NULL AND $4::text IS NOT NULL THEN 'pending' ELSE enrich_status END,
       socials = CASE WHEN $6::text IS NOT NULL THEN socials || jsonb_build_object('facebook', $6::text) ELSE socials END
     WHERE id = $1`,
    [lead.id, r.rating ?? null, r.user_ratings_total ?? null, site, site ? domainOf(site) : null, facebook],
  );

  if (r.business_status && r.business_status !== "OPERATIONAL") return no(r.business_status === "CLOSED_PERMANENTLY" ? "closed for good" : "closed for now", reviewAt);
  if (!last) return no("no Google reviews");
  if (last * 1000 < activeSince().getTime()) return no(`last review ${new Date(last * 1000).getFullYear()}`, reviewAt);

  await save(lead.id, { ok: true, why: "active", reviewAt, placeId });
  return { ok: true, why: "active" };
}

export type FinderStep = { done: boolean; message?: string; name?: string; good?: boolean; why?: string; used: number; cap: number };

const NEXT = `
  SELECT * FROM le_leads
  WHERE kind = 'business' AND NOT (extra ? 'gAt') AND NOT (extra ? 'optedOutAt') AND status IN ('new','contacted')
    AND (extra ? 'placeId' OR source = 'google' OR phone IS NOT NULL)
    AND (status = 'contacted' OR extra ? 'placeId' OR source = 'google' OR (website IS NULL AND (email IS NOT NULL OR socials ? 'facebook') AND pay_score >= 10))
  ORDER BY ((extra ? 'placeId' OR source = 'google') AND (email IS NOT NULL OR socials ? 'facebook')) DESC,
    (status = 'contacted') DESC,
    (extra ? 'placeId' OR source = 'google') DESC,
    (niche IN ('remodeling','roofing','hvac','plumbing','electrician','landscaping','painting','concrete','fencing','flooring','pool','cleaning')) DESC NULLS LAST,
    COALESCE(review_count, 0) DESC, pay_score DESC, id DESC
  LIMIT 1`;

/** One step of "Find active leads": checks the next business. */
export async function finderStep(): Promise<FinderStep> {
  const cap = MONTHLY_CHECKS;
  const used = await checksThisMonth();
  if (used >= cap) return { done: true, used, cap, message: `This month's ${cap} free checks are used. More on the 1st.` };

  // Once a day, bring over whatever Business Finder has found on Google.
  const today = new Date().toISOString().slice(0, 10);
  if ((await getSetting("googleImportOn")) !== today) {
    await importFromGoogle();
    await setSetting("googleImportOn", today);
  }

  const lead = await one<Lead>(NEXT);
  if (!lead) return { done: true, used, cap, message: "Every business has been checked. Run Business Finder for more cities." };
  const r = await checkLead(lead);
  return { done: false, name: lead.name, ...r, used: used + 1, cap };
}

/** Google check, then read their site, then say whether the lead is worth writing to. */
export async function checkLead(lead: Lead): Promise<{ good: boolean; why: string }> {
  await bump(checksKey());
  const r = await verifyLead(lead);
  if (!r.ok) return { good: false, why: r.why };
  const fresh = await getLead(lead.id);
  if (fresh && (fresh.enrich_status === "pending" || fresh.enrich_status === "working")) await enrichLead(fresh).catch((e) => console.error("enrich after check failed", e));
  const listed = await isListed(lead.id);
  if (listed) {
    const ready = await getLead(lead.id);
    if (ready) await readyMessages(ready).catch((e) => console.error("writing messages failed", e));
  }
  return { good: listed, why: listed ? "active in " + new Date().getFullYear() : "active, but their website is fine" };
}

/** Runs inside every Business Finder step: new finds are checked the moment they are collected. */
export async function checkNewFinds(limit: number): Promise<{ checked: number; good: number; waiting: number; full: boolean }> {
  await importFromGoogle();
  const left = MONTHLY_CHECKS - (await checksThisMonth());
  const WAITING = `extra ? 'placeId' AND NOT (extra ? 'gAt') AND status = 'new' AND NOT (extra ? 'optedOutAt')`;
  if (left <= 0) {
    const w = await one<{ n: number }>(`SELECT count(*)::int n FROM le_leads WHERE ${WAITING}`);
    return { checked: 0, good: 0, waiting: Number(w?.n ?? 0), full: true };
  }
  const rows = await q<Lead>(`SELECT * FROM le_leads WHERE ${WAITING} ORDER BY (email IS NOT NULL OR socials ? 'facebook') DESC, review_count DESC NULLS LAST LIMIT ${Math.min(limit, left)}`);
  let good = 0;
  let checked = 0;
  for (let i = 0; i < rows.length; i += 5) {
    const results = await Promise.all(rows.slice(i, i + 5).map((l) => checkLead(l)));
    checked += results.length;
    good += results.filter((r) => r.good).length;
  }
  return { checked, good, waiting: 0, full: false };
}
