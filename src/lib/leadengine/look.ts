import "server-only";
import sharp from "sharp";
import { z } from "zod";
import { aiEnabled, parse } from "@/lib/ai";
import { screenshotUrl } from "@/lib/sitecheck";
import { q } from "./db";
import { getLead } from "./leads";

const LookSchema = z.object({
  score: z.number().describe("1 to 10. How good this homepage looks to a normal customer today"),
  why: z.string().describe("One short plain sentence"),
  broken: z.boolean().describe("True when the picture is blank, an error page, a login wall, a cookie wall or still loading"),
});

const SYSTEM = `You judge how a small business's current homepage looks from one screenshot, so a designer can decide whether a redesign would clearly look better.
1-3 = looks very old or messy: tiny text, default template, clashing colors, stretched images.
4-5 = dated or plain, a good redesign would be an obvious step up.
6 = fine but unremarkable.
7-8 = looks professional and current, a redesign would be a matter of taste.
9-10 = excellent.
Judge only looks and clarity, not the business.`;

/** The screenshot service answers with a placeholder GIF until the real picture is ready. */
async function screenshot(site: string): Promise<Buffer | null> {
  for (let i = 0; i < 6; i++) {
    try {
      const res = await fetch(screenshotUrl(site), { cache: "no-store", signal: AbortSignal.timeout(12_000) });
      const type = res.headers.get("content-type") ?? "";
      if (res.ok && /jpeg|png|webp/.test(type) && !/default/.test(res.url)) return Buffer.from(await res.arrayBuffer());
    } catch {
      /* try again */
    }
    await new Promise((r) => setTimeout(r, 4000));
  }
  return null;
}

/** 1 to 10, or null when the picture can't be trusted. */
export async function judgeLook(website: string, name: string): Promise<{ score: number; why: string } | null> {
  const shot = await screenshot(website);
  if (!shot) return null;
  const jpeg = await sharp(shot).resize(1024, 800, { fit: "inside", withoutEnlargement: true }).jpeg({ quality: 78 }).toBuffer();
  const r = await parse(LookSchema, "site_look", SYSTEM, `Business: ${name}. This is their homepage now.`, [{ base64: jpeg.toString("base64"), mediaType: "image/jpeg" }]).catch((e) => {
    console.error("judgeLook failed", e);
    return null;
  });
  return !r || r.broken ? null : { score: Math.max(1, Math.min(10, Math.round(r.score))), why: r.why.slice(0, 200) };
}

/** Scores the look of a lead's current site and remembers it (7+ leaves the "Weak website" list). */
export async function checkLook(id: number): Promise<{ ok: boolean; score: number | null; message: string }> {
  const lead = await getLead(id);
  if (!lead?.website) return { ok: false, score: null, message: "This lead has no website to look at." };
  if (!aiEnabled()) return { ok: false, score: null, message: "AI is off, so check their site yourself." };
  const r = await judgeLook(lead.website, lead.name);
  if (!r) return { ok: false, score: null, message: "Couldn't get a clear picture of their site. Open it yourself and decide." };
  const { score, why } = r;
  await q(
    `UPDATE le_leads SET updated_at = now(), extra = extra || jsonb_build_object('lookScore', $2::int, 'lookWhy', $3::text, 'lookAt', now()) WHERE id = $1`,
    [id, score, why],
  );
  return { ok: true, score, message: score >= 7 ? `Their site already looks good (${score}/10): ${why}` : `Their site looks ${score}/10: ${why}` };
}
