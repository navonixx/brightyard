import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Motion } from "@/components/cinematic/motion";
import { CtaBand } from "@/components/kit/cta-band";
import { PageHead } from "@/components/kit/page-head";
import { TierBadge } from "@/components/kit/tier-badge";
import { VIDEO_COLLECTIONS } from "@/data/site/library";
import "@/styles/site/library.css";

export const metadata: Metadata = {
  title: "Video library — coming soon",
  description:
    "The Alderwell Creative video library is in production: background loops, product reveals, social openers and brand stings for websites, ads and social media.",
  alternates: { canonical: "/videos" },
};

const SHAPES = ["is-wide", "is-wide", "is-tall", "is-wide"] as const;

export default function VideosPage() {
  return (
    <>
      <Motion as="section" className="aw-shell aw-page-top aw-lib-top" aria-labelledby="videos-title">
        <PageHead
          id="videos-title"
          eyebrow="Library · Videos"
          title="The video library is in production."
          lead="Short loops and clips for websites, ads and social media. The first collections open with the Pro plan — here is what is coming."
        >
          <TierBadge tier="soon" />
        </PageHead>

        <ul className="aw-grid aw-lib-videos" style={{ "--min": "260px" } as CSSProperties} data-stagger>
          {VIDEO_COLLECTIONS.map((v, i) => (
            <li key={v.title}>
              <article className="aw-card" aria-labelledby={`vc-${i}`}>
                <div className={`aw-card-media aw-lib-vid ${SHAPES[i % SHAPES.length]}`} style={{ "--vi": i } as CSSProperties} aria-hidden="true">
                  <span />
                  <i>Coming soon</i>
                </div>
                <h2 id={`vc-${i}`}>{v.title}</h2>
                <p>{v.text}</p>
              </article>
            </li>
          ))}
        </ul>
      </Motion>

      <section className="aw-shell aw-lib-split" aria-labelledby="videos-now">
        <div className="aw-card">
          <h2 id="videos-now">Opens with Pro</h2>
          <p>Library videos will be included in the Pro and Business plans, with a licence for commercial use. Nothing is charged until plans open.</p>
          <Link href="/pricing" className="aw-link">
            <span>See the plans</span>
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </div>
        <div className="aw-card">
          <h2>Need a video now?</h2>
          <p>We generate product videos, reels and website hero clips with AI, made for your brand and cut for every format.</p>
          <Link href="/services/photo-video" className="aw-link">
            <span>AI photo & video service</span>
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <CtaBand
        id="videos-cta"
        title="Tell us about the video you need."
        text="Share your product, your channels and your deadline. We reply by email with an approach and an estimate."
        primary={{ href: "/contact?service=Photo%20%26%20video%20production", label: "Start a project" }}
        secondary={{ href: "/gallery", label: "Browse images" }}
      />
    </>
  );
}
