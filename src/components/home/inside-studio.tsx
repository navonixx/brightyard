"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { InquiryForm } from "@/components/inquiry-form";
import { BRAND } from "@/lib/brand";
import type { Campaign } from "@/lib/portfolio";
import s from "./inside-studio.module.css";

const photo = "/brand/serein-studio.webp";
const folders = [
  { name:"Websites", service:"A new website", cta:"Discuss my website" },
  { name:"Product Campaigns", service:"Product photography", cta:"Plan a product shoot" },
  { name:"Short Films", service:"Video / motion ads", cta:"Discuss my film" },
];
type Website = { name:string; note:string; image:string; alt:string; url:string };
const blend = (p:number,a:number,b:number) => { const t=Math.min(1,Math.max(0,(p-a)/(b-a))); return t*t*(3-2*t); };

export function InsideStudio({ websites, campaigns }: { websites:Website[]; campaigns:Campaign[] }) {
  const scene = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const modal = useRef<HTMLDialogElement>(null);
  const [folder,setFolder] = useState<number|null>(null);
  const [project,setProject] = useState(0);
  const [service,setService] = useState("A new website");

  useEffect(() => {
    const region=scene.current!, panel=stage.current!;
    const reduce=matchMedia("(prefers-reduced-motion: reduce), (max-height: 29rem)");
    let frame=0;
    const paint=()=>{
      frame=0;
      const rect=region.getBoundingClientRect();
      const p=reduce.matches ? 0 : Math.max(0,Math.min(1,(parseFloat(getComputedStyle(panel).top)-rect.top)/Math.max(1,rect.height-panel.offsetHeight)));
      const shoot=blend(p,.02,.26), pull=blend(p,.34,.55), enter=blend(p,.68,.94), desk=blend(p,.78,.95);
      const small=panel.clientWidth<700;
      const values:Record<string,number|string>={
        "--intro":1-blend(p,.02,.14), "--zoom":1+shoot*(small?.19:.32),
        "--contrast":1+shoot*.13, "--shine":Math.sin(Math.PI*blend(p,.12,.29))*.76,
        "--beam":(blend(p,.12,.29)*160-40)+"%", "--labelReveal":blend(p,.14,.27), "--mobileCrop":1-shoot,
        "--pull":pull, "--enter":enter, "--case":pull*(1-enter),
        "--screen":1-(small?.23:.40)*pull*(1-enter),
        "--slide":((small?-4:-7)*pull*(1-enter))+"%", "--portfolio":desk,
        "--film":pull*(1-enter), "--progress":p
      };
      for(const [k,v] of Object.entries(values))panel.style.setProperty(k,String(v));
      panel.dataset.phase=p>=.78?"work":p>.43?"campaign":p>.13?"shoot":"intro";
    };
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(paint);};
    const resize=new ResizeObserver(schedule);
    resize.observe(region);resize.observe(panel);
    window.addEventListener("scroll",schedule,{passive:true});reduce.addEventListener("change",schedule);paint();
    return ()=>{cancelAnimationFrame(frame);resize.disconnect();window.removeEventListener("scroll",schedule);reduce.removeEventListener("change",schedule);};
  },[]);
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
  const covers=[websites[0].image,campaigns[0].shots[0].src,campaigns[2].shots[0].src];

  return <main>
    <section ref={scene} className={s.sequence} aria-label="Inside the studio">
      <div id="work" className={s.workTarget} tabIndex={-1}/>
      <div ref={stage} className={s.stage} data-phase="intro">
        <div className={s.monitor}>
          <div className={s.hardware} aria-hidden="true"><i/></div>
          <div className={s.screen}>
            <div className={s.photograph} aria-hidden="true"><div className={s.negative}>
              <Image src={photo} alt="" fill priority sizes="100vw" unoptimized/>
              <i className={s.rawBrand}/><i className={s.rawDetail}/><i className={s.reflection}/>
            </div></div>
            <div className={s.shop} aria-hidden="true">
              <div className={s.shopNav}><b>Serein</b><span>Botanical oils　 /　 Our story</span></div>
              <div className={s.shopCopy}><small>THE DAILY RITUAL</small><strong>Botanical oil.</strong><p>Amber glass. A quiet morning ritual.</p></div>
            </div>
            <div className={s.portfolio} aria-labelledby="portfolio-title">
              <div className={s.portfolioInner}><span className={s.label}>Alderwell Creative</span><h2 id="portfolio-title">The workroom.</h2>
                <div className={s.folders}>{folders.map((f,i)=><button key={f.name} onClick={()=>open(i)}>
                  <span className={s.folderCover}><Image src={covers[i]} alt="" fill sizes="(max-width:700px) 34vw, 19vw"/></span>
                  <strong>{f.name}</strong>
                </button>)}</div>
              </div>
            </div>
          </div>
        </div>
        <div className={s.phone} aria-hidden="true"><div/><small>SEREIN</small><b>Morning oil.</b></div>
        <div className={s.intro}><p className={s.label}>Independent creative studio</p><h1>Websites, product photography <em>&amp; short films.</em></h1>
          <p>Made for small businesses across the US.</p>
          <div className={s.actions}><a href="#work">View work</a><a href="#start">Start a project</a></div>
        </div>
        <div className={s.credit}><span>Serein · Studio concept</span><span className={s.scrollHint}>Scroll to explore ↓</span></div>
        <div className={s.staticCampaign}><p className={s.label}>Serein · Studio concept</p><h2>One shoot, three formats.</h2><p>The bottle photograph becomes a storefront hero and a vertical motion study.</p><div className={s.staticMedia}><Image src={photo} width={1536} height={1024} alt="Serein botanical oil, the campaign hero"/><div><b>Serein</b><p>Botanical oil.</p></div><aside aria-label="Vertical story crop">Morning oil.</aside></div></div>
      </div>
    </section>
    <section id="start" className={s.inquiry}><div><p className={s.label}>Inquiries</p><h2>What are you working on?</h2><p>Tell us about your business and what you’d like to make. Your first preview is free.</p><a href={`mailto:${BRAND.contactEmail}`}>{BRAND.contactEmail}</a></div><InquiryForm service={service}/></section>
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
