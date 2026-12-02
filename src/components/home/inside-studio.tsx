"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { InquiryForm } from "@/components/inquiry-form";
import { BRAND } from "@/lib/brand";
import type { Campaign } from "@/lib/portfolio";
import s from "./orbit.module.css";
import { OrbitDescent } from "./orbit-descent";

const folders = [
  { name:"Websites", service:"A new website", cta:"Discuss my website" },
  { name:"Product Campaigns", service:"Product photography", cta:"Plan a product shoot" },
  { name:"Short Films", service:"Video / motion ads", cta:"Discuss my film" },
];
type Website = { name:string; note:string; image:string; alt:string; url:string };

const services = [
  ["Websites","A place for your customers to find a menu, book a service or request a quote.","A new website"],
  ["Logo & brand identity","A distinctive mark, type and color system for your business.","Branding & logo"],
  ["Product photography","Hero images, lifestyle compositions and close-up product details.","Product photography"],
  ["Paid-ad creative","Campaign layouts tailored to feeds and vertical placements.","Ad content & copy"],
  ["Video ads","Short product films with a clear opening, demonstration and closing frame.","Video / motion ads"],
  ["Social content","Coordinated posts and vertical cuts for your social channels.","Social media posts"],
];
export function InsideStudio({ websites, campaigns }: { websites:Website[]; campaigns:Campaign[] }) {
  const modal = useRef<HTMLDialogElement>(null);
  const [folder,setFolder] = useState<number|null>(null);
  const [project,setProject] = useState(0);
  const [service,setService] = useState("A new website");

  useEffect(()=>{
    const el=modal.current;
    if(folder===null||!el)return;
    el.showModal();
    const old=document.body.style.overflow;document.body.style.overflow="hidden";
    return ()=>{document.body.style.overflow=old;};
  },[folder]);

  const open=(i:number)=>{setProject(0);setFolder(i);};
  const campaign=campaigns[project];
  const site=websites[project];
  const names=folder===0?websites.map(w=>w.name):campaigns.map(c=>c.brand);
  const covers=[websites[0].image,campaigns[0].shots[0].src,"/brand/orbit-editorial.webp"];

  return <main>
    <OrbitDescent>
      <div className={s.portfolioInner}><span className={s.sectionLabel}>Alderwell Creative</span><h2 id="portfolio-title">Selected Work</h2>
                <div className={s.folders}>{folders.map((f,i)=><button key={f.name} onClick={()=>open(i)}>
                  <span className={s.folderCover}><Image src={covers[i]} alt="" fill sizes="(max-width:700px) 34vw, 19vw"/></span>
                  <strong>{f.name}</strong>
                </button>)}</div>
              </div>
    </OrbitDescent>
    <section id="services" className={s.directory}><h2 className={s.sectionHead}>Studio services</h2><div>{services.map(([name,description,need])=><a href="#start" key={name} onClick={()=>setService(need)}><h3>{name}</h3><p>{description}</p></a>)}</div></section>
    <section className={s.process}><h2 className={s.sectionHead}>How we work</h2><ol>
      <li><b>Share your brief</b><p>Tell us what you sell, who you want to reach and where the work will appear.</p></li>
      <li><b>Review a first preview</b><p>See the direction applied to your business and tell us what to refine.</p></li>
      <li><b>Approve and launch</b><p>Agree on scope, review the final work and put it in front of your customers.</p></li>
    </ol></section>
    <section id="start" className={s.contact}><div><p className={s.sectionLabel}>Inquiries</p><h2>Tell us about your project</h2><p>Tell us about your business and what you’d like to make. Your first preview is free.</p><a href={`mailto:${BRAND.contactEmail}`}>{BRAND.contactEmail}</a></div><InquiryForm service={service}/></section>
    <dialog ref={modal} className={s.dialog} onClose={()=>setFolder(null)} aria-labelledby="project-title">
      {folder!==null && <><header><div><small>Portfolio / {folders[folder].name}</small><h2 id="project-title">{names[project]}</h2></div><button onClick={()=>modal.current?.close()} autoFocus>Close</button></header>
        <nav aria-label="Choose project">{names.map((name,i)=><button key={name} aria-pressed={project===i} onClick={()=>setProject(i)}>{name}</button>)}</nav>
        <div className={s.projectBody} key={names[project]}>
          {folder===0 && <><Image src={site.image} alt={site.alt} width={1200} height={720}/><p>{site.note} · Studio concept</p><a href={site.url}>Open live preview</a></>}
          {folder===1 && <><p>{campaign.title} · Studio concept</p><p>{campaign.story}</p><div className={s.shots}>{campaign.shots.map(shot=><figure key={shot.src}><Image src={shot.src} alt={shot.alt} width={900} height={700}/><figcaption>{shot.kind}</figcaption></figure>)}</div></>}
          {folder===2 && <><video src={campaign.reel} poster={campaign.reelPoster} controls playsInline preload="metadata" aria-label={campaign.title}/><p>{campaign.title} · Concept film</p></>}
          <a className={s.discuss} href="#start" onClick={()=>{setService(folders[folder].service);modal.current?.close();}}>{folders[folder].cta}</a>
        </div></>}
    </dialog>
  </main>;
}
