import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Motion } from "@/components/cinematic/motion";
import { CtaBand } from "@/components/kit/cta-band";
import { PageHead } from "@/components/kit/page-head";
import { PreviewNotice } from "@/components/kit/preview-notice";
import { TierBadge } from "@/components/kit/tier-badge";
import { ProductCover } from "@/components/shop/product-cover";
import { SiteImage } from "@/components/ui/site-image";
import { TEMPLATES } from "@/data/site/library";
import { PRODUCTS } from "@/data/site/products";
import "@/styles/site/library.css";
import { SaveButton } from "@/components/library/save-button";

export const metadata: Metadata = {
  title: "Templates & demo sites — start from a working website",
  description:
    "Eight working demo websites across beauty, restaurants, fashion, electronics, real estate, fitness, watches and SaaS, plus front-end template files. Open any live demo.",
  alternates: { canonical: "/templates" },
};

const FILES = PRODUCTS.filter((p) => p.category === "templates");

export default function TemplatesPage() {
  return (
    <>
      <Motion as="section" className="aw-shell aw-page-top aw-lib-top" aria-labelledby="templates-title">
        <PageHead
          id="templates-title"
          eyebrow="Library · Templates"
          title="Start from a working website."
          lead="Eight complete demo sites, each built for a different industry. Open the live demo, read how it was made, and use it as the starting point for your own."
        />
        <PreviewNotice>
          <b>Live demos are open to everyone.</b> Template source files become downloadable when accounts open — two are free, the rest come with Pro.
        </PreviewNotice>

        <ul className="aw-grid aw-lib-templates" style={{ "--min": "300px" } as CSSProperties}>
          {TEMPLATES.map((t) => (
            <li key={t.slug}>
              <article className="aw-card aw-lib-template" aria-labelledby={`tp-${t.slug}`}>
                <div className="aw-card-media" style={{ "--t-bg": t.theme.bg, "--t-ink": t.theme.ink, "--t-accent": t.theme.accent } as CSSProperties}>
                  {t.image ? (
                    <SiteImage id={t.image} sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="" />
                  ) : (
                    <span className="aw-lib-template-art" aria-hidden="true">
                      <span>{t.name}</span>
                      <i />
                      <i />
                      <i />
                    </span>
                  )}
                </div>
                <div className="aw-lib-template-meta">
                  <span>{t.industry}</span>
                  <TierBadge tier={t.tier} />
                  <SaveButton type="template" id={t.slug} label={t.name} />
                </div>
                <h2 id={`tp-${t.slug}`}>{t.name}</h2>
                <p>{t.line}</p>
                <div className="aw-lib-template-actions">
                  <Link href={t.demo} className="aw-btn is-light is-small" aria-label={`Open the ${t.name} live demo`}>
                    Live demo <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                  <Link href={t.caseStudy} className="aw-link" aria-label={`Read the ${t.name} case study`}>
                    <span>Case study</span>
                  </Link>
                </div>
              </article>
            </li>
          ))}
        </ul>
        <p className="aw-lib-footnote">All eight are concept brands created by Alderwell Creative — not client work.</p>
      </Motion>

      <Motion as="section" className="aw-light aw-section" aria-labelledby="files-title">
        <div className="aw-shell">
          <div className="aw-head has-aside">
            <p className="aw-slate">Template files</p>
            <h2 id="files-title" className="aw-h2">
              Layouts you can adapt.
            </h2>
            <p className="aw-lead">Front-end templates with Figma sources, listed in our store. These are sample listings while the store is being set up.</p>
            <div className="aw-head-aside">
              <Link href="/shop?category=templates" className="aw-btn is-light">
                Open the store <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
            </div>
          </div>
          <ul className="aw-grid" style={{ "--min": "280px" } as CSSProperties}>
            {FILES.map((p) => (
              <li key={p.slug}>
                <Link href={`/shop?category=templates&product=${p.slug}`} className="aw-card aw-lib-file">
                  <span className="aw-card-media">
                    <ProductCover product={p} />
                  </span>
                  <h3>{p.name}</h3>
                  <p>{p.summary}</p>
                  <span className="aw-card-foot">
                    <span>{p.format}</span>
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Motion>

      <CtaBand
        id="templates-cta"
        title="Want one built for your business?"
        text="We take a starting point like these and turn it into your site: your brand, your content, your products — designed, built and launched."
        primary={{ href: "/services/web-development", label: "Website service" }}
        secondary={{ href: "/contact?service=Website%20design%20%26%20development", label: "Start a project" }}
      />
    </>
  );
}
