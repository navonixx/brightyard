import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Motion } from "@/components/cinematic/motion";
import { CtaBand } from "@/components/kit/cta-band";
import { Faq } from "@/components/kit/faq";
import { PageHead } from "@/components/kit/page-head";
import { ProcessSteps } from "@/components/services/process-steps";
import { SiteImage } from "@/components/ui/site-image";
import { SERVICES } from "@/data/site/services";
import "@/styles/site/services.css";

export const metadata: Metadata = {
  title: "Services — websites, apps, branding, ads, AI chatbots, AI photos & videos",
  description:
    "Website design and development, app development, logo and brand identity, ad creatives and social content, AI chatbots, and AI-generated product photos and videos.",
  alternates: { canonical: "/services" },
};

const FAQS = [
  {
    q: "How much does a project cost?",
    a: (
      <>
        Every project is quoted on its scope. Tell us what you need on the <Link href="/contact">project form</Link> and we reply with an estimate and a timeline.
      </>
    ),
  },
  { q: "Can you handle several services together?", a: "Yes, and it usually works better: one team designs the brand, builds the website and makes the content, so every piece fits the others." },
  { q: "How do we work together?", a: "By email and video calls. You get a clear plan at the start, regular check-ins, and every file and account at handover." },
  { q: "Do you work with businesses outside the US?", a: "Yes. We work remotely and plan calls around your time zone." },
];

export default function ServicesPage() {
  return (
    <>
      <Motion as="section" className="aw-shell aw-page-top" aria-labelledby="services-page-title">
        <PageHead
          id="services-page-title"
          eyebrow="Services"
          title="Everything your brand needs to grow online."
          lead="Six services from one team: the brand, the website or app, and the content and tools that keep customers coming back."
        >
          <Link href="/contact" className="aw-btn is-primary">
            Start a project <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </PageHead>

        <ol className="aw-svc-rows">
          {SERVICES.map((s, i) => (
            <li key={s.slug} id={s.slug} className="aw-svc-row" data-reveal="up">
              <Link href={`/services/${s.slug}`} className="aw-svc-row-media" tabIndex={-1} aria-hidden="true">
                <SiteImage id={s.image} sizes="(max-width: 900px) 100vw, 46vw" alt="" />
              </Link>
              <div className="aw-svc-row-body">
                <small className="aw-svc-num">{String(i + 1).padStart(2, "0")}</small>
                <h2 className="aw-h3">
                  <Link href={`/services/${s.slug}`}>{s.title}</Link>
                </h2>
                <p>{s.line}</p>
                <ul className="aw-ticks">
                  {s.deliverables.slice(0, 3).map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
                <Link href={`/services/${s.slug}`} className="aw-link">
                  <span>Explore {s.short.toLowerCase()}</span>
                  <ArrowUpRight size={18} aria-hidden="true" />
                </Link>
              </div>
            </li>
          ))}
        </ol>
      </Motion>

      <Motion as="section" className="aw-light aw-section" aria-labelledby="process-title">
        <div className="aw-shell">
          <ProcessSteps id="process-title" />
        </div>
      </Motion>

      <Motion as="section" className="aw-shell aw-section aw-svc-faq" aria-labelledby="services-faq-title">
        <div className="aw-head">
          <p className="aw-slate">FAQ</p>
          <h2 id="services-faq-title" className="aw-h2">
            Questions before you start.
          </h2>
        </div>
        <Faq items={FAQS} />
      </Motion>

      <CtaBand />
    </>
  );
}
