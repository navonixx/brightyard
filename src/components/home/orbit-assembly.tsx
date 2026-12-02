import s from "./orbit.module.css";

/** Playback and the frame exporter both drive this HTML shot with --time (seconds). */
export function OrbitalAssembly() {
  return <div className={s.assembly} data-assembly="" aria-hidden="true">
    <div className={s.floor}/>
    <div className={s.tunnel}>{[0,1,2,3,4].map(i=><i key={i} style={{inset:`${8+i*6}% ${3+i*5}% ${8+i*5}% ${36+i*4}%`}}/>)}</div>
    <div className={s.browser}>
      <div className={s.chrome}><i/><i/><i/><span>Midnight collection</span></div>
      <div className={s.navbar}><b>Alderwell Creative</b><span>Lighting　 /　 Collection</span></div>
      <div className={s.webHero}><div className={s.arch}/><div className={s.webType}><small>Midnight pendant</small><strong>Form meets<br/>light.</strong><span>Explore collection</span></div></div>
      <div className={s.finishes}><span>Explore finishes</span><div><i/><i/><i/> <small>Black titanium</small></div></div>
      <div className={s.wire}/><code className={s.codeNav}>&lt;nav&gt;collection&lt;/nav&gt;</code>
      <code className={s.codeHero}>.hero &#123; display: grid; &#125;</code><code className={s.codeStrip}>&lt;section id=&quot;finishes&quot;&gt;</code>
    </div>
  </div>;
}
