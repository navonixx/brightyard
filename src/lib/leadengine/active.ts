/**
 * The one rule for "is this business alive?": Google says it is operating AND a customer reviewed
 * it this year. (In January "this year" is too short to mean anything, so it never goes below
 * six months.) Every list and every sender uses this, so a dead business can't slip through.
 */
export function activeSince(now = Date.now()): Date {
  const thisYear = Date.UTC(new Date(now).getUTCFullYear(), 0, 1);
  return new Date(Math.min(thisYear, now - 182 * 86_400_000));
}

/** The same rule in SQL, for the columns of le_leads. verify.ts fills in gOk and gReviewAt. */
export const ACTIVE_SQL = `(extra->>'gOk' = 'true' AND (extra->>'gReviewAt')::timestamptz >= LEAST(date_trunc('year', now()), now() - interval '182 days'))`;

/** Fewer Google reviews than this and the business is too small or too quiet to be worth a lookup. */
export const MIN_REVIEWS = 10;
export const MIN_RATING = 3.8;
/** A Business Finder site score from here up means the website is visibly weak. */
export const WEAK_SITE = 35;
