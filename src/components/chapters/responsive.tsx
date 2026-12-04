"use client";

import { useState } from "react";
import { Monitor, Smartphone, Tablet } from "lucide-react";
import { SiteImage } from "@/components/ui/site-image";
import { pad2, scene } from "@/data/site/scenes";

const SIZES = [
  { id: "desktop", label: "Desktop", px: 1280, Icon: Monitor },
  { id: "tablet", label: "Tablet", px: 768, Icon: Tablet },
  { id: "mobile", label: "Phone", px: 390, Icon: Smartphone },
] as const;
type SizeId = (typeof SIZES)[number]["id"];

/**
 * Scene 27 — Responsive Transformation. A real page fragment inside a frame whose width you
 * control. The layout inside uses CSS container queries, so it genuinely reflows — it is not three
 * pictures being swapped.
 */
export function Responsive() {
  const s = scene(27);
  const [size, setSize] = useState<SizeId>("desktop");
  const current = SIZES.find((x) => x.id === size) ?? SIZES[0];

  return (
    <div className="aw-shell aw-section aw-rsp">
      <header>
        <p className="aw-slate" data-reveal="fade">
          <b>SC {pad2(s.id)}</b> {s.name}
        </p>
        <h3 className="aw-h2" data-reveal>
          {s.text.headline}
        </h3>
        <p className="aw-lead" data-reveal data-delay="0.1">
          {s.text.support}
        </p>
        <div className="aw-chips" role="group" aria-label="Preview width" data-reveal data-delay="0.15">
          {SIZES.map(({ id, label, px, Icon }) => (
            <button key={id} type="button" className="aw-chip" aria-pressed={size === id} onClick={() => setSize(id)}>
              <Icon size={18} aria-hidden="true" />
              {label} <small>{px}</small>
            </button>
          ))}
        </div>
        <p className="aw-sr" role="status" aria-live="polite">
          Preview set to {current.label}, {current.px} pixels wide.
        </p>
      </header>

      <div className="aw-rsp-stage" data-reveal="scale">
        <div className={`aw-rsp-frame is-${size}`}>
          <div className="aw-rsp-page">
            <div className="aw-rsp-nav">
              <b>VELMORA</b>
              <span className="aw-rsp-links">Shop · Routine · Story</span>
              <span className="aw-rsp-burger" aria-hidden="true" />
            </div>
            <div className="aw-rsp-hero">
              <div className="aw-rsp-copy">
                <p className="aw-rsp-title">Skin, in its own time.</p>
                <p className="aw-rsp-text">A short range of botanical serums and creams.</p>
                <span className="aw-rsp-btn">Shop the range</span>
              </div>
              <div className="aw-rsp-img">
                <SiteImage id="velmora-02" sizes="(max-width: 900px) 90vw, 50vw" alt="" />
              </div>
            </div>
            <ul className="aw-rsp-cards">
              {["Cleanse", "Treat", "Moisturise"].map((c) => (
                <li key={c}>
                  <b>{c}</b>
                  <span>Step</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
