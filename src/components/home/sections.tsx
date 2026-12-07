import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { Motion } from "@/components/cinematic/motion";
import { Faq } from "@/components/kit/faq";
import { BrandVisual } from "@/components/portfolio/brand-visual";
import { SiteImage } from "@/components/ui/site-image";
import { BRANDS } from "@/data/site/brands";
import { COMPANY } from "@/data/site/company";
import { PLANS, PRICING_LIVE } from "@/data/site/pricing";
import { PROCESS, SERVICES } from "@/data/site/services";
import { LibraryTabs } from "./library-tabs";

const CAPABILITIES = ["Websites", "Mobile & web apps", "Logos", "Brand identity", "Ad creatives", "Social content", "AI chatbots", "Product photography", "Brand videos", "Templates", "Prompt packs"];

/** 3 · A slow ticker of everything we make. */
export function Capabilities() {
  const row = (hidden?: boolean) => (
    <ul aria-hidden={hidden || undefined}>
      {CAPABILITIES.map((c) => (
        <li key={c}>{c}</li>
      ))}
    </ul>
  );
  return (
    <section className="aw-ticker" aria-label="What we make">
      <div className="aw-ticker-track">
        {row()}
        {row(true)}
      </div>
    </section>
  );
}

/** 4 · Services: six cards, each opening its own page. */
export function ServicesSection() {
  return (
    <Motion as="section" className="aw-light aw-section" aria-labelledby="svc-title" id="services">
      <div className="aw-shell">
        <header className="aw-head has-aside">
          <p className="aw-slate">Services</p>
          <h2 id="svc-title" className="aw-h2" data-reveal="up">
            Everything your brand needs to grow online.
          </h2>
          <p className="aw-lead">One team for the website, the app, the brand and the content — so every piece fits the others.</p>
          <div className="aw-head-aside">
            <Link href="/services" className="aw-link">
              <span>All services</span> <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </header>
        <ul className="aw-grid aw-svc-grid" data-stagger>
          {SERVICES.map((s, i) => (
            <li key={s.slug}>
              <Link href={`/services/${s.slug}`} className="aw-card aw-svc-card">
                <div className="aw-card-media">
                  <SiteImage id={s.image} sizes="(max-width: 700px) 100vw, (max-width: 1200px) 50vw, 30vw" alt="" />
                </div>
                <small className="aw-svc-n">{String(i + 1).padStart(2, "0")}</small>
                <h3>{s.title}</h3>
                <p>{s.line}</p>
                <span className="aw-card-foot">
                  Learn more <ArrowUpRight size={18} aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Motion>
  );
}

const FEATURED = ["velmora-skin", "axent-audio", "ember-oak", "westhaven-estates"];

/** 5 · Selected work: four concept projects, each with its case study and live demo. */
export function WorkSection() {
  const brands = FEATURED.map((slug) => BRANDS.find((b) => b.slug === slug)!).filter(Boolean);
  return (
    <Motion as="section" className="aw-section" aria-labelledby="work-title" id="work">
      <div className="aw-shell">
        <header className="aw-head has-aside">
          <p className="aw-slate">Selected work</p>
          <h2 id="work-title" className="aw-h2" data-reveal="up">
            Brands and websites, designed and built end to end.
          </h2>
          <p className="aw-lead">Eight concept projects across eight industries — each with a full identity and a working demo site you can click through.</p>
          <div className="aw-head-aside">
            <Link href="/work" className="aw-link">
              <span>View all work</span> <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </header>
        <ul className="aw-work-grid" data-stagger>
          {brands.map((b) => (
            <li key={b.slug} className="aw-card aw-work-card is-link" style={{ "--w-accent": b.theme.accent } as CSSProperties}>
              <div className="aw-card-media">
                <BrandVisual brand={b} sizes="(max-width: 900px) 100vw, 45vw" showName={false} />
              </div>
              <div className="aw-work-meta">
                <span>{b.discipline}</span>
                <span className="aw-badge is-soon">Concept</span>
              </div>
              <h3>
                <Link href={`/work/${b.slug}`} className="aw-stretch">
                  {b.name}
                </Link>
              </h3>
              <p>{b.line}</p>
              <div className="aw-card-actions aw-work-actions">
                <Link href={`/work/${b.slug}`} className="aw-link">
                  <span>Case study</span>
                </Link>
                <Link href={`/demo/${b.slug}`} className="aw-link">
                  <span>Live demo</span> <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </Motion>
  );
}

/** 6 · Library teaser: images, templates, prompts and videos. */
export function LibrarySection() {
  return (
    <Motion as="section" className="aw-light aw-section" aria-labelledby="lib-title" id="library">
      <div className="aw-shell">
        <header className="aw-head has-aside">
          <p className="aw-slate">Library</p>
          <h2 id="lib-title" className="aw-h2" data-reveal="up">
            Build it yourself with our ready-made library.
          </h2>
          <p className="aw-lead">AI images for your brand, templates and demo sites, and prompts that build pages for you. Start free, upgrade when you need more.</p>
          <div className="aw-head-aside">
            <Link href="/library" className="aw-link">
              <span>Open the library</span> <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </header>
        <LibraryTabs />
      </div>
    </Motion>
  );
}

const CHAT = [
  { who: "user", text: "Hi! Do you deliver on weekends?" },
  { who: "bot", text: "Yes — we deliver Saturday 9am–4pm in the city area. Sunday orders go out on Monday morning." },
  { who: "user", text: "Great. Can I book a tasting for 6 people?" },
  { who: "bot", text: "Of course. Which date works for you? I'll pass your request to the team and they'll confirm by email." },
] as const;

/** 7 · The AI chatbot offer, with an example conversation (not a live bot). */
export function ChatbotSection() {
  return (
    <Motion as="section" className="aw-section aw-chatbot" aria-labelledby="bot-title" id="chatbots">
      <div className="aw-shell aw-chatbot-inner">
        <div className="aw-chatbot-copy">
          <p className="aw-slate">AI chatbots</p>
          <h2 id="bot-title" className="aw-h2" data-reveal="up">
            A chatbot that knows your business and answers day and night.
          </h2>
          <p className="aw-lead">We train an assistant on your website, FAQs and documents, style it to your brand and connect it to your inbox — so no question or lead slips through.</p>
          <ul className="aw-ticks">
            <li>Answers only from your approved content</li>
            <li>Captures leads and books enquiries</li>
            <li>Hands complex questions to your team</li>
          </ul>
          <div className="aw-hero-cta">
            <Link href="/services/ai-chatbots" className="aw-btn is-light">
              Get a chatbot <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <figure className="aw-chat" data-reveal="up">
          <div className="aw-chat-head">
            <span className="aw-chat-avatar" aria-hidden="true">
              AI
            </span>
            <span>
              <b>Bakery assistant</b>
              <small>Online</small>
            </span>
          </div>
          <ol className="aw-chat-log">
            {CHAT.map((m, i) => (
              <li key={i} className={`is-${m.who}`} style={{ "--i": i } as CSSProperties}>
                <span className="aw-sr">{m.who === "bot" ? "Assistant:" : "Customer:"}</span>
                {m.text}
              </li>
            ))}
          </ol>
          <figcaption>Example conversation</figcaption>
        </figure>
      </div>
    </Motion>
  );
}

/** 8 · Process: five steps. */
export function ProcessSection() {
  return (
    <Motion as="section" className="aw-light aw-section aw-steps" aria-labelledby="steps-title" id="process">
      <div className="aw-shell">
        <header className="aw-head">
          <p className="aw-slate">How we work</p>
          <h2 id="steps-title" className="aw-h2" data-reveal="up">
            A clear process, from first call to launch.
          </h2>
        </header>
        <ol className="aw-steps-list" data-stagger>
          {PROCESS.map((p, i) => (
            <li key={p.step}>
              <span className="aw-steps-n">{String(i + 1).padStart(2, "0")}</span>
              <h3>{p.step}</h3>
              <p>{p.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </Motion>
  );
}

/** 9 · Pricing teaser: the three library plans, plus custom quotes. */
export function PricingSection() {
  return (
    <Motion as="section" className="aw-section aw-price" aria-labelledby="price-title" id="pricing">
      <div className="aw-shell">
        <header className="aw-head has-aside">
          <p className="aw-slate">Pricing</p>
          <h2 id="price-title" className="aw-h2" data-reveal="up">
            Simple plans for the library. Custom quotes for projects.
          </h2>
          {!PRICING_LIVE && <p className="aw-lead">Plans open soon — nothing is charged yet.</p>}
          <div className="aw-head-aside">
            <Link href="/pricing" className="aw-link">
              <span>Compare plans</span> <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </header>
        <ul className="aw-grid aw-price-grid" data-stagger>
          {PLANS.map((p) => (
            <li key={p.id} className={`aw-card aw-plan${p.featured ? " is-featured" : ""}`}>
              {p.featured && <span className="aw-badge is-pro aw-plan-flag">Most popular</span>}
              <h3>{p.name}</h3>
              <p className="aw-plan-price">
                <b>${p.price}</b> <span>{p.period}</span>
              </p>
              <p>{p.line}</p>
              <ul className="aw-ticks">
                {p.features.slice(0, 4).map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </li>
          ))}
          <li className="aw-card aw-plan is-custom">
            <h3>Custom project</h3>
            <p className="aw-plan-price">
              <b>Quote</b> <span>per project</span>
            </p>
            <p>Websites, apps, branding, chatbots and content, scoped and priced for your business.</p>
            <Link href="/contact" className="aw-btn is-light is-small">
              Get a quote <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </li>
        </ul>
      </div>
    </Motion>
  );
}

const FAQS = [
  { q: "What does Alderwell Creative do?", a: "We design and build websites and apps, create logos and brand identities, produce ad creatives, photos and videos, and build AI chatbots. We also run a library of images, templates and prompts you can use yourself." },
  { q: "How much does a website cost?", a: <>Every project is quoted individually, based on the pages and features you need. Tell us about it on the <Link href="/contact">project form</Link> and we reply by email with an estimate.</> },
  { q: "How long does a project take?", a: "A landing page or logo usually takes one to three weeks; a full website or app takes longer. We agree a timeline with you before work starts." },
  { q: "Are the projects in your portfolio real clients?", a: "No. The eight brands in our portfolio are concept projects we created to show our range. Each one has a working demo site you can try." },
  { q: "Can I use the library images for my business?", a: <>Yes, within the <Link href="/license">licence</Link>. Free items can be used in personal and commercial projects; Pro items need a plan. The library opens with accounts soon.</> },
  { q: "Do you work with businesses outside the US?", a: "Yes. We work remotely by email and video call with businesses wherever they are." },
];

/** 10 · FAQ */
export function FaqSection() {
  return (
    <Motion as="section" className="aw-light aw-section" aria-labelledby="faq-title" id="faq">
      <div className="aw-shell aw-faq-wrap">
        <header className="aw-head">
          <p className="aw-slate">FAQ</p>
          <h2 id="faq-title" className="aw-h2" data-reveal="up">
            Questions, answered.
          </h2>
          <p className="aw-lead">
            More in the <Link href="/support">help center</Link>.
          </p>
        </header>
        <Faq items={FAQS} />
      </div>
    </Motion>
  );
}

/** 11 · Final call to action. */
export function FinalCta() {
  return (
    <section className="aw-final-cta" aria-labelledby="final-title">
      <div className="aw-final-bg" aria-hidden="true">
        <span className="aw-blob is-a" />
        <span className="aw-blob is-b" />
        <span className="aw-blob is-c" />
      </div>
      <div className="aw-shell">
        <p className="aw-slate">Start a project</p>
        <h2 id="final-title" className="aw-final-title">
          Let&rsquo;s build something extraordinary.
        </h2>
        <p className="aw-lead">Tell us what you need. We reply by email with next steps and an estimate.</p>
        <div className="aw-hero-cta">
          <Link href="/contact" className="aw-btn is-light">
            Start a project <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
          <a href={`mailto:${COMPANY.email}`} className="aw-btn is-ghost">
            {COMPANY.email}
          </a>
        </div>
      </div>
    </section>
  );
}
