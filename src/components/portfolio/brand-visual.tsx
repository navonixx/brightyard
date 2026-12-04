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
 * The lead visual for a concept brand: its approved photograph, or — for ClarityOS, whose interface
 * renders are not on-brand yet — an interface drawn in code in the brand's own colours.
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
    <span className={`aw-visual is-drawn ${className}`} style={style} role="img" aria-label={`${brand.name}: interface artwork drawn in code`}>
      <span className="aw-visual-art">
        <ClarityArt />
      </span>
      {showName && (
        <span className="aw-visual-name" style={{ fontFamily: FACE_VAR[brand.face] }}>
          {brand.name}
        </span>
      )}
    </span>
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
