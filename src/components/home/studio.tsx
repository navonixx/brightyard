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
  "Demo reveal",
];
const stills = ["assembly", "passage", "identity", "gallery"];
const clips = ["01-code-to-orbit", "02-brand-kit-to-demos"];
const clamp = (v: number, max = 1) => Math.max(0, Math.min(max, v));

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
    const caption = el.querySelector<HTMLElement>(".ac-cue")!;
    const meter = el.querySelector<HTMLElement>(".ac-meter")!;
    const poster = el.querySelector<HTMLImageElement>(".ac-poster")!;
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
      if (intro && (progress > 0.002 || one.currentTime >= HOLD || one.error))
        finishIntro();
      if (intro && !playing && one.readyState >= 2) {
        playing = true;
        one.play().catch(() => {
          if (active) {
            finishIntro();
            schedule();
          }
        });
      }
      const time = intro ? one.currentTime : HOLD + progress * (END - HOLD);
      if (!intro) {
        seek(one, Math.min(time, LAST));
        seek(two, clamp(time - JOIN, 4));
      }
      const mix = clamp((time - JOIN) / OVERLAP);
      // Matching the ring at the edit needs a 2.2% push on the outgoing shot.
      one.style.transform =
        "scale(" + (1 + 0.022 * clamp((time - 6.9) / (LAST - 6.9))) + ")";
      decodedOne ||= one.readyState >= 2;
      decodedTwo ||= two.readyState >= 2;
      const firstReady = decodedOne && !one.error;
      const secondReady = decodedTwo && !two.error;
      // Keep the outgoing frame opaque beneath the incoming exposure during the dissolve.
      one.style.opacity = firstReady && (mix < 1 || secondReady) ? "1" : "0";
      two.style.opacity = secondReady ? String(mix) : "0";
      const index =
        time < 4.65 ? 0 : time < 6.7 ? 1 : time < JOIN + 2.45 ? 2 : 3;
      if (cue !== index) {
        cue = index;
        caption.textContent = cues[index];
        poster.src = "/studio/" + stills[index] + ".webp";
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
      caption.textContent = cues[0];
      poster.src = "/studio/assembly.webp";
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
          <div className="ac-shell ac-stage-inner">
            <div className="ac-composition">
              <div className="ac-intro-copy">
                <p className="ac-kicker">
                  <i /> Independent creative studio
                </p>
                <h1 id="studio-title">
                  Websites, branding <span>&amp; creative</span> for small
                  businesses
                </h1>
                <p className="ac-deck">
                  From the first line of code to the campaign that puts your
                  business in front of customers.
                </p>
                <div className="ac-actions">
                  <a className="ac-primary" href="#work">
                    Explore Live Demos <ArrowUpRight size={17} />
                  </a>
                  <a className="ac-secondary" href="#start">
                    Start a Project
                  </a>
                </div>
              </div>
              <figure className="ac-viewer">
                <div className="ac-viewer-bar">
                  <span className="ac-dots" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                  <span>alderwell.studio / preview</span>
                  <span aria-hidden="true">↗</span>
                </div>
                <div className="ac-screen">
                  {/* The controller swaps the poster for each scroll chapter, even on media failure. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    className="ac-poster"
                    src="/studio/assembly.webp"
                    fetchPriority="high"
                    width="640"
                    height="360"
                    alt="Studio sequence showing the Alderwell website, orbital identity and demo gallery"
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
                </div>
                <figcaption>
                  <span>
                    <i /> Studio experience
                  </span>
                  <span className="ac-cue">{cues[0]}</span>
                </figcaption>
                <span className="ac-meter" aria-hidden="true" />
              </figure>
            </div>
            <div className="ac-stage-foot">
              <a href="#studio-previews">
                <ArrowDown size={14} /> Explore the studio
              </a>
              <button type="button" onClick={toggle} aria-pressed={!motion}>
                {motion ? <Pause size={13} /> : <Play size={13} />}{" "}
                {motion ? "Use static view" : "Enable motion"}
              </button>
            </div>
          </div>
        </div>
      </section>
      <div className="ac-reveal" id="studio-previews">
        <div className="ac-shell">
          <p className="ac-kicker">Inside the gallery</p>
          <div className="ac-featured">
            {featured.map((d) => (
              <a key={d.slug} href={"/demo/" + d.slug}>
                <Image
                  src={d.cover}
                  width={84}
                  height={60}
                  alt=""
                  sizes="84px"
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
      </div>
    </>
  );
}
