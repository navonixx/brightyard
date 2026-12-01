"use client";

import { useEffect, useRef } from "react";
import styles from "@/app/home.module.css";

export function MotionSystem() {
  const marker = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const home = marker.current?.closest<HTMLElement>(`.${styles.home}`);
    if (!home) return;
    home.dataset.motion = "ready";
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        (entry.target as HTMLElement).dataset.visible = "true";
        observer.unobserve(entry.target);
      }
    }, { threshold: 0 });
    home.querySelectorAll("[data-reveal]").forEach(item => observer.observe(item));
    return () => { observer.disconnect(); delete home.dataset.motion; };
  }, []);
  return <div ref={marker} hidden />;
}
