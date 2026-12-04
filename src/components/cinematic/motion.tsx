"use client";

import { useEffect, useRef, type ElementType, type HTMLAttributes, type ReactNode } from "react";
import { loadGsap, prefersReducedMotion } from "@/lib/site/gsap";

type Props = HTMLAttributes<HTMLElement> & { as?: ElementType; children: ReactNode };

/**
 * Declarative scroll motion for everything inside it. Markup opts in with data attributes:
 *
 *   data-reveal="up|fade|scale|clip"  enters once when it crosses 80% of the viewport
 *   data-delay="0.15"                 seconds, with data-reveal
 *   data-stagger                      its children enter one after another
 *   data-parallax="8"                 drifts ±8% of its height while its parent is on screen (wide screens)
 *   data-scrub-words                  its children brighten one by one, tied to scroll
 *   data-draw                         scales in from the left, tied to scroll (lines, rules)
 *
 * Content is fully visible in the server HTML. GSAP is loaded after hydration and only hides what
 * it is about to animate, so a slow or failed script never leaves the page blank. With
 * prefers-reduced-motion nothing is animated at all. The gsap.context is reverted on unmount, which
 * kills every ScrollTrigger created here.
 */
export function Motion({ as: Tag = "div", children, ...rest }: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;
    let revert: (() => void) | undefined;
    let cancelled = false;

    loadGsap().then(({ gsap }) => {
      if (cancelled) return;
      const wide = window.matchMedia("(min-width: 900px)").matches;
      const ctx = gsap.context(() => {
        root.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
          const kind = el.dataset.reveal || "up";
          const delay = Number(el.dataset.delay || 0);
          const trigger = { trigger: el, start: "top 80%", once: true };
          if (kind === "clip") {
            gsap.fromTo(el, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, delay, ease: "power3.inOut", scrollTrigger: trigger });
            return;
          }
          const from = kind === "fade" ? { opacity: 0 } : kind === "scale" ? { opacity: 0, scale: 0.94 } : { opacity: 0, y: 32 };
          gsap.from(el, { ...from, duration: 0.9, delay, ease: "power3.out", scrollTrigger: trigger });
        });

        root.querySelectorAll<HTMLElement>("[data-stagger]").forEach((group) => {
          gsap.from(group.children, { opacity: 0, y: 28, duration: 0.8, stagger: 0.07, ease: "power3.out", scrollTrigger: { trigger: group, start: "top 80%", once: true } });
        });

        root.querySelectorAll<HTMLElement>("[data-scrub-words]").forEach((group) => {
          gsap.fromTo(group.children, { opacity: 0.16 }, { opacity: 1, stagger: 0.4, ease: "none", scrollTrigger: { trigger: group, start: "top 78%", end: "top 32%", scrub: 0.4 } });
        });

        root.querySelectorAll<HTMLElement>("[data-draw]").forEach((el) => {
          gsap.fromTo(el, { scaleX: 0 }, { scaleX: 1, transformOrigin: "0 50%", ease: "none", scrollTrigger: { trigger: el, start: "top 78%", end: "top 38%", scrub: 0.4 } });
        });

        if (wide) {
          root.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
            const amount = Number(el.dataset.parallax || 8);
            gsap.fromTo(el, { yPercent: amount }, { yPercent: -amount, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
          });
        }
      }, root);
      revert = () => ctx.revert();
    });

    return () => {
      cancelled = true;
      revert?.();
    };
  }, []);

  return (
    <Tag ref={ref} {...rest}>
      {children}
    </Tag>
  );
}
