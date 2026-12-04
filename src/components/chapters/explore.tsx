import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BrandVisual } from "@/components/portfolio/brand-visual";
import { BRANDS, industryLabel } from "@/data/site/brands";
import { pad2, scene } from "@/data/site/scenes";

/** Scene 07 — Exploration: a first look at the work as five plates at different depths. */
export function Explore() {
  const s = scene(7);
  // Five brands with approved photography; depth and offset give the layered look.
  const plates = [
    { slug: "velmora-skin", depth: 6 },
    { slug: "axent-audio", depth: 14 },
    { slug: "northvale", depth: 4 },
    { slug: "ember-oak", depth: 16 },
    { slug: "westhaven-estates", depth: 9 },
  ].flatMap((p) => {
    const brand = BRANDS.find((b) => b.slug === p.slug);
    return brand ? [{ ...p, brand }] : [];
  });

  return (
    <section className="aw-explore aw-section" aria-labelledby="explore-title">
      <div className="aw-shell">
        <header className="aw-explore-head">
          <p className="aw-slate" data-reveal="fade">
            <b>SC {pad2(s.id)}</b> {s.name}
          </p>
          <h2 id="explore-title" className="aw-h2" data-reveal>
            {s.text.headline}
          </h2>
          <p className="aw-lead" data-reveal data-delay="0.1">
            {s.text.support}
          </p>
          <Link href="/work" className="aw-link" data-reveal data-delay="0.15">
            <span>See all eight projects</span>
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </header>
        <ul className="aw-explore-plates">
          {plates.map(({ brand, depth }, i) => (
            <li key={brand.slug} className={`is-${i + 1}`}>
              <Link href={`/work/${brand.slug}`} data-parallax={depth}>
                <BrandVisual brand={brand} sizes="(max-width: 900px) 46vw, 26vw" />
                <span className="aw-explore-cap">
                  <b>{brand.name}</b>
                  <i>{industryLabel(brand.industry)} · Concept project</i>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
