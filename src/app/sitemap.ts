import type { MetadataRoute } from "next";
import { BRANDS } from "@/data/site/brands";
import { SERVICES } from "@/data/site/services";
import { siteUrl } from "@/lib/brand";

const MAIN = ["", "/services", "/work", "/library", "/gallery", "/templates", "/prompts", "/videos", "/pricing", "/about", "/support", "/shop", "/contact", "/signup"];
const LEGAL = ["/privacy", "/terms", "/license", "/refund-policy", "/cookies", "/ai-policy"];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  return [
    ...MAIN.map((p) => ({ url: `${base}${p}`, changeFrequency: "monthly" as const, priority: p === "" ? 1 : 0.8 })),
    ...SERVICES.map((s) => ({ url: `${base}/services/${s.slug}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...BRANDS.map((b) => ({ url: `${base}/work/${b.slug}`, changeFrequency: "yearly" as const, priority: 0.6 })),
    ...LEGAL.map((p) => ({ url: `${base}${p}`, changeFrequency: "yearly" as const, priority: 0.2 })),
  ];
}
