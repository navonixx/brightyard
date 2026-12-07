"use client";

import { useEffect, useRef, useState } from "react";

const KEY = "aw-intro-seen";

/**
 * Logo-zoom intro (about 2.4 s): the Orbit-A appears, then the camera flies into it and the hero
 * opens behind. Pure CSS animation; it never blocks input (pointer-events: none) and the hero is
 * already rendered underneath. Shown once per browser session and never with reduced motion —
 * INTRO_SCRIPT marks those cases before first paint, so there is no flash.
 */
export function Intro() {
  const [done, setDone] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const end = () => setDone(true);
    const finish = (e: AnimationEvent) => {
      if (e.target === el) end();
    };
    el.addEventListener("animationend", finish);
    // On a slow device the sequence can finish before this effect runs.
    const late = getComputedStyle(el).visibility === "hidden" ? setTimeout(end, 0) : undefined;
    return () => {
      clearTimeout(late);
      el.removeEventListener("animationend", finish);
    };
  }, []);

  const skip = () => {
    setDone(true);
    document.documentElement.dataset.intro = "seen";
  };

  return (
    <>
      <div ref={root} className="aw-intro-zoom" data-done={done || undefined} aria-hidden="true">
        <div className="aw-intro-mark">
          {/* eslint-disable-next-line @next/next/no-img-element -- tiny static mark, must paint before hydration */}
          <img src="/brand/mark-256.webp" alt="" width={256} height={256} />
        </div>
        <p className="aw-intro-word">
          Alderwell <span>Creative</span>
        </p>
      </div>
      {!done && (
        <button type="button" className="aw-intro-skip" onClick={skip}>
          Skip intro
        </button>
      )}
    </>
  );
}

/**
 * Runs before first paint. Returning sessions and reduced-motion users never see the intro; a
 * first visit is marked as seen as soon as it starts. Also sets html.aw-anim when motion is
 * allowed, which hides the live-build parts until the typing begins.
 */
export const INTRO_SCRIPT = `try{var h=document.documentElement,m=matchMedia("(prefers-reduced-motion: reduce)").matches;if(!m)h.classList.add("aw-anim");var s=sessionStorage;if(s.getItem("${KEY}")||m)h.dataset.intro="seen";else s.setItem("${KEY}","1")}catch(e){}`;
