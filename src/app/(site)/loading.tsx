/**
 * Route loading state. It fills the viewport so the footer starts below the fold: when the page
 * streams in (for example on the first request to a cold server), nothing visible moves.
 */
export default function Loading() {
  return (
    <div className="aw-shell aw-page-top aw-section aw-route-loading" role="status" aria-live="polite">
      <span className="aw-loading" aria-hidden="true" />
      <span className="aw-sr">Loading…</span>
    </div>
  );
}
