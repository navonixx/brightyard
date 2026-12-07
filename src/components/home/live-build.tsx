"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { SiteImage } from "@/components/ui/site-image";
import { HERO_BUILDS, codeFor, type BuildPart, type CodeLine, type HeroBuild } from "@/data/site/hero-builds";

/** Characters typed per tick and the tick length. Tuned so one build takes about five seconds. */
const STEP = 3;
const TICK = 18;
const LINE_PAUSE = 90;
const HOLD = 2600;
const SWAP = 520;

type State = { build: number; line: number; chars: number; phase: "typing" | "hold" | "out" };

const ALL_PARTS: BuildPart[] = ["nav", "media", "title", "text", "cta", "card-0", "card-1", "card-2"];

function lineText(l: CodeLine) {
  return l.tokens.reduce((s, t) => s + t.s, "");
}

/** Renders the first `chars` characters of a line, keeping syntax colours. */
function Line({ line, chars }: { line: CodeLine; chars: number }) {
  const starts = line.tokens.map((_, i) => line.tokens.slice(0, i).reduce((n, t) => n + t.s.length, 0));
  return (
    <>
      {"  ".repeat(line.indent)}
      {line.tokens.map((t, i) =>
        chars > starts[i] ? (
          <span key={i} className={`tk-${t.k}`}>
            {t.s.slice(0, chars - starts[i])}
          </span>
        ) : null,
      )}
    </>
  );
}

function MiniSite({ b, shown, priority }: { b: HeroBuild; shown: Set<BuildPart>; priority: boolean }) {
  const on = (p: BuildPart) => (shown.has(p) ? "" : undefined);
  const style = {
    "--b-bg": b.theme.bg,
    "--b-ink": b.theme.ink,
    "--b-muted": b.theme.muted,
    "--b-accent": b.theme.accent,
    "--b-on": b.theme.onAccent,
    "--b-soft": b.theme.soft,
    "--b-face": b.theme.face,
  } as CSSProperties;
  return (
    <div className="aw-mini" style={style}>
      <div className="aw-mini-nav" data-part="nav" data-on={on("nav")}>
        <b>{b.logo}</b>
        <span>{b.links}</span>
      </div>
      <div className="aw-mini-hero">
        <div className="aw-mini-copy">
          <p className="aw-mini-title" data-part="title" data-on={on("title")}>
            {b.title}
          </p>
          <p className="aw-mini-text" data-part="text" data-on={on("text")}>
            {b.text}
          </p>
          <span className="aw-mini-cta" data-part="cta" data-on={on("cta")}>
            {b.cta}
          </span>
        </div>
        <div className="aw-mini-media" data-part="media" data-on={on("media")}>
          <SiteImage id={b.image} sizes="(max-width: 900px) 50vw, 22vw" alt="" priority={priority} />
        </div>
      </div>
      <ul className="aw-mini-cards">
        {b.cards.map((c, i) => (
          <li key={c} data-part={`card-${i}`} data-on={on(`card-${i}` as BuildPart)}>
            <i />
            {c}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * The hero "live build": HTML is typed into an editor while the page it describes assembles in a
 * browser window, one concept brand after another. The server renders the first build complete,
 * so the hero is meaningful without JavaScript; with motion allowed, an inline script hides the
 * parts before first paint and this component types them in. Pauses off-screen. With reduced motion it stays a still image; the brand buttons still switch builds.
 */
export function LiveBuild() {
  const [s, setS] = useState<State>({ build: 0, line: Infinity, chars: 0, phase: "hold" });
  const [ready, setReady] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const visible = useRef(true);
  /** Time of the last typing step: typing speed follows real time, not timer accuracy. */
  const last = useRef(0);
  const reduced = useRef(false);

  const b = HERO_BUILDS[s.build];
  const code = useMemo(() => codeFor(b), [b]);
  const lengths = useMemo(() => code.map((l) => lineText(l).length), [code]);

  const shown = useMemo(() => {
    const set = new Set<BuildPart>();
    if (s.line === Infinity) return new Set(ALL_PARTS);
    code.forEach((l, i) => {
      if (l.reveals && (i < s.line || (i === s.line && s.chars >= lengths[i]))) set.add(l.reveals);
    });
    return set;
  }, [code, lengths, s.line, s.chars]);

  // Start: decide motion, then begin typing the first build from an empty editor.
  useEffect(() => {
    reduced.current = !window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
    const el = root.current;
    const io = new IntersectionObserver(([e]) => (visible.current = e.isIntersecting), { threshold: 0.1 });
    if (el) io.observe(el);
    const frame = requestAnimationFrame(() => {
      setReady(true);
      if (!reduced.current) setS({ build: 0, line: 0, chars: 0, phase: "typing" });
    });
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
    };
  }, []);

  // The typing loop: one timer per step, so React state stays the single source of truth.
  useEffect(() => {
    if (!ready || reduced.current) return;
    let t: ReturnType<typeof setTimeout> | undefined;
    // Off-screen: check again later without touching state. (Background tabs are already
    // throttled by the browser, and some engines report hidden for visible headless pages.)
    const wait = (ms: number, next: () => State) => {
      const run = () => {
        if (!visible.current) t = setTimeout(run, 400);
        else setS(next());
      };
      t = setTimeout(run, ms);
    };

    if (s.phase === "typing") {
      if (s.line >= code.length) wait(200, () => ({ ...s, line: Infinity, phase: "hold" }));
      else if (s.chars < lengths[s.line])
        wait(TICK, () => {
          const now = performance.now();
          const steps = last.current ? Math.max(1, Math.min(8, Math.round((now - last.current) / TICK))) : 1;
          last.current = now;
          return { ...s, chars: Math.min(lengths[s.line], s.chars + STEP * steps) };
        });
      else
        wait(code[s.line].reveals ? LINE_PAUSE * 2 : LINE_PAUSE, () => {
          last.current = 0;
          return { ...s, line: s.line + 1, chars: 0 };
        });
    } else if (s.phase === "hold") {
      wait(HOLD, () => ({ ...s, phase: "out" }));
    } else {
      wait(SWAP, () => ({ build: (s.build + 1) % HERO_BUILDS.length, line: 0, chars: 0, phase: "typing" }));
    }
    return () => clearTimeout(t);
  }, [s, ready, code, lengths]);

  const choose = (i: number) => setS(reduced.current ? { build: i, line: Infinity, chars: 0, phase: "hold" } : { build: i, line: 0, chars: 0, phase: "typing" });

  const typedLines = s.line === Infinity ? code.length : Math.min(s.line + 1, code.length);
  const progress = s.line === Infinity ? 1 : Math.min(1, (s.line + s.chars / Math.max(1, lengths[s.line] ?? 1)) / code.length);

  return (
    <div ref={root} className="aw-build" data-ready={ready || undefined} data-phase={s.phase}>
      <div className="aw-build-switch" role="group" aria-label="Preview another concept website">
        {HERO_BUILDS.map((x, i) => (
          <button key={x.slug} type="button" aria-pressed={i === s.build} onClick={() => choose(i)}>
            <i style={{ background: x.theme.accent }} />
            {x.name}
          </button>
        ))}
      </div>
      <div className="aw-build-stage" aria-hidden="true">
        <div className="aw-browser">
          <div className="aw-browser-bar">
            <span className="aw-dots">
              <i />
              <i />
              <i />
            </span>
            <span className="aw-url">
              <svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true">
                <path d="M4.5 7V5a3.5 3.5 0 0 1 7 0v2M3.5 7h9v7h-9z" fill="none" stroke="currentColor" strokeWidth="1.4" />
              </svg>
              {b.url}
            </span>
            <span className="aw-build-progress" style={{ "--p": progress } as CSSProperties} />
          </div>
          <div className="aw-browser-view">
            <MiniSite key={b.slug} b={b} shown={shown} priority={s.build === 0} />
          </div>
        </div>

        <div className="aw-editor">
          <div className="aw-editor-bar">
            <span className="aw-dots">
              <i />
              <i />
              <i />
            </span>
            <span className="aw-editor-file">{b.file}</span>
            <span className="aw-editor-lang">HTML</span>
          </div>
          <pre className="aw-editor-code">
            <code>
              {code.slice(0, typedLines).map((l, i) => {
                const current = s.line !== Infinity && i === s.line;
                return (
                  <span key={`${b.slug}-${i}`} className="aw-code-line" data-current={current || undefined}>
                    <span className="aw-code-n">{i + 1}</span>
                    <span className="aw-code-src">
                      <Line line={l} chars={current ? s.chars : Infinity} />
                      {current && <span className="aw-caret" />}
                    </span>
                  </span>
                );
              })}
            </code>
          </pre>
        </div>
      </div>

    </div>
  );
}
