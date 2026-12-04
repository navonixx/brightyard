import type { ReactElement } from "react";
import type { Colourway, KitShape } from "./data";

/** Slanted F mark: every diagonal leans 12 degrees, like the rest of the identity. */
export function FMark({ className, color = "currentColor" }: { className?: string; color?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 44" aria-hidden="true" focusable="false">
      <path fill={color} d="M11.4 0H40l-2 9.4H21.2l-1.7 8H33l-2 9.4H17.5L13.9 44H2z" />
    </svg>
  );
}

function Shaker({ c }: { c: Colourway }) {
  return (
    <>
      <rect x="98" y="22" width="44" height="22" rx="5" fill={c.accent} />
      <rect x="74" y="42" width="92" height="34" rx="7" fill={c.shade} />
      <rect x="74" y="66" width="92" height="10" fill="#000" opacity="0.22" />
      <path d="M78 78h84l-7 128a10 10 0 0 1-10 9H95a10 10 0 0 1-10-9z" fill={c.body} />
      <path d="M140 78h22l-7 128a10 10 0 0 1-10 9h-12z" fill={c.shade} />
      <path d="M86 86h12l5 120H92z" fill="#fff" opacity="0.16" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x="138" y={98 + i * 18} width={i % 2 === 0 ? 16 : 10} height="4" fill={c.mark} opacity="0.85" />
      ))}
      <path fill={c.mark} d="M108.6 118H132l-1.6 7.7h-13.8l-1.4 6.5h11l-1.6 7.7h-11L111 154h-9.7z" />
      <rect x="100" y="170" width="30" height="4" fill={c.mark} opacity="0.55" />
      <rect x="100" y="180" width="18" height="4" fill={c.mark} opacity="0.55" />
    </>
  );
}

function Kettlebell({ c }: { c: Colourway }) {
  return (
    <>
      <path d="M84 104C62 40 178 40 156 104" fill="none" stroke={c.shade} strokeWidth="22" strokeLinecap="round" />
      <path d="M84 100C66 46 150 44 152 70" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.14" />
      <path d="M120 82c40 0 70 28 70 66 0 26-12 46-28 58a8 8 0 0 1-5 2H83a8 8 0 0 1-5-2c-16-12-28-32-28-58 0-38 30-66 70-66z" fill={c.body} />
      <path d="M120 82c40 0 70 28 70 66 0 26-12 46-28 58a8 8 0 0 1-5 2h-22c26-20 40-44 40-70 0-22-8-42-23-55 7-1 13-1 20-1z" fill={c.shade} />
      <ellipse cx="88" cy="126" rx="12" ry="24" transform="rotate(28 88 126)" fill="#fff" opacity="0.14" />
      <circle cx="116" cy="150" r="34" fill="none" stroke={c.mark} strokeWidth="4" opacity="0.9" />
      <text x="116" y="164" textAnchor="middle" fontSize="40" fontWeight="600" fill={c.mark} style={{ fontFamily: "var(--font-condensed), 'Arial Narrow', sans-serif" }}>
        16
      </text>
      <rect x="78" y="208" width="84" height="6" fill="#000" opacity="0.3" />
    </>
  );
}

function Bands({ c }: { c: Colourway }) {
  return (
    <>
      <g transform="rotate(-12 120 120)">
        <rect x="42" y="40" width="64" height="168" rx="32" fill="none" stroke={c.shade} strokeWidth="20" />
        <rect x="88" y="30" width="64" height="178" rx="32" fill="none" stroke={c.body} strokeWidth="20" />
        <rect x="134" y="50" width="64" height="158" rx="32" fill="none" stroke={c.accent} strokeWidth="20" opacity="0.92" />
        <rect x="84" y="36" width="4" height="150" rx="2" fill="#fff" opacity="0.2" />
        <rect x="78" y="104" width="20" height="34" fill={c.mark} />
        <rect x="124" y="124" width="20" height="34" fill={c.mark === c.accent ? c.shade : c.mark} opacity="0.9" />
      </g>
    </>
  );
}

function Duffel({ c }: { c: Colourway }) {
  return (
    <>
      <path d="M70 108C70 50 170 50 170 108" fill="none" stroke={c.shade} strokeWidth="12" strokeLinecap="round" />
      <path d="M88 108C88 72 152 72 152 108" fill="none" stroke={c.accent} strokeWidth="8" strokeLinecap="round" opacity="0.9" />
      <rect x="20" y="96" width="200" height="104" rx="34" fill={c.body} />
      <path d="M186 96a34 34 0 0 1 34 34v36a34 34 0 0 1-34 34h-22V96z" fill={c.shade} />
      <path d="M124 96h34l-22 104h-34z" fill={c.accent} />
      <rect x="34" y="112" width="172" height="5" rx="2.5" fill="#000" opacity="0.28" />
      <rect x="112" y="108" width="18" height="12" rx="3" fill={c.mark === c.body ? c.shade : c.mark} />
      <rect x="36" y="128" width="60" height="8" rx="4" fill="#fff" opacity="0.14" />
      <path fill={c.mark === c.accent ? c.body : c.mark} d="M56.5 148H76l-1.4 6.4H63l-1.1 5.4h9.2l-1.4 6.4h-9.2L58.1 178h-8z" />
      <rect x="40" y="200" width="26" height="8" rx="3" fill="#000" opacity="0.45" />
      <rect x="174" y="200" width="26" height="8" rx="3" fill="#000" opacity="0.45" />
    </>
  );
}

function Gloves({ c }: { c: Colourway }) {
  const glove = (
    <>
      <rect x="62" y="56" width="22" height="50" rx="10" fill={c.body} />
      <rect x="88" y="42" width="22" height="64" rx="10" fill={c.body} />
      <rect x="114" y="46" width="22" height="60" rx="10" fill={c.body} />
      <rect x="140" y="60" width="20" height="46" rx="10" fill={c.shade} />
      <rect x="28" y="112" width="52" height="24" rx="12" transform="rotate(-38 54 124)" fill={c.shade} />
      <rect x="60" y="90" width="102" height="92" rx="22" fill={c.body} />
      <path d="M140 90h0a22 22 0 0 1 22 22v48a22 22 0 0 1-22 22h-10V90z" fill={c.shade} />
      <rect x="74" y="104" width="62" height="40" rx="10" fill="#000" opacity="0.18" />
      {[0, 1, 2, 3].map((i) =>
        [0, 1].map((j) => <rect key={`${i}-${j}`} x={82 + i * 13} y={113 + j * 13} width="7" height="7" fill={c.mark} opacity="0.9" />),
      )}
      <rect x="54" y="176" width="114" height="34" rx="6" fill={c.accent} />
      <rect x="54" y="176" width="114" height="8" fill="#000" opacity="0.2" />
      <path fill={c.accent === c.mark ? c.shade : c.mark} d="M105 188h13l-.9 4.2h-7.6l-.8 3.6h6.1l-.9 4.2h-6.1l-1.4 6.5h-5.4z" />
    </>
  );
  return (
    <>
      <g transform="translate(34 -8) rotate(12 120 120)" opacity="0.38">
        {glove}
      </g>
      <g transform="translate(-16 10) rotate(-12 120 120)">{glove}</g>
    </>
  );
}

const SHAPES: Record<KitShape, (p: { c: Colourway }) => ReactElement> = {
  shaker: Shaker,
  kettlebell: Kettlebell,
  bands: Bands,
  duffel: Duffel,
  gloves: Gloves,
};

export function KitGraphic({ shape, colourway, className }: { shape: KitShape; colourway: Colourway; className?: string }) {
  const Shape = SHAPES[shape];
  return (
    <svg className={className} viewBox="0 0 240 240" aria-hidden="true" focusable="false">
      <ellipse cx="120" cy="222" rx="84" ry="7" fill="#000" opacity="0.5" />
      <Shape c={colourway} />
    </svg>
  );
}

/** Side view of a loaded barbell, used as the hero's only "object". */
export function Barbell({ className }: { className?: string }) {
  const plates = [
    { w: 26, h: 196, fill: "#C6FF1A" },
    { w: 22, h: 196, fill: "#2A2E2C" },
    { w: 18, h: 150, fill: "#8A8F8C" },
    { w: 12, h: 104, fill: "#F2F4F1" },
  ];
  const side = (flip: boolean) => {
    let x = 0;
    return (
      <g transform={flip ? "translate(1200 0) scale(-1 1)" : undefined}>
        <rect x="0" y="94" width="150" height="12" fill="#8A8F8C" />
        <rect x="150" y="80" width="14" height="40" fill="#F2F4F1" />
        {plates.map((p, i) => {
          const px = 132 - x - p.w;
          x += p.w + 4;
          return (
            <g key={i}>
              <rect x={px} y={100 - p.h / 2} width={p.w} height={p.h} rx="4" fill={p.fill} />
              <rect x={px} y={100 - p.h / 2} width={p.w} height="10" rx="4" fill="#fff" opacity="0.18" />
              <rect x={px} y={100 + p.h / 2 - 12} width={p.w} height="12" rx="4" fill="#000" opacity="0.25" />
            </g>
          );
        })}
      </g>
    );
  };
  return (
    <svg className={className} viewBox="0 0 1200 200" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
      <rect x="160" y="95" width="880" height="10" fill="#8A8F8C" />
      <rect x="160" y="95" width="880" height="3" fill="#F2F4F1" opacity="0.5" />
      {Array.from({ length: 22 }, (_, i) => (
        <rect key={i} x={300 + i * 7} y="95" width="2" height="10" fill="#101211" opacity="0.5" />
      ))}
      {Array.from({ length: 22 }, (_, i) => (
        <rect key={i} x={748 + i * 7} y="95" width="2" height="10" fill="#101211" opacity="0.5" />
      ))}
      {side(false)}
      {side(true)}
    </svg>
  );
}
