import generated from "./assets.generated.json";

/**
 * Application asset registry. The data is produced by `npm run assets:build`
 * (scripts/site/build-assets.cjs) from the approved sources in /production — never edit the JSON
 * by hand. Only assets in this registry may be rendered; review-only and blocked files are never
 * copied to /public.
 */
export type AssetGroup = "brand" | "cinematic" | "portfolio" | "services" | "industry";
export type AssetPriority = "high" | "lazy";

export type Asset = {
  id: string;
  group: AssetGroup;
  /** Path of the untouched original inside /production. */
  source: string;
  /** Public path without the "-<width>.webp" suffix. */
  base: string;
  width: number;
  height: number;
  /** Generated widths, ascending. The last one is the original width. */
  widths: number[];
  files: { width: number; bytes: number }[];
  /** Dominant colour, used as the placeholder while the image loads. */
  color: string;
  /** Empty string = decorative. */
  alt: string;
  /** Scenes (1–37) this asset is assigned to. */
  scenes: number[];
  status: "approved";
  priority: AssetPriority;
  note: string;
};

const data = generated as unknown as {
  assets: Record<string, Asset>;
  blocked: { source: string; reason: string; exists: boolean }[];
  notUsed: { source: string; reason: string; exists: boolean }[];
  review: string[];
};

export const ASSETS = data.assets;
export const BLOCKED_ASSETS = data.blocked;
export const NOT_USED_ASSETS = data.notUsed;
export const REVIEW_ASSETS = data.review;
export type AssetId = keyof typeof generated.assets;

export function asset(id: AssetId): Asset {
  const a = ASSETS[id];
  if (!a) throw new Error(`Unknown asset "${id}" — add it to scripts/site/build-assets.cjs`);
  return a;
}

export const assetSrc = (a: Asset, width?: number) => `${a.base}-${width ?? a.widths[a.widths.length - 1]}.webp`;
export const assetSrcSet = (a: Asset) => a.widths.map((w) => `${a.base}-${w}.webp ${w}w`).join(", ");
