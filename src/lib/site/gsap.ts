/**
 * GSAP is loaded on demand, after hydration, so it never sits in the initial bundle.
 * ScrollTrigger is registered once.
 */
type Loaded = { gsap: typeof import("gsap").gsap; ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger };
let loading: Promise<Loaded> | null = null;

export function loadGsap(): Promise<Loaded> {
  loading ??= Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([core, st]) => {
    core.gsap.registerPlugin(st.ScrollTrigger);
    return { gsap: core.gsap, ScrollTrigger: st.ScrollTrigger };
  });
  return loading;
}

export const prefersReducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
