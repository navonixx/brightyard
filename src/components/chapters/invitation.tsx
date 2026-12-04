import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SiteImage } from "@/components/ui/site-image";
import { pad2, scene } from "@/data/site/scenes";

/** Scene 08 — Portal Invitation: the path to the ring of light, with both calls to action. */
export function Invitation() {
  const s = scene(8);
  return (
    <section className="aw-invite" aria-labelledby="invite-title">
      <div className="aw-invite-art" data-reveal="clip">
        <div data-parallax="6">
          <SiteImage id="cin-portal-arch" sizes="100vw" alt="A glowing archway opening onto a luminous landscape, at the end of a dark hall" />
        </div>
      </div>
      <div className="aw-shell aw-invite-copy">
        <p className="aw-slate" data-reveal="fade">
          <b>SC {pad2(s.id)}</b> {s.name}
        </p>
        <h2 id="invite-title" className="aw-h2" data-reveal>
          {s.text.headline}
        </h2>
        <div className="aw-hero-cta" data-reveal data-delay="0.1">
          <Link href="/work" className="aw-btn is-light">
            Explore Our Work <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
          <Link href="/contact" className="aw-btn is-ghost">
            Start a Project
          </Link>
        </div>
      </div>
    </section>
  );
}
