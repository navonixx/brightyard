import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Motion } from "@/components/cinematic/motion";
import { SiteImage } from "@/components/ui/site-image";
import { pad2, scene } from "@/data/site/scenes";

/**
 * Chapter 09 — Final Call (scenes 36–37): the brand colours converge, the original roundel
 * returns, and the page asks for the project. `variant="page"` is the shorter version used at the
 * bottom of inner pages.
 */
export function Closing({ variant = "home" }: { variant?: "home" | "page" }) {
  const [ret, final] = [scene(36), scene(37)];
  const home = variant === "home";
  return (
    <Motion as="section" id="start" className={`aw-closing${home ? "" : " is-page"}`} data-chapter={home ? "closing" : undefined} aria-labelledby="closing-title">
      <div className="aw-closing-bg" aria-hidden="true">
        <SiteImage id="cin-backdrop" sizes="100vw" alt="" />
      </div>
      <div className="aw-shell aw-closing-inner">
        {home && (
          <div className="aw-return">
            <p className="aw-slate is-plain" data-reveal="fade">
              <b>CH 09</b> Final Call · SC {pad2(ret.id)}
            </p>
            <div className="aw-return-logo" data-reveal="scale">
              <span className="aw-return-beam is-pink" aria-hidden="true" />
              <span className="aw-return-beam is-cyan" aria-hidden="true" />
              <SiteImage id="brand-roundel" sizes="(max-width: 700px) 64vw, 340px" />
            </div>
            <p className="aw-return-line" data-reveal>
              {ret.text.headline}
            </p>
          </div>
        )}
        <div className="aw-final">
          {home && (
            <p className="aw-slate is-plain" data-reveal="fade">
              <b>SC {pad2(final.id)}</b> {final.name}
            </p>
          )}
          <h2 id="closing-title" className="aw-h1" data-reveal>
            Let’s Build Something <span className="aw-grad">Extraordinary.</span>
          </h2>
          <p className="aw-lead" data-reveal data-delay="0.1">
            {final.text.support} We reply to every enquiry by email.
          </p>
          <div className="aw-hero-cta" data-reveal data-delay="0.15">
            <Link href="/contact" className="aw-btn is-primary">
              Start Your Project <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
            <Link href="/work" className="aw-btn is-ghost">
              Explore Our Work
            </Link>
          </div>
        </div>
      </div>
    </Motion>
  );
}
