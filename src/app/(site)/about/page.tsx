import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Motion } from "@/components/cinematic/motion";
import { CtaBand } from "@/components/kit/cta-band";
import { PageHead } from "@/components/kit/page-head";
import { ProcessSteps } from "@/components/services/process-steps";
import { SiteImage } from "@/components/ui/site-image";
import { LIBRARY_SECTIONS } from "@/data/site/library";
import { SERVICES } from "@/data/site/services";
import "@/styles/site/services.css";

export const metadata: Metadata = {
  title: "About — a digital creative agency for growing brands",
  description:
    "Alderwell Creative designs and builds websites, apps, brands, ad creatives, AI chatbots and content — and runs a library of images, templates and prompts businesses can use on their own.",
  alternates: { canonical: "/about" },
};

const VALUES = [
  { title: "Clear before clever", text: "Every page, logo and ad has one job. We make sure a customer understands it in seconds, then make it beautiful." },
  { title: "Honest by default", text: "No invented reviews, numbers or client logos — on our site or yours. Our portfolio brands are labelled as concept projects." },
  { title: "Built to be handed over", text: "You own every file, account and line of code. We document it so your team can keep it running." },
  { title: "One team, one standard", text: "Brand, website, app and content are made by the same team, so every piece fits the others." },
];

export default function AboutPage() {
  return (
    <>
      <Motion as="section" className="aw-shell aw-page-top" aria-labelledby="about-title">
        <PageHead
          id="about-title"
          eyebrow="About"
          title="A creative studio that designs, builds and ships."
          lead="Alderwell Creative is a digital creative agency. We help businesses look credible and sell online — with websites, apps, brands, ad creatives, AI chatbots and content made by one team."
        >
          <Link href="/contact" className="aw-btn is-primary">
            Start a project <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </PageHead>
        <div className="aw-about-media" data-reveal="clip">
          <SiteImage id="svc-studio-wall" sizes="(max-width: 1440px) 100vw, 1312px" priority />
        </div>
      </Motion>

      <Motion as="section" className="aw-shell aw-section" aria-labelledby="what-title">
        <div className="aw-svc-split">
          <div className="aw-head">
            <p className="aw-slate">What we do</p>
            <h2 id="what-title" className="aw-h2">
              Six services, one standard.
            </h2>
            <p className="aw-lead">Start with one, or let us handle the whole brand from logo to launch.</p>
          </div>
          <ul className="aw-about-services">
            {SERVICES.map((s, i) => (
              <li key={s.slug}>
                <Link href={`/services/${s.slug}`}>
                  <small>{String(i + 1).padStart(2, "0")}</small>
                  <span>
                    <b>{s.title}</b>
                    <em>{s.line}</em>
                  </span>
                  <ArrowUpRight size={20} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Motion>

      <Motion as="section" className="aw-light aw-section" aria-labelledby="values-title">
        <div className="aw-shell">
          <div className="aw-head">
            <p className="aw-slate">How we work</p>
            <h2 id="values-title" className="aw-h2">
              What you can count on.
            </h2>
          </div>
          <ul className="aw-grid" style={{ "--min": "260px" } as CSSProperties} data-stagger>
            {VALUES.map((v) => (
              <li key={v.title} className="aw-card">
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </li>
            ))}
          </ul>
          <div className="aw-about-process">
            <ProcessSteps id="about-process-title" title="How a project runs." />
          </div>
        </div>
      </Motion>

      <Motion as="section" className="aw-shell aw-section" aria-labelledby="library-title">
        <div className="aw-svc-split">
          <div className="aw-head">
            <p className="aw-slate">The Library</p>
            <h2 id="library-title" className="aw-h2">
              Tools you can use on your own.
            </h2>
            <p className="aw-lead">
              Not every business needs a full project. Our Library offers images, templates, demo sites and prompts — some free, some with a Pro plan. It is in preview while accounts are being set up.
            </p>
            <Link href="/library" className="aw-link">
              <span>Explore the Library</span>
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>
          <ul className="aw-about-library">
            {LIBRARY_SECTIONS.map((l) => (
              <li key={l.href}>
                <Link href={l.href}>
                  <b>{l.label}</b>
                  <span>{l.line}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Motion>

      <section className="aw-shell" aria-labelledby="honesty-title">
        <div className="aw-about-honesty">
          <h2 id="honesty-title" className="aw-h3">
            A note on our portfolio
          </h2>
          <p>
            The eight brands in our <Link href="/work">work</Link> — VELMORA, Ember &amp; Oak, AXENT and the rest — are concept projects we created to show our range across industries. They are not paying clients, and we never claim results for them. Each has a working <Link href="/templates">demo site</Link> you can try.
          </p>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
