"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BRANDS, FACE_VAR, INDUSTRIES, industryLabel, type IndustryId } from "@/data/site/brands";
import { BrandVisual } from "./brand-visual";

const isIndustry = (v: string | null | undefined): v is IndustryId => !!v && INDUSTRIES.some((i) => i.id === v);

/**
 * Portfolio grid with industry filters. The filter lives in the URL (?industry=…) so a filtered
 * view can be shared and the back button works; links from the homepage open it pre-filtered.
 */
/** The ?industry filter is read on the server and passed in, so nothing swaps during hydration. */
export function WorkIndex({ industry }: { industry?: string }) {
  return <WorkView active={isIndustry(industry) ? industry : "all"} />;
}

/** Prerendered stand-in while the URL is read: all eight projects, same layout. */
export function WorkIndexFallback() {
  return <WorkView active="all" />;
}

const filterHref = (id: IndustryId | "all") => (id === "all" ? "/work" : `/work?industry=${id}`);

function WorkView({ active }: { active: IndustryId | "all" }) {
  const list = active === "all" ? BRANDS : BRANDS.filter((b) => b.industry === active);

  return (
    <>
      <nav className="aw-chips aw-work-filters" aria-label="Filter by industry">
        <Link href={filterHref("all")} replace scroll={false} className="aw-chip" aria-current={active === "all" ? "true" : undefined}>
          All <small>{BRANDS.length}</small>
        </Link>
        {INDUSTRIES.map((i) => (
          <Link key={i.id} href={filterHref(i.id)} replace scroll={false} className="aw-chip" aria-current={active === i.id ? "true" : undefined}>
            {i.label}
          </Link>
        ))}
      </nav>
      <p className="aw-sr" role="status" aria-live="polite">
        {active === "all" ? `Showing all ${list.length} projects.` : `Showing ${list.length} ${industryLabel(active)} project${list.length === 1 ? "" : "s"}.`}
      </p>
      <ul className="aw-work-grid">
        {list.map((brand, i) => (
          <li key={brand.slug} className={i % 3 === 0 ? "is-wide" : undefined} style={{ "--w-bg": brand.theme.bg, "--w-ink": brand.theme.ink } as CSSProperties}>
            <Link href={`/work/${brand.slug}`} className="aw-work-card">
              <span className="aw-work-media">
                <BrandVisual brand={brand} sizes={i % 3 === 0 ? "(max-width: 900px) 100vw, 66vw" : "(max-width: 900px) 100vw, 33vw"} />
              </span>
              <span className="aw-work-text">
                <span className="aw-work-meta">
                  {industryLabel(brand.industry)} <span className="aw-tag">Concept project</span>
                </span>
                <b style={{ fontFamily: FACE_VAR[brand.face] }}>{brand.name}</b>
                <span className="aw-work-line">{brand.line}</span>
                <ArrowUpRight size={22} aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
