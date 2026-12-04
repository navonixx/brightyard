"use client";

import { useEffect } from "react";
import { loadGsap, prefersReducedMotion } from "@/lib/site/gsap";

/**
 * Chapter 03 scrub timeline. On wide screens with motion allowed it switches the journey into its
 * "live" layout (a CSS-sticky stage inside a tall track) and ties the layers to scroll progress.
 * Everywhere else the chapter stays as stacked static blocks. Scrolling is always native.
 */
export function JourneyMotion() {
  useEffect(() => {
    const root = document.getElementById("journey");
    const track = root?.querySelector<HTMLElement>(".aw-j-track");
    if (!root || !track || prefersReducedMotion()) return;
    const media = window.matchMedia("(min-width: 900px) and (min-height: 560px)");
    let revert: (() => void) | undefined;
    let cancelled = false;

    const start = () => {
      if (!media.matches || revert) return;
      loadGsap().then(({ gsap }) => {
        if (cancelled || revert || !media.matches) return;
        root.classList.add("is-live");
        const ctx = gsap.context(() => {
          const q = gsap.utils.selector(root);
          const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: track, start: "top top", end: "bottom bottom", scrub: 0.6 } });
          tl.set(q(".is-tunnel, .aw-j-gallery, .aw-j-beat.is-2"), { autoAlpha: 0 })
            // Scene 09 — Threshold: the ring grows toward the viewer.
            .fromTo(q(".is-ring"), { scale: 1 }, { scale: 3.4, duration: 0.34, ease: "power1.in" }, 0)
            .to(q(".aw-j-beat.is-1"), { autoAlpha: 0, y: -40, duration: 0.1 }, 0.14)
            .to(q(".is-ring"), { autoAlpha: 0, duration: 0.1 }, 0.26)
            // Scene 10 — Transit: forward through the passage.
            .to(q(".is-tunnel"), { autoAlpha: 1, duration: 0.1 }, 0.24)
            .fromTo(q(".is-tunnel"), { scale: 1 }, { scale: 2.5, duration: 0.4, ease: "power1.in" }, 0.24)
            .fromTo(q(".aw-j-beat.is-2"), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.08 }, 0.32)
            .to(q(".aw-j-beat.is-2"), { autoAlpha: 0, y: -40, duration: 0.08 }, 0.5)
            .fromTo(q(".aw-j-flash"), { autoAlpha: 0 }, { autoAlpha: 0.85, duration: 0.05 }, 0.58)
            .to(q(".is-tunnel"), { autoAlpha: 0, duration: 0.04 }, 0.62)
            .to(q(".aw-j-flash"), { autoAlpha: 0, duration: 0.08 }, 0.64)
            // Scene 11 — Gallery arrival.
            .to(q(".aw-j-gallery"), { autoAlpha: 1, duration: 0.06 }, 0.63)
            .fromTo(q(".aw-j-wall"), { scale: 1.5, rotateX: 8 }, { scale: 1, rotateX: 0, duration: 0.3, ease: "power2.out" }, 0.63)
            .fromTo(q(".aw-j-wall > li"), { yPercent: 30, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.14, stagger: 0.015, ease: "power2.out" }, 0.65)
            .fromTo(q(".aw-j-gallery header > *"), { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.1, stagger: 0.02 }, 0.7);
        }, root);
        revert = () => {
          ctx.revert();
          root.classList.remove("is-live");
        };
      });
    };
    const onChange = () => {
      if (media.matches) start();
      else {
        revert?.();
        revert = undefined;
      }
    };
    start();
    media.addEventListener("change", onChange);
    return () => {
      cancelled = true;
      media.removeEventListener("change", onChange);
      revert?.();
    };
  }, []);

  return null;
}
