import { Suspense } from "react";
import type { Metadata } from "next";
import { Closing } from "@/components/chapters/closing";
import { WorkIndex, WorkIndexFallback } from "@/components/portfolio/work-index";
import "@/styles/site/pages.css";

export const metadata: Metadata = {
  title: "Work — eight concept projects",
  description:
    "Eight concept brands by Alderwell Creative across beauty, restaurants, fashion, electronics, real estate, fitness, watches and SaaS — each with an identity, photography direction and a working website.",
  alternates: { canonical: "/work" },
};

export default function WorkPage({ searchParams }: PageProps<"/work">) {
  return (
    <>
      <section className="aw-shell aw-page-top" aria-labelledby="work-title">
        <header className="aw-intro">
          <p className="aw-slate">
            <b>Work</b> Portfolio
          </p>
          <h1 id="work-title" className="aw-h1">
            Eight industries, eight concept brands.
          </h1>
          <p className="aw-lead">
            Every project here is a concept: a fictional brand we created to show how we approach identity, imagery and websites in a different industry. None of them is a
            client, and we make no claims about results.
          </p>
        </header>
        <Suspense fallback={<WorkIndexFallback />}>
          <WorkFromUrl searchParams={searchParams} />
        </Suspense>
      </section>
      <Closing variant="page" />
    </>
  );
}

async function WorkFromUrl({ searchParams }: { searchParams: PageProps<"/work">["searchParams"] }) {
  const { industry } = await searchParams;
  return <WorkIndex industry={Array.isArray(industry) ? industry[0] : industry} />;
}
