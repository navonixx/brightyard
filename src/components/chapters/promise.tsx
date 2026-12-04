import { SiteImage } from "@/components/ui/site-image";
import { pad2, scene } from "@/data/site/scenes";

/** Scene 06 — Brand Promise: three words that light up as they are scrolled into view. */
export function BrandPromise() {
  const s = scene(6);
  const words = s.text.headline.split(" ");
  return (
    <section className="aw-promise" aria-labelledby="promise-title">
      <div className="aw-promise-trail" data-parallax="10">
        <SiteImage id="cin-energy-trail" sizes="100vw" alt="" />
      </div>
      <div className="aw-shell">
        <p className="aw-slate" data-reveal="fade">
          <b>SC {pad2(s.id)}</b> {s.name}
        </p>
        <h2 id="promise-title" className="aw-promise-words" data-scrub-words>
          {words.map((w) => (
            <span key={w}>{w} </span>
          ))}
        </h2>
        <p className="aw-lead" data-reveal>
          {s.text.support}
        </p>
      </div>
    </section>
  );
}
