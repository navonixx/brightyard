import Link from "next/link";

export default function NotFound() {
  return (
    <section className="aw-shell aw-page-top aw-section" aria-labelledby="nf-title">
      <p className="aw-slate">
        <b>404</b> Page not found
      </p>
      <h1 id="nf-title" className="aw-h1" style={{ marginTop: 20, maxWidth: "12em" }}>
        This page took a different path.
      </h1>
      <p className="aw-lead" style={{ marginTop: 20 }}>
        The address may be mistyped, or the page has moved.
      </p>
      <div className="aw-hero-cta" style={{ marginTop: 32 }}>
        <Link href="/" className="aw-btn is-primary">
          Back to the homepage
        </Link>
        <Link href="/work" className="aw-btn is-ghost">
          See our work
        </Link>
      </div>
    </section>
  );
}
