import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Motion } from "@/components/cinematic/motion";
import { SiteImage } from "@/components/ui/site-image";
import { pad2, scene } from "@/data/site/scenes";
import { PROCESS, SERVICES } from "@/data/site/services";

/** Chapter 08 — Creative Services (scenes 32–35): introduction, web, visual production, process. */
export function ServicesChapter() {
  const [intro, web, visual, process] = [scene(32), scene(33), scene(34), scene(35)];
  const webList = SERVICES.filter((s) => s.scene === 33);
  const visualList = SERVICES.filter((s) => s.scene === 34);

  return (
    <Motion as="section" id="services" className="aw-svc" data-chapter="services" aria-labelledby="services-title">
      {/* Scene 32 — Services Introduction */}
      <div className="aw-svc-intro">
        <div className="aw-svc-intro-art" data-reveal="clip">
          <div data-parallax="6">
            <SiteImage id="svc-studio-wall" sizes="100vw" />
          </div>
        </div>
        <div className="aw-shell aw-svc-intro-copy">
          <p className="aw-slate" data-reveal="fade">
            <b>CH 08</b> Creative Services · SC {pad2(intro.id)}
          </p>
          <h2 id="services-title" className="aw-h2" data-reveal>
            {intro.text.headline}
          </h2>
          <p className="aw-lead" data-reveal data-delay="0.1">
            {intro.text.support}
          </p>
        </div>
      </div>

      {/* Scene 33 — Website Design and Development */}
      <div className="aw-shell aw-section aw-svc-block">
        <div className="aw-svc-media">
          <div className="aw-svc-img is-a" data-reveal="clip">
            <SiteImage id="svc-web-team" sizes="(max-width: 900px) 100vw, 50vw" />
          </div>
          <div className="aw-svc-img is-b" data-reveal data-delay="0.2">
            <SiteImage id="svc-web-desk" sizes="(max-width: 900px) 60vw, 26vw" />
          </div>
        </div>
        <div className="aw-svc-copy">
          <p className="aw-slate" data-reveal="fade">
            <b>SC {pad2(web.id)}</b> {web.name}
          </p>
          <h3 className="aw-h2" data-reveal>
            {web.text.headline}
          </h3>
          <p className="aw-lead" data-reveal data-delay="0.1">
            {web.text.support}
          </p>
          <ul className="aw-svc-list" data-stagger>
            {webList.map((s) => (
              <li key={s.id}>
                <b>{s.title}</b>
                <span>{s.deliverables.join(" · ")}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Scene 34 — Visual Production */}
      <div className="aw-shell aw-section aw-svc-block is-flip">
        <div className="aw-svc-media">
          <div className="aw-svc-img is-a" data-reveal="clip">
            <SiteImage id="svc-photo-set" sizes="(max-width: 900px) 100vw, 50vw" />
          </div>
          <div className="aw-svc-img is-b" data-reveal data-delay="0.2">
            <SiteImage id="svc-film-set" sizes="(max-width: 900px) 60vw, 26vw" />
          </div>
        </div>
        <div className="aw-svc-copy">
          <p className="aw-slate" data-reveal="fade">
            <b>SC {pad2(visual.id)}</b> {visual.name}
          </p>
          <h3 className="aw-h2" data-reveal>
            {visual.text.headline}
          </h3>
          <p className="aw-lead" data-reveal data-delay="0.1">
            {visual.text.support}
          </p>
          <ul className="aw-svc-list" data-stagger>
            {visualList.map((s) => (
              <li key={s.id}>
                <b>{s.title}</b>
                <span>{s.deliverables.join(" · ")}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Scene 35 — Creative Process */}
      <div className="aw-shell aw-section aw-process">
        <header>
          <p className="aw-slate" data-reveal="fade">
            <b>SC {pad2(process.id)}</b> {process.name}
          </p>
          <h3 className="aw-h2" data-reveal>
            {process.text.headline}
          </h3>
        </header>
        <div className="aw-process-track">
          <span className="aw-process-line" aria-hidden="true">
            <span data-draw />
          </span>
          <ol data-stagger>
            {PROCESS.map((p, i) => (
              <li key={p.step}>
                <small>{pad2(i + 1)}</small>
                <b>{p.step}</b>
                <p>{p.text}</p>
              </li>
            ))}
          </ol>
        </div>
        <p data-reveal>
          <Link href="/services" className="aw-btn is-ghost">
            All services <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </p>
      </div>
    </Motion>
  );
}
