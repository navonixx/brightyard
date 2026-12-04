import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Closing } from "@/components/chapters/closing";
import { Motion } from "@/components/cinematic/motion";
import { SiteImage } from "@/components/ui/site-image";
import { PROCESS, SERVICES } from "@/data/site/services";
import "@/styles/site/pages.css";

export const metadata: Metadata = {
  title: "Services — websites, identity, photography & content",
  description:
    "Website design and development, brand identity, product photography, AI-powered creative production, marketing visuals, social content, short-form video and digital products.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <>
      <Motion as="section" className="aw-shell aw-page-top" aria-labelledby="services-page-title">
        <header className="aw-intro">
          <p className="aw-slate">
            <b>Services</b> What we make
          </p>
          <h1 id="services-page-title" className="aw-h1">
            Creative expertise, built around you.
          </h1>
          <p className="aw-lead">One team for the brand, the website and the content that fills it — so every piece is made to fit the others.</p>
        </header>

        <ol className="aw-svc-index">
          {SERVICES.map((s, i) => (
            <li key={s.id} id={s.id} className={s.image ? "has-image" : undefined}>
              <div className="aw-svc-index-head">
                <small>{String(i + 1).padStart(2, "0")}</small>
                <h2>{s.title}</h2>
              </div>
              <div className="aw-svc-index-body">
                <p>{s.summary}</p>
                <ul>
                  {s.deliverables.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
                <Link href={`/contact?service=${encodeURIComponent(s.title)}`} className="aw-link">
                  <span>Enquire about {s.title.toLowerCase()}</span>
                  <ArrowUpRight size={18} aria-hidden="true" />
                </Link>
              </div>
              {s.image && (
                <div className="aw-svc-index-img" data-reveal="clip">
                  <SiteImage id={s.image} sizes="(max-width: 900px) 100vw, 30vw" />
                </div>
              )}
            </li>
          ))}
        </ol>
      </Motion>

      <Motion as="section" className="aw-shell aw-section aw-process" aria-labelledby="process-title">
        <header>
          <p className="aw-slate">
            <b>Process</b> How a project runs
          </p>
          <h2 id="process-title" className="aw-h2">
            From brief to delivery.
          </h2>
        </header>
        <div className="aw-process-track">
          <span className="aw-process-line" aria-hidden="true">
            <span data-draw />
          </span>
          <ol data-stagger>
            {PROCESS.map((p, i) => (
              <li key={p.step}>
                <small>{String(i + 1).padStart(2, "0")}</small>
                <b>{p.step}</b>
                <p>{p.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </Motion>
      <Closing variant="page" />
    </>
  );
}
