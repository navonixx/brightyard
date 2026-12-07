import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

type Props = {
  title?: string;
  text?: string;
  primary?: { href: string; label: string };
  secondary?: { href: string; label: string };
  id?: string;
};

/** The closing call to action used at the end of inner pages. */
export function CtaBand({
  title = "Let's build something your customers remember.",
  text = "Tell us about your business and what you need. We reply by email with next steps and an estimate.",
  primary = { href: "/contact", label: "Start a project" },
  secondary = { href: "/work", label: "See our work" },
  id = "cta-title",
}: Props) {
  return (
    <section className="aw-shell aw-section" aria-labelledby={id}>
      <div className="aw-cta-band" data-reveal="up">
        <h2 id={id} className="aw-h2">
          {title}
        </h2>
        <p>{text}</p>
        <div className="aw-hero-cta">
          <Link href={primary.href} className="aw-btn is-light">
            {primary.label} <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
          <Link href={secondary.href} className="aw-btn is-ghost">
            {secondary.label}
          </Link>
        </div>
      </div>
    </section>
  );
}
