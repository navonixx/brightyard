"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import styles from "./ribbon-studio.module.css";

type Project = { slug: string; name: string; industry: string; headline: string; images: string[] };
export function ProjectGallery({ projects }: { projects: Project[] }) {
  const rail = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const move = (next: number) => {
    const el = rail.current!;
    const card = el.children[next] as HTMLElement;
    el.scrollTo({ left: card.offsetLeft - (el.children[0] as HTMLElement).offsetLeft, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };
  return <section id="websites" className={styles.work} aria-labelledby="work-heading">
    <header><div><p>Interactive concepts</p><h2 id="work-heading">Explore your type of business</h2></div>
      <div className={styles.controls}><button aria-label="Previous project" disabled={!index} onClick={() => move(index-1)}><ChevronLeft/></button><button aria-label="Next project" disabled={index === projects.length-1} onClick={() => move(index+1)}><ChevronRight/></button></div>
    </header>
    <div role="group" aria-label="Choose a business type" className={styles.filters}>{projects.map((project,i) =>
      <button key={project.slug} type="button" aria-pressed={index===i} onClick={()=>move(i)}>{project.industry}</button>)}</div>
    <div ref={rail} className={styles.rail} onScroll={event => {
      const el = event.currentTarget;
      const stride = (el.children[1] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft;
      setIndex(Math.min(projects.length-1, Math.round(el.scrollLeft / stride)));
    }}>{projects.map(project =>
      <Link className={styles.project} key={project.slug} data-slug={project.slug} href={`/demo/${project.slug}`}>
        <img src={project.images[0]} alt="" loading="lazy"/><img className={styles.alternate} src={project.images[1]} alt="" loading="lazy"/>
        <div className={styles.projectType}><span>{project.industry}</span><span>Open demo ↗</span></div>
        <div className={styles.projectCopy}><p>{project.headline}</p><h3>{project.name}</h3></div>
      </Link>)}</div>
  </section>;
}
