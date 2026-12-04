import type { MetadataRoute } from "next";
import { BRANDS } from "@/data/site/brands";
import { siteUrl } from "@/lib/brand";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const pages = ["", "/work", "/services", "/shop", "/contact", "/privacy", "/terms"];
  return [
    ...pages.map((p) => ({ url: `${base}${p}`, changeFrequency: "monthly" as const, priority: p === "" ? 1 : p === "/privacy" || p === "/terms" ? 0.2 : 0.8 })),
    ...BRANDS.map((b) => ({ url: `${base}/work/${b.slug}`, changeFrequency: "yearly" as const, priority: 0.6 })),
  ];
}
