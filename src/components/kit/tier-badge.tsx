import type { Tier } from "@/data/site/library";

export function TierBadge({ tier }: { tier: Tier | "soon" }) {
  return <span className={`aw-badge is-${tier}`}>{tier === "free" ? "Free" : tier === "pro" ? "Pro" : "Coming soon"}</span>;
}
