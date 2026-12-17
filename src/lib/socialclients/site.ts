import "server-only";
import { activeSince } from "@/lib/leadengine/active";
import { fetchSite, publicUrl, textOf } from "@/lib/leadengine/web";

/** What a business's own website says about it: the words on it, and when it last changed. */
export type Site = { ok: true; text: string; title: string; changed: Date | null } | { ok: false; blocked: boolean; why: string };

const DAY = 86_400_000;
const strip = (s: string) => textOf(s).slice(0, 300);

async function sitemapDate(origin: string): Promise<Date | null> {
  const url = publicUrl(`${origin}/sitemap.xml`);
  if (!url) return null;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(7000), cache: "no-store", headers: { "User-Agent": "Mozilla/5.0 (compatible)", Accept: "application/xml,text/xml" } });
    if (!res.ok) return null;
    return lastChange((await res.text()).slice(0, 2_000_000), Date.now());
  } catch {
    return null;
  }
}

/** Newest date in a sitemap. Some systems stamp every page with today's date; that proves nothing. */
export function lastChange(xml: string, now: number): Date | null {
  const times = [...xml.matchAll(/<lastmod>\s*([^<]+?)\s*<\/lastmod>/gi)].map((m) => Date.parse(m[1])).filter((t) => Number.isFinite(t) && t < now + DAY);
  if (!times.length) return null;
  const max = Math.max(...times);
  if (now - max < 2 * DAY && times.every((t) => max - t < DAY)) return null;
  return new Date(max);
}

/** A date written on the page itself. The year next to a copyright sign often changes by itself, so it doesn't count. */
export function pageDate(html: string, now: number): Date | null {
  const times: number[] = [];
  for (const m of html.matchAll(/(?:article:modified_time|og:updated_time)["'][^>]*content=["']([^"']+)["']|"(?:dateModified|datePublished)"\s*:\s*"([^"]+)"/gi)) times.push(Date.parse(m[1] ?? m[2]));
  const text = textOf(html);
  for (const m of text.matchAll(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+(?:(\d{1,2})(?:st|nd|rd|th)?,?\s+)?(20\d\d)\b/g)) times.push(Date.parse(`${m[1]} ${m[2] ?? 1}, ${m[3]} UTC`));
  const past = times.filter((t) => Number.isFinite(t) && t < now + 120 * DAY);
  return past.length ? new Date(Math.min(now, Math.max(...past))) : null;
}

export async function readSite(website: string): Promise<Site> {
  const page = await fetchSite(website);
  if (!page.ok) return { ok: false, blocked: /\((401|403|406|429|503|999)\)/.test(page.error), why: page.error };
  if (page.kind === "parked") return { ok: false, blocked: false, why: "the website is gone" };
  const now = Date.now();
  const dates = [await sitemapDate(new URL(page.finalUrl).origin), pageDate(page.html, now)].filter((d): d is Date => Boolean(d));
  const title = strip(page.html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "");
  const about = strip(page.html.match(/<meta[^>]+name=["']description["'][^>]*content=["']([^"']+)["']/i)?.[1] ?? "");
  const body = textOf(page.html.replace(/<head[\s\S]*?<\/head>/i, " "));
  return { ok: true, title, text: [title, about, body.slice(0, 5000)].filter(Boolean).join("\n"), changed: dates.length ? new Date(Math.max(...dates.map(Number))) : null };
}

export const isRecent = (d: Date | null) => Boolean(d && d >= activeSince());
