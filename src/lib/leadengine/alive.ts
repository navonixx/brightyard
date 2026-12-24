import "server-only";
import { readSite } from "@/lib/socialclients/site";
import { activeSince } from "./active";
import { q } from "./db";

/**
 * The free half of "is this business active in this year?": open its own website and read when it was
 * last changed (sitemap dates, dates written on the page). Google reviews are the other half
 * (verify.ts), but those cost money after ~900 a month; this has no limit, so it runs on every lead
 * that has a website. The answer is stored on the lead:
 *   siteState   fresh | old | nodate | gone | blocked | slow
 *   siteChanged when the website last changed (or null)
 */
export type SiteState = "fresh" | "old" | "nodate" | "gone" | "blocked" | "slow";

const month = (d: Date) => d.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

export async function checkAlive(website: string): Promise<{ state: SiteState; changed: Date | null; why: string }> {
  const site = await readSite(website);
  if (!site.ok) {
    if (site.blocked) return { state: "blocked", changed: null, why: "website blocks automatic checks" };
    if (/times out/i.test(site.why)) return { state: "slow", changed: null, why: "website timed out" };
    // A server error (5xx) is often a passing problem or a firewall: look again tomorrow.
    if (/\(5\d\d\)/.test(site.why)) return { state: "slow", changed: null, why: site.why.toLowerCase() };
    return { state: "gone", changed: null, why: site.why === "the website is gone" ? "the address is a parked domain" : site.why.toLowerCase() };
  }
  if (!site.changed) return { state: "nodate", changed: null, why: "website opens, but shows no date" };
  return site.changed >= activeSince()
    ? { state: "fresh", changed: site.changed, why: `website updated ${month(site.changed)}` }
    : { state: "old", changed: site.changed, why: `website last updated ${month(site.changed)}` };
}

/** Websites to look at: never checked first, then answers older than 60 days (slow ones after a day). */
const NEXT = `
  SELECT id, website FROM le_leads
  WHERE kind = 'business' AND website IS NOT NULL AND NOT (extra ? 'optedOutAt')
    AND (NOT (extra ? 'aliveAt')
      OR (extra->>'aliveAt')::timestamptz < now() - interval '60 days'
      OR (extra->>'siteState' = 'slow' AND (extra->>'aliveAt')::timestamptz < now() - interval '1 day'))
    AND (NOT (extra ? 'aliveClaim') OR (extra->>'aliveClaim')::timestamptz < now() - interval '10 minutes')
  ORDER BY (extra ? 'aliveAt'), (email IS NOT NULL) DESC, id DESC
  LIMIT $1 FOR UPDATE SKIP LOCKED`;

/** Checks up to `n` websites, `parallel` at a time. Returns how many were checked and how many are active. */
export async function aliveBatch(n = 40, parallel = 10): Promise<{ checked: number; fresh: number }> {
  const rows = await q<{ id: number; website: string }>(
    `UPDATE le_leads SET extra = extra || jsonb_build_object('aliveClaim', now()) WHERE id IN (SELECT id FROM (${NEXT}) x) RETURNING id, website`,
    [n],
  );
  let fresh = 0;
  for (let i = 0; i < rows.length; i += parallel) {
    await Promise.all(
      rows.slice(i, i + parallel).map(async (r) => {
        let res: Awaited<ReturnType<typeof checkAlive>>;
        try {
          res = await Promise.race([checkAlive(r.website), new Promise<never>((_, reject) => setTimeout(() => reject(new Error("slow")), 25_000))]);
        } catch (e) {
          // No internet on our side: leave the lead for the next run instead of calling its website broken.
          if (e instanceof Error && e.message === "NETWORK_DOWN") throw e;
          res = { state: "slow", changed: null, why: "website timed out" };
        }
        if (res.state === "fresh") fresh++;
        await q(
          `UPDATE le_leads SET updated_at = now(), extra = (extra - 'aliveClaim') || jsonb_build_object('aliveAt', now(), 'siteState', $2::text, 'siteChanged', $3::text, 'aliveWhy', $4::text) WHERE id = $1`,
          [r.id, res.state, res.changed?.toISOString() ?? null, res.why],
        );
      }),
    );
  }
  return { checked: rows.length, fresh };
}

/** How the whole list stands, for the Lead Engine page. */
export async function aliveCounts() {
  const { ACTIVE_SQL, BEST_SQL, INACTIVE_SQL } = await import("./active");
  const [r] = await q<{ active: number; inactive: number; total: number; waiting: number; best: number }>(
    `SELECT count(*) FILTER (WHERE ${ACTIVE_SQL})::int active, count(*) FILTER (WHERE ${INACTIVE_SQL})::int inactive, count(*)::int total,
       count(*) FILTER (WHERE ${BEST_SQL})::int best,
       count(*) FILTER (WHERE website IS NOT NULL AND NOT (extra ? 'aliveAt'))::int waiting
     FROM le_leads WHERE kind = 'business'`,
  );
  return { active: Number(r?.active ?? 0), inactive: Number(r?.inactive ?? 0), total: Number(r?.total ?? 0), waiting: Number(r?.waiting ?? 0), best: Number(r?.best ?? 0) };
}
