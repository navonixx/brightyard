import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Motion } from "@/components/cinematic/motion";
import { CtaBand } from "@/components/kit/cta-band";
import { PageHead } from "@/components/kit/page-head";
import { PreviewNotice } from "@/components/kit/preview-notice";
import { GalleryGrid } from "@/components/library/gallery-grid";
import { GALLERY, GALLERY_CATEGORIES, type GalleryCategory } from "@/data/site/library";
import "@/styles/site/pages.css";
import "@/styles/site/library.css";

export const metadata: Metadata = {
  title: "AI image gallery — backgrounds, product scenes and more",
  description:
    "Browse the Alderwell Creative image library: abstract backgrounds, workspace and tech scenes, product shots, lifestyle and interiors. Free and Pro images for your brand.",
  alternates: { canonical: "/gallery" },
};

const FREE_COUNT = GALLERY.filter((g) => g.tier === "free").length;

export default function GalleryPage({ searchParams }: PageProps<"/gallery">) {
  return (
    <>
      <Motion as="section" className="aw-shell aw-page-top aw-lib-top" aria-labelledby="gallery-title">
        <PageHead
          id="gallery-title"
          eyebrow="Library · Images"
          title="AI images, ready for your brand."
          lead={`${GALLERY.length} images for websites, ads and social posts — ${FREE_COUNT} of them free. Every image is reviewed by our team before it joins the library.`}
        />
        <PreviewNotice />
        <Suspense fallback={<GalleryView active="all" />}>
          <GalleryFromUrl searchParams={searchParams} />
        </Suspense>
      </Motion>
      <CtaBand
        id="gallery-cta"
        title="Need images made just for your brand?"
        text="We art-direct product photography and AI-assisted scenes around your products, colours and audience."
        primary={{ href: "/services/photo-video", label: "Photo & video service" }}
        secondary={{ href: "/contact?service=Photo%20%26%20video%20production", label: "Ask for a quote" }}
      />
    </>
  );
}

async function GalleryFromUrl({ searchParams }: { searchParams: PageProps<"/gallery">["searchParams"] }) {
  const { category } = await searchParams;
  const value = Array.isArray(category) ? category[0] : category;
  const active = GALLERY_CATEGORIES.some((c) => c.id === value) ? (value as GalleryCategory) : "all";
  return <GalleryView active={active} />;
}

const href = (id: GalleryCategory | "all") => (id === "all" ? "/gallery" : `/gallery?category=${id}`);

function GalleryView({ active }: { active: GalleryCategory | "all" }) {
  const list = active === "all" ? GALLERY : GALLERY.filter((g) => g.category === active);
  const label = GALLERY_CATEGORIES.find((c) => c.id === active)?.label;
  return (
    <div className="aw-lib-filtered">
      <nav className="aw-chips aw-lib-filters" aria-label="Filter images by category">
        <Link href={href("all")} replace scroll={false} className="aw-chip" aria-current={active === "all" ? "true" : undefined}>
          All <small>{GALLERY.length}</small>
        </Link>
        {GALLERY_CATEGORIES.map((c) => (
          <Link key={c.id} href={href(c.id)} replace scroll={false} className="aw-chip" aria-current={active === c.id ? "true" : undefined}>
            {c.label} <small>{GALLERY.filter((g) => g.category === c.id).length}</small>
          </Link>
        ))}
      </nav>
      <p className="aw-sr" role="status" aria-live="polite">
        {active === "all" ? `Showing all ${list.length} images.` : `Showing ${list.length} images in ${label}.`}
      </p>
      <GalleryGrid key={active} items={list} />
    </div>
  );
}
