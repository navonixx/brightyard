"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { ArrowUpRight, Lock } from "lucide-react";
import { TierBadge } from "@/components/kit/tier-badge";
import { SiteImage } from "@/components/ui/site-image";
import { GALLERY, LIBRARY_SECTIONS, PROMPTS, TEMPLATES, VIDEO_COLLECTIONS } from "@/data/site/library";

const TABS = LIBRARY_SECTIONS.map((s) => ({ id: s.short.toLowerCase(), label: s.short, href: s.href, line: s.line }));
const IMAGES = ["cin-energy-swirl", "svc-photo-set", "westhaven-02", "forge-03", "cin-neon-arch", "ind-watches"].map((id) => GALLERY.find((g) => g.id === id)!);

/** Library teaser with accessible tabs (arrow keys move between tabs, Home/End jump). */
export function LibraryTabs() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: KeyboardEvent) => {
    const n = TABS.length;
    const next = e.key === "ArrowRight" ? (active + 1) % n : e.key === "ArrowLeft" ? (active - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (next < 0) return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className="aw-lib">
      <div className="aw-lib-tabs" role="tablist" aria-label="Library sections" onKeyDown={onKey}>
        {TABS.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`lib-tab-${t.id}`}
            aria-controls={`lib-panel-${t.id}`}
            aria-selected={i === active}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {TABS.map((t, i) => (
        <div key={t.id} role="tabpanel" id={`lib-panel-${t.id}`} aria-labelledby={`lib-tab-${t.id}`} hidden={i !== active} className="aw-lib-panel">
          <div className="aw-lib-panel-head">
            <p>{t.line}</p>
            <Link href={t.href} className="aw-link">
              <span>Browse {t.label.toLowerCase()}</span> <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>

          {t.id === "images" && (
            <ul className="aw-lib-images">
              {IMAGES.map((g) => (
                <li key={g.id}>
                  <Link href="/gallery" className="aw-lib-img">
                    <SiteImage id={g.id} sizes="(max-width: 700px) 50vw, 30vw" alt={g.title} />
                    <span className="aw-lib-img-meta">
                      {g.title} <TierBadge tier={g.tier} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {t.id === "templates" && (
            <ul className="aw-grid" style={{ ["--min" as string]: "260px" }}>
              {TEMPLATES.slice(0, 3).map((x) => (
                <li key={x.slug} className="aw-card is-link">
                  <div className="aw-card-media">{x.image && <SiteImage id={x.image} sizes="(max-width: 700px) 100vw, 30vw" alt="" />}</div>
                  <div className="aw-lib-row">
                    <small>{x.industry}</small>
                    <TierBadge tier={x.tier} />
                  </div>
                  <h3>
                    <Link href={x.demo} className="aw-stretch">
                      {x.name}
                    </Link>
                  </h3>
                  <p>{x.line}</p>
                  <span className="aw-card-foot">
                    Live demo <ArrowUpRight size={16} aria-hidden="true" />
                  </span>
                </li>
              ))}
            </ul>
          )}

          {t.id === "prompts" && (
            <ul className="aw-grid" style={{ ["--min" as string]: "260px" }}>
              {PROMPTS.filter((p) => p.category !== "copy")
                .slice(0, 3)
                .map((p) => (
                  <li key={p.slug} className="aw-card aw-lib-prompt">
                    <div className="aw-lib-row">
                      <small>Prompt</small>
                      <TierBadge tier={p.tier} />
                    </div>
                    <h3>{p.title}</h3>
                    <p className="aw-lib-snippet">{p.prompt.slice(0, 150)}…</p>
                    <Link href="/prompts" className="aw-card-foot">
                      {p.tier === "free" ? "Copy prompt" : "Unlock with Pro"}
                      {p.tier === "free" ? <ArrowUpRight size={16} aria-hidden="true" /> : <Lock size={15} aria-hidden="true" />}
                    </Link>
                  </li>
                ))}
            </ul>
          )}

          {t.id === "videos" && (
            <ul className="aw-grid" style={{ ["--min" as string]: "220px" }}>
              {VIDEO_COLLECTIONS.map((v, j) => (
                <li key={v.title} className="aw-card aw-lib-video">
                  <span className="aw-lib-video-art" style={{ ["--j" as string]: j }} aria-hidden="true" />
                  <TierBadge tier="soon" />
                  <h3>{v.title}</h3>
                  <p>{v.text}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}
