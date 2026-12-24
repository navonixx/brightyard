import "server-only";
import { metaConfig } from "@/lib/social/publish";
import { activeSince } from "./active";
import { getSetting, q, setSetting } from "./db";

/**
 * Instagram proof of activity: Meta's official Business Discovery API, called with our own connected
 * Instagram account, returns another business account's followers, post count and newest post date.
 * It works only for Business/Creator accounts (personal ones are reported as "personal").
 * It shares Meta's rate limit with our auto-posting, so it slows down well before the limit and
 * pauses for an hour if Meta says to: posting always comes first.
 */
export type IgState = "active" | "old" | "personal" | "missing";

export function igHandle(url: string | null | undefined): string | null {
  const m = String(url ?? "").match(/instagram\.com\/(?:_u\/)?([A-Za-z0-9._]{1,30})/i);
  const h = m?.[1]?.replace(/\.+$/, "");
  return h && !/^(p|reel|reels|explore|stories|accounts|tv|direct|about|developer|legal)$/i.test(h) ? h.toLowerCase() : null;
}

const GRAPH = "https://graph.facebook.com/v21.0";
const PAUSE = "igPauseUntil";

/** Highest share of the rate limit Meta reports as used (0–100). */
function used(res: Response): number {
  let top = 0;
  for (const h of ["x-app-usage", "x-business-use-case-usage", "x-ad-account-usage"]) {
    const raw = res.headers.get(h);
    if (!raw) continue;
    for (const m of raw.matchAll(/"(?:call_count|total_cputime|total_time)":\s*(\d+)/g)) top = Math.max(top, Number(m[1]));
  }
  return top;
}

type Check = { state: IgState; last: string | null; followers: number | null; posts: number | null };

export async function igCheck(handle: string): Promise<{ check: Check | null; usage: number; limited: boolean }> {
  const cfg = await metaConfig();
  if (!cfg) throw new Error("Instagram isn't connected (Social → Setup).");
  const fields = `business_discovery.username(${handle}){followers_count,media_count,media.limit(1){timestamp}}`;
  const res = await fetch(`${GRAPH}/${cfg.igId}?${new URLSearchParams({ fields, access_token: cfg.token })}`, { cache: "no-store", signal: AbortSignal.timeout(20_000) });
  const usage = used(res);
  const data = (await res.json()) as { business_discovery?: { followers_count?: number; media_count?: number; media?: { data?: { timestamp?: string }[] } }; error?: { code?: number; error_subcode?: number; message?: string } };
  if (data.error) {
    const { code = 0, message = "" } = data.error;
    if ([4, 17, 32, 613].includes(code) || /limit/i.test(message)) return { check: null, usage: 100, limited: true };
    // Not a Business/Creator account, or the username doesn't exist any more.
    if (code === 110 || code === 100) return { check: { state: /not exist|cannot be found|invalid user/i.test(message) ? "missing" : "personal", last: null, followers: null, posts: null }, usage, limited: false };
    throw new Error(message || `Instagram answered error ${code}`);
  }
  const b = data.business_discovery ?? {};
  const last = b.media?.data?.[0]?.timestamp ?? null;
  return {
    check: { state: last && new Date(last) >= activeSince() ? "active" : "old", last, followers: b.followers_count ?? null, posts: b.media_count ?? null },
    usage,
    limited: false,
  };
}

/**
 * Checks up to `n` leads that have an Instagram link and no fresh answer. Leads with an email that
 * aren't proven active yet go first: they gain the most.
 */
export async function igBatch(n = 50): Promise<{ checked: number; active: number; paused?: string }> {
  const until = await getSetting(PAUSE);
  if (until && new Date(until) > new Date()) return { checked: 0, active: 0, paused: until };
  const { ACTIVE_SQL } = await import("./active");
  const rows = await q<{ id: number; ig: string }>(
    `SELECT id, socials->>'instagram' ig FROM le_leads
     WHERE socials ? 'instagram' AND (NOT (extra ? 'igAt') OR (extra->>'igAt')::timestamptz < now() - interval '60 days')
     ORDER BY (extra ? 'igAt'), (email IS NOT NULL AND NOT ${ACTIVE_SQL}) DESC, (email IS NOT NULL) DESC, id DESC LIMIT $1`,
    [n],
  );
  let checked = 0;
  let active = 0;
  for (const r of rows) {
    const handle = igHandle(r.ig);
    let check: Check | null = { state: "missing", last: null, followers: null, posts: null };
    if (handle) {
      const res = await igCheck(handle).catch(() => null);
      if (res?.limited || (res && res.usage >= 60)) {
        const pause = new Date(Date.now() + 60 * 60_000).toISOString();
        await setSetting(PAUSE, pause);
        if (res.check) await save(r.id, res.check);
        return { checked: checked + (res.check ? 1 : 0), active, paused: pause };
      }
      if (!res) continue; // network trouble: try this one again next time
      check = res.check;
    }
    await save(r.id, check!);
    checked++;
    if (check!.state === "active") active++;
    await new Promise((resolve) => setTimeout(resolve, 400));
  }
  return { checked, active };
}

const save = (id: number, c: Check) =>
  q(
    `UPDATE le_leads SET updated_at = now(), extra = extra || jsonb_build_object('igAt', now(), 'igState', $2::text, 'igLastPost', $3::text, 'igFollowers', $4::int, 'igPosts', $5::int) WHERE id = $1`,
    [id, c.state, c.last, c.followers, c.posts],
  );
