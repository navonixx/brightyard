import { Suspense, type CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Lock } from "lucide-react";
import { Motion } from "@/components/cinematic/motion";
import { CtaBand } from "@/components/kit/cta-band";
import { PageHead } from "@/components/kit/page-head";
import { PreviewNotice } from "@/components/kit/preview-notice";
import { TierBadge } from "@/components/kit/tier-badge";
import { CopyPrompt } from "@/components/library/copy-prompt";
import { PROMPT_CATEGORIES, PROMPTS, type PromptCategory, type PromptItem } from "@/data/site/library";
import "@/styles/site/library.css";
import { SaveButton } from "@/components/library/save-button";

export const metadata: Metadata = {
  title: "Prompt library — build demo sites, brands and visuals",
  description:
    "Tested AI prompts for building demo websites and landing pages, logo briefs, brand voice, product images and copywriting. Free prompts you can copy now, more with Pro.",
  alternates: { canonical: "/prompts" },
};

export default function PromptsPage({ searchParams }: PageProps<"/prompts">) {
  return (
    <>
      <Motion as="section" className="aw-shell aw-page-top aw-lib-top" aria-labelledby="prompts-title">
        <PageHead
          id="prompts-title"
          eyebrow="Library · Prompts"
          title="Prompts that build real websites."
          lead="Copy a prompt, replace the words in [BRACKETS] with your own details, and paste it into your AI tool of choice. Each one is written to produce honest, accessible results."
        />
        <PreviewNotice>
          <b>Free prompts are ready to copy.</b> Pro prompts unlock when accounts and plans open.
        </PreviewNotice>
        <Suspense fallback={<PromptsView active="all" />}>
          <PromptsFromUrl searchParams={searchParams} />
        </Suspense>
      </Motion>
      <CtaBand
        id="prompts-cta"
        title="Rather have it built for you?"
        text="Prompts get you a first draft. We design, build and launch the finished site — fast, accessible and ready for customers."
        primary={{ href: "/services/web-development", label: "Website service" }}
        secondary={{ href: "/templates", label: "Browse templates" }}
      />
    </>
  );
}

async function PromptsFromUrl({ searchParams }: { searchParams: PageProps<"/prompts">["searchParams"] }) {
  const { category } = await searchParams;
  const value = Array.isArray(category) ? category[0] : category;
  const active = PROMPT_CATEGORIES.some((c) => c.id === value) ? (value as PromptCategory) : "all";
  return <PromptsView active={active} />;
}

const href = (id: PromptCategory | "all") => (id === "all" ? "/prompts" : `/prompts?category=${id}`);

function PromptsView({ active }: { active: PromptCategory | "all" }) {
  const groups = PROMPT_CATEGORIES.filter((c) => active === "all" || c.id === active).map((c) => ({ ...c, items: PROMPTS.filter((p) => p.category === c.id) }));
  const count = groups.reduce((n, g) => n + g.items.length, 0);
  return (
    <div className="aw-lib-filtered">
      <nav className="aw-chips aw-lib-filters" aria-label="Filter prompts by category">
        <Link href={href("all")} replace scroll={false} className="aw-chip" aria-current={active === "all" ? "true" : undefined}>
          All <small>{PROMPTS.length}</small>
        </Link>
        {PROMPT_CATEGORIES.map((c) => (
          <Link key={c.id} href={href(c.id)} replace scroll={false} className="aw-chip" aria-current={active === c.id ? "true" : undefined}>
            {c.label} <small>{PROMPTS.filter((p) => p.category === c.id).length}</small>
          </Link>
        ))}
      </nav>
      <p className="aw-sr" role="status" aria-live="polite">
        {active === "all" ? `Showing all ${count} prompts.` : `Showing ${count} prompts in ${groups[0]?.label}.`}
      </p>
      {groups.map((g) => (
        <section key={g.id} className="aw-lib-group" aria-labelledby={`pg-${g.id}`}>
          <h2 id={`pg-${g.id}`} className="aw-lib-group-title">
            {g.label} <small>{g.items.length}</small>
          </h2>
          <ul className="aw-grid aw-lib-prompts" style={{ "--min": "340px" } as CSSProperties}>
            {g.items.map((p) => (
              <li key={p.slug}>
                <PromptCard p={p} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function PromptCard({ p }: { p: PromptItem }) {
  const titleId = `pr-${p.slug}`;
  return (
    <article id={p.slug} className="aw-card aw-lib-prompt" aria-labelledby={titleId}>
      <div className="aw-lib-prompt-top">
        <TierBadge tier={p.tier} />
        <SaveButton type="prompt" id={p.slug} label={p.title} />
      </div>
      <h3 id={titleId}>{p.title}</h3>
      <p>{p.use}</p>
      {p.tier === "free" ? (
        <>
          <pre className="aw-lib-code" tabIndex={0} aria-label={`Prompt text: ${p.title}`}>
            {p.prompt}
          </pre>
          <div className="aw-lib-prompt-actions">
            <CopyPrompt text={p.prompt} title={p.title} />
          </div>
        </>
      ) : (
        <>
          <div className="aw-lib-code is-locked">
            <span aria-hidden="true">{p.prompt.slice(0, 160)}…</span>
            <span className="aw-sr">The full prompt is part of the Pro plan.</span>
          </div>
          <div className="aw-lib-prompt-actions">
            <Link href="/pricing" className="aw-btn is-ghost is-small">
              <Lock size={16} aria-hidden="true" /> Unlock with Pro
            </Link>
          </div>
        </>
      )}
    </article>
  );
}
