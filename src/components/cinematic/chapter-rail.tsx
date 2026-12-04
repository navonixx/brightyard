"use client";

import { useEffect, useState } from "react";
import { CHAPTERS, pad2 } from "@/data/site/scenes";

/**
 * Chapter progress for the homepage: a thin bar under the header on every screen, and on wide
 * screens a rail of the nine chapters that marks the current one and jumps to any of them.
 * It observes the [data-chapter] sections; it never controls scrolling.
 */
export function ChapterRail() {
  const [active, setActive] = useState("opening");

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-chapter]"));
    const bar = document.getElementById("aw-progress");
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
      const line = window.innerHeight * 0.45;
      let current = sections[0]?.dataset.chapter ?? "opening";
      for (const s of sections) if (s.getBoundingClientRect().top <= line) current = s.dataset.chapter ?? current;
      setActive(current);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <>
      <div className="aw-progress" aria-hidden="true">
        <span id="aw-progress" />
      </div>
      <nav className="aw-rail" aria-label="Chapters">
        <ol>
          {CHAPTERS.map((c) => (
            <li key={c.id}>
              <a href={`#${c.anchor}`} aria-current={active === c.id ? "true" : undefined}>
                <span className="aw-rail-label">{c.title}</span>
                <span className="aw-rail-num">{pad2(c.number)}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
