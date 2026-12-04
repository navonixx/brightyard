"use client";

import { useEffect, useRef, useState } from "react";
import { SiteImage } from "@/components/ui/site-image";
import { scene } from "@/data/site/scenes";

const KEY = "aw-intro-seen";

/**
 * Screens that get the sticky, scroll-scrubbed scenes (hero, portal journey, website assembly).
 * The inline script applies html.aw-live for this query before first paint, so the scroll layout
 * is reserved from the start and nothing shifts when GSAP arrives.
 */
export const LIVE_QUERY = "(min-width: 900px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)";

/**
 * Chapter 01 — The Opening (scenes 01–04): darkness → spark → energy → the Orbit-A.
 * A 3.6-second CSS sequence layered over the hero. It never blocks anything: the overlay ignores
 * pointer and keyboard input, the header stays usable, and the hero underneath is already rendered.
 * Shown once per browser session; skipped entirely for reduced-motion users (static brand reveal).
 * An inline script in the page marks returning sessions before first paint, so there is no flash.
 */
export function Opening() {
  const [done, setDone] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const end = () => {
      setDone(true);
      try {
        sessionStorage.setItem(KEY, "1");
      } catch {
        // Storage unavailable: the intro simply plays again next time.
      }
    };
    const finish = (e: AnimationEvent) => {
      if (e.target === el) end();
    };
    el.addEventListener("animationend", finish);
    // On a slow device the sequence can end before this effect runs; then the event was missed.
    const late = getComputedStyle(el).visibility === "hidden" ? setTimeout(end, 0) : undefined;
    return () => {
      clearTimeout(late);
      el.removeEventListener("animationend", finish);
    };
  }, []);

  const skip = () => {
    setDone(true);
    document.documentElement.dataset.intro = "seen";
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {
      // ignore
    }
  };

  return (
    <>
      <div ref={root} className="aw-open" data-done={done || undefined} aria-hidden="true">
        <div className="aw-open-energy">
          <SiteImage id="cin-energy-swirl" sizes="100vw" alt="" />
        </div>
        <span className="aw-open-spark" />
        <p className="aw-open-line is-1">{scene(1).text.headline}</p>
        <p className="aw-open-line is-2">{scene(2).text.headline}</p>
        <p className="aw-open-line is-3">{scene(3).text.headline}</p>
        <div className="aw-open-logo">
          <SiteImage id="brand-roundel" sizes="(max-width: 700px) 70vw, 420px" alt="" />
        </div>
      </div>
      {!done && (
        <button type="button" className="aw-open-skip" onClick={skip}>
          Skip intro
        </button>
      )}
    </>
  );
}

/**
 * Runs before first paint. Returning sessions and reduced-motion users never see the overlay.
 * A first visit is marked as seen the moment the intro starts, so it plays once per session
 * even if the visitor reloads before the page has hydrated.
 */
export const INTRO_SCRIPT = `try{var s=sessionStorage;if(s.getItem("${KEY}")||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.intro="seen";else s.setItem("${KEY}","1")}catch(e){}try{var q=matchMedia("${LIVE_QUERY}"),h=document.documentElement,f=function(){h.classList.toggle("aw-live",q.matches)};f();q.addEventListener("change",f)}catch(e){}`;
