import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { BrandVisual } from "@/components/portfolio/brand-visual";
import { SiteImage } from "@/components/ui/site-image";
import { BRANDS } from "@/data/site/brands";
import { SERVICE_LINES } from "@/data/site/company";
import { scene } from "@/data/site/scenes";
import { HeroMotion } from "./hero-motion";
import { INTRO_SCRIPT, Opening } from "./opening";

/**
 * Chapters 01–02, first viewport. The stage holds the timed opening (scenes 01–04) and, beneath it,
 * scene 05 — Brand Arrival: the energy horizon, the original Orbit-A, the eight concept brands in
 * orbit around it, the headline and both calls to action.
 *
 * Server-rendered and complete without JavaScript. HeroMotion adds pointer parallax and, on wide
 * screens that allow motion, a scroll-out where the camera pushes into the mark.
 */
export function Hero() {
  const arrival = scene(5);
  const lines = ["Creativity,", "Engineered", "to Move", "Brands Forward."];
  return (
    <section id="opening" className="aw-hero" data-chapter="opening" aria-labelledby="hero-title">
      <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
      <HeroMotion />
      <div className="aw-hero-track">
        <div className="aw-hero-stage">
          {/* Back to front: the Orbit-A on its reflective floor, the energy horizon blended over it,
              then the eight concept brands sweeping round the base of the mark. */}
          <div className="aw-hero-logo">
            <div className="aw-hero-par">
              <SiteImage id="cin-logo-hero" sizes="(max-width: 900px) 140vw, 72vw" priority />
            </div>
          </div>
          <div className="aw-hero-glow" aria-hidden="true">
            <div className="aw-hero-par">
              <SiteImage id="cin-energy-horizon" sizes="100vw" alt="" />
            </div>
          </div>
          <div className="aw-hero-orbit" aria-hidden="true">
            <div className="aw-hero-ring">
              <ul className="aw-hero-spin">
                {BRANDS.map((brand, i) => (
                  <li key={brand.slug} style={{ "--i": i } as CSSProperties}>
                    <BrandVisual brand={brand} sizes="180px" showName={false} />
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="aw-shell aw-hero-copy">
            <p className="aw-slate">
              <b>Alderwell Creative</b> Digital creative agency
            </p>
            <h1 id="hero-title" className="aw-hero-title">
              {lines.map((line, i) => (
                <span key={line} className="aw-hero-line" style={{ "--l": i } as CSSProperties}>
                  <span className={line === "Engineered" ? "aw-grad" : undefined}>{line}</span>
                </span>
              ))}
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

          <div className="aw-hero-foot">
            <div className="aw-hero-ticker" aria-label="What we make">
              <ul>
                {[...SERVICE_LINES, ...SERVICE_LINES].map((s, i) => (
                  <li key={`${s}-${i}`} aria-hidden={i >= SERVICE_LINES.length ? true : undefined}>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
            <a href="#hero" className="aw-hero-scroll">
              <span>Scroll</span>
              <ArrowDown size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
      <Opening />
    </section>
  );
}
