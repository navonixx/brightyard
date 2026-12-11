import "server-only";
import type { Lead } from "@/lib/db/schema";
import { q } from "@/lib/leadengine/db";

/**
 * What a prospect tells us on their preview page has to reach BOTH lead tables: the main `leads`
 * row (the preview) and the Lead Engine row it came from (Hot Leads, follow-ups, the email sender).
 * Without this a person who said yes, or no, keeps getting follow-ups.
 */

/** They pressed "Keep this website" and left an amount + email. Stops every follow-up. */
export async function recordYes(lead: Lead, claim: { amount: number; email: string; note: string }): Promise<void> {
  await q(
    `UPDATE le_leads SET updated_at = now(),
       status = CASE WHEN status = 'won' THEN status ELSE 'replied' END,
       contacted_at = COALESCE(contacted_at, now()),
       extra = extra || jsonb_build_object('claimAmount', $2::int, 'claimEmail', $3::text, 'claimNote', $4::text, 'claimAt', now())
     WHERE lead_id = $1`,
    [lead.id, claim.amount, claim.email, claim.note],
  );
}

/**
 * They pressed "Not for me". US law (CAN-SPAM): never email that address again, so every
 * Lead Engine row with the same email is closed too, not only the one behind this preview.
 */
export async function recordNo(lead: Lead): Promise<void> {
  await q(
    `UPDATE le_leads SET updated_at = now(), status = 'lost', extra = extra || jsonb_build_object('optedOutAt', now())
     WHERE lead_id = $1 OR ($2::text IS NOT NULL AND lower(email) = lower($2::text))`,
    [lead.id, lead.email],
  );
}

/** True when this address asked us to stop, on any lead. Checked right before every email is sent. */
export async function emailBlocked(email: string): Promise<boolean> {
  const rows = await q(
    `SELECT 1 FROM le_leads WHERE lower(email) = lower($1) AND (extra ? 'optedOutAt' OR status = 'lost')
     UNION ALL
     SELECT 1 FROM leads WHERE lower(email) = lower($1) AND status = 'opted_out' LIMIT 1`,
    [email],
  );
  return rows.length > 0;
}
