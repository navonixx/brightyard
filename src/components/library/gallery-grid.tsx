"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Download, X } from "lucide-react";
import { TierBadge } from "@/components/kit/tier-badge";
import { SiteImage } from "@/components/ui/site-image";
import { asset } from "@/data/site/assets";
import { GALLERY_CATEGORIES, type GalleryItem } from "@/data/site/library";
import { SaveButton } from "@/components/library/save-button";

const categoryLabel = (id: GalleryItem["category"]) => GALLERY_CATEGORIES.find((c) => c.id === id)?.label ?? id;

/**
 * Masonry grid of library images with a keyboard-accessible lightbox (native <dialog>: Esc closes,
 * arrow keys step, focus returns to the tile that opened it). Downloads are not live yet, so the
 * lightbox shows a disabled download control that says when it opens.
 */
export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const [index, setIndex] = useState(0);
  const step = (d: number) => setIndex((i) => (i + d + items.length) % items.length);
  const current = items[Math.min(index, items.length - 1)];

  const open = (i: number, el: HTMLButtonElement) => {
    opener.current = el;
    setIndex(i);
    dialog.current?.showModal();
  };

  if (!items.length) return null;

  return (
    <>
      <ul className="aw-lib-masonry">
        {items.map((item, i) => (
          <li key={item.id} className="aw-lib-tile-wrap">
            <SaveButton type="image" id={item.id} label={item.title} className="is-overlay" />
            <button type="button" className="aw-lib-tile" onClick={(e) => open(i, e.currentTarget)} aria-label={`Open ${item.title} (${item.tier === "free" ? "free" : "Pro"} image)`}>
              <SiteImage id={item.id} sizes="(max-width: 600px) 50vw, (max-width: 1100px) 33vw, 25vw" alt="" />
              <span className="aw-lib-tile-cap">
                <span>{item.title}</span>
                <TierBadge tier={item.tier} />
              </span>
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        className="aw-dialog aw-lightbox aw-lib-lightbox"
        aria-label="Image preview"
        onClose={() => opener.current?.focus()}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <figure>
          <SiteImage key={current.id} id={current.id} sizes="100vw" />
          <figcaption className="aw-lib-lb-cap">
            <span className="aw-lib-lb-title">
              <b>{current.title}</b>
              <TierBadge tier={current.tier} />
              <small>
                {categoryLabel(current.category)} · {index + 1} / {items.length}
              </small>
            </span>
            {asset(current.id).alt && <span className="aw-lib-lb-alt">{asset(current.id).alt}</span>}
            <SaveButton type="image" id={current.id} label={current.title} />
            <button type="button" className="aw-btn is-ghost is-small" aria-disabled="true" onClick={(e) => e.preventDefault()}>
              <Download size={16} aria-hidden="true" /> Download — opens with accounts
            </button>
          </figcaption>
        </figure>
        <button type="button" className="aw-icon-btn aw-lb-close" aria-label="Close preview" onClick={() => dialog.current?.close()}>
          <X size={22} aria-hidden="true" />
        </button>
        <button type="button" className="aw-icon-btn aw-lb-prev" aria-label="Previous image" onClick={() => step(-1)}>
          <ChevronLeft size={26} aria-hidden="true" />
        </button>
        <button type="button" className="aw-icon-btn aw-lb-next" aria-label="Next image" onClick={() => step(1)}>
          <ChevronRight size={26} aria-hidden="true" />
        </button>
      </dialog>
    </>
  );
}
