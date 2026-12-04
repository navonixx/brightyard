export default function Loading() {
  return (
    <div className="aw-shell aw-page-top aw-section" role="status" aria-live="polite">
      <span className="aw-loading" aria-hidden="true" />
      <span className="aw-sr">Loading…</span>
    </div>
  );
}
