import type { Trade } from "./db/schema";

export const BRAND = {
  name: "Alderwell Creative",
  tagline: "Websites for home-service pros — built before you pay.",
  niche: "US home-service businesses (landscapers, painters, cleaners, handymen, pressure washers)",
  contactEmail: "alderwellcreative@gmail.com",
  suggestedPrices: [49, 99, 149, 199],
};

export const TRADE_META: Record<
  Trade,
  { label: string; accent: string; accentSoft: string; noun: string }
> = {
  landscaping: { label: "Landscaping", accent: "#2F7D4F", accentSoft: "#E4F1E8", noun: "lawn & landscape" },
  painting: { label: "House painting", accent: "#3B5BDB", accentSoft: "#E6EBFC", noun: "painting" },
  cleaning: { label: "House cleaning", accent: "#0F8B8D", accentSoft: "#DDF3F3", noun: "cleaning" },
  handyman: { label: "Handyman", accent: "#D9480F", accentSoft: "#FDE9DF", noun: "handyman" },
  pressure_washing: { label: "Pressure washing", accent: "#1971C2", accentSoft: "#E1EEFA", noun: "pressure washing" },
  other: { label: "Home services", accent: "#495057", accentSoft: "#ECEEF0", noun: "home service" },
};

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}

/**
 * Base address for the lead preview links we send (/p/<token>), e.g. https://preview.navonixx.com.
 * The dev server runs on localhost/LAN but shares the live database, so a local address is
 * swapped for the public one: a prospect must never get a localhost link.
 */
export function previewBase(): string {
  const url = (process.env.NEXT_PUBLIC_PREVIEW_URL || "https://preview.navonixx.com").replace(/\/$/, "");
  return /localhost|127\.0\.0\.1|192\.168\.|\/\/10\.\d+\.|\.local\b/.test(url) ? "https://preview.navonixx.com" : url;
}

export const previewLink = (token: string) => `${previewBase()}/p/${token}`;

/** The studio name prospects see: in outreach messages and on their preview page. */
export const STUDIO = { name: "NavoNixx", url: "https://www.navonixx.com", mark: "/brand/navonixx-mark-96.png" } as const;

/** "Ethan | Alderwell Creative" → "Ethan": the first name used in messages. */
export function senderFirstName(senderName: string): string {
  return senderName.split(/\s*[|,]\s*|\s+from\s+/i)[0].trim().split(/\s+/)[0] || "Ethan";
}

/** The From name on outreach email, e.g. "Ethan from NavoNixx". */
export const senderFromName = (senderName: string) => `${senderFirstName(senderName)} from ${STUDIO.name}`;
