import type { ReactNode } from "react";

type Props = { id: string; eyebrow: string; title: ReactNode; lead?: ReactNode; children?: ReactNode };

/** Top of every inner page: eyebrow, the page's single h1, a lead line and optional actions. */
export function PageHead({ id, eyebrow, title, lead, children }: Props) {
  return (
    <header className="aw-intro">
      <p className="aw-slate">{eyebrow}</p>
      <h1 id={id} className="aw-h1">
        {title}
      </h1>
      {(lead || children) && (
        <div className="aw-intro-side">
          {lead && <p className="aw-lead">{lead}</p>}
          {children}
        </div>
      )}
    </header>
  );
}
