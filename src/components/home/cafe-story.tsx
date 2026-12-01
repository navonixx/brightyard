"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Aperture, PanelsTopLeft, GalleryVerticalEnd } from "lucide-react";
import { PHOTO } from "@/lib/photos";
import styles from "./cafe-story.module.css";

const chapters = [
  { label: "Photography", icon: Aperture, title: "Show what makes the trip worthwhile.", description: "For Oak & Ember, the morning pour tells you more about the café than a stock photo ever could." },
  { label: "Website", icon: PanelsTopLeft, title: "Give a neighbor a reason to visit.", description: "The same shot leads into a simple café site. Coffee, breakfast and opening hours are right where a first-time visitor needs them." },
  { label: "Social campaign", icon: GalleryVerticalEnd, title: "Take that morning onto the feed.", description: "A vertical story and a square post carry the café’s look from its website into a customer’s morning scroll." },
];
const clamp = (value: number) => Math.min(1, Math.max(0, value));
const ramp = (value: number) => { const x = clamp(value); return x*x*(3-2*x); };

export function CafeStory() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const select = useRef<(i: number) => void>(() => {});
  const [active, setActive] = useState(0);

  useEffect(() => {
    const region = section.current!;
    const panel = stage.current!;
    const compact = matchMedia("(prefers-reduced-motion: reduce), (max-height: 43rem)");
    let frame = 0;
    let manual = 0;
    const bounds = () => ({
      top: region.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(panel).top) || 0),
      travel: Math.max(1, region.offsetHeight-panel.offsetHeight),
    });
    const paint = () => {
      frame = 0;
      const { top, travel } = bounds();
      const p = compact.matches ? manual / 2 : clamp((scrollY-top)/travel);
      const web = ramp((p-.05)/.34);
      const social = ramp((p-.55)/.34);
      panel.style.setProperty("--web", String(web));
      panel.style.setProperty("--social", String(social));
      panel.style.setProperty("--progress", String(p));
      setActive(p < .23 ? 0 : p < .73 ? 1 : 2);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };
    select.current = (i) => {
      manual = i;
      if (compact.matches) paint();
      else {
        const { top, travel } = bounds();
        window.scrollTo({ top: top + travel * [0,.5,.96][i], behavior: "smooth" });
      }
    };
    const resize = new ResizeObserver(schedule);
    resize.observe(region); resize.observe(panel);
    window.addEventListener("scroll", schedule, { passive:true });
    compact.addEventListener("change", schedule);
    paint();
    return () => {
      resize.disconnect(); cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule); compact.removeEventListener("change", schedule);
    };
  }, []);

  return <section ref={section} className={styles.story} aria-labelledby="agency-title">
    <div ref={stage} className={styles.stage}>
      <div className={styles.sheet}>
        <div className={styles.intro}>
          <span className={styles.byline}>Alderwell Creative · Independent studio</span>
          <h1 id="agency-title">Bring your neighborhood<br/><em>through the door.</em></h1>
          <p>Websites, photography and short films for local businesses across the US.</p>
          <a className={styles.cta} href="#start">Get my free preview</a>
        </div>
        <div className={styles.visual} role="img" aria-label={["Coffee pouring at Oak & Ember, an Asheville café concept","Oak & Ember website mockup with menu and opening hours","Matching café website, portrait story and square campaign post"][active]}>
          <div className={styles.backdrop} aria-hidden="true"/>
          <div className={styles.contactSheet} aria-hidden="true"><img src={PHOTO.cafe2} alt=""/><img src={PHOTO.cafe} alt=""/></div>
          <div className={styles.print} aria-hidden="true">
            <div className={styles.browserbar}><i/><i/><i/><span>Oak &amp; Ember Café</span></div>
            <div className={styles.exposure}><Image priority fill sizes="(max-width: 760px) 95vw, 60vw" src={PHOTO.cafe3} alt=""/>
              <div className={styles.cafeTitle}>Oak <i>&amp;</i> Ember<small>West Asheville · Coffee &amp; breakfast</small></div>
            </div>
            <div className={styles.paperFoot}><span>Oak &amp; Ember</span><i>Asheville, NC</i></div>
            <div className={styles.menu}><b>At the counter</b><span>Espresso · Pour-overs · Pastry</span><small>Daily, 7 am – 5 pm</small></div>
          </div>
          <div className={styles.post} aria-hidden="true"><img src={PHOTO.cafe2} alt=""/><span>Find a sunny corner.</span></div>
          <div className={styles.phone} aria-hidden="true"><img src={PHOTO.cafe} alt=""/><div className={styles.storyline}/><small>Oak &amp; Ember</small><b>Your morning,<br/>poured slowly.</b></div>
        </div>
        <div className={styles.caption}>
          <span className={styles.byline}>Oak &amp; Ember · Concept project</span>
          <div key={active} className={styles.chapter}><h2>{chapters[active].title}</h2><p>{chapters[active].description}</p></div>
          <Link href="/demo/oak-and-ember">Visit the café demo</Link>
        </div>
        <div className={styles.dock} role="group" aria-label="Explore the café project">
          {chapters.map(({ label, icon: Icon }, i) => <button key={label} type="button" aria-pressed={active===i} onClick={()=>select.current(i)}><Icon aria-hidden="true" size={17}/>{label}</button>)}
        </div>
      </div>
    </div>
  </section>;
}
