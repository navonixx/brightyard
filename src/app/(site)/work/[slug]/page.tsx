import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { Closing } from "@/components/chapters/closing";
import { BrandVisual } from "@/components/portfolio/brand-visual";
import { Gallery } from "@/components/portfolio/gallery";
import { BRANDS, FACE_VAR, getBrand, industryLabel } from "@/data/site/brands";
import { siteUrl } from "@/lib/brand";
import "@/styles/site/pages.css";

export function generateStaticParams() {
  return BRANDS.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const brand = getBrand(slug);
  if (!brand) return {};
  return {
    title: `${brand.name} — ${brand.discipline} (concept project)`,
    description: `${brand.overview} A concept project by Alderwell Creative.`,
    alternates: { canonical: `/work/${brand.slug}` },
  };
}

// Params are awaited outside <Suspense> so an unknown slug answers with a real 404 status
// (inside Suspense the 200 header would already be sent). All valid slugs are prerendered.
export default async function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const brand = getBrand(slug);
  if (!brand) notFound();

  const i = BRANDS.indexOf(brand);
  const prev = BRANDS[(i - 1 + BRANDS.length) % BRANDS.length];
  const next = BRANDS[(i + 1) % BRANDS.length];
  const related = BRANDS.filter((b) => b.slug !== brand.slug && b.slug !== next.slug && b.slug !== prev.slug).slice(i % 3, (i % 3) + 2);
  const theme = { "--cs-bg": brand.theme.bg, "--cs-ink": brand.theme.ink, "--cs-accent": brand.theme.accent, "--cs-soft": brand.theme.soft, "--cs-face": FACE_VAR[brand.face] } as CSSProperties;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: `${brand.name} — concept project`,
    description: brand.overview,
    creator: { "@type": "Organization", name: "Alderwell Creative", url: siteUrl() },
    url: `${siteUrl()}/work/${brand.slug}`,
    genre: brand.discipline,
  };

  return (
    <article className={`aw-cs is-${brand.slug}`} style={theme} aria-labelledby="cs-title">
      <header className="aw-cs-hero">
        <div className="aw-shell aw-cs-hero-grid">
          <div className="aw-cs-hero-copy">
            <nav aria-label="Breadcrumb" className="aw-cs-crumb">
              <Link href="/work">Work</Link> <span aria-hidden="true">/</span> <span>{industryLabel(brand.industry)}</span>
            </nav>
            <p className="aw-cs-label">
              <span className="aw-tag">Concept project</span> {brand.discipline}
            </p>
            <h1 id="cs-title" className="aw-cs-name">
              {brand.name}
            </h1>
            <p className="aw-cs-line">{brand.line}</p>
            <div className="aw-cs-actions">
              <Link href={`/demo/${brand.slug}`} className="aw-cs-btn">
                Open the live demo <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
              <Link href={`/contact?project=${brand.slug}`} className="aw-cs-link">
                Start a project like this
              </Link>
            </div>
          </div>
          <div className="aw-cs-hero-media">
            <BrandVisual brand={brand} sizes="(max-width: 900px) 100vw, 50vw" priority showName={false} />
          </div>
        </div>
      </header>

      <div className="aw-cs-body">
        <div className="aw-shell">
          <p className="aw-cs-disclaimer">
            {brand.name} is a fictional brand created by Alderwell Creative to demonstrate our process. It is not a client, and no commercial results are claimed.
          </p>

          <section className="aw-cs-section" aria-labelledby="cs-overview">
            <h2 id="cs-overview">Overview</h2>
            <div>
              <p className="aw-cs-big">{brand.overview}</p>
              <dl className="aw-cs-facts">
                <div>
                  <dt>Industry</dt>
                  <dd>{industryLabel(brand.industry)}</dd>
                </div>
                <div>
                  <dt>Discipline</dt>
                  <dd>{brand.discipline}</dd>
                </div>
                <div>
                  <dt>Type</dt>
                  <dd>Concept project</dd>
                </div>
              </dl>
            </div>
          </section>

          <section className="aw-cs-section" aria-labelledby="cs-concept">
            <h2 id="cs-concept">Creative concept</h2>
            <p className="aw-cs-big">{brand.concept}</p>
          </section>

          <section className="aw-cs-section" aria-labelledby="cs-identity">
            <h2 id="cs-identity">Brand identity</h2>
            <div>
              <p className="aw-cs-text">{brand.identity}</p>
              <ul className="aw-cs-palette" aria-label="Palette">
                {brand.palette.map((c) => (
                  <li key={c.hex}>
                    <span style={{ background: c.hex }} />
                    <b>{c.name}</b>
                    <code>{c.hex}</code>
                  </li>
                ))}
              </ul>
              <div className="aw-cs-type">
                <p className="aw-cs-type-sample">Aa — {brand.name}</p>
                <p className="aw-cs-text">{brand.typeNote}</p>
              </div>
            </div>
          </section>

          <section className="aw-cs-section" aria-labelledby="cs-imagery">
            <h2 id="cs-imagery">Campaign imagery</h2>
            <div>
              {brand.images.length > 0 ? (
                <Gallery images={brand.images} brandName={brand.name} />
              ) : (
                <div className="aw-cs-pending">
                  <div className="aw-cs-pending-art">
                    <BrandVisual brand={brand} sizes="(max-width: 900px) 100vw, 60vw" />
                  </div>
                  <p className="aw-cs-text">
                    {brand.name} is an interface brand, so its imagery is the product itself: the artwork above is drawn in code, and the working dashboard is one click away.
                  </p>
                </div>
              )}
            </div>
          </section>

          <section className="aw-cs-section" aria-labelledby="cs-website">
            <h2 id="cs-website">Website experience</h2>
            <div>
              <p className="aw-cs-text">{brand.website}</p>
              <ul className="aw-cs-features">
                {brand.demo.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <Link href={`/demo/${brand.slug}`} className="aw-cs-btn">
                Open the {brand.demo.title.toLowerCase()} <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
            </div>
          </section>

          <section className="aw-cs-section" aria-labelledby="cs-deliverables">
            <h2 id="cs-deliverables">Deliverables</h2>
            <ul className="aw-cs-deliverables">
              {brand.deliverables.map((d, n) => (
                <li key={d}>
                  <small>{String(n + 1).padStart(2, "0")}</small>
                  {d}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <nav className="aw-cs-pager" aria-label="More projects">
        <div className="aw-shell">
          <Link href={`/work/${prev.slug}`} rel="prev">
            <ArrowLeft size={20} aria-hidden="true" />
            <span>
              <small>Previous project</small>
              <b>{prev.name}</b>
            </span>
          </Link>
          <Link href={`/work/${next.slug}`} rel="next" className="is-next">
            <span>
              <small>Next project</small>
              <b>{next.name}</b>
            </span>
            <ArrowRight size={20} aria-hidden="true" />
          </Link>
        </div>
      </nav>

      <section className="aw-shell aw-cs-related" aria-labelledby="cs-related">
        <h2 id="cs-related" className="aw-slate">
          <b>Related</b> Other concept projects
        </h2>
        <ul>
          {related.map((r) => (
            <li key={r.slug}>
              <Link href={`/work/${r.slug}`}>
                <span className="aw-cs-related-media">
                  <BrandVisual brand={r} sizes="(max-width: 900px) 100vw, 40vw" />
                </span>
                <b>{r.name}</b>
                <span>{r.line}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <Closing variant="page" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </article>
  );
}
