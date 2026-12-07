import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Motion } from "@/components/cinematic/motion";
import { CtaBand } from "@/components/kit/cta-band";
import { PageHead } from "@/components/kit/page-head";
import { PreviewNotice } from "@/components/kit/preview-notice";
import { TierBadge } from "@/components/kit/tier-badge";
import { SiteImage } from "@/components/ui/site-image";
import { GALLERY, LIBRARY_SECTIONS, PROMPTS, TEMPLATES, VIDEO_COLLECTIONS } from "@/data/site/library";
import { PLANS } from "@/data/site/pricing";
import "@/styles/site/library.css";

export const metadata: Metadata = {
  title: "Library — images, templates, prompts and videos",
  description:
    "The Alderwell Creative library: AI images, working demo sites and templates, tested prompts and a video library in production. Free to browse, with Pro plans opening soon.",
  alternates: { canonical: "/library" },
};

const COLLAGE = GALLERY.filter((g) => ["cin-energy-swirl", "svc-photo-set", "westhaven-02", "forge-03"].includes(g.id)).map((g) => g.id);
const THUMBS = TEMPLATES.filter((t) => t.image).slice(0, 3);
const SNIPPET = PROMPTS.find((p) => p.tier === "free")!;

const COUNTS: Record<string, string> = {
  "/gallery": `${GALLERY.length} images · ${GALLERY.filter((g) => g.tier === "free").length} free`,
  "/templates": `${TEMPLATES.length} live demo sites`,
  "/prompts": `${PROMPTS.length} prompts · ${PROMPTS.filter((p) => p.tier === "free").length} free`,
  "/videos": `${VIDEO_COLLECTIONS.length} collections in production`,
};

export default function LibraryPage() {
  const [free, pro] = PLANS;
  return (
    <>
      <Motion as="section" className="aw-shell aw-page-top aw-lib-top" aria-labelledby="library-title">
        <PageHead
          id="library-title"
          eyebrow="Library"
          title="Everything you need to build your brand, ready to use."
          lead="Images, working demo sites, prompts and video — made by our team, free to browse, and yours to use in your own projects."
        />
        <PreviewNotice />

        <ul className="aw-lib-hub" data-stagger>
          {LIBRARY_SECTIONS.map((s) => (
            <li key={s.href}>
              <Link href={s.href} className="aw-card aw-lib-hub-card">
                <span className="aw-lib-hub-visual" aria-hidden="true">
                  {s.href === "/gallery" && (
                    <span className="aw-lib-collage">
                      {COLLAGE.map((id) => (
                        <SiteImage key={id} id={id} sizes="(max-width: 900px) 50vw, 20vw" alt="" />
                      ))}
                    </span>
                  )}
                  {s.href === "/templates" && (
                    <span className="aw-lib-thumbs">
                      {THUMBS.map((t) => (
                        <span key={t.slug} className="aw-lib-thumb">
                          <i />
                          {t.image && <SiteImage id={t.image} sizes="(max-width: 900px) 50vw, 18vw" alt="" />}
                        </span>
                      ))}
                    </span>
                  )}
                  {s.href === "/prompts" && (
                    <span className="aw-lib-snippet">
                      <b>{SNIPPET.title}</b>
                      <span>{SNIPPET.prompt.slice(0, 260)}</span>
                    </span>
                  )}
                  {s.href === "/videos" && (
                    <span className="aw-lib-vid is-wide">
                      <span />
                      <i>Coming soon</i>
                    </span>
                  )}
                </span>
                <span className="aw-lib-hub-text">
                  <small>{COUNTS[s.href]}</small>
                  <h2>{s.label}</h2>
                  <p>{s.line}</p>
                </span>
                <span className="aw-card-foot">
                  <span>{s.href === "/videos" ? "See what's coming" : `Browse ${s.short.toLowerCase()}`}</span>
                  <ArrowUpRight size={18} aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Motion>

      <Motion as="section" className="aw-light aw-section" aria-labelledby="tiers-title">
        <div className="aw-shell">
          <div className="aw-head has-aside">
            <p className="aw-slate">Free and Pro</p>
            <h2 id="tiers-title" className="aw-h2">
              Start free. Go Pro when you need more.
            </h2>
            <p className="aw-lead">Every item is marked Free or Pro. Free items need only a free account; Pro unlocks the full library and a commercial licence.</p>
            <div className="aw-head-aside">
              <Link href="/pricing" className="aw-btn is-light">
                See pricing <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
            </div>
          </div>
          <div className="aw-lib-tiers">
            {[free, pro].map((p) => (
              <div key={p.id} className="aw-card">
                <div className="aw-lib-plan-top">
                  <h3>{p.name}</h3>
                  <TierBadge tier={p.id === "free" ? "free" : "pro"} />
                </div>
                <p>{p.line}</p>
                <ul className="aw-ticks">
                  {p.features.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </Motion>

      <section className="aw-shell aw-lib-store" aria-labelledby="store-title">
        <Link href="/shop" className="aw-card aw-lib-store-card">
          <span>
            <small>Store</small>
            <h2 id="store-title">Template files and asset packs</h2>
            <p>Website templates, backgrounds, social kits and prompt packs, listed in our store. Sample listings while checkout is being set up.</p>
          </span>
          <span className="aw-btn is-ghost">
            Open the store <ArrowUpRight size={18} aria-hidden="true" />
          </span>
        </Link>
      </section>

      <CtaBand
        id="library-cta"
        title="Need something made just for you?"
        text="The library is a head start. For a website, app, brand or campaign built around your business, talk to our team."
      />
    </>
  );
}
