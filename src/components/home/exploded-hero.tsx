"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import s from "./exploded-hero.module.css";

/**
 * Opening sequence, one sticky stage driven by native scroll (eased, fully reversible):
 * 0. Intro: ALDERWELL. flashes in, then the wall shatters into three shards (once per visit).
 * 1. Hero: the glowing Orbit-A on the right, headline + actions on the left (usable at first paint).
 * 2. Passage: the camera flies into the tunnel behind the A, then through a second, closer A.
 * 3. Out of the tunnel comes a website made of five plates; it tilts into 3D and comes apart —
 *    website, photography, video ads, brand identity — with the services listed alongside.
 * Plain CSS transforms + one requestAnimationFrame loop. No libraries.
 */
const LAYERS = [
  { n: "01", title: "WEBSITE", note: "Fast, mobile-first pages that sell" },
  { n: "02", title: "PHOTOGRAPHY", note: "Product and place, shot to convert" },
  { n: "03", title: "VIDEO ADS", note: "Short edits for Reels and Shorts" },
  { n: "04", title: "BRAND IDENTITY", note: "Logo, colour and type that stick" },
  { n: "05", title: "AD CAMPAIGNS", note: "Meta and Google, run end to end" },
];

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => x * x * (3 - 2 * x);
/** 0→1 between two scroll positions, eased. */
const span = (p: number, from: number, to: number) => ease(clamp((p - from) / (to - from)));

export function ExplodedHero({ photos }: { photos: string[] }) {
  const root = useRef<HTMLElement>(null);
  const [intro, setIntro] = useState<"show" | "break" | "gone">("show");

  // Intro plays once per visit (never for reduced motion). The flag is written when it ends,
  // so React's double effect run in development doesn't skip it.
  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("aw-intro") === "1";
    } catch {}
    if (seen || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const skip = setTimeout(() => setIntro("gone"), 0);
      return () => clearTimeout(skip);
    }
    const a = setTimeout(() => setIntro("break"), 1900);
    const b = setTimeout(() => {
      setIntro("gone");
      try {
        sessionStorage.setItem("aw-intro", "1");
      } catch {}
    }, 3000);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const $ = <T extends HTMLElement>(c: string) => el.querySelector<T>(`.${c}`)!;
    const ring = $(s.ring);
    const tunnel = $(s.tunnel);
    const flash = $(s.flash);
    const hero = $(s.heroCopy);
    const step = $(s.stepIn);
    const world = $(s.world);
    const scene = $(s.scene);
    const object = $(s.object);
    const plates = [...el.querySelectorAll<HTMLElement>(`.${s.plate}`)];
    const word = $(s.word);
    const first = $(s.firstPage);
    const anatomy = $(s.anatomy);
    const labels = [...el.querySelectorAll<HTMLElement>(`.${s.label}`)];
    const bar = $(s.progress);
    const hint = $(s.index);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let p = 0;
    let mx = 0;
    let my = 0;
    let tx = 0;
    let ty = 0;
    let raf = 0;
    let visible = true;

    const onMove = (e: PointerEvent) => {
      tx = e.clientX / innerWidth - 0.5;
      ty = e.clientY / innerHeight - 0.5;
    };
    addEventListener("pointermove", onMove, { passive: true });
    // Pause the loop while the stage is off screen.
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    });
    io.observe(el);

    function frame(t: number) {
      raf = 0;
      if (!visible) return;
      const box = el!.getBoundingClientRect();
      const target = clamp(-box.top / Math.max(1, box.height - innerHeight));
      p += (target - p) * (still ? 1 : 0.08);
      mx += (tx - mx) * 0.05;
      my += (ty - my) * 0.05;
      const mobile = innerWidth < 760;

      // 1 → 2: hero holds, then the camera flies into the tunnel behind the A.
      const out = span(p, 0.04, 0.14);
      const dive1 = span(p, 0.06, 0.3);
      const swap = span(p, 0.24, 0.32);
      const dive2 = span(p, 0.3, 0.5);
      const exit = span(p, 0.45, 0.53);
      const drift = still ? 0 : Math.sin(t / 2600) * 0.012;
      ring.style.transform = `translate(${-mx * 18}px, ${-my * 12}px) scale(${1.04 + drift + dive1 * dive1 * 5})`;
      ring.style.opacity = String(1 - swap);
      ring.style.filter = `brightness(${1 + dive1 * 0.6}) blur(${dive1 * dive1 * 6}px)`;
      tunnel.style.opacity = String(swap * (1 - exit));
      tunnel.style.transform = `scale(${0.9 + swap * 0.25 + dive2 * dive2 * 6})`;
      tunnel.style.filter = `brightness(${1 + dive2 * 0.8}) blur(${dive2 * dive2 * 5}px)`;
      flash.style.opacity = String(Math.max(0, 1 - Math.abs(p - 0.28) / 0.05) * 0.55 + Math.max(0, 1 - Math.abs(p - 0.5) / 0.05) * 0.8);
      hero.style.opacity = String(1 - out);
      hero.style.transform = `translateY(${out * -40}px)`;
      hero.style.pointerEvents = out > 0.5 ? "none" : "auto";
      hint.style.opacity = String(1 - out);
      step.style.opacity = String(span(p, 0.14, 0.2) * (1 - span(p, 0.4, 0.46)));
      step.style.transform = `scale(${0.9 + span(p, 0.14, 0.46) * 0.25})`;

      // 3: out of the tunnel comes the website, then it tilts and comes apart.
      const arrive = span(p, 0.48, 0.62);
      const a = span(p, 0.64, 0.8); // tilt into 3D
      const b = span(p, 0.72, 0.94); // pull the plates apart
      world.style.opacity = String(arrive);
      const float = still ? 0 : Math.sin(t / 900) * 8 * (1 - a);
      scene.style.transform = `translate(-50%, -50%) scale(${0.35 + arrive * 0.65})`;
      const rx = 8 + a * 50 + my * 6 * (1 - a);
      const ry = -16 * (1 - a) + mx * 10 * (1 - a);
      const rz = a * -32;
      const shift = mobile ? 0 : a * innerWidth * -0.06;
      const scale = 1 - a * (mobile ? 0.2 : 0.3);
      object.style.transform = `translate(${shift}px, ${float + a * (mobile ? 10 : 70)}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${scale})`;
      const gap = mobile ? 46 : 80;
      plates.forEach((plate, i) => {
        plate.style.transform = `translateZ(${i * gap * b}px)`;
        plate.style.setProperty("--glass", String(i ? b : 0));
      });
      word.style.opacity = String(arrive * (1 - a));
      first.style.opacity = String(span(p, 0.55, 0.6) * (1 - span(p, 0.64, 0.7)));
      anatomy.style.opacity = String(span(p, 0.7, 0.8));
      labels.forEach((l, i) => {
        const v = ease(clamp((b - i * 0.12) / 0.4));
        l.style.opacity = String(v);
        l.style.transform = `translateX(${(1 - v) * 30}px)`;
      });
      bar.style.height = `${target * 100}%`;
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      removeEventListener("pointermove", onMove);
    };
  }, []);

  const pics = [...photos, ...photos].slice(0, 3);

  return (
    <>
      {intro !== "gone" ? (
        <div className={`${s.intro} ${intro === "break" ? s.break : ""}`} aria-hidden>
          <div className={s.introWord}>ALDERWELL.</div>
          <div className={s.introLine} />
          <div className={`${s.shard} ${s.s1}`} />
          <div className={`${s.shard} ${s.s2}`} />
          <div className={`${s.shard} ${s.s3}`} />
        </div>
      ) : null}

      <section className={s.stage} ref={root} id="hero" aria-label="Alderwell Creative">
        <div className={s.progress} />
        <div className={s.sticky}>
          {/* 1–2: the Orbit-A and the tunnel behind it */}
          <div className={s.media} aria-hidden>
            <div className={s.ring}>
              <Image src="/studio/passage-ring.webp" alt="" fill priority sizes="100vw" className={s.cover} style={{ objectPosition: "72% 50%" }} />
            </div>
            <div className={s.tunnel}>
              <Image src="/studio/passage-tunnel.webp" alt="" fill sizes="100vw" className={s.cover} style={{ objectPosition: "58% 50%" }} />
            </div>
            <div className={s.vignette} />
            <div className={s.flash} />
          </div>

          <div className={s.heroCopy}>
            <div className={s.tag}>ALDERWELL CREATIVE — STUDIO FOR SMALL BUSINESS</div>
            <h1>
              BUILT TO
              <br />
              BE NOTICED.
            </h1>
            <p>Websites, branding &amp; creative for small businesses. Your first project is free.</p>
            <div className={s.actions}>
              <a className={s.cta} href="#work">
                EXPLORE LIVE DEMOS <span>↘</span>
              </a>
              <a className={s.ghost} href="#start">
                START A PROJECT
              </a>
            </div>
          </div>
          <div className={s.index}>
            SCROLL TO STEP INSIDE ↓
          </div>
          <p className={s.stepIn} aria-hidden>
            STEP INSIDE THE STUDIO
          </p>

          {/* 3: the website that comes out of the tunnel */}
          <div className={s.world}>
            <div className={s.grid} />
            <div className={s.word} aria-hidden>
              ALDERWELL
            </div>
            <div className={s.scene} aria-hidden>
              <div className={s.object}>
                <div className={s.plate}>
                  <div className={s.shell}>
                    <div className={s.chrome}>
                      <span className={s.dot} />
                      <span className={s.dot} />
                      <span className={s.dot} />
                      <span className={s.url}>yourbusiness.com</span>
                    </div>
                  </div>
                </div>
                <div className={s.plate}>
                  <div className={s.plateGlass} />
                  <span className={s.plateTag}>01 · WEBSITE</span>
                  <div className={s.heroBlock}>
                    <div className={s.k}>NEW · MAIN STREET</div>
                    <div className={s.h}>
                      Fresh every
                      <br />
                      morning.
                    </div>
                    <div className={s.bar} style={{ width: "90%" }} />
                    <div className={s.bar} style={{ width: "70%" }} />
                    <span className={s.pill}>Book a table →</span>
                  </div>
                </div>
                <div className={s.plate}>
                  <div className={s.plateGlass} />
                  <span className={s.plateTag} style={{ left: "auto", right: 0 }}>
                    02 · PHOTOGRAPHY
                  </span>
                  <div className={s.photos}>
                    {pics.map((src, i) => (
                      <div key={i} className={s.photo} style={{ backgroundImage: `url(${src})` }} />
                    ))}
                  </div>
                </div>
                <div className={s.plate}>
                  <div className={s.plateGlass} />
                  <span className={s.plateTag} style={{ top: "auto", bottom: "37%" }}>
                    03 · VIDEO ADS
                  </span>
                  <div className={s.video}>
                    <div className={s.play}>▶</div>
                    <div className={s.scrub}>
                      <i />
                    </div>
                  </div>
                </div>
                <div className={s.plate}>
                  <div className={s.plateGlass} />
                  <span className={s.plateTag} style={{ top: "auto", bottom: "37%", left: "auto", right: 0 }}>
                    04 · BRAND IDENTITY
                  </span>
                  <div className={s.brand}>
                    <div className={s.mark}>A</div>
                    <div className={s.swatches}>
                      <span style={{ background: "#c5a4ff" }} />
                      <span style={{ background: "#f0abfc" }} />
                      <span style={{ background: "#48d8f5" }} />
                      <span style={{ background: "#0b0820", border: "1px solid #fff3" }} />
                    </div>
                    <div className={s.aa}>Aa</div>
                  </div>
                </div>
              </div>
            </div>
            <p className={s.firstPage}>IT STARTS WITH ONE PAGE.</p>
            <div className={s.anatomy}>
              <h2>
                <span className={s.tag}>EVERY LAYER IN-HOUSE</span>
                <br />
                ONE STUDIO.
                <br />
                EVERY PIECE.
              </h2>
              <div className={s.labels}>
                {LAYERS.map((l) => (
                  <div key={l.n} className={s.label}>
                    <b>{l.n}</b> {l.title}
                    <small>{l.note}</small>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
