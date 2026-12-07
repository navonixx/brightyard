import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/legal/legal-page";
import { COMPANY } from "@/data/site/company";

export const metadata: Metadata = {
  title: "AI Use Policy",
  description: "Where Alderwell Creative uses AI, how people review it, what we tell clients, and how we protect your data.",
  alternates: { canonical: "/ai-policy" },
};

const SECTIONS: LegalSection[] = [
  {
    id: "where",
    title: "Where we use AI",
    body: (
      <ul>
        <li>
          <strong>Concept images and scenes:</strong> product photos, scenes and short videos for clients and campaigns, created from the client’s own product images.
        </li>
        <li>
          <strong>Library content:</strong> many images, clips and prompts in the Library are made with AI tools and finished by our team.
        </li>
        <li>
          <strong>Copy drafts:</strong> first drafts of headlines, captions and descriptions, which we then rewrite and check.
        </li>
        <li>
          <strong>Chatbots:</strong> AI assistants we build for clients, and the help assistant planned for our own support page.
        </li>
        <li>
          <strong>Development:</strong> AI coding tools help us build faster; every change is reviewed and tested by a person.
        </li>
      </ul>
    ),
  },
  {
    id: "review",
    title: "People review everything",
    body: <p>AI output is a starting point, not a final product. A member of our team reviews every image, text and piece of code before it reaches a client or the Library, checking quality, accuracy and that it does not copy real people, brands or artworks.</p>,
  },
  {
    id: "disclosure",
    title: "What we tell clients",
    body: <p>We tell clients when AI tools are used in their project and for which deliverables. If you prefer that a project or part of it uses no generative AI, say so in your brief and we will quote for it.</p>,
  },
  {
    id: "data",
    title: "Your data",
    body: (
      <ul>
        <li>We do not use client files, enquiries or conversations to train AI models without written permission.</li>
        <li>We only use AI services whose business terms say they do not train on the data we send them.</li>
        <li>We do not put confidential client information into AI tools unless the client agrees.</li>
      </ul>
    ),
  },
  {
    id: "chatbots",
    title: "Chatbot limitations",
    body: (
      <>
        <p>Chatbots — including the help assistant planned for our support page — can be wrong. They are set up to answer from approved content and to hand over to a person when unsure, but please check important information, such as prices or licence terms, against the relevant page or ask us directly.</p>
        <p>Chatbots never make binding offers. Prices, refunds and agreements are only confirmed by our team in writing.</p>
      </>
    ),
  },
  {
    id: "report",
    title: "Report a problem",
    body: (
      <p>
        If you think an AI-made image or text on this site is inaccurate, harmful or too similar to someone else&apos;s work, email <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> with a link to it. We will review it and remove it if needed. See also the{" "}
        <Link href="/license">License</Link>.
      </p>
    ),
  },
];

export default function AiPolicyPage() {
  return (
    <LegalPage
      id="ai-policy-title"
      path="/ai-policy"
      title="AI Use Policy"
      intro={<p>We use AI tools where they make work better or faster — always with a person in charge. This page explains where, and how we protect you.</p>}
      sections={SECTIONS}
    />
  );
}
