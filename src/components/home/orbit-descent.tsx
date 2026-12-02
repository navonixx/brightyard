"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { OrbitalAssembly } from "./orbit-assembly";
import s from "./orbit.module.css";

const clamp=(n:number)=>Math.max(0,Math.min(1,n));
const smooth=(n:number)=>{const t=clamp(n);return t*t*(3-2*t);};
const chapters=[
  ["Brand identity","From construction grid to finished mark."],
  ["Product photography","Shape the light around the metal."],
  ["Paid-ad creative","One pendant, two placements."],
  ["Video ads & social content","From a single detail to a campaign."]
];
const urls=["identity","shoot","advert","editorial"];

export function OrbitDescent({children}:{children:ReactNode}){
  const region=useRef<HTMLElement>(null);
  const stage=useRef<HTMLDivElement>(null);
  const movie=useRef<HTMLVideoElement>(null);
  const replay=useRef<()=>void>(()=>{});
  useEffect(()=>{
    const area=region.current!, view=stage.current!, video=movie.current!;
    const opener=view.querySelector<HTMLElement>("[data-opening]")!;
    const panels=Array.from(view.querySelectorAll<HTMLElement>("[data-depth]"));
    const target=view.querySelector<HTMLElement>("[data-exit]")!;
    const label=view.querySelector<HTMLElement>("[data-label]")!;
    const media=matchMedia("(prefers-reduced-motion: reduce), (max-height: 29rem)");
    let raf=0, visible=true, failed=false, previous=-1;
    const play=()=>{if(!media.matches && !document.hidden && visible && !failed && !video.ended)void video.play().catch(()=>{video.style.opacity="0";});};
    const update=()=>{
      raf=0;
      const rect=area.getBoundingClientRect();
      const pos=media.matches?0:clamp((parseFloat(getComputedStyle(view).top)-rect.top)/Math.max(1,area.offsetHeight-view.offsetHeight))*5;
      const crossing=smooth((pos-.05)/.91);
      opener.style.setProperty("--copy",String(1-smooth((pos-.015)/.22)));
      opener.style.transform=`scale(${1+crossing*2.6})`;
      opener.style.opacity=String(1-smooth((pos-.36)/.45));
      opener.style.visibility=pos>.83?"hidden":"visible";
      opener.inert=!media.matches && pos>.34;
      view.dataset.first=String(pos<.34);
      panels.forEach((el,i)=>{
        const local=pos-i-1, enter=smooth((local+.85)/.72), leave=smooth((local-.32)/.62);
        const open=media.matches||local>-.86&&local<.96;
        el.style.visibility=open?"visible":"hidden";
        if(media.matches || Math.abs(local)<1.55)el.style.setProperty("--scene-art",`url(/brand/orbit-${urls[i]}.webp)`);
        if(!open)return;
        el.style.setProperty("--caption",String(smooth((local+.32)/.24)*(1-smooth((local-.29)/.22))));
        el.style.setProperty("--entry",String(enter));
        el.style.setProperty("--make",String(smooth((local+.48)/.68)));
        el.style.setProperty("--leave",String(leave));
        el.style.opacity=String(enter*(1-smooth((local-.54)/.38)));
      });
      target.style.setProperty("--entrance",String(smooth((pos-4.34)/.64)));
      target.inert=!media.matches&&pos<4.78;
      view.dataset.work=String(pos>4.34);
      label.textContent=pos<.65?"Website assembly":pos<4.55?chapters[Math.min(3,Math.max(0,Math.round(pos)-1))][0]:"Selected Work";
      const inOpening=pos<.035&&visible&&!document.hidden&&!media.matches;
      if(!inOpening){video.pause();video.style.opacity="0";}
      else if(previous!==1){if(!video.getAttribute("src"))video.src="/brand/orbit-opening.webm";play();}
      previous=inOpening?1:0;
    };
    const schedule=()=>{if(!raf)raf=requestAnimationFrame(update);};
    const playing=()=>{video.style.opacity="1";};
    const finish=()=>{video.style.opacity="0";};
    const fail=()=>{failed=true;finish();};
    const observe=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule();});
    observe.observe(area);
    const resize=new ResizeObserver(schedule);resize.observe(view);resize.observe(area);
    replay.current=()=>{video.currentTime=0;play();};
    video.addEventListener("playing",playing);video.addEventListener("ended",finish);video.addEventListener("error",fail);
    if(!media.matches && !location.hash)video.src="/brand/orbit-opening.webm";
    const preference=()=>{if(!media.matches&&!video.getAttribute("src"))video.src="/brand/orbit-opening.webm";schedule();};
    window.addEventListener("scroll",schedule,{passive:true});media.addEventListener("change",preference);document.addEventListener("visibilitychange",schedule);update();
    return ()=>{observe.disconnect();resize.disconnect();cancelAnimationFrame(raf);window.removeEventListener("scroll",schedule);media.removeEventListener("change",preference);document.removeEventListener("visibilitychange",schedule);video.removeEventListener("playing",playing);video.removeEventListener("ended",finish);video.removeEventListener("error",fail);video.pause();};
  },[]);
  return <section className={s.sequence} ref={region} aria-label="Inside Alderwell Creative">
    <div id="work" tabIndex={-1} className={s.workTarget}/>
    <div className={s.stage} data-first="true" ref={stage}>
      <div className={s.opening} data-opening="">
        <div className={s.sceneMedia}><OrbitalAssembly/><video ref={movie} className={s.movie} muted playsInline preload="none" poster="/brand/orbit-opening.webp" aria-hidden="true"/></div>
        <div className={s.openCopy}><h1>Websites, branding &amp; ad creative.</h1><p>A creative studio for businesses ready to launch, grow or look better online.</p><div className={s.actions}><a href="#work">See our work</a><a href="#start">Start a project</a></div></div>
        <button className={s.replay} onClick={()=>replay.current()}>Replay assembly</button>
      </div>
      {chapters.map(([title,description],i)=><article data-depth={i} key={title} className={s.layer} style={{zIndex:5-i}}>
        <div className={s.frame}><div className={s.surface}/>
          {i===0&&<div className={s.draft}><div/><span/></div>}
          {i===1&&<div className={s.lightSweep}/>}
          {i===2&&<div className={s.adSet}>{["Story","Feed"].map((format,n)=><div key={format}><span>{format} / {n?"4:5":"9:16"}</span><strong>Light, refined.</strong><small>Explore Midnight</small></div>)}</div>}
          {i===3&&<div className={s.filmWindow}><PendantFilm/></div>}
        </div>
        <div className={s.caption}><small>{title}</small><h2>{description}</h2><span>Alderwell Creative · Studio concept</span></div>
      </article>)}
      <div className={s.exit} data-exit="">{children}</div>
      <span className={s.chapterNav} data-label="" aria-hidden="true">Website assembly</span>
    </div>
  </section>;
}

/** Three editorial cuts from the supplied Midnight campaign, also used for the playable export. */
export function PendantFilm(){
  return <div data-film="" className={s.film}>
    <div className={s.macro}/><div className={s.wide}/><div className={s.endcard}><span>Midnight pendant</span><strong>Light, refined.</strong><small>Alderwell Creative</small></div>
  </div>;
}
