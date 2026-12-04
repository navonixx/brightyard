import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Motion } from "@/components/cinematic/motion";
import { BrandVisual } from "@/components/portfolio/brand-visual";
import { SiteImage } from "@/components/ui/site-image";
import type { AssetId } from "@/data/site/assets";
import { BRANDS, FACE_VAR, industryLabel } from "@/data/site/brands";
import { pad2, scene } from "@/data/site/scenes";

/**
 * Chapter 05 — Industry Portfolio (scenes 17–24). Eight plates, one per concept brand, each in the
 * brand's own colours and typeface. Every plate carries the "Concept project" label.
 */
export function Portfolio() {
  return (
    <Motion as="section" id="portfolio" className="aw-portfolio" data-chapter="portfolio" aria-labelledby="portfolio-title">
      <header className="aw-shell aw-section aw-pf-head">
        <p className="aw-slate" data-reveal="fade">
          <b>CH 05</b> Industry Portfolio · SC 17–24
        </p>
        <h2 id="portfolio-title" className="aw-h2" data-reveal>
          Eight brands. Eight different answers.
        </h2>
        <p className="aw-lead" data-reveal data-delay="0.1">
          These are concept projects: fictional brands we created to show how we work across industries. Each has its own identity, photography direction and
          working website.
        </p>
      </header>

      {BRANDS.map((brand, i) => {
        const s = scene(brand.scene);
        const second = s.assets[1] as AssetId | undefined;
        const style = {
          "--pl-bg": brand.theme.bg,
          "--pl-ink": brand.theme.ink,
          "--pl-accent": brand.theme.accent,
          "--pl-soft": brand.theme.soft,
          "--pl-face": FACE_VAR[brand.face],
        } as CSSProperties;
        return (
          <article key={brand.slug} className={`aw-plate is-${brand.slug}${i % 2 ? " is-flip" : ""}`} style={style} aria-labelledby={`plate-${brand.slug}`}>
            <div className="aw-shell aw-plate-grid">
              <div className="aw-plate-media">
                <div className="aw-plate-lead" data-reveal="clip">
                  <div data-parallax="5">
                    <BrandVisual brand={brand} sizes="(max-width: 900px) 100vw, 46vw" showName={false} />
                  </div>
                </div>
                {second && (
                  <div className="aw-plate-second" data-reveal data-delay="0.2">
                    <SiteImage id={second} sizes="(max-width: 900px) 44vw, 20vw" />
                  </div>
                )}
              </div>
              <div className="aw-plate-copy">
                <p className="aw-plate-meta" data-reveal="fade">
                  <span>
                    {pad2(i + 1)} / {pad2(BRANDS.length)}
                  </span>
                  <span className="aw-tag">Concept project</span>
                </p>
                <h3 id={`plate-${brand.slug}`} className="aw-plate-name" data-reveal>
                  {brand.name}
                </h3>
                <p className="aw-plate-discipline" data-reveal data-delay="0.05">
                  {industryLabel(brand.industry)} — {brand.discipline}
                </p>
                <p className="aw-plate-line" data-reveal data-delay="0.1">
                  {brand.line}
                </p>
                <ul className="aw-plate-deliverables" data-reveal data-delay="0.15">
                  {brand.deliverables.slice(0, 4).map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
                <div className="aw-plate-links" data-reveal data-delay="0.2">
                  <Link href={`/work/${brand.slug}`} className="aw-plate-btn">
                    {s.text.headline} <ArrowUpRight size={18} aria-hidden="true" />
                  </Link>
                  <Link href={`/demo/${brand.slug}`} className="aw-plate-link">
                    Open the live demo<span className="aw-sr"> for {brand.name}</span>
                  </Link>
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </Motion>
  );
}
