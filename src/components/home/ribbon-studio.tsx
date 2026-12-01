"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowDown, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import styles from "./ribbon-studio.module.css";

type Project = { slug: string; name: string; industry: string; headline: string; images: string[] };
const frames = [
  { image: "/showcase/cafe-3.webp", name: "Oak & Ember" },
  { image: "/work/line-parish/01.webp", name: "Line Parish", film: "/work/line-parish/reel.mp4" },
  { image: "/showcase/yard.webp", name: "Greenline" },
  { image: "/work/nock-vale/01.webp", name: "Nock Vale" },
  { image: "/showcase/bakery.webp", name: "Maison" },
  { image: "/work/vellum-moss/01.webp", name: "Vellum Moss" },
  { image: "/showcase/salon-3.webp", name: "Noir Studio" },
  { image: "/work/turn-count/01.webp", name: "Turn Count", film: "/work/turn-count/reel.mp4" },
];
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const ease = (n: number) => n * n * (3 - 2 * n);

export function RibbonStage({ cafe }: { cafe: Project }) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const phase = useRef(0);

  useEffect(() => {
    const area = section.current!;
    const viewport = stage.current!;
    const cards = Array.from(viewport.querySelectorAll<HTMLElement>("[data-frame]"));
    const films = Array.from(viewport.querySelectorAll<HTMLVideoElement>("video"));
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0, last = 0, visible = true;
    let start = 0, width = 1, height = 1, distance = 1;
    const measure = () => {
      start = area.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(viewport).top) || 0);
      width = viewport.clientWidth;
      height = viewport.clientHeight;
      distance = Math.max(1, area.offsetHeight - height);
    };
    const paint = (time: number) => {
      raf = 0;
      const progress = media.matches ? 0 : clamp((window.scrollY - start) / distance);
      const reduced = media.matches;
      const reveal = ease(clamp((progress - .08) / .78));
      if (!paused && !reduced && visible && !document.hidden && reveal < 1) {
        phase.current = (phase.current + Math.min(time - (last || time), 64) * .00019) % (Math.PI * 2);
      }
      last = time;
      const turn = reduced ? 0 : Math.atan2(Math.sin(phase.current), Math.cos(phase.current)) * (1 - reveal);
      const cardWidth = width < 700 ? width * .48 : Math.min(width * .22, 370);
      const cardHeight = cardWidth * .68;
      cards.forEach((card, i) => {
        const a = turn + i * Math.PI * 2 / cards.length;
        const z = (Math.cos(a) + 1) / 2;
        const scale = .48 + z * .52;
        const x = Math.sin(a) * width * .47;
        const y = Math.sin(a) * height * -.105 + Math.cos(a) * height * .094;
        const land = i === 0 ? reveal : 0;
        card.style.width = (cardWidth * scale * (1-land) + width * land) + "px";
        card.style.height = (cardHeight * scale * (1-land) + height * land) + "px";
        card.style.transform = `translate(-50%,-50%) translate(${x*(1-land)}px,${y*(1-land)}px) perspective(700px) rotateY(${-Math.sin(a)*43*(1-land)}deg) rotateZ(${(-10+Math.sin(a)*9)*(1-land)}deg)`;
        card.style.zIndex = String(Math.round(z * 30) + (i === 0 && reveal > .25 ? 50 : 1));
        card.style.opacity = String(i === 0 ? 1 : (1 - reveal) * (.55 + z * .45));
      });
      viewport.style.setProperty("--intro", String(1 - clamp(progress / .42)));
      viewport.style.setProperty("--shift", (reduced ? 0 : progress * width * .28) + "px");
      viewport.style.setProperty("--land", String(ease(clamp((progress - .56) / .3))));
      viewport.dataset.landed = String(progress > .66);
      viewport.dataset.ready = "true";
      if (visible && !document.hidden && !paused && !reduced && reveal < 1) raf = requestAnimationFrame(paint);
    };
    const request = () => { if (!raf) raf = requestAnimationFrame(paint); };
    const sync = () => {
      films.forEach(film => {
        if (paused || media.matches || !visible || document.hidden) film.pause();
        else void film.play().catch(() => {});
      });
      request();
    };
    const resize = new ResizeObserver(() => { measure(); request(); });
    resize.observe(viewport);
    resize.observe(area);
    const watch = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    watch.observe(area);
    measure();
    sync();
    window.addEventListener("scroll", request, { passive: true });
    media.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect(); watch.disconnect();
      window.removeEventListener("scroll", request);
      media.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      films.forEach(film => film.pause());
    };
  }, [paused]);

  return <section ref={section} className={styles.sequence} aria-labelledby="home-title">
    <div ref={stage} className={styles.stage}>
      <div className={styles.topline}><span>Alderwell Creative</span><span>Independent design studio</span></div>
      <h1 id="home-title" className={styles.headline}><span>Independent</span>{" "}<em>by design.</em></h1>
      <div className={styles.ribbon} aria-hidden="true">{frames.map(({ image, film, name }, i) =>
        <div key={name} data-frame className={styles.frame} style={{ "--i": i } as CSSProperties}>
          {film ? <video src={film} poster={image} muted loop playsInline preload="none" /> : <img src={image} alt="" draggable={false} />}
          <small>{name}</small>
        </div>)}</div>
      <div className={styles.bottom}><p>Websites, photography &amp; films<br/>for independent businesses.</p><a href="#websites">Explore the work <ArrowDown size={15}/></a></div>
      <button className={styles.pause} type="button" aria-label={paused ? "Play ribbon" : "Pause ribbon"} onClick={() => setPaused(!paused)}>{paused ? <Play size={16}/> : <Pause size={16}/>}</button>
      <div className={styles.landing}><p>{cafe.name} · Website concept</p><h2>{cafe.headline}</h2><Link href={`/demo/${cafe.slug}`}>Explore the café menu</Link></div>
    </div>
  </section>;
}

export function ProjectGallery({ projects }: { projects: Project[] }) {
  const rail = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const move = (next: number) => {
    const el = rail.current!;
    const card = el.children[next] as HTMLElement;
    el.scrollTo({ left: card.offsetLeft - (el.children[0] as HTMLElement).offsetLeft, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };
  return <section id="websites" className={styles.work} aria-labelledby="work-heading">
    <header><div><p>Working website concepts</p><h2 id="work-heading">Selected <em>work.</em></h2></div>
      <div className={styles.controls}><button aria-label="Previous project" disabled={!index} onClick={() => move(index-1)}><ChevronLeft/></button><button aria-label="Next project" disabled={index === projects.length-1} onClick={() => move(index+1)}><ChevronRight/></button></div>
    </header>
    <div ref={rail} className={styles.rail} onScroll={event => {
      const el = event.currentTarget;
      const stride = (el.children[1] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft;
      setIndex(Math.min(projects.length-1, Math.round(el.scrollLeft / stride)));
    }}>{projects.map(project =>
      <Link className={styles.project} key={project.slug} data-slug={project.slug} href={`/demo/${project.slug}`}>
        <img src={project.images[0]} alt="" loading="lazy"/><img className={styles.alternate} src={project.images[1]} alt="" loading="lazy"/>
        <div className={styles.projectType}><span>{project.industry}</span><span>Open demo ↗</span></div>
        <div className={styles.projectCopy}><p>{project.name}</p><h3>{project.headline}</h3></div>
      </Link>)}</div>
  </section>;
}
