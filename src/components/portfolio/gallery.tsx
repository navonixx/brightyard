"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { SiteImage } from "@/components/ui/site-image";
import { asset, type AssetId } from "@/data/site/assets";

/**
 * Image gallery with a keyboard-accessible lightbox (native <dialog>: Esc closes, arrow keys step,
 * focus returns to the thumbnail that opened it).
 */
export function Gallery({ images, brandName }: { images: AssetId[]; brandName: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const [index, setIndex] = useState(0);
  const step = (d: number) => setIndex((i) => (i + d + images.length) % images.length);

  const open = (i: number, el: HTMLButtonElement) => {
    opener.current = el;
    setIndex(i);
    dialog.current?.showModal();
  };

  return (
    <>
      <ul className="aw-gallery">
        {images.map((id, i) => {
          const a = asset(id);
          return (
            <li key={id} className={a.width > a.height ? "is-land" : "is-port"}>
              <button type="button" onClick={(e) => open(i, e.currentTarget)} aria-label={`Open image ${i + 1} of ${images.length}: ${a.alt}`}>
                <SiteImage id={id} sizes="(max-width: 900px) 100vw, 50vw" alt="" />
              </button>
            </li>
          );
        })}
      </ul>
      <dialog
        ref={dialog}
        className="aw-dialog aw-lightbox"
        aria-label={`${brandName} gallery`}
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
          <SiteImage key={images[index]} id={images[index]} sizes="100vw" />
          <figcaption>
            <span>
              {index + 1} / {images.length}
            </span>{" "}
            {asset(images[index]).alt}
          </figcaption>
        </figure>
        <button type="button" className="aw-icon-btn aw-lb-close" aria-label="Close gallery" onClick={() => dialog.current?.close()}>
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
