import type { ReactNode } from "react";

export type FaqItem = { q: string; a: ReactNode };

/** Accessible accordion built on native details/summary: works without JavaScript. */
export function Faq({ items, className }: { items: FaqItem[]; className?: string }) {
  return (
    <div className={`aw-faq${className ? ` ${className}` : ""}`}>
      {items.map((f) => (
        <details key={f.q}>
          <summary>{f.q}</summary>
          <div>{f.a}</div>
        </details>
      ))}
    </div>
  );
}
