"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import styles from "@/app/home.module.css";

type ShowcaseProject = {
  slug: string;
  name: string;
  industry: string;
  preview: ReactNode;
};

export function WebsiteShowcase({ projects }: { projects: [ShowcaseProject, ...ShowcaseProject[]] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const artRef = useRef<HTMLDivElement>(null);
  const selected = projects[index];

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % projects.length), 5200);
    return () => window.clearInterval(timer);
  }, [paused, projects.length]);

  const movePreview = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    artRef.current?.style.setProperty("--scene-x", `${x * 18}px`);
    artRef.current?.style.setProperty("--scene-y", `${y * 18}px`);
    artRef.current?.style.setProperty("--scene-rx", `${y * -3}deg`);
    artRef.current?.style.setProperty("--scene-ry", `${x * 4}deg`);
  };

  const resetPreview = () => {
    artRef.current?.style.setProperty("--scene-x", "0px");
    artRef.current?.style.setProperty("--scene-y", "0px");
    artRef.current?.style.setProperty("--scene-rx", "0deg");
    artRef.current?.style.setProperty("--scene-ry", "0deg");
    setPaused(false);
  };

  return (
    <div className={styles.showcase} data-reveal="hero-art">
      <div
        ref={artRef}
        className={styles.showcaseArt}
        onPointerMove={movePreview}
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={resetPreview}
      >
        <Image
          src="/brand/studio-ribbons.webp"
          alt=""
          fill
          preload
          sizes="(max-width: 48rem) 94vw, (max-width: 80rem) 54vw, 690px"
          className={styles.showcaseBackground}
        />
        <div className={styles.showcaseTop}>
          <span>Website concepts</span>
          <Link href={`/demo/${selected.slug}`}>Open demo</Link>
        </div>
        <div className={styles.showcasePreview} key={selected.slug} style={{ "--project-index": index } as CSSProperties}>
          {selected.preview}
        </div>
        <p className={styles.showcaseCaption} aria-live="polite">{selected.name}</p>
      </div>
      <div className={styles.showcaseControls} role="group" aria-label="Choose a featured website">
        {projects.map(({ slug, industry }, i) => (
          <button key={slug} type="button" aria-pressed={index === i} onClick={() => setIndex(i)}>
            <span>{industry}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
