import type { CSSProperties } from "react";
import { SiteImage } from "@/components/ui/site-image";
import type { AssetId } from "@/data/site/assets";
import { FACE_VAR, type Brand } from "@/data/site/brands";

type Props = {
  brand: Brand;
  /** Which of the brand's photos to show (defaults to the first). Ignored for drawn stand-ins. */
  image?: AssetId;
  sizes: string;
  priority?: boolean;
  className?: string;
  /** Print the brand name on drawn stand-ins (off where the name is already beside the visual). */
  showName?: boolean;
};

/**
 * The lead visual for a concept brand: its approved photograph, or — for the three brands whose
 * photography is still in review — artwork drawn in code in that brand's own colours.
 */
export function BrandVisual({ brand, image, sizes, priority, className = "", showName = true }: Props) {
  const id = image ?? brand.images[0];
  const style = { "--bv-bg": brand.theme.bg, "--bv-ink": brand.theme.ink, "--bv-accent": brand.theme.accent, "--bv-soft": brand.theme.soft } as CSSProperties;
  if (id) {
    return (
      <span className={`aw-visual ${className}`} style={style}>
        <SiteImage id={id} sizes={sizes} priority={priority} />
      </span>
    );
  }
  return (
    <span className={`aw-visual is-drawn ${className}`} style={style} role="img" aria-label={`${brand.name}: artwork drawn in code while the brand's photography is in review`}>
      <span className="aw-visual-art">{brand.fallback === "forge" ? <ForgeArt /> : brand.fallback === "aurevant" ? <AurevantArt /> : <ClarityArt />}</span>
      {showName && (
        <span className="aw-visual-name" style={{ fontFamily: FACE_VAR[brand.face], textTransform: brand.fallback === "clarity" ? "none" : "uppercase", letterSpacing: brand.fallback === "aurevant" ? "0.18em" : "0" }}>
          {brand.name}
        </span>
      )}
    </span>
  );
}

/** FORGE Athletics: diagonal volt cuts and rep counters. */
function ForgeArt() {
  return (
    <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="400" height="500" fill="#101211" />
      <g fill="#1B1F1D">
        {Array.from({ length: 9 }, (_, i) => (
          <polygon key={i} points={`${-140 + i * 70},500 ${-100 + i * 70},500 ${60 + i * 70},0 ${20 + i * 70},0`} />
        ))}
      </g>
      <polygon points="0,372 400,300 400,356 0,428" fill="#C6FF1A" />
      <polygon points="0,440 400,368 400,378 0,450" fill="#C6FF1A" opacity="0.5" />
      <text x="28" y="250" fill="#F2F4F1" fontFamily="var(--font-condensed), 'Arial Narrow', sans-serif" fontWeight="600" fontSize="210" letterSpacing="-8">
        5×5
      </text>
      <text x="32" y="78" fill="#8A8F8C" fontFamily="var(--font-condensed), 'Arial Narrow', sans-serif" fontWeight="500" fontSize="22" letterSpacing="5">
        SETS × REPS
      </text>
    </svg>
  );
}

/** AUREVANT: a gold dial on onyx. Hands rest at 10:10. */
function AurevantArt() {
  const ticks = Array.from({ length: 60 }, (_, i) => i);
  return (
    <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="au-glow" cx="50%" cy="42%" r="60%">
          <stop offset="0" stopColor="#2A2114" />
          <stop offset="1" stopColor="#0A0908" />
        </radialGradient>
        <linearGradient id="au-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F1DFA6" />
          <stop offset="0.45" stopColor="#C8A24B" />
          <stop offset="1" stopColor="#7C5F22" />
        </linearGradient>
      </defs>
      <rect width="400" height="500" fill="url(#au-glow)" />
      <g transform="translate(200 215)">
        <rect x="-34" y="-190" width="68" height="60" rx="6" fill="#17130D" stroke="url(#au-gold)" strokeWidth="1" />
        <rect x="-34" y="130" width="68" height="60" rx="6" fill="#17130D" stroke="url(#au-gold)" strokeWidth="1" />
        <rect x="128" y="-9" width="16" height="18" rx="3" fill="url(#au-gold)" />
        <circle r="132" fill="url(#au-gold)" />
        <circle r="120" fill="#0A0908" />
        <circle r="112" fill="none" stroke="#C8A24B" strokeWidth="0.6" opacity="0.6" />
        {ticks.map((i) => (
          <line key={i} x1="0" y1={i % 5 === 0 ? -108 : -110} x2="0" y2={i % 5 === 0 ? -92 : -105} stroke={i % 5 === 0 ? "url(#au-gold)" : "#8A7A52"} strokeWidth={i % 5 === 0 ? 3.2 : 0.8} transform={`rotate(${i * 6})`} />
        ))}
        <text y="-52" textAnchor="middle" fill="#E9D9A8" fontFamily="var(--font-serif-display), Georgia, serif" fontSize="13" letterSpacing="5">
          AUREVANT
        </text>
        <line x1="0" y1="10" x2="0" y2="-62" stroke="url(#au-gold)" strokeWidth="5" strokeLinecap="round" transform="rotate(-55)" />
        <line x1="0" y1="14" x2="0" y2="-94" stroke="url(#au-gold)" strokeWidth="3.4" strokeLinecap="round" transform="rotate(60)" />
        <line x1="0" y1="22" x2="0" y2="-100" stroke="#E9D9A8" strokeWidth="1" transform="rotate(182)" />
        <circle r="5" fill="url(#au-gold)" />
      </g>
    </svg>
  );
}

/** ClarityOS: a quiet dashboard — one line chart, one donut, a few rows. */
function ClarityArt() {
  return (
    <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="400" height="500" fill="#F4F7FD" />
      <rect x="28" y="36" width="344" height="372" rx="14" fill="#FFFFFF" stroke="#DCE5F7" />
      <rect x="28" y="36" width="70" height="372" rx="14" fill="#F4F7FD" />
      <circle cx="63" cy="70" r="12" fill="#2057F5" />
      {[112, 142, 172, 202].map((y, i) => (
        <rect key={y} x="46" y={y} width="34" height="8" rx="4" fill={i === 0 ? "#2057F5" : "#C9D5EF"} />
      ))}
      <rect x="118" y="60" width="96" height="10" rx="5" fill="#0F1B3D" />
      <rect x="118" y="80" width="150" height="7" rx="3.5" fill="#C9D5EF" />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${118 + i * 80} 108)`}>
          <rect width="70" height="52" rx="8" fill="#F4F7FD" />
          <rect x="10" y="12" width="30" height="6" rx="3" fill="#9BABCF" />
          <rect x="10" y="28" width="44" height="11" rx="5.5" fill={i === 1 ? "#19C29A" : "#0F1B3D"} />
        </g>
      ))}
      <path d="M118 262 C150 250 162 228 190 232 S232 268 258 240 S310 196 350 204 L350 290 L118 290Z" fill="#2057F5" opacity="0.1" />
      <path d="M118 262 C150 250 162 228 190 232 S232 268 258 240 S310 196 350 204" fill="none" stroke="#2057F5" strokeWidth="3" strokeLinecap="round" />
      <circle cx="258" cy="240" r="5" fill="#fff" stroke="#2057F5" strokeWidth="3" />
      {[318, 346, 374].map((y, i) => (
        <g key={y}>
          <circle cx="126" cy={y} r="6" fill={i === 0 ? "#19C29A" : "#DCE5F7"} />
          <rect x="142" y={y - 4} width={150 - i * 26} height="8" rx="4" fill="#C9D5EF" />
          <rect x="316" y={y - 5} width="34" height="10" rx="5" fill={i === 0 ? "#D5F5EC" : "#E7EDFB"} />
        </g>
      ))}
    </svg>
  );
}
