/**
 * The one rule for "is this business alive?". A business counts as active only with proof from this
 * year: Google says it is operating and a customer reviewed it this year, OR its own website was
 * updated this year, OR it registered with the state this year (and Google hasn't said it closed). In January "this year" is too short to mean
 * anything, so it never goes below six months. Every list and every sender uses this, so a dead
 * business can't slip through.
 */
export function activeSince(now = Date.now()): Date {
  const thisYear = Date.UTC(new Date(now).getUTCFullYear(), 0, 1);
  return new Date(Math.min(thisYear, now - 182 * 86_400_000));
}

const SINCE = `LEAST(date_trunc('year', now()), now() - interval '182 days')`;
// COALESCE: a missing date must count as "no", not as SQL's unknown (NOT unknown is still unknown).
const GOOGLE_OK = `COALESCE(extra->>'gOk' = 'true' AND (extra->>'gReviewAt')::timestamptz >= ${SINCE}, false)`;
const GOOGLE_CLOSED = `COALESCE(extra->>'gWhy', '') LIKE 'closed%'`;
const SITE_FRESH = `COALESCE((extra->>'siteChanged')::timestamptz >= ${SINCE}, false)`;
/** Registered with the state this year (a brand-new business). */
const REGISTERED = `COALESCE((extra->>'registeredAt')::timestamptz >= ${SINCE}, false)`;

/** The same rule in SQL, for the columns of le_leads. verify.ts fills in the g* fields, alive.ts the site* fields. */
export const ACTIVE_SQL = `(${GOOGLE_OK} OR ((${SITE_FRESH} OR ${REGISTERED}) AND NOT ${GOOGLE_CLOSED}))`;

/**
 * Proof that a business is NOT active: Google says closed, not listed, or no review this year; or its
 * website is gone; or the website says it was last changed before this year. Never true together
 * with ACTIVE_SQL.
 */
export const INACTIVE_SQL = `(NOT ${ACTIVE_SQL} AND COALESCE(${GOOGLE_CLOSED} OR extra->>'gOk' = 'false' OR extra->>'siteState' IN ('gone', 'old'), false))`;

/** Neither: nobody has checked yet, or the check found no date either way. */
export const UNPROVEN_SQL = `(NOT ${ACTIVE_SQL} AND NOT ${INACTIVE_SQL})`;

/** Fewer Google reviews than this and the business is too small or too quiet to be worth a lookup. */
export const MIN_REVIEWS = 10;
export const MIN_RATING = 3.8;
/** A Business Finder site score from here up means the website is visibly weak. */
export const WEAK_SITE = 35;
