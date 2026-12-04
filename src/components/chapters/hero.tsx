import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { SiteImage } from "@/components/ui/site-image";
import { scene } from "@/data/site/scenes";
import { INTRO_SCRIPT, Opening } from "./opening";

/**
 * Chapters 01–02, first viewport. The stage holds the timed opening (scenes 01–04) and, beneath it,
 * scene 05 — Brand Arrival: the Orbit-A, the main headline and both calls to action.
 */
export function Hero() {
  const arrival = scene(5);
  return (
    <section id="opening" className="aw-hero" data-chapter="opening" aria-labelledby="hero-title">
      <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
      <div className="aw-hero-art">
        <SiteImage id="cin-logo-hero" sizes="(max-width: 900px) 130vw, 78vw" priority />
      </div>
      <div className="aw-shell aw-hero-copy">
        <p className="aw-slate">
          <b>Alderwell Creative</b> Digital creative agency
        </p>
        <h1 id="hero-title" className="aw-h1">
          Creativity, <span className="aw-grad">Engineered</span> to Move Brands Forward.
        </h1>
        <p className="aw-lead">{arrival.text.support}</p>
        <div className="aw-hero-cta">
          <Link href="/work" className="aw-btn is-primary">
            Explore Our Work <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
          <Link href="/contact" className="aw-btn is-ghost">
            Start a Project
          </Link>
        </div>
      </div>
      <a href="#hero" className="aw-hero-scroll">
        <span>Scroll</span>
        <ArrowDown size={16} aria-hidden="true" />
      </a>
      <Opening />
    </section>
  );
}
