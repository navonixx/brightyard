"use client";

import { useId, useState, type ReactNode } from "react";

export type SupportFaqGroup = { id: string; title: string; items: { q: string; a: ReactNode; text: string }[] };

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

/**
 * Grouped FAQ with an instant search filter. Every question and answer is in the server HTML and
 * the accordion is native details/summary, so the page works fully without JavaScript; the filter
 * only hides non-matching questions.
 */
export function SupportFaq({ groups }: { groups: SupportFaqGroup[] }) {
  const [query, setQuery] = useState("");
  const inputId = useId();
  const q = norm(query);
  // A question matches on its own words or on its group's title ("licence" finds the licence group).
  const matches = (g: SupportFaqGroup, item: SupportFaqGroup["items"][number]) => !q || norm(`${g.title} ${item.q} ${item.text}`).includes(q);
  const total = q ? groups.reduce((n, g) => n + g.items.filter((i) => matches(g, i)).length, 0) : null;

  return (
    <div className="aw-support-faq">
      <div className="aw-support-search" role="search">
        <label htmlFor={inputId}>Search the questions</label>
        <input id={inputId} className="aw-input" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Try “licence”, “deposit” or “account”" autoComplete="off" />
        <p className="aw-sr" aria-live="polite">
          {total === null ? "" : `${total} question${total === 1 ? "" : "s"} found`}
        </p>
      </div>
      {total === 0 && (
        <p className="aw-support-empty">
          No questions match “{query}”. Try another word, or <a href="#talk">ask us directly</a>.
        </p>
      )}
      {groups.map((g) => {
        const visible = g.items.filter((i) => matches(g, i)).length;
        return (
          <section key={g.id} className="aw-support-group" aria-labelledby={`faq-${g.id}`} hidden={visible === 0}>
            <h3 id={`faq-${g.id}`}>{g.title}</h3>
            <div className="aw-faq">
              {g.items.map((item) => (
                <details key={item.q} hidden={!matches(g, item)}>
                  <summary>{item.q}</summary>
                  <div>{item.a}</div>
                </details>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
