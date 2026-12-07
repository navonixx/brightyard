import type { ReactNode } from "react";
import Link from "next/link";

const PERKS = ["Save images, prompts and templates to your favourites", "Free downloads when the library opens", "Copy every free prompt", "Track your plan and support in one place"];

/** Layout for login, sign-up and password pages: the form on the left, what an account gives on the right. */
export function AuthShell({ title, lead, children, footer }: { title: string; lead: ReactNode; children: ReactNode; footer?: ReactNode }) {
  return (
    <section className="aw-auth aw-page-top" aria-labelledby="auth-title">
      <div className="aw-shell aw-auth-grid">
        <div className="aw-auth-card">
          <h1 id="auth-title" className="aw-auth-title">
            {title}
          </h1>
          <p className="aw-auth-lead">{lead}</p>
          {children}
          {footer && <p className="aw-auth-foot">{footer}</p>}
        </div>
        <aside className="aw-auth-side" aria-label="What a free account includes">
          <p className="aw-slate">Free account</p>
          <p className="aw-auth-side-title">Your brand toolkit, in one place.</p>
          <ul className="aw-ticks">
            {PERKS.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <p className="aw-auth-side-note">
            Need a custom website, app or brand? <Link href="/contact">Start a project</Link>.
          </p>
        </aside>
      </div>
    </section>
  );
}

export function AuthFallback() {
  return <section className="aw-auth aw-page-top" aria-busy="true" style={{ minHeight: "100svh" }} />;
}
