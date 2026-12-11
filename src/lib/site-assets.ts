import "server-only";
import sharp from "sharp";
import { z } from "zod";
import { aiEnabled, parse, type AiImage } from "./ai";
import type { LeadImage } from "./db/schema";
import { imagekitEnabled, uploadImage } from "./imagekit";
import { assertPublicUrl } from "./research";

/**
 * Finds what makes a business recognise itself on our preview: its own logo, its own color and
 * its own photos, taken from its current public website. The preview is private (noindex) and only
 * ever sent to that business.
 */
export type SiteAssets = { logoUrl: string | null; logoIsLight: boolean; accent: string | null; photos: LeadImage[] };

const EMPTY: SiteAssets = { logoUrl: null, logoIsLight: false, accent: null, photos: [] };
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";
const MAX_BYTES = 7 * 1024 * 1024;

type Candidate = { url: string; alt: string; logo: boolean };

const attr = (tag: string, name: string) => tag.match(new RegExp(`\\b${name}\\s*=\\s*["']([^"']*)["']`, "i"))?.[1] ?? "";

/** The largest file named in a srcset. */
function biggest(srcset: string): string {
  let best = "";
  let width = 0;
  for (const part of srcset.split(/,\s+/)) {
    const [url, size] = part.trim().split(/\s+/);
    const w = parseInt(size ?? "0", 10) || 0;
    if (url && w >= width) {
      best = url;
      width = w;
    }
  }
  return best;
}

/** Site builders serve tiny or blurred versions first: ask for the full picture instead. */
function fullSize(url: URL): URL {
  const wix = url.href.match(/^(https:\/\/static\.wixstatic\.com\/media\/[^/]+)/);
  if (wix) return new URL(`${wix[1]}/v1/fit/w_1800,h_1400,q_85/photo.jpg`);
  if (/wsimg\.com$/.test(url.hostname) && url.href.includes("/:/")) return new URL(`${url.href.split("/:/")[0]}/:/rs=w:1600`);
  if (/squarespace-cdn\.com$/.test(url.hostname)) {
    url.searchParams.set("format", "1500w");
    return url;
  }
  return url;
}

const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "");

export function findImages(pages: { url: string; html: string }[], business = ""): Candidate[] {
  const out = new Map<string, Candidate>();
  const own = plain(business);
  const add = (raw: string, base: string, alt: string, logo: boolean) => {
    const src = raw.trim().replace(/&amp;/g, "&");
    if (!src || src.startsWith("data:")) return;
    try {
      const url = fullSize(new URL(src, base));
      if (!/^https?:$/.test(url.protocol) || /\.(svg|gif|ico)(\?|$)/i.test(url.pathname) || /pixel|sprite|badge|icon|facebook\.com|doubleclick|google-analytics/i.test(url.href)) {
        if (!(logo && /\.svg(\?|$)/i.test(url.pathname))) return;
      }
      const key = `${url.hostname.replace(/^www\./, "")}${url.pathname}`;
      const seen = out.get(key);
      if (seen) seen.logo ||= logo;
      else out.set(key, { url: url.href, alt: alt.slice(0, 120), logo });
    } catch {
      /* ignore malformed addresses */
    }
  };
  for (const { url, html } of pages) {
    let first = true;
    for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
      const tag = m[0];
      const src = biggest(attr(tag, "data-srcset") || attr(tag, "srcset")) || attr(tag, "data-src") || attr(tag, "data-lazy-src") || attr(tag, "data-image") || attr(tag, "src");
      const alt = attr(tag, "alt");
      // "logo" in its own tag, its file name or the element around it, or named after the business.
      const around = html.slice(Math.max(0, m.index - 180), m.index);
      const logo =
        /\blogo\b/i.test(`${attr(tag, "class")} ${attr(tag, "id")} ${alt}`) || /logo/i.test(src) || /(class|id)=["'][^"']*logo/i.test(around) || (own.length > 4 && plain(alt).includes(own)) || (first && m.index < html.length / 3 && /<header|site-?header|navbar/i.test(html.slice(0, m.index)));
      first = false;
      add(src, url, alt, logo);
    }
    for (const [, src] of html.matchAll(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/gi)) add(src, url, "", /logo/i.test(src));
    for (const [, src] of html.matchAll(/background(?:-image)?\s*:\s*[^;"']*url\(\s*(?:&quot;|["'])?([^"')&]+)/gi)) add(src, url, "", false);
  }
  return [...out.values()];
}

async function download(c: Candidate): Promise<(Candidate & { data: Buffer; width: number; height: number }) | null> {
  try {
    assertPublicUrl(c.url);
    const res = await fetch(c.url, { headers: { "User-Agent": UA, Accept: "image/*" }, signal: AbortSignal.timeout(7000), cache: "no-store" });
    if (!res.ok || Number(res.headers.get("content-length") ?? 0) > MAX_BYTES) return null;
    const data = Buffer.from(await res.arrayBuffer());
    if (data.length > MAX_BYTES || data.length < 800) return null;
    const meta = await sharp(data).metadata();
    return meta.width && meta.height ? { ...c, data, width: meta.width, height: meta.height } : null;
  } catch {
    return null;
  }
}

const thumb = async (data: Buffer, background = "#8a8a8a"): Promise<AiImage> => ({
  mediaType: "image/jpeg",
  base64: (await sharp(data).rotate().resize(512, 512, { fit: "inside", withoutEnlargement: true }).flatten({ background }).jpeg({ quality: 72 }).toBuffer()).toString("base64"),
});

const PickSchema = z.object({
  logo: z.number().nullable().describe("Number of the image that is this business's own logo, or null"),
  logoIsLight: z.boolean().describe("True when the logo is mostly white or very light, so it needs a dark background"),
  accent: z.string().nullable().describe("The business's main brand color as #rrggbb, taken from the logo. Not black, white or gray. Null if there is none"),
  photos: z
    .array(z.object({ n: z.number(), alt: z.string().describe("What the photo shows, under 12 words"), hero: z.number().describe("1-10, how good it is as a large opening photo") }))
    .describe("Real photographs of this business's own work, place, products or team, best first. Leave out logos, banners with text, badges, icons, maps, screenshots, collages, blurry images and obvious stock photos"),
});

const file = (data: Buffer, name: string, type: string) => new File([new Uint8Array(data)], name, { type });

/** Never throws: a preview without their photos is still a preview. */
export async function collectAssets(pages: { url: string; html: string }[], business: string, trade: string, folder: string): Promise<SiteAssets> {
  if (!imagekitEnabled() || !aiEnabled() || !pages.length) return EMPTY;
  try {
    const all = findImages(pages, business);
    const picked = [...all.filter((c) => c.logo).slice(0, 4), ...all.filter((c) => !c.logo).slice(0, 18)];
    const loaded = (await Promise.all(picked.map(download))).filter((x): x is NonNullable<typeof x> => Boolean(x));
    const logos = loaded.filter((x) => x.width >= 60 && x.height >= 20 && x.width / x.height < 9 && (x.logo || x.width / x.height > 1.8)).slice(0, 4);
    const photos = loaded.filter((x) => !x.logo && x.width >= 560 && x.height >= 360 && x.width / x.height < 2.8 && x.width / x.height > 0.5).slice(0, 9);
    const shown = [...logos.filter((x) => x.logo || x.width < 560), ...photos].slice(0, 12);
    if (!shown.length) return EMPTY;

    const images = await Promise.all(shown.map((x) => thumb(x.data)));
    const choice = await parse(
      PickSchema,
      "site_images",
      "You sort the images found on a small business's website. Be strict: only pick a logo that clearly names this business, and only real photographs.",
      `Business: ${business}\nTrade: ${trade}\nThe ${images.length} images above are numbered 1 to ${images.length} in order.\n${shown.map((x, i) => `${i + 1}: ${x.width}x${x.height}${x.alt ? `, alt text "${x.alt}"` : ""}`).join("\n")}`,
      images,
    );
    if (!choice) return EMPTY;

    const at = (n: number | null) => (n ? shown[n - 1] : undefined);
    const logo = at(choice.logo);
    const best = choice.photos
      .filter((p) => at(p.n) && p.n !== choice.logo && at(p.n)!.width >= 560)
      .sort((a, b) => b.hero - a.hero)
      .slice(0, 6);

    const [logoUrl, ...urls] = await Promise.all([
      logo
        ? sharp(logo.data).resize(520, 240, { fit: "inside", withoutEnlargement: true }).png().toBuffer().then((d) => uploadImage(file(d, "logo.png", "image/png"), folder)).catch(() => null)
        : null,
      ...best.map((p) =>
        sharp(at(p.n)!.data).rotate().resize(1800, 1400, { fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toBuffer()
          .then((d) => uploadImage(file(d, "photo.webp", "image/webp"), folder))
          .catch(() => null),
      ),
    ]);
    const accent = choice.accent && /^#[0-9a-f]{6}$/i.test(choice.accent) ? choice.accent.toLowerCase() : null;
    return {
      logoUrl: logoUrl ?? null,
      logoIsLight: Boolean(logoUrl && choice.logoIsLight),
      accent,
      photos: urls.flatMap((url, i) => (url ? [{ url, alt: best[i].alt, own: true }] : [])),
    };
  } catch (error) {
    console.error("collectAssets failed", error);
    return EMPTY;
  }
}
