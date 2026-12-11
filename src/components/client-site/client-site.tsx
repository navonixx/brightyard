/* eslint-disable @next/next/no-img-element -- a client's own photos come from ImageKit at their original shape */
import type { CSSProperties } from "react";
import { ArrowDown, Check, MapPin, Phone, Star } from "lucide-react";
import type { Lead, LeadImage, SampleContent } from "@/lib/db/schema";
import { NICHES } from "@/lib/leadengine/niches";
import { shortBusinessName } from "@/lib/business-name";
import { Reveal } from "@/components/motion/reveal";
import { HeroStage, type Effect } from "./hero-stage";
import { RequestDemo } from "./request-demo";
import { lightsSvg, vanSvg, worldSvg, type SceneKind, type SceneOptions } from "./scene";
import { palette } from "./palette";
import "./client-site.css";

/** The website we build for a business and show at /p/<token>. */

const SHATTER = new Set(["remodeling", "painting", "flooring", "concrete", "fencing", "garage_door", "restoration"]);
const RIPPLE = new Set(["plumbing", "pool", "cleaning"]);
/** Places people visit in worry or on business: no show, just calm and clear. */
const CALM_GROUPS = new Set(["Health", "Professional"]);
const HOUSE_EXTRA = new Set(["real_estate", "architect", "mortgage"]);

/** Which of our trades this lead is. Set by the Lead Engine; older leads only have a broad trade. */
export function nicheOf(lead: Pick<Lead, "notes" | "trade">): { key: string | null; label: string | null; group: string | null } {
  const label = lead.notes?.match(/Niche: ([^·\n]+)/)?.[1]?.trim();
  const broad: Record<string, string> = { landscaping: "landscaping", painting: "painting", cleaning: "cleaning", handyman: "remodeling", pressure_washing: "cleaning" };
  const n = NICHES.find((x) => (label ? x.label === label : x.key === broad[lead.trade]));
  return { key: n?.key ?? null, label: label ?? n?.label ?? null, group: n?.group ?? (broad[lead.trade] ? "Home services" : null) };
}

export function lookFor(niche: { key: string | null; group: string | null }): { kind: SceneKind; effect: Effect } {
  const { key, group } = niche;
  const kind: SceneKind = group === "Home services" || (key && HOUSE_EXTRA.has(key)) ? "house" : "shop";
  if (key && SHATTER.has(key)) return { kind, effect: "shatter" };
  if (key && RIPPLE.has(key)) return { kind, effect: "ripple" };
  if (key === "electrician") return { kind, effect: "torch" };
  if (group && CALM_GROUPS.has(group) && kind === "shop") return { kind, effect: "calm" };
  return { kind, effect: "dusk" };
}

const isOwn = (i: LeadImage) => Boolean(i.own) || /^https:\/\/ik\.imagekit\.io\//.test(i.url);

export function ClientSite({ lead, sample }: { lead: Lead; sample: SampleContent }) {
  const niche = nicheOf(lead);
  const look = lookFor(niche);
  const pal = palette(sample.accent, niche.key, niche.group);
  const name = shortBusinessName(lead.businessName);
  const place = [lead.city, lead.state].filter(Boolean).join(", ");
  // Only ever the business's own photos. A stock photo on somebody's site reads as a lie.
  const photos = lead.images.filter(isOwn);
  const tel = lead.phone ? `tel:${lead.phone.replace(/[^\d+]/g, "")}` : null;
  const scene: SceneOptions = { kind: look.kind, name, phone: lead.phone, accent: pal.accent, words: pal.words };
  const calmPhoto = look.effect === "calm" ? photos[0] : undefined;
  const gallery = calmPhoto ? photos.slice(1) : photos;
  const rated = lead.rating != null && lead.rating >= 4 && (lead.reviewCount ?? 0) >= 5;

  const copy = (
    <>
      <p className="cs-eyebrow">{place ? `Serving ${place}` : (niche.label ?? "")}</p>
      <h1>{sample.headline}</h1>
      <p className="cs-lead">{sample.subheadline}</p>
      <div className="cs-ctas">
        <a className="cs-btn" href="#request">
          {sample.cta}
        </a>
        {tel ? (
          <a className="cs-btn cs-btn-plain" href={tel}>
            <Phone className="size-4" /> {lead.phone}
          </a>
        ) : null}
      </div>
    </>
  );

  return (
    <div className={tel ? "cs cs-has-bar" : "cs"} style={pal.vars as CSSProperties}>
      <header className="cs-head">
        <a href="#top" className="cs-brand" aria-label={lead.businessName}>
          {sample.logoUrl ? (
            <img src={sample.logoUrl} alt={lead.businessName} className={sample.logoIsLight ? "cs-logo cs-logo-light" : "cs-logo"} />
          ) : (
            <span>{name}</span>
          )}
        </a>
        <nav aria-label="Main">
          <a href="#services">Services</a>
          {gallery.length >= 2 ? <a href="#photos">Photos</a> : null}
          <a href="#about">About</a>
        </nav>
        {tel ? (
          <a className="cs-btn cs-btn-small" href={tel}>
            <Phone className="size-4" /> <span>{lead.phone}</span>
          </a>
        ) : (
          <a className="cs-btn cs-btn-small" href="#request">
            {sample.cta}
          </a>
        )}
      </header>

      <div id="top">
        {calmPhoto ? (
          <section className="cs-calm">
            <div className="cs-calm-copy">{copy}</div>
            <img src={calmPhoto.url} alt={calmPhoto.alt} />
          </section>
        ) : (
          <HeroStage effect={look.effect} scene={scene} world={worldSvg(scene)} lights={lightsSvg(scene)}>
            {copy}
            {look.effect !== "calm" ? (
              <p className="cs-hint" aria-hidden="true">
                <ArrowDown className="size-4" /> Scroll
              </p>
            ) : null}
          </HeroStage>
        )}
      </div>

      <main className="cs-body">
        <ul className="cs-facts">
          {rated ? (
            <li>
              <Star className="size-5 cs-star" /> <strong>{lead.rating!.toFixed(1)}</strong> from {lead.reviewCount} Google reviews
            </li>
          ) : null}
          <li>
            <MapPin className="size-5" /> {sample.serviceArea}
          </li>
          {sample.whyUs.slice(0, rated ? 1 : 2).map((w) => (
            <li key={w}>
              <Check className="size-5" /> {w}
            </li>
          ))}
        </ul>

        <section id="services" className="cs-section cs-services">
          <h2>What we do</h2>
          <ol>
            {sample.services.slice(0, 6).map((s) => (
              <li key={s.title}>
                <a href="#request">
                  <h3>{s.title}</h3>
                  <p>{s.description}</p>
                </a>
              </li>
            ))}
          </ol>
        </section>

        {gallery.length >= 2 ? (
          <section id="photos" className="cs-photos" aria-label="Photos">
            <div className="cs-photo-row" tabIndex={0} role="group" aria-label="Scroll sideways to see all photos">
              {gallery.slice(0, 6).map((p) => (
                <figure key={p.url}>
                  <img src={p.url} alt={p.alt} loading="lazy" />
                </figure>
              ))}
            </div>
          </section>
        ) : null}

        {look.kind === "house" ? <div className="cs-road" aria-hidden="true" dangerouslySetInnerHTML={{ __html: vanSvg(scene) }} /> : null}

        <section id="request" className="cs-section cs-ask">
          <RequestDemo services={sample.services.slice(0, 4).map((s) => s.title)} business={name}>
            <h2>Tell us what you need</h2>
            <p className="cs-ask-lead">Three taps. We call you back.</p>
          </RequestDemo>
        </section>

        <section id="about" className="cs-section cs-about">
          <Reveal>
            <h2>About {name}</h2>
            <p className="cs-about-text">{sample.about}</p>
          </Reveal>
          <Reveal delay={120}>
            <ul className="cs-why">
              {sample.whyUs.map((w) => (
                <li key={w}>
                  <Check className="size-5" strokeWidth={2.5} /> {w}
                </li>
              ))}
            </ul>
          </Reveal>
        </section>

        <section className="cs-end">
          <h2>{tel ? "Ready when you are" : sample.headline}</h2>
          {tel ? (
            <a href={tel} className="cs-end-phone">
              {lead.phone}
            </a>
          ) : (
            <a href="#request" className="cs-btn cs-btn-invert">
              {sample.cta}
            </a>
          )}
        </section>
      </main>

      <footer className="cs-foot">
        <strong>{lead.businessName}</strong>
        <span>{[place, lead.phone].filter(Boolean).join(" · ")}</span>
      </footer>

      {tel ? (
        <div className="cs-callbar">
          <a href={tel} className="cs-btn">
            <Phone className="size-4" /> Call
          </a>
          <a href="#request" className="cs-btn cs-btn-plain">
            {sample.cta}
          </a>
        </div>
      ) : null}
    </div>
  );
}
