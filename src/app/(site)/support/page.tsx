import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Bot, FileText, Library, Mail, Rocket, Tag } from "lucide-react";
import { Motion } from "@/components/cinematic/motion";
import { PageHead } from "@/components/kit/page-head";
import { TierBadge } from "@/components/kit/tier-badge";
import { SupportFaq, type SupportFaqGroup } from "@/components/support/support-faq";
import { COMPANY } from "@/data/site/company";
import "@/styles/site/support.css";

export const metadata: Metadata = {
  title: "Support — help center",
  description: "Answers about projects, quotes, the Library, licences, accounts and privacy at Alderwell Creative — and how to reach us.",
  alternates: { canonical: "/support" },
};

const QUICK = [
  { href: "/contact", icon: Rocket, title: "Start a project", text: "Tell us what you need and get a quote by email." },
  { href: "/library", icon: Library, title: "Library & downloads", text: "Images, templates, demo sites and prompts." },
  { href: "/pricing", icon: Tag, title: "Pricing & plans", text: "Free, Pro and Business plans for the Library." },
  { href: "/license", icon: FileText, title: "Licences", text: "What you can do with Library items." },
  { href: `mailto:${COMPANY.email}`, icon: Mail, title: "Email us", text: COMPANY.email },
] as const;

const GROUPS: SupportFaqGroup[] = [
  {
    id: "projects",
    title: "Projects & quotes",
    items: [
      {
        q: "How do I get a quote?",
        text: "Fill in the project form with the service, budget and timeline. We reply by email with questions or an estimate.",
        a: (
          <>
            Fill in the <Link href="/contact">project form</Link> with the service you need, your budget and timeline. We reply by email with questions or an estimate.
          </>
        ),
      },
      {
        q: "How much does a website or app cost?",
        text: "Every project is quoted individually, because scope varies a lot. The form lets you pick a budget range so our proposal fits it.",
        a: "Every project is quoted individually, because the scope varies a lot. The form lets you choose a budget range, so our proposal can fit it.",
      },
      {
        q: "How do payments work?",
        text: "Projects usually start with a deposit, followed by payments at agreed milestones. The exact schedule is in each proposal.",
        a: (
          <>
            Projects usually start with a deposit, followed by payments at agreed milestones. The exact schedule is in each proposal. See the <Link href="/terms">Terms</Link>.
          </>
        ),
      },
      {
        q: "Which services do you offer?",
        text: "Websites, apps, logos and brand identity, ad creatives and social content, AI chatbots, and photo and video production.",
        a: (
          <>
            Websites, apps, logos and brand identity, ad creatives and social content, AI chatbots, and photo and video production. See <Link href="/services">all services</Link>.
          </>
        ),
      },
    ],
  },
  {
    id: "working",
    title: "Working with us",
    items: [
      {
        q: "What happens after I send the form?",
        text: "We read your brief, reply by email with any questions, and send a proposal with scope, timeline and price. Work starts once you approve it and the deposit is paid.",
        a: "We read your brief, reply by email with any questions, and send a proposal with the scope, timeline and price. Work starts once you approve it and the deposit is paid.",
      },
      {
        q: "How many revisions are included?",
        text: "Each proposal states the review rounds for every stage. Changes outside the agreed scope are quoted before we do them.",
        a: "Each proposal states the review rounds for every stage. Changes outside the agreed scope are quoted before we do them.",
      },
      {
        q: "Who owns the work?",
        text: "Once the project is paid in full, you own the final deliverables made for you, such as your logo, website design and code.",
        a: "Once the project is paid in full, you own the final deliverables made for you, such as your logo, website design and code.",
      },
      {
        q: "Are the brands in your portfolio real clients?",
        text: "No. The eight portfolio brands are fictional concept projects we created to show our range. Their demo sites use sample content.",
        a: "No. The eight portfolio brands are fictional concept projects we created to show our range. Their demo sites use sample content.",
      },
      {
        q: "Do you use AI in client work?",
        text: "Where it helps, for concepts, backgrounds and drafts. People review everything, and we tell you where AI was used.",
        a: (
          <>
            Where it helps — for concepts, backgrounds and drafts. People review everything, and we tell you where AI was used. See our <Link href="/ai-policy">AI Use Policy</Link>.
          </>
        ),
      },
    ],
  },
  {
    id: "library",
    title: "Library & licences",
    items: [
      {
        q: "Can I download from the Library now?",
        text: "Not yet. The Library is in preview: you can browse everything, open the live demo sites and copy free prompts. Downloads open with accounts.",
        a: "Not yet. The Library is in preview: you can browse everything, open the live demo sites and copy free prompts. Downloads open together with accounts.",
      },
      {
        q: "What is the difference between Free and Pro items?",
        text: "Free items will be available with a free account. Pro items, full resolution files and source files need a Pro or Business plan.",
        a: (
          <>
            Free items will be available with a free account. Pro items, full-resolution files and source files need a Pro or Business plan. See <Link href="/pricing">pricing</Link>.
          </>
        ),
      },
      {
        q: "Can I use Library images commercially?",
        text: "Yes, in your own business's projects. Client work needs the Business plan. You may not resell the files as they are or use them in a logo.",
        a: (
          <>
            Yes, in your own business&apos;s projects. Client work needs the Business plan. You may not resell the files as they are or use them in a logo. Details are in the <Link href="/license">License</Link>.
          </>
        ),
      },
      {
        q: "Do I need to credit Alderwell Creative?",
        text: "No, attribution is appreciated but not required.",
        a: "No. Attribution is appreciated but not required.",
      },
    ],
  },
  {
    id: "accounts",
    title: "Accounts & billing",
    items: [
      {
        q: "How do I create an account?",
        text: "Accounts open soon. You will be able to sign up with email or Google.",
        a: "Accounts open soon. You will be able to sign up with email or with Google.",
      },
      {
        q: "When can I buy a plan?",
        text: "Payments are not live yet. Plans will be available when accounts open, and prices are shown before you pay.",
        a: "Payments are not live yet. Plans will be available when accounts open, and prices are always shown before you pay.",
      },
      {
        q: "Can I cancel a subscription?",
        text: "Yes, at any time. You keep access until the end of the period you paid for. Refunds follow our refund policy.",
        a: (
          <>
            Yes, at any time. You keep access until the end of the period you paid for. Refunds follow our <Link href="/refund-policy">Refund Policy</Link>.
          </>
        ),
      },
    ],
  },
  {
    id: "privacy",
    title: "Privacy & data",
    items: [
      {
        q: "What do you do with my enquiry details?",
        text: "We use them only to reply about your project. We do not sell them or add you to a mailing list.",
        a: (
          <>
            We use them only to reply about your project. We do not sell them or add you to a mailing list. See the <Link href="/privacy">Privacy Policy</Link>.
          </>
        ),
      },
      {
        q: "Does the site use tracking cookies?",
        text: "No. It only uses essential browser storage, such as your cart.",
        a: (
          <>
            No. It only uses essential browser storage, such as your cart. See the <Link href="/cookies">Cookie Policy</Link>.
          </>
        ),
      },
      {
        q: "How do I ask you to delete my data?",
        text: "Email us and we will show, correct or delete what we hold about you.",
        a: (
          <>
            Email <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> and we will show, correct or delete what we hold about you.
          </>
        ),
      },
    ],
  },
];

export default function SupportPage() {
  return (
    <Motion>
      <section className="aw-shell aw-page-top" aria-labelledby="support-title">
        <PageHead id="support-title" eyebrow="Support" title="How can we help?" lead="Find answers about projects, the Library, licences and your data — or get in touch with our team." />

        <nav aria-label="Popular topics">
          <ul className="aw-grid aw-support-quick" data-stagger>
            {QUICK.map(({ href, icon: Icon, title, text }) => (
              <li key={title}>
                <a href={href} className="aw-card">
                  <span className="aw-support-icon">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <h2 className="aw-h3">{title}</h2>
                  <p>{text}</p>
                  <span className="aw-card-foot">
                    <span className="aw-sr">Open</span>
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      <section className="aw-shell aw-section" aria-labelledby="faq-title">
        <div className="aw-support-faq-wrap">
          <header className="aw-head">
            <p className="aw-slate">FAQ</p>
            <h2 id="faq-title" className="aw-h2">
              Common questions
            </h2>
            <p className="aw-lead">Short, honest answers. If yours is missing, ask us below.</p>
          </header>
          <SupportFaq groups={GROUPS} />
        </div>
      </section>

      <section id="talk" className="aw-shell aw-section" aria-labelledby="talk-title" style={{ paddingTop: 0 }}>
        <header className="aw-head">
          <p className="aw-slate">Contact</p>
          <h2 id="talk-title" className="aw-h2">
            Talk to us
          </h2>
        </header>
        <div className="aw-support-talk">
          <div className="aw-card" data-reveal="up">
            <h3>Questions, projects or problems</h3>
            <p>
              Email <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> or use the project form. A person on our team reads every message, and we reply by email.
            </p>
            <div className="aw-hero-cta">
              <a href={`mailto:${COMPANY.email}`} className="aw-btn is-light">
                <Mail size={18} aria-hidden="true" /> Email us
              </a>
              <Link href="/contact" className="aw-btn is-ghost">
                Project form <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
            </div>
          </div>
          <div className="aw-card aw-support-bot" data-reveal="up" data-delay="0.1">
            <span className="aw-support-icon">
              <Bot size={20} aria-hidden="true" />
            </span>
            <h3>
              AI assistant <TierBadge tier="soon" />
            </h3>
            <p>An AI help assistant will answer common questions here, day and night, and pass anything it cannot answer to our team. It is not live yet.</p>
            <div className="aw-support-bot-chat" aria-hidden="true">
              <span className="is-me">Can I use Pro images in my ads?</span>
              <span>Yes — Pro items cover your own business&apos;s ads and campaigns. For client work you&apos;ll need the Business plan.</span>
            </div>
            <p className="aw-legal-meta">Example of the kind of question it will handle.</p>
          </div>
        </div>
      </section>
    </Motion>
  );
}
