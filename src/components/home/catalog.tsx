"use client";

import Image from "next/image";
import { ArrowRight, ArrowUpRight, ChevronDown } from "lucide-react";
import { useState } from "react";
import { InquiryForm } from "../inquiry-form";
import {
  customOffers,
  industries,
  offers,
  type DemoCard,
} from "@/lib/studio-catalog";
import { CAMPAIGNS } from "@/lib/portfolio";

export function Catalog({ demos }: { demos: DemoCard[] }) {
  const [sector, setSector] = useState(-1);
  const [request, setRequest] = useState("A new website");
  const [all, setAll] = useState(false);
  const [campaign, setCampaign] = useState("pendant");
  const related = demos.filter(
    (d) => sector < 0 || d.industry === industries[sector],
  );
  const products = offers.filter(
    (o) => sector < 0 || o.sectors.includes(sector),
  );
  const collection = CAMPAIGNS.find((c) => c.slug === campaign);
  function ask(title: string, label: string) {
    return (
      <a
        className="ac-text-link"
        href="#start"
        onClick={() => setRequest(title)}
      >
        {label} <ArrowUpRight size={14} />
      </a>
    );
  }
  return (
    <div className="ac-directory">
      <section className="ac-shell ac-industry" id="industries">
        <div>
          <p className="ac-kicker">The directory</p>
          <h2>Browse by Industry</h2>
        </div>
        <div
          className="ac-filters"
          aria-label="Filter demos and shop by industry"
        >
          {["All industries", ...industries].map((item, i) => (
            <button
              type="button"
              key={item}
              aria-pressed={sector === i - 1}
              onClick={() => {
                setSector(i - 1);
                setAll(false);
              }}
            >
              {item}
            </button>
          ))}
        </div>
        <p className="ac-results" role="status">
          {related.length} live {related.length === 1 ? "demo" : "demos"} ·{" "}
          {products.length} shop previews
          {sector >= 0 ? " for " + industries[sector] : ""}
        </p>
      </section>
      <section id="work" tabIndex={-1} className="ac-shell ac-section">
        <div className="ac-section-head" id="websites">
          <div>
            <p className="ac-kicker">Selected work</p>
            <h2>Live Website Demos</h2>
          </div>
          <p>Open a concept site and try it as a customer.</p>
        </div>
        <div className="ac-demo-grid">
          {(all ? related : related.slice(0, 3)).map((d) => (
            <article className="ac-demo" key={d.slug}>
              <a
                className="ac-cover"
                href={"/demo/" + d.slug}
                aria-label={"Open " + d.name + " concept demo"}
              >
                <Image
                  fill
                  src={d.cover}
                  alt={d.name + " concept preview"}
                  sizes="(max-width:700px) 90vw, 32vw"
                  unoptimized
                />
                <span>
                  <ArrowUpRight size={20} />
                </span>
              </a>
              <small>{d.industry} · Concept demo</small>
              <h3>
                <a href={"/demo/" + d.slug}>{d.name}</a>
              </h3>
              <p>{d.note}</p>
              <div>
                <a className="ac-text-link" href={"/demo/" + d.slug}>
                  Try demo <ArrowRight size={14} />
                </a>
                {ask("Launch " + d.name, "Launch It for Me")}
              </div>
            </article>
          ))}
        </div>
        {!related.length && (
          <div className="ac-empty">
            <p>
              There are no live {industries[sector].toLowerCase()} demos in the
              gallery yet.
            </p>
            {ask(
              "Custom website for " + industries[sector],
              "Discuss a custom site",
            )}
          </div>
        )}
        {related.length > 3 && (
          <button
            type="button"
            className="ac-secondary ac-more"
            aria-expanded={all}
            onClick={() => setAll(!all)}
          >
            {all
              ? "Show featured demos"
              : "See all " + related.length + " demos"}{" "}
            <ChevronDown size={15} />
          </button>
        )}
      </section>
      <section id="shop" className="ac-shell ac-section">
        <div className="ac-section-head">
          <div>
            <p className="ac-kicker">Products & kits</p>
            <h2>Digital Shop Preview</h2>
          </div>
          <p>
            Browse what’s included. Download editions are in development, and
            custom kits are scoped by inquiry.
          </p>
        </div>
        <div className="ac-shop">
          {products.map((o) => (
            <details key={o.title}>
              <summary>
                <Image
                  src={o.image}
                  alt=""
                  width={80}
                  height={58}
                  unoptimized
                />
                <span>
                  <small>{o.format}</small>
                  <strong>{o.title}</strong>
                </span>
                <ChevronDown size={18} />
              </summary>
              <div className="ac-product-detail">
                <p>{o.detail}</p>
                {o.format === "Live concepts" ? (
                  <a className="ac-text-link" href="#work">
                    Explore previews <ArrowRight size={14} />
                  </a>
                ) : (
                  ask(
                    o.title,
                    o.format === "Custom bundle"
                      ? "Request a quote"
                      : "Ask about availability",
                  )
                )}
              </div>
            </details>
          ))}
        </div>
      </section>
      <section id="services" className="ac-shell ac-section">
        <div className="ac-section-head">
          <div>
            <p className="ac-kicker">Commission the studio</p>
            <h2>Custom Services</h2>
          </div>
          <p>
            Bring a single brief or build a creative partnership that carries
            through the year.
          </p>
        </div>
        <div className="ac-custom">
          {customOffers.map(([name, type, detail]) => (
            <article key={name}>
              <small>{type}</small>
              <h3>{name}</h3>
              <p>{detail}</p>
              {ask(
                name,
                name.startsWith("Done")
                  ? "Launch It for Me"
                  : "Discuss the scope",
              )}
            </article>
          ))}
        </div>
        <div className="ac-samples" id="photography">
          <div className="ac-samples-head">
            <div>
              <p className="ac-kicker">Campaign studies</p>
              <h3>{collection?.title ?? "Midnight Pendant"}</h3>
            </div>
            <label>
              Choose a concept{" "}
              <select
                value={campaign}
                onChange={(e) => setCampaign(e.target.value)}
              >
                <option value="pendant">Alderwell Creative</option>
                {CAMPAIGNS.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.brand}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="ac-sample-grid">
            {(collection
              ? collection.shots
                  .filter((_, i) => [0, 1, 3].includes(i))
                  .map((s) => [s.src, s.kind, s.alt])
              : [
                  [
                    "/brand/orbit-identity.webp",
                    "Logo & identity",
                    "Orbit-A on its construction grid and print card",
                  ],
                  [
                    "/brand/orbit-pendant.webp",
                    "Product photography",
                    "Midnight pendant in the studio",
                  ],
                  [
                    "/brand/orbit-advert.webp",
                    "Campaign & social graphics",
                    "Pendant campaign in multiple ad placements",
                  ],
                ]
            ).map(([src, label, alt]) => (
              <figure key={src}>
                <Image
                  width={640}
                  height={410}
                  unoptimized
                  src={src}
                  alt={alt}
                />
                <figcaption>{label}</figcaption>
              </figure>
            ))}
            <figure id="video">
              <video
                key={campaign}
                controls
                playsInline
                preload="none"
                poster={
                  collection?.reelPoster ?? "/brand/orbit-pendant-film.webp"
                }
                src={collection?.reel ?? "/brand/orbit-pendant-film.webm"}
                aria-label={
                  (collection?.title ?? "Midnight Pendant") + " concept film"
                }
              />
              <figcaption>Short video ad · Studio concept</figcaption>
            </figure>
          </div>
        </div>
      </section>
      <section id="start" className="ac-shell ac-contact">
        <div>
          <p className="ac-kicker">
            <i /> Project inquiries
          </p>
          <h2>Start a Project</h2>
          <p>
            Tell us what you’re building, who it’s for and when you’d like to
            launch.
          </p>
        </div>
        <InquiryForm service={request} />
      </section>
    </div>
  );
}
