import { useId, type ReactNode } from "react";
import type { DialTone, Family, Finish, IndexStyle, Strap } from "./data";
import styles from "./demo.module.css";

type Metal = { hi: string; mid: string; lo: string; deep: string };

const METALS: Record<Finish, Metal> = {
  yellow: { hi: "#F7E9B5", mid: "#C8A24B", lo: "#8C6A24", deep: "#3E2D0C" },
  rose: { hi: "#F6D8C0", mid: "#C58F6C", lo: "#8A5638", deep: "#3F2316" },
  steel: { hi: "#9A9892", mid: "#454340", lo: "#1F1E1C", deep: "#080807" },
};

const DIAL_TONES: Record<DialTone, { hi: string; mid: string; lo: string }> = {
  onyx: { hi: "#2E2922", mid: "#14110E", lo: "#060505" },
  green: { hi: "#245240", mid: "#0E2A1F", lo: "#04100B" },
  midnight: { hi: "#27396A", mid: "#101B36", lo: "#050814" },
};

const LEATHER: Record<Exclude<Strap, "bracelet">, { hi: string; lo: string; stitch: string }> = {
  "onyx-calf": { hi: "#2B2824", lo: "#0D0C0B", stitch: "#8C7A4E" },
  "bronze-calf": { hi: "#6B4A26", lo: "#2A1B0C", stitch: "#E9D9A8" },
};

const CX = 200;
const CY = 300;
const HOURS = Array.from({ length: 12 }, (_, i) => i);
const MINUTES = Array.from({ length: 60 }, (_, i) => i);

export type WatchProps = {
  family: Family;
  finish: Finish;
  dial: DialTone;
  strap: Strap;
  indices?: IndexStyle;
  date?: boolean;
  /** Sweep the seconds hand (CSS only, off under reduced motion). */
  animated?: boolean;
  /** Accessible name. Omit for decorative use. */
  label?: string;
  className?: string;
};

const rot = (deg: number, x = CX, y = CY) => `rotate(${deg} ${x} ${y})`;

/** A dauphine hand pointing at 12, faceted down the middle. */
function Hand({ length, half, tail, light, dark }: { length: number; half: number; tail: number; light: string; dark: string }) {
  return (
    <>
      <path d={`M${CX} ${CY - length}L${CX - half} ${CY}L${CX} ${CY + tail}Z`} fill={light} />
      <path d={`M${CX} ${CY - length}L${CX + half} ${CY}L${CX} ${CY + tail}Z`} fill={dark} />
    </>
  );
}

function SubDial({ x, y, r, ticks, hand, gold, face, children }: { x: number; y: number; r: number; ticks: number; hand: number; gold: Metal; face: string; children?: ReactNode }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r + 1.5} fill="#000" opacity="0.55" />
      <circle cx={x} cy={y} r={r} fill={face} stroke={gold.mid} strokeWidth="0.8" strokeOpacity="0.75" />
      <circle cx={x} cy={y} r={r - 5} fill="none" stroke={gold.hi} strokeWidth="0.3" strokeOpacity="0.35" />
      {Array.from({ length: ticks }, (_, i) => (
        <line
          key={i}
          x1={x}
          y1={y - r + 1.5}
          x2={x}
          y2={y - r + (i % (ticks / 4) === 0 ? 6.5 : 4)}
          stroke={gold.hi}
          strokeWidth={i % (ticks / 4) === 0 ? 1 : 0.5}
          strokeOpacity="0.85"
          transform={rot((360 / ticks) * i, x, y)}
        />
      ))}
      {children ?? (
        <g transform={rot(hand, x, y)}>
          <path d={`M${x} ${y - r + 5}L${x - 1.3} ${y + 4}L${x + 1.3} ${y + 4}Z`} fill={gold.hi} />
        </g>
      )}
      <circle cx={x} cy={y} r="1.8" fill={gold.mid} />
    </g>
  );
}

export function Watch({ family, finish, dial, strap, indices = "baton", date = false, animated = false, label, className }: WatchProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const id = (name: string) => `w${uid}-${name}`;
  const url = (name: string) => `url(#${id(name)})`;

  const metal = METALS[finish];
  /** Hands and indices stay warm even on the black steel case. */
  const gold = finish === "steel" ? METALS.yellow : metal;
  const tone = DIAL_TONES[dial];
  const chrono = family === "chronograph";
  const moon = family === "moonphase";
  const gmt = family === "gmt";
  const skip = new Set<number>([...(chrono ? [3, 6, 9] : []), ...(moon ? [6] : []), ...(date ? [3] : [])]);

  return (
    <svg
      className={className}
      viewBox="0 0 400 600"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <defs>
        <linearGradient id={id("case")} x1="0.12" y1="0.05" x2="0.88" y2="0.95">
          <stop offset="0" stopColor={metal.hi} />
          <stop offset="0.24" stopColor={metal.mid} />
          <stop offset="0.5" stopColor={metal.lo} />
          <stop offset="0.72" stopColor={metal.mid} />
          <stop offset="0.88" stopColor={metal.hi} />
          <stop offset="1" stopColor={metal.lo} />
        </linearGradient>
        <linearGradient id={id("bezel")} x1="0.85" y1="0.95" x2="0.15" y2="0.05">
          <stop offset="0" stopColor={metal.mid} />
          <stop offset="0.3" stopColor={metal.lo} />
          <stop offset="0.55" stopColor={metal.mid} />
          <stop offset="0.82" stopColor={metal.hi} />
          <stop offset="1" stopColor={metal.mid} />
        </linearGradient>
        <linearGradient id={id("side")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={metal.lo} />
          <stop offset="0.35" stopColor={metal.hi} />
          <stop offset="0.7" stopColor={metal.mid} />
          <stop offset="1" stopColor={metal.deep} />
        </linearGradient>
        <linearGradient id={id("crown")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={metal.lo} />
          <stop offset="0.3" stopColor={metal.hi} />
          <stop offset="0.6" stopColor={metal.mid} />
          <stop offset="1" stopColor={metal.deep} />
        </linearGradient>
        <radialGradient id={id("dial")} cx="0.36" cy="0.3" r="0.85">
          <stop offset="0" stopColor={tone.hi} />
          <stop offset="0.45" stopColor={tone.mid} />
          <stop offset="1" stopColor={tone.lo} />
        </radialGradient>
        <linearGradient id={id("index")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={gold.hi} />
          <stop offset="0.5" stopColor={gold.mid} />
          <stop offset="1" stopColor={gold.lo} />
        </linearGradient>
        <linearGradient id={id("glass")} x1="0.1" y1="0" x2="0.7" y2="0.8">
          <stop offset="0" stopColor="#fff" stopOpacity="0.2" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.04" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id("leather")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={strap === "bracelet" ? metal.lo : LEATHER[strap].lo} />
          <stop offset="0.4" stopColor={strap === "bracelet" ? metal.hi : LEATHER[strap].hi} />
          <stop offset="1" stopColor={strap === "bracelet" ? metal.deep : LEATHER[strap].lo} />
        </linearGradient>
        <linearGradient id={id("fade")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.22" stopColor="#fff" stopOpacity="1" />
          <stop offset="0.78" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id={id("strapMask")} maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="600">
          <rect x="0" y="0" width="400" height="600" fill={url("fade")} />
        </mask>
        <clipPath id={id("strapClip")}>
          <path d="M134 190L144 0H256L266 190Z" />
          <path d="M134 410L144 600H256L266 410Z" />
        </clipPath>
        <clipPath id={id("dialClip")}>
          <circle cx={CX} cy={CY} r="116" />
        </clipPath>
        <clipPath id={id("moonClip")}>
          <path d={`M${CX - 30} ${CY + 58}A30 30 0 0 1 ${CX + 30} ${CY + 58}Z`} />
        </clipPath>
      </defs>

      {/* Strap or bracelet, fading into the dark at both ends */}
      <g mask={url("strapMask")}>
        <g clipPath={url("strapClip")}>
          <rect x="120" y="0" width="160" height="600" fill={url("leather")} />
          {strap === "bracelet" ? (
            <>
              {Array.from({ length: 30 }, (_, i) => (
                <g key={i}>
                  <rect x="120" y={i * 20 + 1} width="160" height="1.6" fill={metal.deep} />
                  <rect x="120" y={i * 20 + 3} width="160" height="1" fill={metal.hi} opacity="0.5" />
                </g>
              ))}
              <rect x="171" y="0" width="1.4" height="600" fill={metal.deep} />
              <rect x="227.6" y="0" width="1.4" height="600" fill={metal.deep} />
              <rect x="173" y="0" width="54" height="600" fill={metal.hi} opacity="0.16" />
            </>
          ) : (
            <>
              <rect x="186" y="0" width="28" height="600" fill="#fff" opacity="0.035" />
              <path d="M143 190L152 0M257 190L248 0M143 410L152 600M257 410L248 600" stroke={LEATHER[strap].stitch} strokeWidth="1.3" strokeDasharray="5 4.5" fill="none" opacity="0.8" />
            </>
          )}
        </g>
      </g>

      {/* Lugs */}
      <path d="M126 196q0-34 14-46h18v300h-18q-14-12-14-46z" fill={url("side")} />
      <path d="M274 196q0-34-14-46h-18v300h18q14-12 14-46z" fill={url("side")} />
      <rect x="126" y="186" width="148" height="6" fill="#000" opacity="0.4" />
      <rect x="126" y="408" width="148" height="6" fill="#000" opacity="0.4" />

      {/* Crown and pushers */}
      {chrono ? (
        <>
          <g transform={rot(-30)}>
            <rect x="342" y="290" width="19" height="20" rx="3" fill={url("crown")} />
            <rect x="342" y="290" width="5" height="20" fill="#000" opacity="0.35" />
          </g>
          <g transform={rot(30)}>
            <rect x="342" y="290" width="19" height="20" rx="3" fill={url("crown")} />
            <rect x="342" y="290" width="5" height="20" fill="#000" opacity="0.35" />
          </g>
        </>
      ) : null}
      <rect x="343" y="291" width="8" height="18" fill={metal.deep} />
      <rect x="349" y="283" width="19" height="34" rx="4" fill={url("crown")} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <rect key={i} x="350" y={286.5 + i * 4.3} width="17" height="1.2" fill={metal.deep} opacity="0.7" />
      ))}

      {/* Case and bezel */}
      <circle cx={CX} cy={CY} r="149" fill={metal.deep} />
      <circle cx={CX} cy={CY} r="148" fill={url("case")} />
      <circle cx={CX} cy={CY} r="140" fill={metal.deep} opacity="0.55" />
      <circle cx={CX} cy={CY} r="139" fill={url("bezel")} />
      <path d={`M${CX - 124} ${CY - 68}A141.5 141.5 0 0 1 ${CX + 30} ${CY - 138.2}`} fill="none" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" opacity="0.5" />
      {gmt ? (
        <g className={styles.wBezelText} fill={metal.deep}>
          <circle cx={CX} cy={CY} r="138" fill={metal.deep} opacity="0.5" />
          <circle cx={CX} cy={CY} r="138" fill="none" stroke={metal.hi} strokeWidth="0.6" opacity="0.5" />
          {Array.from({ length: 24 }, (_, i) =>
            i % 2 === 1 ? (
              <rect key={i} x={CX - 1} y={CY - 133} width="2" height="6" rx="1" fill={gold.hi} opacity="0.9" transform={rot(i * 15)} />
            ) : i === 0 ? (
              <path key={i} d={`M${CX - 5} ${CY - 135}h10l-5 9z`} fill={gold.hi} />
            ) : (
              <text key={i} x={CX} y={CY - 126} textAnchor="middle" fontSize="9.5" fill={gold.hi} transform={rot(i * 15)}>
                {i}
              </text>
            ),
          )}
        </g>
      ) : null}
      {chrono ? (
        <g>
          {Array.from({ length: 60 }, (_, i) => (
            <rect key={i} x={CX - 0.5} y={CY - 136.5} width="1" height={i % 5 === 0 ? 8 : 4} fill={metal.deep} opacity="0.75" transform={rot(i * 6)} />
          ))}
        </g>
      ) : null}
      <circle cx={CX} cy={CY} r="124" fill={metal.deep} />
      <circle cx={CX} cy={CY} r="122" fill={url("case")} />
      <circle cx={CX} cy={CY} r="118.5" fill="#000" />

      {/* Dial */}
      <circle cx={CX} cy={CY} r="116" fill={url("dial")} />
      <g clipPath={url("dialClip")}>
        <path d={`M${CX} ${CY}L${CX - 150} ${CY - 60}L${CX - 110} ${CY - 130}Z`} fill="#fff" opacity="0.035" />
        <path d={`M${CX} ${CY}L${CX + 150} ${CY + 60}L${CX + 110} ${CY + 130}Z`} fill="#fff" opacity="0.025" />
        <path d={`M${CX} ${CY}L${CX - 40} ${CY - 150}L${CX + 10} ${CY - 150}Z`} fill="#fff" opacity="0.02" />
        <circle cx={CX} cy={CY} r="78" fill="none" stroke={gold.hi} strokeWidth="0.4" opacity="0.18" />
      </g>

      {/* Minute track */}
      {MINUTES.map((m) => (
        <line
          key={m}
          x1={CX}
          y1={CY - 113}
          x2={CX}
          y2={CY - (m % 5 === 0 ? 105.5 : 109)}
          stroke={gold.hi}
          strokeWidth={m % 5 === 0 ? 1.3 : 0.6}
          strokeOpacity={m % 5 === 0 ? 0.95 : 0.6}
          transform={rot(m * 6)}
        />
      ))}

      {/* Applied indices */}
      {HOURS.filter((h) => !skip.has(h)).map((h) => (
        <g key={h} transform={rot(h * 30)}>
          {h === 0 ? (
            <>
              <rect x={CX - 7.2} y={CY - 101} width="5.6" height="25" fill={url("index")} />
              <rect x={CX + 1.6} y={CY - 101} width="5.6" height="25" fill={url("index")} />
              <rect x={CX - 7.2} y={CY - 77} width="14.4" height="1.2" fill="#000" opacity="0.6" />
            </>
          ) : indices === "dot" && h % 3 !== 0 ? (
            <>
              <circle cx={CX} cy={CY - 93} r="4.4" fill={gold.lo} />
              <circle cx={CX - 0.5} cy={CY - 93.6} r="3.6" fill={url("index")} />
              <circle cx={CX - 1.3} cy={CY - 94.6} r="1.2" fill="#fff" opacity="0.65" />
            </>
          ) : (
            <>
              <rect x={CX - 3} y={CY - 101} width="6" height={h % 3 === 0 ? 24 : 19} fill={url("index")} />
              <rect x={CX - 3} y={CY - 101} width="1.4" height={h % 3 === 0 ? 24 : 19} fill="#fff" opacity="0.4" />
              <rect x={CX - 3} y={CY - 101 + (h % 3 === 0 ? 24 : 19)} width="6" height="1.2" fill="#000" opacity="0.6" />
            </>
          )}
        </g>
      ))}

      {/* Signature */}
      <path d={`M${CX - 6} ${CY - 56}L${CX} ${CY - 71}L${CX + 6} ${CY - 56}`} fill="none" stroke={gold.hi} strokeWidth="1.1" strokeLinejoin="miter" />
      <text className={styles.wSignature} x={CX + 2} y={CY - 41} textAnchor="middle" fontSize="11.5" fill={gold.hi}>
        AUREVANT
      </text>
      {!chrono && !moon ? (
        <text className={styles.wCaption} x={CX + 1.5} y={CY + 62} textAnchor="middle" fontSize="6.4" fill={gold.hi} opacity="0.85">
          {gmt ? "GMT · AUTOMATIC" : "AUTOMATIC"}
        </text>
      ) : null}

      {/* Date */}
      {date ? (
        <g>
          <rect x={CX + 70} y={CY - 10.5} width="25" height="21" rx="1.5" fill={gold.lo} />
          <rect x={CX + 71.2} y={CY - 9.3} width="22.6" height="18.6" rx="1" fill="#F5F0E4" />
          <rect x={CX + 71.2} y={CY - 9.3} width="22.6" height="4" fill="#000" opacity="0.14" />
          <text className={styles.wDate} x={CX + 82.5} y={CY + 5.2} textAnchor="middle" fontSize="13" fill="#14110E">
            10
          </text>
        </g>
      ) : null}

      {/* Chronograph registers */}
      {chrono ? (
        <>
          <SubDial x={CX + 50} y={CY} r={25} ticks={12} hand={95} gold={gold} face={tone.lo} />
          <SubDial x={CX} y={CY + 50} r={25} ticks={12} hand={40} gold={gold} face={tone.lo} />
          <SubDial x={CX - 50} y={CY} r={25} ticks={20} hand={0} gold={gold} face={tone.lo}>
            <g transform={rot(210, CX - 50, CY)}>
              <g className={animated ? styles.wSweep : undefined} style={{ transformOrigin: `${CX - 50}px ${CY}px` }}>
                <path d={`M${CX - 50} ${CY - 20}L${CX - 51.3} ${CY + 4}L${CX - 48.7} ${CY + 4}Z`} fill={gold.hi} />
              </g>
            </g>
          </SubDial>
        </>
      ) : null}

      {/* Moonphase */}
      {moon ? (
        <g>
          <path d={`M${CX - 32} ${CY + 59.5}A32 32 0 0 1 ${CX + 32} ${CY + 59.5}Z`} fill="#000" opacity="0.7" />
          <g clipPath={url("moonClip")}>
            <rect x={CX - 32} y={CY + 24} width="64" height="36" fill="#0B1330" />
            {[
              [-20, 44, 0.9],
              [-9, 34, 0.7],
              [18, 50, 0.8],
              [22, 38, 0.6],
              [3, 52, 0.6],
              [-24, 54, 0.6],
            ].map(([dx, dy, r], i) => (
              <circle key={i} cx={CX + dx} cy={CY + dy} r={r} fill="#F5F0E4" opacity="0.9" />
            ))}
            <circle cx={CX + 5} cy={CY + 43} r="12.5" fill={gold.lo} />
            <circle cx={CX + 4.4} cy={CY + 42.4} r="11.6" fill={url("index")} />
            <circle cx={CX + 1} cy={CY + 39} r="2.2" fill={gold.lo} opacity="0.35" />
            <circle cx={CX + 8} cy={CY + 46} r="3" fill={gold.lo} opacity="0.3" />
            <circle cx={CX - 30} cy={CY + 60} r="13" fill={tone.mid} stroke={gold.mid} strokeWidth="0.7" />
            <circle cx={CX + 30} cy={CY + 60} r="13" fill={tone.mid} stroke={gold.mid} strokeWidth="0.7" />
          </g>
          <path d={`M${CX - 30} ${CY + 58}A30 30 0 0 1 ${CX + 30} ${CY + 58}Z`} fill="none" stroke={gold.mid} strokeWidth="0.9" />
        </g>
      ) : null}

      {/* GMT hand */}
      {gmt ? (
        <g transform={rot(248)}>
          <rect x={CX - 0.9} y={CY - 96} width="1.8" height="96" fill="#E9D9A8" />
          <path d={`M${CX} ${CY - 110}l6.5 14h-13z`} fill="#E9D9A8" />
          <path d={`M${CX} ${CY - 104}l3.2 7h-6.4z`} fill={tone.mid} />
        </g>
      ) : null}

      {/* Hands, fixed at ten past ten */}
      <g transform="translate(1.5 2.5)" opacity="0.5">
        <g transform={rot(305)}>
          <path d={`M${CX} ${CY - 64}L${CX - 6} ${CY}L${CX} ${CY + 11}L${CX + 6} ${CY}Z`} fill="#000" />
        </g>
        <g transform={rot(60)}>
          <path d={`M${CX} ${CY - 98}L${CX - 5} ${CY}L${CX} ${CY + 12}L${CX + 5} ${CY}Z`} fill="#000" />
        </g>
      </g>
      <g transform={rot(305)}>
        <Hand length={64} half={6} tail={11} light={gold.hi} dark={gold.mid} />
      </g>
      <g transform={rot(60)}>
        <Hand length={98} half={5} tail={12} light={gold.hi} dark={gold.lo} />
      </g>
      <g transform={rot(chrono ? 0 : 212)}>
        <g className={animated && !chrono ? styles.wSweep : undefined} style={{ transformOrigin: `${CX}px ${CY}px` }}>
          <rect x={CX - 0.6} y={CY - 106} width="1.2" height="134" fill={gold.hi} />
          <rect x={CX - 2} y={CY + 16} width="4" height="14" rx="1" fill={gold.hi} />
        </g>
      </g>
      <circle cx={CX} cy={CY} r="5.4" fill={gold.lo} />
      <circle cx={CX - 0.4} cy={CY - 0.4} r="4.4" fill={url("index")} />
      <circle cx={CX} cy={CY} r="1.5" fill={metal.deep} />

      {/* Crystal */}
      <g clipPath={url("dialClip")}>
        <ellipse cx="128" cy="204" rx="156" ry="108" fill={url("glass")} transform="rotate(-24 128 204)" />
      </g>
      <circle cx={CX} cy={CY} r="116" fill="none" stroke="#000" strokeWidth="2.5" opacity="0.55" />
    </svg>
  );
}

/** Peaked-apex A monogram. */
export function Monogram({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <path d="M6 36L20 3L34 36" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="miter" strokeMiterlimit="10" />
      <path d="M13.5 24.5L20 20.5L26.5 24.5" fill="none" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  );
}

export function CraftIcon({ kind, className }: { kind: "movement" | "dial" | "case" | "strap"; className?: string }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg className={className} viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      {kind === "movement" ? (
        <g {...common}>
          <circle cx="60" cy="60" r="46" />
          <circle cx="60" cy="60" r="42" strokeDasharray="1.5 3.2" />
          <circle cx="44" cy="50" r="15" />
          <circle cx="44" cy="50" r="3" />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="44" y1="31" x2="44" y2="35" transform={`rotate(${i * 30} 44 50)`} />
          ))}
          <circle cx="76" cy="72" r="11" />
          <circle cx="76" cy="72" r="6" />
          <path d="M70.5 72h11M76 66.5v11" />
          <path d="M60 14c14 8 22 20 24 34M34 76c6 12 16 20 30 24" />
          <circle cx="78" cy="38" r="2.4" />
          <circle cx="40" cy="84" r="2.4" />
          <circle cx="60" cy="60" r="1.6" />
        </g>
      ) : null}
      {kind === "dial" ? (
        <g {...common}>
          <circle cx="60" cy="60" r="46" />
          <circle cx="60" cy="60" r="38" />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="60" y1="27" x2="60" y2={i % 3 === 0 ? 37 : 33} transform={`rotate(${i * 30} 60 60)`} />
          ))}
          <path d="M60 60L43 49M60 60L82 46" />
          <circle cx="60" cy="60" r="2" />
          <path d="M92 20l10 10-22 26-6 2 2-6z" />
        </g>
      ) : null}
      {kind === "case" ? (
        <g {...common}>
          <path d="M18 66c0-6 6-10 14-10h56c8 0 14 4 14 10v6c0 4-4 8-10 8H28c-6 0-10-4-10-8z" />
          <path d="M30 56c2-8 14-14 30-14s28 6 30 14" />
          <path d="M36 50c6-4 14-6 24-6s18 2 24 6" />
          <path d="M18 62L6 58M102 62l12-4M18 74L6 80M102 74l12 6" />
          <rect x="102" y="64" width="8" height="8" rx="1.5" />
          <path d="M28 80c4 4 16 6 32 6s28-2 32-6" />
        </g>
      ) : null}
      {kind === "strap" ? (
        <g {...common}>
          <path d="M46 6h28l-3 46H49z" />
          <path d="M49 68h22l3 46H46z" />
          <path d="M51 10l2 38M69 10l-2 38M53 72l-2 38M67 72l2 38" strokeDasharray="3 3" />
          <rect x="44" y="52" width="32" height="16" rx="3" />
          <path d="M60 52v16" />
          <circle cx="60" cy="88" r="1.6" />
          <circle cx="60" cy="98" r="1.6" />
        </g>
      ) : null}
    </svg>
  );
}
