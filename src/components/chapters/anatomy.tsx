import type { CSSProperties } from "react";
import { Motion } from "@/components/cinematic/motion";
import { SiteImage } from "@/components/ui/site-image";
import { pad2, scene } from "@/data/site/scenes";

const ELEMENTS = [
  { name: "Mark", text: "A symbol simple enough to recognise at sixteen pixels." },
  { name: "Colour", text: "A short palette where every colour has a role." },
  { name: "Type", text: "Two typefaces and one scale, used everywhere." },
  { name: "Imagery", text: "A way of lighting and framing that belongs to the brand." },
  { name: "Voice", text: "How the brand sounds when it explains, sells and apologises." },
];

const COLORS = [
  { name: "Pink", hex: "#F479F8", role: "Highlights and the warm end of the mark.", ink: "#080619" },
  { name: "Magenta", hex: "#E52BFF", role: "Energy: the spark, never body text.", ink: "#080619" },
  { name: "Purple", hex: "#7400EF", role: "Primary actions and buttons.", ink: "#FFFFFF" },
  { name: "Electric Blue", hex: "#1645FF", role: "Depth, and the cool side of gradients.", ink: "#FFFFFF" },
  { name: "Cyan", hex: "#00D9FF", role: "Focus rings, links and small signals.", ink: "#080619" },
  { name: "Night", hex: "#080619", role: "The ground everything sits on.", ink: "#F8F7FF" },
];

/** Chapter 04 — Brand Anatomy (scenes 13–16). Every specimen here is live HTML and CSS. */
export function Anatomy() {
  const [elements, color, type, system] = [scene(13), scene(14), scene(15), scene(16)];
  return (
    <Motion as="section" id="anatomy" className="aw-anatomy" data-chapter="anatomy" aria-labelledby="anatomy-title">
      {/* Scene 13 — Creative Elements */}
      <div className="aw-shell aw-section aw-an-elements">
        <header>
          <p className="aw-slate" data-reveal="fade">
            <b>CH 04</b> Brand Anatomy · SC {pad2(elements.id)}
          </p>
          <h2 id="anatomy-title" className="aw-h2" data-reveal>
            {elements.text.headline}
          </h2>
          <p className="aw-lead" data-reveal data-delay="0.1">
            {elements.text.support}
          </p>
        </header>
        <figure className="aw-an-figure" data-reveal="clip">
          <SiteImage id="anat-elements" sizes="(max-width: 900px) 100vw, 90vw" />
        </figure>
        <ol className="aw-an-list" data-stagger>
          {ELEMENTS.map((e, i) => (
            <li key={e.name}>
              <small>{pad2(i + 1)}</small>
              <h3>{e.name}</h3>
              <p>{e.text}</p>
            </li>
          ))}
        </ol>
      </div>

      {/* Scene 14 — Color System */}
      <div className="aw-shell aw-section aw-an-color">
        <header>
          <p className="aw-slate" data-reveal="fade">
            <b>SC {pad2(color.id)}</b> {color.name}
          </p>
          <h3 className="aw-h2" data-reveal>
            {color.text.headline}
          </h3>
          <p className="aw-lead" data-reveal data-delay="0.1">
            {color.text.support}
          </p>
        </header>
        <figure className="aw-an-figure is-band" data-reveal="clip">
          <SiteImage id="anat-swatches" sizes="(max-width: 900px) 100vw, 90vw" />
        </figure>
        <ul className="aw-swatches" data-stagger>
          {COLORS.map((c) => (
            <li key={c.hex} style={{ "--sw": c.hex, "--sw-ink": c.ink } as CSSProperties}>
              <b>{c.name}</b>
              <code>{c.hex}</code>
              <p>{c.role}</p>
            </li>
          ))}
        </ul>
      </div>

      {/* Scene 15 — Typography and Visual Language */}
      <div className="aw-shell aw-section aw-an-type">
        <header>
          <p className="aw-slate" data-reveal="fade">
            <b>SC {pad2(type.id)}</b> {type.name}
          </p>
          <h3 className="aw-h2" data-reveal>
            {type.text.headline}
          </h3>
          <p className="aw-lead" data-reveal data-delay="0.1">
            {type.text.support}
          </p>
        </header>
        <div className="aw-specimen">
          <div className="aw-specimen-glyph" data-reveal="scale">
            <span aria-hidden="true">Aa</span>
            <div className="aw-specimen-swoosh" data-parallax="12">
              <SiteImage id="cin-swoosh" sizes="(max-width: 900px) 90vw, 40vw" alt="" />
            </div>
          </div>
          <dl className="aw-specimen-scale" data-stagger>
            <div>
              <dt>Display · Space Grotesk 600</dt>
              <dd className="is-display">Move brands forward</dd>
            </div>
            <div>
              <dt>Heading · Space Grotesk 600</dt>
              <dd className="is-heading">Design. Build. Create.</dd>
            </div>
            <div>
              <dt>Body · Inter 400</dt>
              <dd className="is-body">Clear sentences, generous line height and a measure that never runs past seventy characters.</dd>
            </div>
            <div>
              <dt>Label · Monospace caps</dt>
              <dd className="is-label">SC 15 — Typography</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Scene 16 — Complete Brand System */}
      <div className="aw-shell aw-section aw-an-system">
        <header>
          <p className="aw-slate" data-reveal="fade">
            <b>SC {pad2(system.id)}</b> {system.name}
          </p>
          <h3 className="aw-h2" data-reveal>
            {system.text.headline}
          </h3>
        </header>
        <div className="aw-board" data-stagger>
          <figure className="is-roundel">
            <SiteImage id="brand-roundel" sizes="(max-width: 900px) 60vw, 26vw" />
            <figcaption>Primary roundel</figcaption>
          </figure>
          <figure className="is-lockup">
            <SiteImage id="brand-lockup" sizes="(max-width: 900px) 92vw, 44vw" />
            <figcaption>Horizontal lockup</figcaption>
          </figure>
          <div className="is-palette" aria-label="Palette strip">
            {COLORS.slice(0, 5).map((c) => (
              <span key={c.hex} style={{ background: c.hex }} />
            ))}
            <p>Palette</p>
          </div>
          <div className="is-type">
            <p className="aw-h3">
              Creativity, <span className="aw-grad">engineered.</span>
            </p>
            <p>Headline and body, set on the 8-point grid.</p>
          </div>
          <figure className="is-mark">
            <SiteImage id="cin-logo-close" sizes="(max-width: 900px) 92vw, 30vw" />
            <figcaption>The Orbit-A in three dimensions</figcaption>
          </figure>
          <figure className="is-kit">
            <SiteImage id="anat-kit" sizes="(max-width: 900px) 92vw, 36vw" />
            <figcaption>The system applied: packaging and stationery</figcaption>
          </figure>
        </div>
      </div>
    </Motion>
  );
}
