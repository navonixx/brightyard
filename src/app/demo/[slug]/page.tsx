import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteTemplate } from "@/components/site-template";
import { DemoFrame } from "@/components/demos/demo-frame";
import { CONCEPT_DEMO_SLUGS, ConceptDemo } from "@/components/demos/registry";
import { BRANDS, getBrand } from "@/data/site/brands";
import { DEMOS, getDemo } from "@/lib/demos";
import { grotesk } from "@/lib/site-fonts";

export function generateStaticParams() {
  return [...BRANDS.map((b) => ({ slug: b.slug })), ...DEMOS.map((demo) => ({ slug: demo.slug }))];
}

export async function generateMetadata({ params }: PageProps<"/demo/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const brand = getBrand(slug);
  if (brand) {
    return {
      title: `${brand.name} — ${brand.demo.title} (concept demo) | Alderwell Creative`,
      description: `A working concept website for ${brand.name}, a fictional brand created by Alderwell Creative. ${brand.demo.features.join(". ")}.`,
      // Fictional brands: viewable by link, kept out of search results.
      robots: { index: false, follow: true },
    };
  }
  const demo = getDemo(slug);
  return demo ? { title: `${demo.businessName} — concept site | Alderwell Creative`, robots: { index: false, follow: true } } : {};
}

// Params are awaited outside <Suspense> so an unknown slug answers with a real 404 status.
export default async function DemoPage({ params }: PageProps<"/demo/[slug]">) {
  const { slug } = await params;

  // The eight concept brands of the portfolio: fully functional demo sites.
  const brand = getBrand(slug);
  if (brand && (CONCEPT_DEMO_SLUGS as readonly string[]).includes(brand.slug)) {
    return (
      <div className={grotesk.variable}>
        <DemoFrame brand={brand}>
          <ConceptDemo slug={brand.slug} />
        </DemoFrame>
      </div>
    );
  }

  // Template-driven concept sites for local-service businesses.
  const demo = getDemo(slug);
  if (!demo) notFound();

  return (
    <div style={{ "--site-top": "2.5rem" } as CSSProperties}>
      <div className="sticky top-0 z-30 flex h-10 items-center justify-between gap-3 bg-void px-4 t-fine text-white/85">
        <span className="truncate">
          Concept site · <strong className="text-white">{demo.businessName}</strong> is a fictional business
        </span>
        <Link href="/contact" className="shrink-0 rounded-full bg-action px-3.5 py-1 text-[13px] text-white transition-transform active:scale-95">
          Start a Project
        </Link>
      </div>
      <SiteTemplate data={demo} />
    </div>
  );
}
