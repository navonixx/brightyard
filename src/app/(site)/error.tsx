"use client";

import Link from "next/link";

export default function SiteError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="aw-shell aw-page-top aw-section" aria-labelledby="err-title" role="alert">
      <p className="aw-slate">
        <b>Error</b> Something went wrong
      </p>
      <h1 id="err-title" className="aw-h1" style={{ marginTop: 20, maxWidth: "12em" }}>
        This page didn’t load properly.
      </h1>
      <p className="aw-lead" style={{ marginTop: 20 }}>
        Please try again. If it keeps happening, email alderwellcreative@gmail.com.
      </p>
      <div className="aw-hero-cta" style={{ marginTop: 32 }}>
        <button type="button" className="aw-btn is-primary" onClick={reset}>
          Try again
        </button>
        <Link href="/" className="aw-btn is-ghost">
          Back to the homepage
        </Link>
      </div>
    </section>
  );
}
