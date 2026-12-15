import "server-only";
import { nextTouch } from "./cadence";
import { q } from "./db";
import type { Lead } from "./leads";

/** Emailed leads whose next contact (see cadence.ts) is an email follow-up that is due now. */
export async function followUpsDue(now = Date.now()): Promise<(Lead & { step: 1 | 2 })[]> {
  const rows = await q<Lead>(
    `SELECT l.* FROM le_leads l LEFT JOIN leads m ON m.id = l.lead_id
     WHERE l.status = 'contacted' AND l.email IS NOT NULL AND NOT (l.extra ? 'optedOutAt') AND COALESCE(l.extra->>'gOk', 'true') <> 'false'
       AND COALESCE(m.status, '') NOT IN ('opted_out', 'interested', 'won', 'lost')
       AND l.contacted_at > now() - interval '31 days'
     ORDER BY l.contacted_at LIMIT 500`,
  );
  return rows
    .flatMap((l) => {
      const t = nextTouch(l, now);
      if (!t || t.due > now || (t.key !== "emailFollow" && t.key !== "emailLast")) return [];
      return [{ ...l, step: (t.key === "emailFollow" ? 1 : 2) as 1 | 2 }];
    })
    .slice(0, 30);
}

export async function markFollowUpSent(id: number) {
  await q(
    `UPDATE le_leads SET extra = extra || jsonb_build_object('followups', COALESCE((extra->>'followups')::int, 0) + 1, 'lastFollowUp', now()), updated_at = now() WHERE id = $1`,
    [id],
  );
}
