import Link from "next/link";
import { Motion } from "@/components/cinematic/motion";
import { BrandVisual } from "@/components/portfolio/brand-visual";
import { SiteImage } from "@/components/ui/site-image";
import type { AssetId } from "@/data/site/assets";
import { BRANDS, industryLabel } from "@/data/site/brands";
import { pad2, scene } from "@/data/site/scenes";
import { JourneyMotion } from "./journey-motion";

// The photo each brand shows on the gallery wall (a different one from its portfolio plate).
const WALL: Record<string, AssetId> = {
  "velmora-skin": "velmora-03",
  "ember-oak": "ember-oak-02",
  northvale: "northvale-02",
  "axent-audio": "axent-02",
  "westhaven-estates": "westhaven-04",
  "forge-athletics": "forge-01",
  aurevant: "aurevant-03",
};

// Scene 12: one photograph per industry (ClarityOS keeps its drawn interface).
const INDUSTRY_PHOTO: Record<string, AssetId | undefined> = {
  beauty: "ind-beauty",
  food: "ember-oak-06",
  fashion: "northvale-06",
  electronics: "axent-06",
  property: "westhaven-05",
  fitness: "forge-05",
  watches: "ind-watches",
};

/**
 * Chapter 03 — Portal Journey (scenes 09–12): threshold → transit → gallery arrival → orientation.
 * Server-rendered as stacked blocks; JourneyMotion upgrades it to a scrubbed sticky sequence.
 */
export function Journey() {
  const [threshold, transit, arrival, orientation] = [scene(9), scene(10), scene(11), scene(12)];
  return (
    <Motion as="section" id="journey" className="aw-journey" data-chapter="journey" aria-labelledby="journey-title">
      <JourneyMotion />
      <a className="aw-j-skip" href="#journey-nav">
        Skip the portal sequence
      </a>
      <div className="aw-j-track">
        <div className="aw-j-stage">
          <div className="aw-j-layer is-ring">
            <SiteImage id="cin-neon-arch" sizes="100vw" alt="" />
          </div>
          <div className="aw-j-layer is-tunnel">
            <SiteImage id="cin-neon-tunnel" sizes="100vw" alt="" />
          </div>
          <div className="aw-j-flash" aria-hidden="true" />

          <div className="aw-j-beat is-1">
            <p className="aw-slate is-plain">
              <b>CH 03</b> Portal Journey · SC {pad2(threshold.id)}
            </p>
            <h2 id="journey-title" className="aw-h2">
              {threshold.text.headline}
            </h2>
          </div>
          <div className="aw-j-beat is-2">
            <p className="aw-slate is-plain">
              <b>SC {pad2(transit.id)}</b> {transit.name}
            </p>
            <p className="aw-h2">{transit.text.headline}</p>
          </div>

          <div className="aw-j-gallery">
            <div className="aw-j-hall" aria-hidden="true">
              <SiteImage id="cin-neon-gallery" sizes="100vw" alt="" />
            </div>
            <header>
              <p className="aw-slate is-plain">
                <b>SC {pad2(arrival.id)}</b> {arrival.name}
              </p>
              <p className="aw-h2">{arrival.text.headline}</p>
            </header>
            <ul className="aw-j-wall">
              {BRANDS.map((brand, i) => (
                <li key={brand.slug} style={{ "--i": i } as React.CSSProperties}>
                  <Link href={`/work/${brand.slug}`}>
                    <BrandVisual brand={brand} image={WALL[brand.slug]} sizes="(max-width: 900px) 58vw, 15vw" />
                    <span>
                      <b>{brand.name}</b>
                      <i>{industryLabel(brand.industry)}</i>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div id="journey-nav" className="aw-shell aw-j-nav">
        <p className="aw-slate" data-reveal="fade">
          <b>SC {pad2(orientation.id)}</b> {orientation.name}
        </p>
        <h3 className="aw-h2" data-reveal>
          {orientation.text.headline}
        </h3>
        <nav aria-label="Portfolio by industry">
          <ul className="aw-j-industries" data-stagger>
            {BRANDS.map((brand, i) => (
              <li key={brand.slug}>
                <Link href={`/work?industry=${brand.industry}`}>
                  <span className="aw-j-ind-media">
                    {INDUSTRY_PHOTO[brand.industry] ? (
                      <SiteImage id={INDUSTRY_PHOTO[brand.industry]!} sizes="(max-width: 900px) 40vw, 20vw" alt="" />
                    ) : (
                      <BrandVisual brand={brand} sizes="(max-width: 900px) 40vw, 20vw" showName={false} />
                    )}
                  </span>
                  <small>{pad2(i + 1)}</small>
                  <b>{industryLabel(brand.industry)}</b>
                  <i>{brand.name}</i>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </Motion>
  );
}
