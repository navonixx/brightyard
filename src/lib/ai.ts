import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { z } from "zod";
import type { Lead, SampleContent } from "./db/schema";
import { TRADE_META } from "./brand";
import { templateEmail, templateSample } from "./templates";

const CLAUDE_MODEL = process.env.CLAUDE_MODEL || "claude-opus-5-5";
const OPENAI_MODEL = process.env.OPENAI_MODEL || "gpt-5.4-mini";

type Provider = "claude" | "openai";

/** Claude if its key is set, otherwise OpenAI, otherwise none (templates). */
export function aiProvider(): Provider | null {
  if (process.env.ANTHROPIC_API_KEY) return "claude";
  if (process.env.OPENAI_API_KEY) return "openai";
  return null;
}

export function aiEnabled(): boolean {
  return aiProvider() !== null;
}

export function aiLabel(): string {
  const provider = aiProvider();
  if (provider === "claude") return `Claude (${CLAUDE_MODEL})`;
  if (provider === "openai") return `OpenAI (${OPENAI_MODEL})`;
  return "templates";
}

let anthropic: Anthropic | undefined;
let openai: OpenAI | undefined;

const SampleSchema = z.object({
  headline: z.string().describe("6-9 words, plain and specific, no exclamation marks"),
  subheadline: z.string().describe("1-2 sentences naming the business and the city"),
  services: z
    .array(z.object({ title: z.string(), description: z.string() }))
    .describe("Exactly 4 services this kind of business typically offers"),
  whyUs: z.array(z.string()).describe("Exactly 3 short reasons to choose them"),
  about: z.string().describe("2-3 sentences, warm and local, no invented facts"),
  cta: z.string().describe("Button text, 2-4 words"),
  serviceArea: z.string(),
});

const EmailSchema = z.object({
  subject: z.string().describe("lowercase, under 7 words, no clickbait"),
  body: z.string().describe("plain text email body without signature"),
});

const EMAIL_SYSTEM_PROMPT = `You are drafting a first email for me. I am one person who builds websites for small local service businesses. I looked at this business, built a finished website for them before contacting them, and now I am writing to its owner to show it. The owner gets many spam pitches from web agencies, so the email only works if it is obviously written by a person who actually looked at their business.

How to write it:
- Open with one concrete thing about their business taken from the facts or research notes — ideally their own phrase quoted, or how long they have been around. Introduce a quote naturally ("Your homepage says …", or the quote followed by why it stood out); never write "You said". Never open with a greeting formula or a compliment that could fit any business.
- Introduce me in one short sentence using the literal placeholder {me} for my name, for example: I'm {me}. I build websites for small service businesses. Write {me} exactly as shown; it is replaced with my real name later.
- Then one honest, specific observation about why I built this (what their current site hides or lacks, or that they have none). Be kind about it; they may have built the site themselves.
- Then say I built a new version and give the preview link alone on its own line, exactly once.
- Say plainly that the photos are placeholders until theirs go in.
- State the deal in one sentence: free to look at; if they want it they pay what they think it is worth and it goes live on their domain.
- End with one short question that can be answered in a few words without having done anything yet, such as "Worth a quick look?" or "Is this close to what you'd want?". Do not assume they already opened the link, and never offer to "send it over" — the link is already in the email.
- Every claim about the new site must be something the copy actually does (for example, which service now has its own section). If unsure, describe it more generally.

Voice: first person singular, plain American English, the way a thoughtful tradesperson would write to another. 70 to 110 words. Vary sentence length. No exclamation marks, no emoji, no bullet points, no marketing words (leading, premium, solutions, boost, skyrocket, stunning), no "I hope this finds you well", no fake urgency, no promised results.

Truthfulness: use only the facts given. Do not claim I am local to them, a customer, or that I spoke with anyone. Do not invent details about their site that are not in the notes.

Greeting: "Hi <first name>," if an owner name is given, otherwise "Hi,". No signature — it is added automatically.

Subject: lowercase, 3 to 6 words, specific to this business (their phrase, their domain or their trade), never salesy.`;

/** The niche the lead was found under (e.g. "Dentist") beats the broad trade bucket. */
function tradeLabel(lead: Lead): string {
  return lead.notes?.match(/Niche: ([^·\n]+)/)?.[1]?.trim() || TRADE_META[lead.trade].label;
}

function leadFacts(lead: Lead): string {
  return [
    `Business: ${lead.businessName}`,
    `Trade: ${tradeLabel(lead)}`,
    lead.city && `City: ${lead.city}${lead.state ? `, ${lead.state}` : ""}`,
    lead.rating && `Google rating: ${lead.rating} from ${lead.reviewCount ?? "?"} reviews`,
    `Current website: ${lead.website || "none"}`,
    lead.ownerName && `Owner first name: ${lead.ownerName}`,
    lead.notes && `Notes from research: ${lead.notes}`,
  ]
    .filter(Boolean)
    .join("\n");
}

export type AiImage = { base64: string; mediaType: "image/jpeg" | "image/png" | "image/webp" };

/** Structured JSON from whichever provider is configured; null when unavailable or refused. */
export async function parse<T extends z.ZodObject>(
  schema: T,
  name: string,
  system: string,
  prompt: string,
  images: AiImage[] = [],
  effort: "low" | "medium" = "low",
): Promise<z.infer<T> | null> {
  const provider = aiProvider();

  if (provider === "claude") {
    anthropic ??= new Anthropic();
    const response = await anthropic.beta.messages.parse({
      model: CLAUDE_MODEL,
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort, format: betaZodOutputFormat(schema) },
      system,
      messages: [
        {
          role: "user",
          content: images.length
            ? [
                ...images.map((i) => ({ type: "image" as const, source: { type: "base64" as const, media_type: i.mediaType, data: i.base64 } })),
                { type: "text" as const, text: prompt },
              ]
            : prompt,
        },
      ],
    });
    if (response.stop_reason === "refusal" || !response.parsed_output) return null;
    return response.parsed_output as z.infer<T>;
  }

  if (provider === "openai") {
    openai ??= new OpenAI();
    const reasoning = /^(gpt-5|gpt-6|o\d)/.test(OPENAI_MODEL) ? { reasoning: { effort } } : {};
    const response = await openai.responses.parse({
      model: OPENAI_MODEL,
      instructions: system,
      input: images.length
        ? [
            {
              role: "user" as const,
              content: [
                ...images.map((i) => ({ type: "input_image" as const, detail: "low" as const, image_url: `data:${i.mediaType};base64,${i.base64}` })),
                { type: "input_text" as const, text: prompt },
              ],
            },
          ]
        : prompt,
      text: { format: zodTextFormat(schema, name) },
      ...reasoning,
    });
    return (response.output_parsed as z.infer<T> | null) ?? null;
  }

  return null;
}

/** Homepage copy for a lead's preview. Falls back to templates without an API key or on failure. */
export async function generateSample(lead: Lead): Promise<{ sample: SampleContent; source: "ai" | "template" }> {
  const fallback = templateSample(lead);
  if (!aiEnabled()) return { sample: fallback, source: "template" };

  try {
    const result = await parse(
      SampleSchema,
      "homepage_copy",
      "You write homepage copy for small US home-service businesses. The copy appears on the business's own website, so write as the business (\"we\", \"our team\") speaking to homeowners. Write like a friendly local copywriter: concrete, short sentences, American English. Never invent awards, years in business, licenses, prices or guarantees — only use the facts given. The notes are private research for context: use them to pick the right services and tone, but never mention the notes, their social media pages, their current website or their lack of one.",
      `Write the homepage copy for this business.\n\n${leadFacts(lead)}`,
    );
    if (!result) return { sample: fallback, source: "template" };
    return {
      sample: { ...result, services: result.services.slice(0, 4), whyUs: result.whyUs.slice(0, 3) },
      source: "ai",
    };
  } catch (error) {
    console.error("generateSample failed", error);
    return { sample: fallback, source: "template" };
  }
}

/** First-touch cold email. The compliance footer is appended separately. */
export async function generateEmail(
  lead: Lead,
  link: string,
): Promise<{ subject: string; body: string; source: "ai" | "template" }> {
  const fallback = templateEmail({ ...lead, link });
  if (!aiEnabled()) return { ...fallback, source: "template" };

  try {
    const result = await parse(
      EmailSchema,
      "cold_email",
      EMAIL_SYSTEM_PROMPT,
      `${leadFacts(lead)}\n\n${
        lead.website
          ? "Situation: they already have a website. I built a redesigned version of it."
          : "Situation: they have no website. I built one for them."
      }\nPreview link: ${link}`,
    );
    if (!result || !result.body.includes(link)) return { ...fallback, source: "template" };
    return { ...result, source: "ai" };
  } catch (error) {
    console.error("generateEmail failed", error);
    return { ...fallback, source: "template" };
  }
}

// ─── Auto-build: one call that turns a business's own website into a redesign + email ───

const THEME_GUIDE = `fresh = full-photo hero, green, friendly (lawn care, mowing)
clean = split hero, blue, crisp and trustworthy (painters, general services)
airy = split hero, teal, light and soft (cleaning, family-run services)
workshop = full-photo hero, warm orange on cream (handyman, trades)
blue = full-photo hero, blue (pressure washing, pools, water)
warm = split hero, brown on cream, cozy (cafés, small shops)
editorial = centered serif headline, cream and terracotta (organic, artisan, heritage)
noir = centered serif headline, black and gold (premium design/build, high-end)
bold = huge condensed type, black and red (gyms, bold brands)`;

const BuildSchema = z.object({
  ownerFirstName: z.string().nullable().describe("Owner's first name if the site states it, else null"),
  contactEmail: z.string().nullable().describe("One of the candidate emails that is the business's own contact address, else null"),
  hook: z.string().describe("The single most distinctive true thing on their site, ideally their own phrase quoted"),
  weakness: z.string().describe("One honest content-based weakness of their current site, one sentence"),
  theme: z.enum(["fresh", "clean", "airy", "workshop", "blue", "warm", "editorial", "noir", "bold"]),
  photos: z.array(z.string()).describe("0 to 4 photo keys from the library that truly show this kind of business; [] when none do"),
  sample: SampleSchema,
  emailSubject: z.string(),
  emailBody: z.string(),
});

export type BuildResult = z.infer<typeof BuildSchema>;

/** Returns null when no AI provider is configured or the call fails. */
export async function buildFromResearch(input: {
  lead: Lead;
  siteText: string;
  emails: string[];
  builder: string | null;
  siteIssues?: string[] | null;
  photoLibrary: Record<string, { alt: string }>;
  link: string;
}): Promise<BuildResult | null> {
  if (!aiEnabled()) return null;
  const { lead, siteText, emails, builder, siteIssues, photoLibrary, link } = input;

  const system = `You help me, a solo web designer, prepare a redesign of a small local business's website and the first email I send its owner. You are given the text of their current website. Work only from that text and the facts provided: never invent awards, licenses, years, prices, guarantees, reviews or names.

PART 1 — research
- ownerFirstName: only if the site names the owner. contactEmail: choose from the candidate list only; ignore web-designer, platform or placeholder addresses.
- hook: the most distinctive true thing about them (their slogan, a promise, how long they have operated, the owner's story).
- weakness: one honest, kind observation about their current site. Prefer a finding from the automated site check if one is given (for example: not built for phones, footer copyright years out of date, phone number not tap-to-call, very little information) or a content problem you can see in the text (a key service or promise is buried, text repeats, no clear way to get a quote). Never comment on colors or visual style, which you cannot see.

PART 2 — the redesigned site copy ("sample")
Write as the business ("we", or "I" if it is clearly a one-person company) speaking to customers. Concrete, short sentences, American English. headline 4-8 words built on the hook. Exactly 4 services drawn from what they actually offer, each with a one-sentence description. Exactly 3 whyUs points that are stated on their site. about: 2-3 sentences in their voice using their real story. cta: 2-4 words matching how they take work (free estimate, free quote, book, schedule a consultation).

PART 3 — look
theme: pick the best fit.
${THEME_GUIDE}
photos: pick up to 4 keys from the photo library, only ones that clearly show what this business does. Return [] when none fit (the library is mostly lawns, painting, cleaning, cafés, salons and gyms). A wrong photo is much worse than none.

PART 4 — the email
${EMAIL_SYSTEM_PROMPT}
The email's opening should use the hook, and its observation should be the weakness. If the redesign gives a specific service or promise its own place, say so in one sentence.`;

  const user = `Business: ${lead.businessName}
Trade: ${tradeLabel(lead)}
Location: ${[lead.city, lead.state].filter(Boolean).join(", ") || "unknown"}
Phone: ${lead.phone ?? "unknown"}
Current website: ${lead.website}
Website platform: ${builder ?? "unknown"}
Automated site check found: ${siteIssues?.length ? siteIssues.join("; ") : "nothing notable"}
Candidate emails: ${emails.join(", ") || "none found"}
${lead.notes ? `My notes: ${lead.notes}\n` : ""}
Photo library (key: what it shows):
${Object.entries(photoLibrary).map(([key, photo]) => `${key}: ${photo.alt}`).join("\n")}

Preview link for the email: ${link}

Text of their current website:
"""
${siteText}
"""`;

  try {
    const result = await parse(BuildSchema, "site_build", system, user);
    if (!result) return null;
    return {
      ...result,
      sample: { ...result.sample, services: result.sample.services.slice(0, 4), whyUs: result.sample.whyUs.slice(0, 3) },
    };
  } catch (error) {
    console.error("buildFromResearch failed", error);
    return null;
  }
}
