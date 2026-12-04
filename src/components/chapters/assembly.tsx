import { Motion } from "@/components/cinematic/motion";
import { SiteImage } from "@/components/ui/site-image";
import { pad2, scene } from "@/data/site/scenes";
import { AssemblyMotion } from "./assembly-motion";
import { DemoIndex } from "./demos";
import { Responsive } from "./responsive";

type Line = { step: string; indent: number; html: string };

// The page being written. Each line belongs to the interface part that appears beside it.
// `html` is trusted, hand-written markup for syntax colours only.
const t = (tag: string) => `<i class="t">&lt;${tag}&gt;</i>`;
const a = (name: string, value: string) => ` <i class="a">${name}</i>=<i class="s">"${value}"</i>`;
const open = (tag: string, attrs = "") => `<i class="t">&lt;${tag}</i>${attrs}<i class="t">&gt;</i>`;
const CODE: Line[] = [
  { step: "nav", indent: 0, html: open("header", a("class", "site-nav")) },
  { step: "nav", indent: 1, html: `${open("a", a("href", "/"))}AXENT${t("/a")}` },
  { step: "nav", indent: 1, html: `${open("nav")}Product · Sound · Reserve${t("/nav")}` },
  { step: "nav", indent: 0, html: t("/header") },
  { step: "title", indent: 0, html: open("main") },
  { step: "title", indent: 1, html: `${open("h1")}Sound, without the noise.${t("/h1")}` },
  { step: "text", indent: 1, html: `${open("p")}Studio headphones in matte black.${t("/p")}` },
  { step: "cta", indent: 1, html: `${open("a", a("class", "button") + a("href", "#reserve"))}Reserve yours${t("/a")}` },
  { step: "media", indent: 1, html: `${open("img", a("src", "ear-cup.webp") + a("alt", "Ear cup") + a("loading", "lazy"))}` },
  { step: "cards", indent: 1, html: open("ul", a("class", "specs")) },
  { step: "cards", indent: 2, html: `${open("li")}40 mm drivers${t("/li")}` },
  { step: "cards", indent: 2, html: `${open("li")}Wired and wireless${t("/li")}` },
  { step: "cards", indent: 2, html: `${open("li")}Folds flat${t("/li")}` },
  { step: "cards", indent: 1, html: t("/ul") },
  { step: "cards", indent: 0, html: t("/main") },
];

/**
 * Chapter 06 — Website Assembly (scenes 25–28): code → components → responsive → live demos.
 * The editor is real text in a <pre>, and the preview is real markup — nothing is a screenshot.
 */
export function Assembly() {
  const [code, parts] = [scene(25), scene(26)];
  return (
    <Motion as="section" id="assembly" className="aw-assembly" data-chapter="assembly" aria-labelledby="assembly-title">
      <AssemblyMotion />
      <div id="assembly-build" className="aw-as-build">
        <div className="aw-as-sticky">
          <div className="aw-shell aw-as-grid">
            <header className="aw-as-head">
              <p className="aw-slate">
                <b>CH 06</b> Website Assembly · SC {pad2(code.id)}–{pad2(parts.id)}
              </p>
              <h2 id="assembly-title" className="aw-h2">
                {code.text.headline}
              </h2>
              <p className="aw-lead">{code.text.support}</p>
              <p className="aw-as-count">
                <b>SC {pad2(parts.id)}</b> {parts.text.headline}
              </p>
            </header>

            <figure className="aw-editor" aria-label="The page's HTML">
              <figcaption>
                <span aria-hidden="true" className="aw-editor-dots" />
                index.html
              </figcaption>
              <pre>
                <code>
                  {CODE.map((line, i) => (
                    <span key={i} className="aw-editor-line" data-line={line.step}>
                      <span className="aw-editor-num" aria-hidden="true">
                        {pad2(i + 1)}
                      </span>
                      <span style={{ paddingLeft: `${line.indent * 1.5}ch` }} dangerouslySetInnerHTML={{ __html: line.html }} />
                      {"\n"}
                    </span>
                  ))}
                </code>
              </pre>
            </figure>

            <figure className="aw-preview" aria-label="The page those lines produce">
              <figcaption>
                <span aria-hidden="true" className="aw-editor-dots" />
                <span className="aw-preview-url">axent.example</span>
              </figcaption>
              <div className="aw-preview-page">
                <div className="aw-pv-nav" data-part="nav">
                  <b>AXENT</b>
                  <span>Product · Sound · Reserve</span>
                </div>
                <p className="aw-pv-title" data-part="title">
                  Sound, without the noise.
                </p>
                <p className="aw-pv-text" data-part="text">
                  Studio headphones in matte black.
                </p>
                <span className="aw-pv-cta" data-part="cta">
                  Reserve yours
                </span>
                <div className="aw-pv-media" data-part="media">
                  <SiteImage id="axent-04" sizes="(max-width: 900px) 80vw, 30vw" alt="" />
                </div>
                <ul className="aw-pv-cards">
                  {["40 mm drivers", "Wired and wireless", "Folds flat"].map((c) => (
                    <li key={c} data-part="cards">
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            </figure>
          </div>
        </div>
      </div>

      <Responsive />
      <DemoIndex />
    </Motion>
  );
}
