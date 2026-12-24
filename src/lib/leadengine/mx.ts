import "server-only";
import { resolveMx } from "node:dns/promises";
import { q } from "./db";

/**
 * Does the email's domain accept mail at all? An email on a domain with no mail servers bounces, and
 * bounces hurt the sending mailbox. Free mail (Gmail, Yahoo…) always does, so only business domains
 * are looked up, once per domain, and the answer (extra.mx) is written on every lead with that domain.
 */
const FREE = /^(gmail|googlemail|yahoo|ymail|rocketmail|hotmail|outlook|live|msn|aol|icloud|me|mac|comcast|att|sbcglobal|bellsouth|verizon|optonline|cox|charter|frontier|earthlink|protonmail|proton|gmx|zoho|mail|yandex)\.[a-z.]+$/i;

async function accepts(domain: string): Promise<boolean | null> {
  try {
    const mx = await Promise.race([resolveMx(domain), new Promise<never>((_, reject) => setTimeout(() => reject(new Error("slow")), 8000))]);
    return mx.some((r) => r.exchange && r.exchange !== ".");
  } catch (e) {
    const code = (e as { code?: string }).code;
    // The domain doesn't exist, or says it takes no mail.
    if (code === "ENOTFOUND" || code === "ENODATA" || code === "ESERVFAIL") return false;
    return null; // timeout or network trouble: ask again next time
  }
}

/** Looks up up to `n` domains not checked yet. Returns how many were checked and how many take no mail. */
export async function mxBatch(n = 300, parallel = 20): Promise<{ checked: number; dead: number }> {
  const rows = await q<{ d: string }>(
    `SELECT DISTINCT lower(split_part(email, '@', 2)) d FROM le_leads WHERE email IS NOT NULL AND NOT (extra ? 'mx') LIMIT $1`,
    [n * 3],
  );
  const free = rows.map((r) => r.d).filter((d) => FREE.test(d));
  if (free.length) await q(`UPDATE le_leads SET extra = extra || '{"mx": true}'::jsonb WHERE NOT (extra ? 'mx') AND lower(split_part(email, '@', 2)) = ANY($1::text[])`, ["{" + free.map((d) => `"${d}"`).join(",") + "}"]);
  const work = rows.map((r) => r.d).filter((d) => !FREE.test(d) && /^[a-z0-9.-]+\.[a-z]{2,}$/.test(d)).slice(0, n);
  let dead = 0;
  for (let i = 0; i < work.length; i += parallel) {
    await Promise.all(
      work.slice(i, i + parallel).map(async (d) => {
        const ok = await accepts(d);
        if (ok === null) return;
        if (!ok) dead++;
        await q(`UPDATE le_leads SET extra = extra || jsonb_build_object('mx', $2::boolean) WHERE lower(split_part(email, '@', 2)) = $1`, [d, ok]);
      }),
    );
  }
  return { checked: work.length + free.length, dead };
}
