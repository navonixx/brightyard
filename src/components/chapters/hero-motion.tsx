"use client";

import { useEffect } from "react";
import { loadGsap, prefersReducedMotion } from "@/lib/site/gsap";
import { LIVE_QUERY } from "./opening";

/**
 * Hero motion, layered on top of the finished server markup:
 *  - pointer parallax: --mx/--my on the stage move each layer by its own depth in CSS (fine pointers only);
 *  - orbit pause: the ring stops spinning when the hero is off screen;
 *  - scroll-out (wide screens, motion allowed): the hero becomes a sticky stage inside a taller
 *    track and the camera pushes into the Orbit-A while the brands scatter outward.
 * Nothing runs under prefers-reduced-motion. Scrolling stays native throughout.
 */
export function HeroMotion() {
  useEffect(() => {
    // The inline script sets html.aw-live before first paint, but it does not run again after a
    // client-side navigation to the homepage, so keep the class in step from here as well.
    const live = window.matchMedia(LIVE_QUERY);
    const syncLive = () => document.documentElement.classList.toggle("aw-live", live.matches);
    syncLive();
    live.addEventListener("change", syncLive);
    const cleanups: (() => void)[] = [() => live.removeEventListener("change", syncLive)];

    const root = document.getElementById("opening");
    const stage = root?.querySelector<HTMLElement>(".aw-hero-stage");
    if (!root || !stage || prefersReducedMotion()) return () => cleanups.forEach((c) => c());

    // Pause the orbit when the hero is not visible.
    const io = new IntersectionObserver(([entry]) => root.classList.toggle("is-offscreen", !entry.isIntersecting), { threshold: 0 });
    io.observe(stage);
    cleanups.push(() => io.disconnect());

    // Pointer parallax.
    if (window.matchMedia("(pointer: fine)").matches) {
      let frame = 0;
      let tx = 0;
      let ty = 0;
      let x = 0;
      let y = 0;
      const tick = () => {
        x += (tx - x) * 0.08;
        y += (ty - y) * 0.08;
        stage.style.setProperty("--mx", x.toFixed(4));
        stage.style.setProperty("--my", y.toFixed(4));
        frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.0005 ? requestAnimationFrame(tick) : 0;
      };
      const onMove = (e: PointerEvent) => {
        tx = e.clientX / window.innerWidth - 0.5;
        ty = e.clientY / window.innerHeight - 0.5;
        frame ||= requestAnimationFrame(tick);
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      cleanups.push(() => {
        window.removeEventListener("pointermove", onMove);
        cancelAnimationFrame(frame);
      });
    }

    // Scroll-out on wide screens.
    const media = window.matchMedia(LIVE_QUERY);
    let revert: (() => void) | undefined;
    let cancelled = false;
    const start = () => {
      if (!media.matches || revert) return;
      loadGsap().then(({ gsap }) => {
        if (cancelled || revert || !media.matches) return;
        const ctx = gsap.context(() => {
          const q = gsap.utils.selector(root);
          gsap
            .timeline({
              defaults: { ease: "none" },
              scrollTrigger: { trigger: q(".aw-hero-track")[0], start: "top top", end: "bottom bottom", scrub: 0.5 },
            })
            .to(q(".aw-hero-copy"), { yPercent: -18, autoAlpha: 0, duration: 0.45 }, 0)
            .to(q(".aw-hero-foot"), { autoAlpha: 0, duration: 0.25 }, 0)
            .to(q(".aw-hero-glow"), { scale: 1.3, autoAlpha: 0.2, duration: 1 }, 0)
            .to(q(".aw-hero-orbit"), { scale: 2.2, autoAlpha: 0, duration: 0.7, ease: "power1.in" }, 0.05)
            .to(q(".aw-hero-logo"), { scale: 2.8, duration: 1, ease: "power2.in" }, 0)
            .to(q(".aw-hero-logo"), { autoAlpha: 0.35, duration: 0.2 }, 0.8)
            .to(q(".aw-hero-stage"), { "--fade": 0.55, duration: 0.25 }, 0.75);
        }, root);
        revert = () => {
          ctx.revert();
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
    cleanups.push(() => {
      cancelled = true;
      media.removeEventListener("change", onChange);
      revert?.();
    });

    return () => cleanups.forEach((c) => c());
  }, []);

  return null;
}
