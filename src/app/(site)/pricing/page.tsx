import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Motion } from "@/components/cinematic/motion";
import { CtaBand } from "@/components/kit/cta-band";
import { Faq } from "@/components/kit/faq";
import { PageHead } from "@/components/kit/page-head";
import { PreviewNotice } from "@/components/kit/preview-notice";
import { PLANS, PRICING_LIVE } from "@/data/site/pricing";
import { SERVICES } from "@/data/site/services";
import "@/styles/site/library.css";

export const metadata: Metadata = {
  title: "Pricing — library plans and custom projects",
  description:
    "Free, Pro and Business plans for the Alderwell Creative library of images, templates, prompts and videos. Websites, apps, branding and chatbots are quoted individually.",
  alternates: { canonical: "/pricing" },
};

const JOIN = "/contact?service=Templates%20%26%20digital%20products";

const FAQS = [
  {
    q: "When do the plans open?",
    a: "Soon. Accounts and payments are being set up now. Until then nothing is charged, and you can browse the whole library, copy free prompts and open every live demo.",
  },
  {
    q: "Can I use library items in commercial work?",
    a: (
      <>
        Yes — free items can be used in personal and commercial projects, and Pro adds a full commercial licence. The exact terms are on the <Link href="/license">licence page</Link>.
      </>
    ),
  },
  { q: "Can I cancel at any time?", a: "Yes. Plans are monthly and you can cancel whenever you like; you keep access until the end of the month you paid for." },
  {
    q: "Do you offer refunds?",
    a: (
      <>
        Our <Link href="/refund-policy">refund policy</Link> explains when a payment can be refunded.
      </>
    ),
  },
  { q: "Is a website or app included in a plan?", a: "No. Plans cover the library. Websites, apps, branding, ad creatives, chatbots and video are custom projects, quoted individually after a short conversation." },
];

export default function PricingPage() {
  return (
    <>
      <Motion as="section" className="aw-shell aw-page-top aw-lib-top" aria-labelledby="pricing-title">
        <PageHead
          id="pricing-title"
          eyebrow="Pricing"
          title="Simple plans for the library."
          lead="Start free. Upgrade when you need every image, template, prompt and video. Custom projects are always quoted individually."
        />
        {!PRICING_LIVE && (
          <PreviewNotice>
            <b>Plans open soon — nothing is charged yet.</b> The prices below are what we plan to charge when accounts and payments go live.
          </PreviewNotice>
        )}

        <ul className="aw-lib-plans" data-stagger>
          {PLANS.map((plan) => (
            <li key={plan.id}>
              <article className={`aw-card aw-lib-plan${plan.featured ? " is-featured" : ""}`} aria-labelledby={`plan-${plan.id}`}>
                <div className="aw-lib-plan-top">
                  <h2 id={`plan-${plan.id}`}>{plan.name}</h2>
                  {plan.featured && <span className="aw-badge is-pro">Most popular</span>}
                </div>
                <p>{plan.line}</p>
                <p className="aw-lib-price">
                  <b>${plan.price}</b> <span>{plan.price === 0 ? plan.period : `/ month`}</span>
                </p>
                {PRICING_LIVE ? null : (
                  <Link href={JOIN} className={`aw-btn ${plan.featured ? "is-primary" : "is-ghost"}`} aria-label={`${plan.name} plan: join when it opens`}>
                    Join when it opens
                  </Link>
                )}
                <ul className="aw-ticks">
                  {plan.features.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </article>
            </li>
          ))}
        </ul>
        <p className="aw-lib-footnote">Prices in US dollars. Applicable taxes are added at checkout once payments open.</p>
      </Motion>

      <Motion as="section" className="aw-light aw-section" aria-labelledby="custom-title">
        <div className="aw-shell">
          <div className="aw-head has-aside">
            <p className="aw-slate">Custom projects</p>
            <h2 id="custom-title" className="aw-h2">
              Custom projects are quoted individually.
            </h2>
            <p className="aw-lead">Every business needs something different. Tell us what you need and we reply by email with an approach, a timeline and an estimate.</p>
            <div className="aw-head-aside">
              <Link href="/contact" className="aw-btn is-light">
                Get a quote <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
            </div>
          </div>
          <ul className="aw-grid" style={{ "--min": "340px" } as CSSProperties}>
            {SERVICES.map((s) => (
              <li key={s.slug}>
                <Link href={`/services/${s.slug}`} className="aw-card aw-lib-svc">
                  <h3>{s.title}</h3>
                  <p>{s.line}</p>
                  <span className="aw-card-foot">
                    <span>Learn more</span>
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Motion>

      <section className="aw-shell aw-section aw-lib-faq" aria-labelledby="pricing-faq">
        <div className="aw-head">
          <p className="aw-slate">Questions</p>
          <h2 id="pricing-faq" className="aw-h2">
            Pricing questions, answered.
          </h2>
        </div>
        <Faq items={FAQS} />
      </section>

      <CtaBand id="pricing-cta" />
    </>
  );
}
