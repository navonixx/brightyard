import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Intro, INTRO_SCRIPT } from "./intro";
import { LiveBuild } from "./live-build";

/**
 * Homepage hero: a clear promise on the left, the live build on the right (code typing while a
 * website assembles), over a slow aurora background. The logo-zoom intro plays once per session.
 */
export function Hero() {
  return (
    <section className="aw-hero" aria-labelledby="hero-title">
      <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
      <div className="aw-hero-bg" aria-hidden="true">
        <span className="aw-blob is-a" />
        <span className="aw-blob is-b" />
        <span className="aw-blob is-c" />
        <span className="aw-aurora" />
        <span className="aw-hero-grid" />
        <span className="aw-grain" />
      </div>

      <div className="aw-shell aw-hero-inner">
        <div className="aw-hero-copy">
          <p className="aw-slate">Digital creative agency</p>
          <h1 id="hero-title" className="aw-hero-title">
            We build websites, apps and brands that grow businesses.
          </h1>
          <p className="aw-lead">
            Design, development and AI under one roof — plus a library of images, templates and prompts you can use on your own.
          </p>
          <div className="aw-hero-cta">
            <Link href="/contact" className="aw-btn is-primary">
              Start a project <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
            <Link href="/work" className="aw-btn is-ghost">
              Explore our work
            </Link>
          </div>
          <ul className="aw-hero-points">
            <li>Websites &amp; apps</li>
            <li>Logos &amp; branding</li>
            <li>AI chatbots</li>
          </ul>
        </div>
        <LiveBuild />
      </div>

      <Intro />
    </section>
  );
}
