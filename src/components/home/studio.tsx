"use client";

import Image from "next/image";
import { ArrowDown, ArrowUpRight, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { DemoCard } from "@/lib/studio-catalog";

const HOLD = 3.5;
const LAST = 191 / 24;
const OVERLAP = 0.18;
const JOIN = LAST - OVERLAP;
const END = JOIN + 4;
const cues = [
  "Website assembly",
  "Orbit passage",
  "Brand identity",
  "Live demos",
];
const clips = ["01-code-to-orbit", "02-brand-kit-to-demos"];
const clamp = (v: number, max = 1) => Math.max(0, Math.min(max, v));
function dissolve(value: number, from: number, to: number) {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
}
// Give each composition a reading beat. Native scrolling stays reversible.
function scrollTime(progress: number) {
  return (
    HOLD +
    (5.8 - HOLD) * dissolve(progress, 0.1, 0.37) +
    (LAST - 5.8) * dissolve(progress, 0.46, 0.67) +
    (END - LAST) * dissolve(progress, 0.74, 1)
  );
}

export function Studio({ featured }: { featured: DemoCard[] }) {
  const root = useRef<HTMLElement>(null);
  const introDone = useRef(false);
  const [motion, setMotion] = useState(false);
  useEffect(() => {
    const pref = matchMedia("(prefers-reduced-motion: reduce)");
    const refresh = () => {
      let off = false;
      try {
        off = sessionStorage.getItem("alderwell-static") === "true";
      } catch {}
      setMotion(!off && !pref.matches);
    };
    refresh();
    pref.addEventListener("change", refresh);
    return () => pref.removeEventListener("change", refresh);
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el || !motion) return;
    const [one, two] = el.querySelectorAll<HTMLVideoElement>("video");
    const screen = el.querySelector<HTMLElement>(".ac-screen")!;
    const copy = el.querySelector<HTMLElement>(".ac-intro-copy")!;
    const caption = el.querySelector<HTMLElement>(".ac-cue")!;
    const meter = el.querySelector<HTMLElement>(".ac-meter")!;
    const passage = el.querySelector<HTMLElement>(".ac-passage")!;
    const identity = el.querySelector<HTMLElement>(".ac-identity")!;
    let raf = 0,
      intro = !introDone.current,
      playing = false,
      active = true,
      cue = -1;
    let progress = 0;
    let decodedOne = false,
      decodedTwo = false;
    function position() {
      const box = el!.getBoundingClientRect();
      const stage = el!.firstElementChild as HTMLElement;
      const pinTop = Number.parseFloat(getComputedStyle(stage).top) || 0;
      progress = clamp(
        (pinTop - box.top) / Math.max(1, box.height - stage.clientHeight),
      );
    }
    function seek(video: HTMLVideoElement, target: number) {
      if (
        video.readyState >= 1 &&
        !video.seeking &&
        Math.abs(video.currentTime - target) > 1 / 48
      )
        video.currentTime = target;
    }
    function finishIntro() {
      intro = false;
      introDone.current = true;
      one.pause();
    }
    function paint() {
      raf = 0;
      if (!active) return;
      if (intro && (progress > 0.025 || one.currentTime >= HOLD || one.error))
        finishIntro();
      if (intro && !playing && one.readyState >= 2) {
        playing = true;
        one.playbackRate = 0.55;
        one.play().catch(() => {
          if (active) {
            finishIntro();
            schedule();
          }
        });
      }
      const time = intro ? one.currentTime : scrollTime(progress);
      if (!intro) {
        seek(one, Math.min(time, LAST));
        seek(two, clamp(time - JOIN, 4));
      }
      const visibility = 1 - dissolve(progress, 0.1, 0.27);
      copy.style.setProperty("--intro-alpha", String(visibility));
      copy.inert = visibility === 0;
      const mix = clamp((time - JOIN) / OVERLAP);
      // Matching the ring at the edit needs a 2.2% push on the outgoing shot.
      one.style.transform =
        "scale(" + (1 + 0.022 * clamp((time - 6.9) / (LAST - 6.9))) + ")";
      decodedOne ||= one.readyState >= 2;
      decodedTwo ||= two.readyState >= 2;
      const firstReady = decodedOne && !one.error;
      const secondReady = decodedTwo && !two.error;
      // Let the camera travel on film and rest on the original, sharper artwork.
      const filmOpacity = firstReady
        ? intro
          ? dissolve(time, 0, 0.4) * (1 - dissolve(time, 2.55, HOLD))
          : dissolve(time, HOLD, 4.3)
        : 0;
      one.style.opacity = String(filmOpacity);
      two.style.opacity = secondReady ? String(mix) : "0";
      const orbit =
        dissolve(time, 4.75, 5.6) * (1 - dissolve(time, 6.14, 6.88));
      passage.style.opacity = String(orbit);
      const kit = dissolve(time, 6.68, 7.54);
      // The live gallery takes over before the mock lettering appears in shot two.
      const kitMotion = secondReady
        ? 0.8 *
          dissolve(time, JOIN + 0.25, JOIN + 0.65) *
          (1 - dissolve(time, JOIN + 1.22, JOIN + 1.85))
        : 0;
      identity.style.opacity = String(kit * (1 - kitMotion));
      screen.style.setProperty(
        "--base-opacity",
        String(1 - Math.max(filmOpacity, orbit, kit)),
      );
      const index =
        progress >= 0.84 ? 3 : time >= 6.7 ? 2 : time >= 4.65 ? 1 : 0;
      if (cue !== index) {
        cue = index;
        caption.textContent = cues[index];

        screen.dataset.cue = String(index);
      }
      meter.style.setProperty("--played", String(clamp(time / END)));
      if (intro && playing) schedule();
    }
    function schedule() {
      if (!raf && active) raf = requestAnimationFrame(paint);
    }
    function scroll() {
      position();
      schedule();
    }
    const events = [
      "loadeddata",
      "loadedmetadata",
      "canplay",
      "seeked",
      "error",
    ];
    for (const [i, v] of [one, two].entries()) {
      for (const event of events) v.addEventListener(event, schedule);
      v.preload = "auto";
      v.src = "/studio/" + clips[i] + ".webm";
    }
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    position();
    schedule();
    return () => {
      active = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
      for (const v of [one, two]) {
        for (const event of events) v.removeEventListener(event, schedule);
        v.pause();
        v.style.opacity = "0";
        v.preload = "none";
        v.removeAttribute("src");
        v.load();
      }
      copy.inert = false;
      copy.style.removeProperty("--intro-alpha");
      passage.style.opacity = "0";
      identity.style.opacity = "0";
      screen.style.removeProperty("--base-opacity");
      delete screen.dataset.cue;
      caption.textContent = cues[0];

      meter.style.removeProperty("--played");
    };
  }, [motion]);

  function toggle() {
    try {
      sessionStorage.setItem("alderwell-static", String(motion));
    } catch {}
    introDone.current = true;
    setMotion(!motion);
  }
  return (
    <>
      <section
        ref={root}
        className="ac-track"
        data-motion={motion}
        aria-labelledby="studio-title"
      >
        <div className="ac-stage">
          <div className="ac-screen">
            <div className="ac-film">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="ac-poster"
                src="/studio/opening-art.webp"
                fetchPriority="high"
                width="1672"
                height="941"
                alt="Alderwell’s Orbit-A in midnight navy, violet and cyan."
              />
              {clips.map((clip) => (
                <video
                  key={clip}
                  muted
                  playsInline
                  preload="none"
                  aria-hidden="true"
                />
              ))}
              <Image
                unoptimized
                src="/studio/passage.webp"
                className="ac-passage"
                alt=""
                width={1672}
                height={941}
              />
              <Image
                unoptimized
                src="/studio/identity.webp"
                className="ac-identity"
                alt=""
                width={1672}
                height={941}
              />
            </div>
          </div>
          <div className="ac-shell ac-stage-inner">
            <div className="ac-intro-copy">
              <p className="ac-kicker">
                <i /> Independent creative studio
              </p>
              <h1 id="studio-title">
                Websites, branding <span>&amp; creative</span> for small
                businesses
              </h1>
              <div className="ac-actions">
                <a className="ac-primary" href="#work">
                  Explore Live Demos <ArrowUpRight size={17} />
                </a>
                <a className="ac-secondary" href="#start">
                  Start a Project
                </a>
              </div>
            </div>
            <div className="ac-stage-foot">
              <a href="#studio-previews">
                <ArrowDown size={14} /> Skip to demos
              </a>
              <span className="ac-cue">{cues[0]}</span>
              <button type="button" onClick={toggle} aria-pressed={!motion}>
                {motion ? <Pause size={13} /> : <Play size={13} />}{" "}
                {motion ? "Use static view" : "Enable motion"}
              </button>
            </div>
          </div>
          <span className="ac-meter" aria-hidden="true" />
        </div>
      </section>
      <section
        className="ac-reveal"
        id="studio-previews"
        aria-labelledby="featured-title"
      >
        <div className="ac-shell">
          <div className="ac-reveal-title">
            <div>
              <p className="ac-kicker">Selected work</p>
              <h2 id="featured-title">
                Explore live demos<span>.</span>
              </h2>
            </div>
            <a href="#work">
              View the gallery <ArrowDown size={15} />
            </a>
          </div>
          <div className="ac-featured">
            {featured.map((d) => (
              <a key={d.slug} href={"/demo/" + d.slug}>
                <Image
                  src={d.cover}
                  width={800}
                  height={480}
                  alt=""
                  sizes="(max-width: 740px) 30vw, 29vw"
                  unoptimized
                />
                <span>
                  <small>{d.industry}</small>
                  <strong>{d.name}</strong>
                </span>
                <ArrowUpRight size={18} />
              </a>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
