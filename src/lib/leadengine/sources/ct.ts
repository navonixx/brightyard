import "server-only";
import type { NewLead } from "../leads";

/**
 * Connecticut's business registry (data.ct.gov, free open data, no key): every business registered
 * with the state, with the date it registered and the contact email it filed. A business that
 * registered this year is new and certainly active, and new businesses are the ones that still
 * need a website, a logo and social media. Only businesses whose type matches one of our business
 * groups are kept (no property-holding companies, funds or non-profits).
 */
const API = "https://data.ct.gov/resource/n7gp-d28j.json";

/** NAICS code prefix → our business type. Longest prefix wins. */
const NAICS: [prefix: string, niche: string][] = [
  ["6212", "dentist"], ["621310", "chiropractor"], ["621320", "optometry"], ["621330", "counseling"], ["621340", "physical_therapy"],
  ["6211", "doctors"], ["6214", "doctors"], ["6219", "doctors"], ["621399", "doctors"], ["6216", "senior_care"], ["623312", "senior_care"], ["624120", "senior_care"],
  ["541940", "veterinarian"],
  ["541110", "lawyer"], ["5412", "accountant"], ["523930", "financial_advisor"], ["523940", "financial_advisor"], ["524210", "insurance"], ["522310", "mortgage"],
  ["531210", "real_estate"], ["541310", "architect"], ["541410", "architect"], ["5613", "staffing"],
  ["238160", "roofing"], ["238220", "plumbing"], ["238210", "electrician"], ["2361", "remodeling"], ["238310", "remodeling"], ["238350", "remodeling"], ["238390", "remodeling"], ["238990", "remodeling"],
  ["238110", "concrete"], ["238140", "concrete"], ["238330", "flooring"], ["238320", "painting"], ["562910", "restoration"], ["561730", "landscaping"], ["561710", "pest_control"],
  ["561720", "cleaning"], ["561740", "cleaning"], ["561790", "cleaning"], ["484210", "moving"], ["561622", "locksmith"],
  ["441110", "auto_dealer"], ["441120", "auto_dealer"], ["441210", "auto_dealer"], ["8111", "auto_repair"], ["811192", "auto_detailing"], ["488410", "towing"], ["484110", "towing"],
  ["812111", "salon"], ["812112", "salon"], ["812113", "spa"], ["812199", "spa"], ["812191", "spa"], ["713940", "gym"], ["611620", "gym"],
  ["7225", "restaurant"], ["7224", "restaurant"], ["722515", "cafe"], ["311811", "cafe"], ["722320", "events"], ["711310", "events"], ["812930", "events"],
  ["4581", "boutique"], ["448", "boutique"], ["4583", "boutique"], ["449", "furniture"], ["442", "furniture"], ["459310", "florist"], ["453110", "florist"],
  ["812910", "pet"], ["459910", "pet"], ["453910", "pet"], ["6244", "childcare"], ["7211", "hotel"], ["8122", "funeral"],
  ["5415", "it_services"], ["811210", "it_services"], ["3231", "printing"],
  ["31", "manufacturing"], ["32", "manufacturing"], ["33", "manufacturing"],
];
const nicheFor = (code: string) => NAICS.filter(([p]) => code.startsWith(p)).sort((a, b) => b[0].length - a[0].length)[0]?.[1] ?? null;

const FREE_MAIL = /@(gmail|yahoo|ymail|hotmail|outlook|live|msn|aol|icloud|me|mac|comcast|att|sbcglobal|verizon|optonline|cox|charter|protonmail|proton|gmx|zoho|mail|yandex|frontier|earthlink|rocketmail)\.[a-z.]+$/i;
/**
 * Company-formation services and registered agents file thousands of businesses with their own email,
 * which would reach the agent, not the owner. Known ones are listed; others are caught because the
 * same address (or the same domain) turns up for several different businesses.
 */
const AGENTS = /(legalzoom|zenbusiness|northwestregisteredagent|registeredagent|incfile|bizee|incorporate|swyft|corpnet|ctcorporation|wolterskluwer|cscglobal|cogency|harbor|tailorbrands|stripe\.com|doola|firstbase|clerky|rocketlawyer|nolo|mycorporation|govdocfiling|filings?|compliance|statutory|agent)/i;
const title = (s: string | null | undefined) => (s ? s.toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase()) : null);

type Row = {
  id: string;
  accountnumber?: string;
  name?: string;
  business_type?: string;
  date_registration?: string;
  billingstreet?: string;
  billingcity?: string;
  billingstate?: string;
  billingpostalcode?: string;
  naics_code?: string;
  business_email_address?: string;
};

/** Businesses registered from `since` (YYYY-MM-DD), oldest first, up to `max` rows read. */
export async function runCt(params: { since: string; max?: number }): Promise<{ leads: NewLead[]; note: string; cursor: string | null }> {
  const since = /^\d{4}-\d{2}-\d{2}$/.test(params.since) ? params.since : `${new Date().getUTCFullYear()}-01-01`;
  const max = Math.min(Math.max(params.max ?? 5000, 100), 80_000);
  const rows: Row[] = [];
  for (let offset = 0; offset < max; offset += 10_000) {
    const query = new URLSearchParams({
      $select: "id,accountnumber,name,business_type,date_registration,billingstreet,billingcity,billingstate,billingpostalcode,naics_code,business_email_address",
      $where: `date_registration >= '${since}T00:00:00' AND status = 'Active' AND business_email_address IS NOT NULL AND business_type IN ('LLC', 'Stock', 'LLP', 'Limited Partnership', 'Professional Corporation')`,
      $order: "date_registration, id",
      $limit: String(Math.min(10_000, max - offset)),
      $offset: String(offset),
    });
    const res = await fetch(`${API}?${query}`, { cache: "no-store", signal: AbortSignal.timeout(60_000), headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(`Connecticut registry answered ${res.status}`);
    const page = (await res.json()) as Row[];
    rows.push(...page);
    if (page.length < 10_000) break;
  }

  // How many different businesses share each email and each (non-free) domain in this batch.
  const names = (key: (r: Row) => string | null) => {
    const m = new Map<string, Set<string>>();
    for (const r of rows) {
      const k = key(r);
      if (k && r.name) (m.get(k) ?? m.set(k, new Set()).get(k)!).add(r.name.trim().toLowerCase());
    }
    return m;
  };
  const mail = (r: Row) => r.business_email_address?.trim().toLowerCase() ?? null;
  const byEmail = names(mail);
  const byDomain = names((r) => {
    const e = mail(r);
    return e && !FREE_MAIL.test(e) ? e.split("@")[1] : null;
  });
  const shared = (r: Row) => {
    const e = mail(r);
    if (!e) return true;
    if (AGENTS.test(e) || (byEmail.get(e)?.size ?? 0) >= 2) return true;
    return !FREE_MAIL.test(e) && (byDomain.get(e.split("@")[1])?.size ?? 0) >= 3;
  };

  const leads: NewLead[] = [];
  let agents = 0;
  for (const r of rows) {
    if (shared(r)) {
      agents++;
      continue;
    }
    const code = r.naics_code?.match(/\((\d{2,6})\)\s*$/)?.[1] ?? "";
    const niche = code ? nicheFor(code) : null;
    const email = r.business_email_address?.trim().toLowerCase();
    if (!niche || !email || !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(email) || !r.name) continue;
    const domain = FREE_MAIL.test(email) ? null : email.split("@")[1];
    leads.push({
      source: "ct",
      sourceId: r.accountnumber || r.id,
      kind: "business",
      name: r.name.trim(),
      niche,
      category: r.naics_code?.replace(/\s*\(\d+\)\s*$/, "") ?? null,
      city: title(r.billingcity),
      state: (r.billingstate || "CT").toUpperCase().slice(0, 2),
      address: [r.billingstreet, title(r.billingcity), r.billingpostalcode].filter(Boolean).join(", ") || null,
      email,
      website: domain ? `https://${domain}` : null,
      extra: { registeredAt: r.date_registration ?? null, registry: "Connecticut", naics: code, businessType: r.business_type ?? null },
    });
  }
  const last = rows.at(-1)?.date_registration?.slice(0, 10) ?? null;
  return { leads, note: `Connecticut registry: ${rows.length} new registrations read${last ? ` (to ${last})` : ""}, ${leads.length} in our business types kept (${agents} skipped: filed with an agent's email)`, cursor: last };
}
