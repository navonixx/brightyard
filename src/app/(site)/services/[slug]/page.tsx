import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { Motion } from "@/components/cinematic/motion";
import { CtaBand } from "@/components/kit/cta-band";
import { Faq } from "@/components/kit/faq";
import { BrandVisual } from "@/components/portfolio/brand-visual";
import { ExampleChat } from "@/components/services/example-chat";
import { SiteImage } from "@/components/ui/site-image";
import { getBrand, type Brand } from "@/data/site/brands";
import { SERVICES, serviceBySlug, type ServiceSlug } from "@/data/site/services";
import "@/styles/site/services.css";

/** Concept projects that show each service best. */
const RELATED: Record<ServiceSlug, string[]> = {
  "web-development": ["westhaven-estates", "velmora-skin", "ember-oak"],
  "app-development": ["clarityos", "forge-athletics", "axent-audio"],
  branding: ["aurevant", "northvale", "velmora-skin"],
  "ad-creatives": ["axent-audio", "forge-athletics", "northvale"],
  "ai-chatbots": ["clarityos", "ember-oak", "westhaven-estates"],
  "photo-video": ["aurevant", "ember-oak", "axent-audio"],
};

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const s = serviceBySlug(slug);
  if (!s) return {};
  return { title: `${s.title} — services`, description: s.summary, alternates: { canonical: `/services/${s.slug}` } };
}

export default async function ServicePage({ params }: PageProps<"/services/[slug]">) {
  const { slug } = await params;
  const s = serviceBySlug(slug);
  if (!s) notFound();
  const related = RELATED[s.slug].map(getBrand).filter((b): b is Brand => Boolean(b));
  const others = SERVICES.filter((o) => o.slug !== s.slug);
  const enquire = `/contact?service=${encodeURIComponent(s.title)}`;

  return (
    <>
      <Motion as="section" className="aw-shell aw-page-top aw-svc-hero" aria-labelledby="service-title">
        <div className="aw-svc-hero-copy">
          <nav aria-label="Breadcrumb" className="aw-crumbs">
            <Link href="/services">Services</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{s.short}</span>
          </nav>
          <h1 id="service-title" className="aw-h1">
            {s.title}
          </h1>
          <p className="aw-lead">{s.summary}</p>
          <div className="aw-hero-cta">
            <Link href={enquire} className="aw-btn is-primary">
              Start a project <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
            <Link href="/work" className="aw-btn is-ghost">
              See our work
            </Link>
          </div>
        </div>
        <div className="aw-svc-hero-media" data-reveal="clip">
          <SiteImage id={s.image} sizes="(max-width: 900px) 100vw, 48vw" priority />
        </div>
      </Motion>

      <Motion as="section" className="aw-shell aw-section aw-svc-get" aria-labelledby="get-title">
        <div className="aw-svc-split">
          <div className="aw-head">
            <p className="aw-slate">What you get</p>
            <h2 id="get-title" className="aw-h2">
              Delivered, documented, yours.
            </h2>
            <p className="aw-lead">Everything below is included and handed over at the end, with every account in your name.</p>
          </div>
          <ul className="aw-ticks aw-svc-ticks" data-stagger>
            {s.deliverables.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>
        <div className="aw-svc-examples">
          <h3>Typical projects</h3>
          <ul className="aw-taglist">
            {s.examples.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </div>
      </Motion>

      {s.slug === "ai-chatbots" && (
        <Motion as="section" className="aw-shell aw-section aw-svc-chat-sec" aria-labelledby="chat-title">
          <div className="aw-svc-split">
            <div className="aw-head">
              <p className="aw-slate">Example</p>
              <h2 id="chat-title" className="aw-h2">
                What a conversation looks like.
              </h2>
              <p className="aw-lead">
                A sample exchange for a restaurant website: the bot answers from the restaurant&apos;s own information and hands bookings to the team. This is an illustration, not a live chatbot.
              </p>
            </div>
            <ExampleChat />
          </div>
        </Motion>
      )}

      <Motion as="section" className="aw-light aw-section" aria-labelledby="how-title">
        <div className="aw-shell">
          <div className="aw-head">
            <p className="aw-slate">How it works</p>
            <h2 id="how-title" className="aw-h2">
              Four clear steps.
            </h2>
          </div>
          <ol className="aw-steps is-four" data-stagger>
            {s.steps.map((st, i) => (
              <li key={st.title}>
                <span className="aw-steps-num" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3>{st.title}</h3>
                <p>{st.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </Motion>

      <Motion as="section" className="aw-shell aw-section" aria-labelledby="related-title">
        <div className="aw-head has-aside">
          <p className="aw-slate">Related work</p>
          <h2 id="related-title" className="aw-h2">
            Concept projects that show it.
          </h2>
          <Link href="/work" className="aw-link aw-head-aside">
            <span>All work</span>
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </div>
        <ul className="aw-grid" style={{ "--min": "300px" } as CSSProperties} data-stagger>
          {related.map((b) => (
            <li key={b.slug} className="aw-card is-link">
              <div className="aw-card-media">
                <BrandVisual brand={b} sizes="(max-width: 900px) 100vw, 30vw" showName={false} />
              </div>
              <span className="aw-badge is-soon">Concept project</span>
              <h3>
                <Link href={`/work/${b.slug}`} className="aw-stretch">
                  {b.name}
                </Link>
              </h3>
              <p>{b.discipline}</p>
              <span className="aw-card-foot">
                View case study <ArrowUpRight size={18} aria-hidden="true" />
              </span>
            </li>
          ))}
        </ul>
      </Motion>

      <Motion as="section" className="aw-shell aw-section aw-svc-faq" aria-labelledby="faq-title">
        <div className="aw-svc-split">
          <div className="aw-head">
            <p className="aw-slate">FAQ</p>
            <h2 id="faq-title" className="aw-h2">
              Common questions.
            </h2>
            <p className="aw-lead">
              Something else on your mind? <Link href={enquire}>Ask us directly</Link>.
            </p>
          </div>
          <Faq items={s.faqs} />
        </div>
      </Motion>

      <section className="aw-shell aw-svc-others" aria-labelledby="others-title">
        <h2 id="others-title" className="aw-slate">
          Other services
        </h2>
        <ul>
          {others.map((o) => (
            <li key={o.slug}>
              <Link href={`/services/${o.slug}`}>
                <span>{o.title}</span>
                <ArrowUpRight size={20} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <CtaBand
        title={`Ready to talk about ${s.short.toLowerCase()}?`}
        text="Tell us about your business and what you need. We reply by email with next steps and an estimate."
        primary={{ href: enquire, label: "Start a project" }}
        secondary={{ href: "/services", label: "All services" }}
      />
    </>
  );
}
