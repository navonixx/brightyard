"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import styles from "@/app/home.module.css";

type ShowcaseProject = {
  slug: string;
  name: string;
  industry: string;
  preview: ReactNode;
};

export function WebsiteShowcase({ projects }: { projects: [ShowcaseProject, ...ShowcaseProject[]] }) {
  const [index, setIndex] = useState(0);
  const selected = projects[index];

  return (
    <div className={styles.showcase}>
      <div className={styles.showcaseArt}>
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
        <div className={styles.showcasePreview} key={selected.slug}>
          {selected.preview}
        </div>
        <p className={styles.showcaseCaption} aria-live="polite">{selected.name}</p>
      </div>
      <div className={styles.showcaseControls} role="group" aria-label="Choose a featured website">
        {projects.map(({ slug, industry }, i) => (
          <button key={slug} type="button" aria-pressed={index === i} onClick={() => setIndex(i)}>
            {industry}
          </button>
        ))}
      </div>
    </div>
  );
}
