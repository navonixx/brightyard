"use client";

import { useEffect, useRef } from "react";
import styles from "@/app/home.module.css";

export function MotionSystem() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const cursorDotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const home = document.querySelector<HTMLElement>(`.${styles.home}`);
    if (!home) return;

    home.dataset.motion = "ready";

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            (entry.target as HTMLElement).dataset.visible = "true";
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -7%" },
    );

    home.querySelectorAll<HTMLElement>("[data-reveal]").forEach((element) => revealObserver.observe(element));

    let scrollFrame = 0;
    const updateScroll = () => {
      scrollFrame = 0;
      const available = document.documentElement.scrollHeight - window.innerHeight;
      const progress = available > 0 ? window.scrollY / available : 0;
      root.style.setProperty("--page-progress", `${progress}`);
      root.style.setProperty("--page-progress-percent", `${progress * 100}%`);
      root.style.setProperty("--progress-rotate", `${progress * 35}deg`);
      root.style.setProperty("--page-scroll", `${window.scrollY}px`);
      root.style.setProperty("--scroll-orb-one", `${window.scrollY * 0.08}px`);
      root.style.setProperty("--scroll-orb-two", `${window.scrollY * -0.05}px`);
    };
    const onScroll = () => {
      if (!scrollFrame) scrollFrame = window.requestAnimationFrame(updateScroll);
    };

    let pointerFrame = 0;
    let pointerX = window.innerWidth / 2;
    let pointerY = window.innerHeight / 2;
    const paintPointer = () => {
      pointerFrame = 0;
      home.dataset.pointer = "visible";
      cursorRef.current?.style.setProperty("transform", `translate3d(${pointerX}px, ${pointerY}px, 0)`);
      cursorDotRef.current?.style.setProperty("transform", `translate3d(${pointerX}px, ${pointerY}px, 0)`);
      root.style.setProperty("--pointer-x", `${pointerX}px`);
      root.style.setProperty("--pointer-y", `${pointerY}px`);
      const pointerOffset = pointerX / window.innerWidth - 0.5;
      root.style.setProperty("--pointer-parallax-one", `${pointerOffset * 22}px`);
      root.style.setProperty("--pointer-parallax-two", `${pointerOffset * -14}px`);
    };
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (!pointerFrame) pointerFrame = window.requestAnimationFrame(paintPointer);
    };

    const interactiveSelector = "a, button, summary, input, textarea, select, [data-tilt]";
    const onPointerOver = (event: PointerEvent) => {
      if ((event.target as Element).closest(interactiveSelector)) home.dataset.cursor = "active";
    };
    const onPointerOut = (event: PointerEvent) => {
      if (!(event.relatedTarget as Element | null)?.closest?.(interactiveSelector)) delete home.dataset.cursor;
    };

    const tiltElements = Array.from(home.querySelectorAll<HTMLElement>("[data-tilt]"));
    const tiltCleanups = tiltElements.map((element) => {
      const move = (event: PointerEvent) => {
        const rect = element.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        element.style.setProperty("--tilt-x", `${x * 7}deg`);
        element.style.setProperty("--tilt-y", `${y * -7}deg`);
        element.style.setProperty("--shine-x", `${(x + 0.5) * 100}%`);
        element.style.setProperty("--shine-y", `${(y + 0.5) * 100}%`);
      };
      const leave = () => {
        element.style.setProperty("--tilt-x", "0deg");
        element.style.setProperty("--tilt-y", "0deg");
      };
      element.addEventListener("pointermove", move);
      element.addEventListener("pointerleave", leave);
      return () => {
        element.removeEventListener("pointermove", move);
        element.removeEventListener("pointerleave", leave);
      };
    });

    updateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    home.addEventListener("pointerover", onPointerOver);
    home.addEventListener("pointerout", onPointerOut);

    return () => {
      revealObserver.disconnect();
      tiltCleanups.forEach((cleanup) => cleanup());
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      home.removeEventListener("pointerover", onPointerOver);
      home.removeEventListener("pointerout", onPointerOut);
      if (scrollFrame) window.cancelAnimationFrame(scrollFrame);
      if (pointerFrame) window.cancelAnimationFrame(pointerFrame);
      delete home.dataset.motion;
      delete home.dataset.pointer;
    };
  }, []);

  return (
    <>
      <div className={styles.scrollProgress} aria-hidden="true" />
      <div ref={cursorRef} className={styles.cursorAura} aria-hidden="true" />
      <div ref={cursorDotRef} className={styles.cursorDot} aria-hidden="true" />
    </>
  );
}
