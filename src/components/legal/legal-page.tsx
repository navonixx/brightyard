import type { ReactNode } from "react";
import Link from "next/link";
import { COMPANY, LEGAL } from "@/data/site/company";
import "@/styles/site/support.css";

export type LegalSection = { id: string; title: string; body: ReactNode };

type Props = {
  /** id of the page's h1. */
  id: string;
  title: string;
  intro: ReactNode;
  sections: LegalSection[];
  /** Path of this page, to mark it in the policy list. */
  path: string;
};

export const LEGAL_UPDATED = "7 December 2026";

/**
 * Shared layout of every policy page: one h1, the last-updated date, a contents list with in-page
 * anchors, the prose, a contact line and an honest note that the text is a draft for legal review.
 */
export function LegalPage({ id, title, intro, sections, path }: Props) {
  return (
    <section className="aw-shell aw-page-top aw-section aw-legal" aria-labelledby={id}>
      <header className="aw-legal-head">
        <p className="aw-slate">Legal</p>
        <h1 id={id} className="aw-h1">
          {title}
        </h1>
        <p className="aw-legal-meta">Last updated: {LEGAL_UPDATED}</p>
        <div className="aw-legal-intro">{intro}</div>
      </header>

      <div className="aw-legal-layout">
        <aside className="aw-legal-aside">
          <nav aria-labelledby={`${id}-toc`} className="aw-legal-toc">
            <h2 id={`${id}-toc`}>On this page</h2>
            <ol>
              {sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`}>{s.title}</a>
                </li>
              ))}
            </ol>
          </nav>
          <nav aria-labelledby={`${id}-policies`} className="aw-legal-toc is-policies">
            <h2 id={`${id}-policies`}>Policies</h2>
            <ul>
              {LEGAL.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} aria-current={l.href === path ? "page" : undefined}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <div className="aw-prose aw-legal-body">
          {sections.map((s) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`}>
              <h2 id={`${s.id}-h`}>{s.title}</h2>
              {s.body}
            </section>
          ))}
          <section id="contact" aria-labelledby="contact-h" className="aw-legal-contact">
            <h2 id="contact-h">Contact</h2>
            <p>
              Questions about this page? Email <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> or visit the <Link href="/support">help center</Link>.
            </p>
          </section>
          <p className="aw-legal-draft" role="note">
            This page is provided for information and should be reviewed by a qualified lawyer before launch.
          </p>
        </div>
      </div>
    </section>
  );
}
