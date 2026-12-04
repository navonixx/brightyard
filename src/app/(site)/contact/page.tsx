import { Suspense } from "react";
import type { Metadata } from "next";
import { ProjectInquiry } from "@/components/forms/project-inquiry";
import { getBrand } from "@/data/site/brands";
import { COMPANY } from "@/data/site/company";
import { INQUIRY_SERVICES } from "@/data/site/services";
import "@/styles/site/pages.css";

export const metadata: Metadata = {
  title: "Start a project",
  description: "Tell Alderwell Creative about your project: the service you need, your budget and timeline. We reply by email.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage({ searchParams }: PageProps<"/contact">) {
  return (
    <section className="aw-shell aw-page-top aw-section aw-contact" aria-labelledby="contact-title">
      <header className="aw-contact-head">
        <p className="aw-slate">
          <b>Contact</b> Project enquiry
        </p>
        <h1 id="contact-title" className="aw-h1">
          Tell us about your project.
        </h1>
        <p className="aw-lead">A few details are enough to start. We read every enquiry and reply by email.</p>
        <dl className="aw-contact-facts">
          <div>
            <dt>Email</dt>
            <dd>
              <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
            </dd>
          </div>
          <div>
            <dt>What happens next</dt>
            <dd>We reply with questions or a short proposal, then agree scope and timing with you.</dd>
          </div>
        </dl>
      </header>
      <div className="aw-contact-form">
        <Suspense fallback={<div className="aw-form" aria-busy="true" />}>
          <Prefilled searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  );
}

async function Prefilled({ searchParams }: { searchParams: PageProps<"/contact">["searchParams"] }) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const service = one(sp.service);
  const project = getBrand(one(sp.project));
  const matched = INQUIRY_SERVICES.find((s) => s.toLowerCase().startsWith(service.toLowerCase().slice(0, 12)) && service) ?? undefined;
  return (
    <ProjectInquiry
      defaultService={matched}
      defaultDescription={project ? `I'd like something along the lines of your ${project.name} concept (${project.discipline.toLowerCase()}).` : ""}
    />
  );
}
