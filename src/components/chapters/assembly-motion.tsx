"use client";

import { useEffect } from "react";
import { loadGsap, prefersReducedMotion } from "@/lib/site/gsap";

/**
 * Scenes 25–26: code lines and the interface parts they describe appear together.
 * Wide screens: scrubbed while the block is sticky. Small screens: plays once when it enters.
 */
export function AssemblyMotion() {
  useEffect(() => {
    const root = document.getElementById("assembly-build");
    if (!root || prefersReducedMotion()) return;
    let revert: (() => void) | undefined;
    let cancelled = false;

    loadGsap().then(({ gsap }) => {
      if (cancelled) return;
      const wide = window.matchMedia("(min-width: 900px) and (min-height: 600px)").matches;
      if (wide) root.classList.add("is-live");
      const ctx = gsap.context(() => {
        const q = gsap.utils.selector(root);
        const steps = ["nav", "title", "text", "cta", "media", "cards"];
        const tl = gsap.timeline({
          defaults: { ease: "power2.out" },
          scrollTrigger: wide
            ? { trigger: root, start: "top top", end: "bottom bottom", scrub: 0.5 }
            : { trigger: root, start: "top 70%", once: true },
        });
        tl.set(q("[data-line]"), { autoAlpha: 0.12 }).set(q("[data-part]"), { autoAlpha: 0 });
        steps.forEach((step, i) => {
          const at = i * 1;
          tl.to(q(`[data-line="${step}"]`), { autoAlpha: 1, duration: 0.5, stagger: 0.06 }, at)
            .fromTo(
              q(`[data-part="${step}"]`),
              { autoAlpha: 0, y: 40, scale: 0.94, rotateX: -18 },
              { autoAlpha: 1, y: 0, scale: 1, rotateX: 0, duration: 0.8, stagger: 0.08 },
              at + 0.15,
            );
        });
        tl.to({}, { duration: 0.6 });
      }, root);
      revert = () => {
        ctx.revert();
        root.classList.remove("is-live");
      };
    });

    return () => {
      cancelled = true;
      revert?.();
    };
  }, []);

  return null;
}
