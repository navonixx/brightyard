import "server-only";
import type { NewLead } from "../leads";

/**
 * US Department of Transportation motor-carrier census (datahub.transportation.gov, free open data):
 * every trucking company that registered for a USDOT number, with the date it was added, its phone
 * and the email it filed. Kept: for-hire carriers added this year with at least `minTrucks` power
 * units (a small fleet has a budget; a single owner-operator rarely does).
 */
const API = "https://datahub.transportation.gov/resource/kjg3-diqy.json";
const MONTHS: Record<string, string> = { JAN: "01", FEB: "02", MAR: "03", APR: "04", MAY: "05", JUN: "06", JUL: "07", AUG: "08", SEP: "09", OCT: "10", NOV: "11", DEC: "12" };
const FREE_MAIL = /@(gmail|yahoo|ymail|hotmail|outlook|live|msn|aol|icloud|me|mac|comcast|att|sbcglobal|verizon|optonline|cox|charter|protonmail|proton|gmx|zoho|mail|yandex|frontier|earthlink|rocketmail|bellsouth)\.[a-z.]+$/i;
// Compliance and permit services file thousands of carriers with their own address.
const AGENTS = /(dotcompliance|compliance|permit|filing|authority|trucksafety|dotauthority|safer|fmcsa|registration|consult|agent|services@|admin@dot)/i;
const title = (s: string | null | undefined) => (s ? s.toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase()) : null);

/** "15-MAR-26" → "2026-03-15". */
const isoDay = (d: string | undefined) => {
  const m = d?.match(/^(\d{1,2})-([A-Z]{3})-(\d{2})$/i);
  return m && MONTHS[m[2].toUpperCase()] ? `20${m[3]}-${MONTHS[m[2].toUpperCase()]}-${m[1].padStart(2, "0")}` : null;
};

type Row = { dot_number?: string; legal_name?: string; dba_name?: string; phy_street?: string; phy_city?: string; phy_state?: string; phy_zip?: string; telephone?: string; email_address?: string; add_date?: string; nbr_power_unit?: string; driver_total?: string };

/** `months`: three-letter months of this year to read (e.g. ["NOV","DEC"]); empty = the whole year. */
export async function runFmcsa(params: { months?: string[]; minTrucks?: number; max?: number }): Promise<{ leads: NewLead[]; note: string }> {
  const yy = String(new Date().getUTCFullYear()).slice(2);
  const months = (params.months ?? []).map((m) => m.toUpperCase()).filter((m) => m in MONTHS);
  const when = months.length ? `(${months.map((m) => `add_date like '%-${m}-${yy}'`).join(" OR ")})` : `add_date like '%-${yy}'`;
  const minTrucks = Math.max(1, Math.min(50, params.minTrucks ?? 2));
  const max = Math.min(Math.max(params.max ?? 5000, 100), 60_000);
  const rows: Row[] = [];
  for (let offset = 0; offset < max; offset += 5000) {
    const query = new URLSearchParams({
      $select: "dot_number,legal_name,dba_name,phy_street,phy_city,phy_state,phy_zip,telephone,email_address,add_date,nbr_power_unit,driver_total",
      $where: `${when} AND email_address IS NOT NULL AND authorized_for_hire = 'true' AND nbr_power_unit::number >= ${minTrucks}`,
      $order: "dot_number",
      $limit: String(Math.min(5000, max - offset)),
      $offset: String(offset),
    });
    let page: Row[] | null = null;
    for (let attempt = 0; attempt < 4 && !page; attempt++) {
      const res = await fetch(`${API}?${query}`, { cache: "no-store", signal: AbortSignal.timeout(120_000), headers: { Accept: "application/json" } });
      if (res.status === 429) {
        await new Promise((r) => setTimeout(r, 15_000 * (attempt + 1)));
        continue;
      }
      if (!res.ok) throw new Error(`Transportation data answered ${res.status}`);
      page = (await res.json()) as Row[];
    }
    if (!page) throw new Error("Transportation data is busy (too many requests); try again later");
    rows.push(...page);
    if (page.length < 5000) break;
    await new Promise((r) => setTimeout(r, 3000));
  }

  const mail = (r: Row) => r.email_address?.trim().toLowerCase() ?? "";
  const seen = new Map<string, number>();
  for (const r of rows) seen.set(mail(r), (seen.get(mail(r)) ?? 0) + 1);
  const domains = new Map<string, number>();
  for (const r of rows) {
    const e = mail(r);
    if (e && !FREE_MAIL.test(e)) domains.set(e.split("@")[1], (domains.get(e.split("@")[1]) ?? 0) + 1);
  }

  const leads: NewLead[] = [];
  let agents = 0;
  for (const r of rows) {
    const email = mail(r);
    if (!r.dot_number || !r.legal_name || !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(email)) continue;
    const domain = FREE_MAIL.test(email) ? null : email.split("@")[1];
    if (AGENTS.test(email) || (seen.get(email) ?? 0) >= 2 || (domain && (domains.get(domain) ?? 0) >= 3)) {
      agents++;
      continue;
    }
    const trucks = Number(r.nbr_power_unit ?? 0) || null;
    leads.push({
      source: "fmcsa",
      sourceId: r.dot_number,
      kind: "business",
      name: title(r.dba_name?.trim() || r.legal_name.trim())!,
      niche: "towing",
      category: `Trucking company (for hire${trucks ? `, ${trucks} trucks` : ""})`,
      city: title(r.phy_city),
      state: r.phy_state?.toUpperCase().slice(0, 2) ?? null,
      address: [title(r.phy_street), title(r.phy_city), r.phy_zip].filter(Boolean).join(", ") || null,
      phone: r.telephone ?? null,
      email,
      website: domain ? `https://${domain}` : null,
      extra: { registeredAt: isoDay(r.add_date), registry: "USDOT", dot: r.dot_number, trucks, drivers: Number(r.driver_total ?? 0) || null, legalName: r.legal_name },
    });
  }
  return { leads, note: `USDOT trucking: ${rows.length} new for-hire carriers with ${minTrucks}+ trucks read, ${leads.length} kept (${agents} skipped: a compliance service's email)` };
}
