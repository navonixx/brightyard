import type { CSSProperties } from "react";
import { asset, assetSrc, assetSrcSet, type AssetId } from "@/data/site/assets";

type Props = {
  id: AssetId;
  /** The `sizes` attribute: how wide the image is laid out at each breakpoint. */
  sizes: string;
  className?: string;
  /** Above-the-fold image: loaded eagerly with high fetch priority. */
  priority?: boolean;
  /** Overrides the registry alt text. Pass "" for a decorative use. */
  alt?: string;
  style?: CSSProperties;
};

/**
 * Renders a registry asset as a responsive image. The widths are generated at build time
 * (npm run assets:build), so no runtime image optimiser is involved: the browser picks the
 * smallest pre-built WebP that fits. Width/height are always set, so the layout never shifts.
 */
export function SiteImage({ id, sizes, className, priority = false, alt, style }: Props) {
  const a = asset(id);
  const text = alt ?? a.alt;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- pre-built responsive variants; see the note above
    <img
      src={assetSrc(a, a.widths[Math.min(1, a.widths.length - 1)])}
      srcSet={assetSrcSet(a)}
      sizes={sizes}
      width={a.width}
      height={a.height}
      alt={text}
      aria-hidden={text === "" ? true : undefined}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className={className}
      style={{ backgroundColor: a.color, ...style }}
    />
  );
}
