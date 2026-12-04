import type { AssetId } from "@/data/site/assets";

export type ChapterId = "opening" | "hero" | "journey" | "anatomy" | "portfolio" | "assembly" | "shop" | "services" | "closing";

export type Chapter = {
  id: ChapterId;
  /** 1–9 */
  number: number;
  title: string;
  /** Anchor on the homepage. */
  anchor: string;
  scenes: [first: number, last: number];
};

/** How a scene's stand-in is produced when its assigned package image is missing or blocked. */
export type SceneFallback = "none" | "css" | "html" | "svg";

export type Scene = {
  /** 1–37, as in production/SCENE_SCRIPT.md */
  id: number;
  chapter: ChapterId;
  name: string;
  objective: string;
  /** Live HTML copy. `headline` is the script line; `support` is optional body copy. */
  text: { headline: string; support?: string };
  /** Registry assets actually rendered by the scene. */
  assets: AssetId[];
  /** Package slot named by the scene script, and what happened to it. */
  slot: { ref: string; decision: "used" | "replaced" | "blocked" | "review"; note?: string };
  fallback: SceneFallback;
  background: string;
  foreground: string;
  camera: string;
  lighting: string;
  motion: { entry: string; main: string; exit: string };
  scroll: string;
  desktop: string;
  tablet: string;
  mobile: string;
  reducedMotion: string;
  loading: "critical" | "high" | "lazy";
  performance: string;
  accessibility: string;
  /** Component that implements the scene (relative to src/components). */
  component: string;
};
