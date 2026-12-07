import type { AssetId } from "./assets";
import { BRANDS } from "./brands";

/**
 * The Library: things visitors use on their own — images, video, templates, demo sites and
 * prompts. It is in PREVIEW: accounts and payments are not live yet, so nothing can be downloaded
 * or bought, and every page says so. "Free" and "Pro" mark how each item will be offered once
 * accounts open; Pro items need a paid plan (see pricing.ts).
 */
export type Tier = "free" | "pro";

export const LIBRARY_SECTIONS = [
  { href: "/gallery", label: "AI image gallery", short: "Images", line: "Backgrounds, product scenes and workspace images for your brand." },
  { href: "/templates", label: "Templates & demo sites", short: "Templates", line: "Working demo websites and front-end templates to start from." },
  { href: "/prompts", label: "Prompt library", short: "Prompts", line: "Tested prompts for building demo sites, brand visuals and copy." },
  { href: "/videos", label: "Video library", short: "Videos", line: "Short loops and brand clips for websites, ads and social." },
] as const;

/* ── Image gallery ─────────────────────────────────────── */

export type GalleryCategory = "abstract" | "workspace" | "product" | "lifestyle" | "interiors";

export const GALLERY_CATEGORIES: { id: GalleryCategory; label: string }[] = [
  { id: "abstract", label: "Backgrounds & abstract" },
  { id: "workspace", label: "Workspace & tech" },
  { id: "product", label: "Product scenes" },
  { id: "lifestyle", label: "Lifestyle" },
  { id: "interiors", label: "Interiors & property" },
];

export type GalleryItem = { id: AssetId; title: string; category: GalleryCategory; tier: Tier };

export const GALLERY: GalleryItem[] = [
  { id: "cin-energy-swirl", title: "Energy swirl", category: "abstract", tier: "free" },
  { id: "cin-energy-waves", title: "Light waves", category: "abstract", tier: "free" },
  { id: "cin-energy-horizon", title: "Neon horizon", category: "abstract", tier: "pro" },
  { id: "cin-spark-particles", title: "Spark particles", category: "abstract", tier: "free" },
  { id: "cin-neon-arch", title: "Neon arch", category: "abstract", tier: "pro" },
  { id: "cin-neon-tunnel", title: "Neon tunnel", category: "abstract", tier: "pro" },
  { id: "cin-energy-trail", title: "Energy trail", category: "abstract", tier: "pro" },
  { id: "cin-backdrop", title: "Studio backdrop", category: "abstract", tier: "free" },
  { id: "anat-swatches", title: "Colour swatches", category: "abstract", tier: "pro" },
  { id: "svc-code-ui", title: "Code to interface", category: "workspace", tier: "free" },
  { id: "svc-responsive", title: "Responsive screens", category: "workspace", tier: "pro" },
  { id: "svc-web-team", title: "Design review", category: "workspace", tier: "pro" },
  { id: "svc-web-desk", title: "Designer's desk", category: "workspace", tier: "free" },
  { id: "svc-studio-wall", title: "Creative studio", category: "workspace", tier: "pro" },
  { id: "cin-floating-panels", title: "Floating panels", category: "workspace", tier: "pro" },
  { id: "svc-photo-set", title: "Product photo set", category: "product", tier: "free" },
  { id: "ind-beauty", title: "Skincare on travertine", category: "product", tier: "pro" },
  { id: "ind-watches", title: "Skeleton watch", category: "product", tier: "pro" },
  { id: "aurevant-01", title: "Gold watch on rock", category: "product", tier: "pro" },
  { id: "velmora-04", title: "Water splash", category: "product", tier: "free" },
  { id: "ember-oak-07", title: "By the fire", category: "product", tier: "pro" },
  { id: "forge-02", title: "Kettlebell lift", category: "lifestyle", tier: "pro" },
  { id: "forge-03", title: "Sunrise run", category: "lifestyle", tier: "free" },
  { id: "northvale-06", title: "Rain-wet street", category: "lifestyle", tier: "pro" },
  { id: "velmora-03", title: "Morning ritual", category: "lifestyle", tier: "pro" },
  { id: "westhaven-02", title: "Double-height living", category: "interiors", tier: "free" },
  { id: "westhaven-04", title: "Terrace at dusk", category: "interiors", tier: "pro" },
  { id: "westhaven-05", title: "Stone house", category: "interiors", tier: "pro" },
  { id: "ember-oak-03", title: "Velvet dining room", category: "interiors", tier: "pro" },
];

/* ── Templates & demo sites ────────────────────────────── */

export type TemplateItem = {
  slug: string;
  name: string;
  industry: string;
  line: string;
  /** Live demo route. */
  demo: string;
  /** Case study route. */
  caseStudy: string;
  image: AssetId | null;
  theme: { bg: string; ink: string; accent: string };
  tier: Tier;
};

/** The eight working concept demo sites, offered as templates to start from. */
export const TEMPLATES: TemplateItem[] = BRANDS.map((b, i) => ({
  slug: b.slug,
  name: b.name,
  industry: b.discipline,
  line: b.demo.title,
  demo: `/demo/${b.slug}`,
  caseStudy: `/work/${b.slug}`,
  image: b.images[0] ?? null,
  theme: { bg: b.theme.bg, ink: b.theme.ink, accent: b.theme.accent },
  tier: i < 2 ? "free" : "pro",
}));

/* ── Prompt library ────────────────────────────────────── */

export type PromptCategory = "website" | "landing" | "brand" | "image" | "copy";

export const PROMPT_CATEGORIES: { id: PromptCategory; label: string }[] = [
  { id: "website", label: "Demo websites" },
  { id: "landing", label: "Landing pages" },
  { id: "brand", label: "Branding" },
  { id: "image", label: "Images" },
  { id: "copy", label: "Copywriting" },
];

export type PromptItem = { slug: string; title: string; category: PromptCategory; tier: Tier; use: string; prompt: string };

export const PROMPTS: PromptItem[] = [
  {
    slug: "restaurant-site",
    title: "Restaurant website with menu and booking",
    category: "website",
    tier: "free",
    use: "Paste into an AI coding tool to generate a full demo site.",
    prompt:
      "Build a responsive one-page website for a restaurant called [NAME] in [CITY] serving [CUISINE]. Sections: sticky header with logo and a \"Book a table\" button; full-width hero with a dish photo, the restaurant name and a one-line promise; a tabbed menu (Starters, Mains, Desserts) with names, short descriptions and prices; a gallery of 6 images; opening hours and address with a map placeholder; a booking form (name, email, date, time, party size) with client-side validation; footer with social links. Style: warm, dark background [#1A1210], cream text, one accent colour [#E8672A]; serif headings, sans-serif body. Use semantic HTML, accessible labels and a mobile-first layout. Do not invent reviews or awards.",
  },
  {
    slug: "skincare-store",
    title: "Skincare store home page",
    category: "website",
    tier: "free",
    use: "Generates a calm, premium e-commerce home page.",
    prompt:
      "Create the home page of an online skincare store called [BRAND]. Include: announcement bar; header with Shop, Ritual, Story and a bag icon; hero with a product image, the headline \"[HEADLINE]\" and a \"Shop the range\" button; a 3-step routine section (Cleanse, Treat, Moisturise) with product cards showing name, size and price; an ingredients section with 4 key ingredients; a newsletter sign-up; footer. Palette: [#EFE8DC] background, [#232B23] text, [#2E3B2F] buttons. Elegant serif display type with generous white space. Fully responsive, accessible contrast, no fake ratings.",
  },
  {
    slug: "real-estate-listings",
    title: "Real estate listings with filters",
    category: "website",
    tier: "pro",
    use: "A property site with a working filter and listing pages.",
    prompt:
      "Build a real estate website for [AGENCY] in [REGION]. Pages: home with a search bar (location, price range, bedrooms) and featured listings; a listings page with filters that update the grid instantly and a sort menu; a listing detail page with an image gallery, key facts (beds, baths, area), a description and an enquiry form; an about page. Use sample data for 9 properties in a separate data file. Style: light, airy, [#F7F5F0] background, [#1F2A2E] text, [#B08D57] accent; refined serif headings. Accessible filters (buttons with aria-pressed), keyboard-friendly gallery, responsive from 320 px.",
  },
  {
    slug: "saas-dashboard",
    title: "SaaS product site with pricing",
    category: "website",
    tier: "pro",
    use: "Marketing site plus a pricing table for a software product.",
    prompt:
      "Create a marketing website for a SaaS product called [PRODUCT] that helps [AUDIENCE] [OUTCOME]. Sections: hero with a product screenshot frame and two buttons (Start free trial, Book a demo); a logo-free trust line describing who it is for; 6 feature cards with icons; a 3-step how-it-works; a pricing table with monthly/yearly toggle and 3 plans; FAQ accordion; final call to action; footer. Style: clean, [#0B1020] dark hero, white body sections, [#3B82F6] accent, modern grotesk font. Responsive, accessible accordion and toggle, no invented customer numbers.",
  },
  {
    slug: "launch-landing",
    title: "Product launch landing page",
    category: "landing",
    tier: "free",
    use: "A single page focused on one offer and one button.",
    prompt:
      "Write and build a landing page for the launch of [PRODUCT], aimed at [AUDIENCE]. Structure: headline that states the main benefit in under 10 words; subheadline that explains how; primary button \"[CTA]\"; 3 benefit blocks; a short \"how it works\" in 3 steps; a features list; an FAQ with 5 questions about price, delivery and returns; a final call to action repeating the button. Tone: confident and plain. Keep one goal on the page — no navigation menu. Mobile-first, fast, accessible.",
  },
  {
    slug: "lead-magnet",
    title: "Lead magnet sign-up page",
    category: "landing",
    tier: "pro",
    use: "Collects emails in exchange for a free guide or checklist.",
    prompt:
      "Create a sign-up page offering a free [GUIDE / CHECKLIST] called \"[TITLE]\" for [AUDIENCE]. Include: a headline naming the result the guide helps with; a mock-up placeholder of the guide cover; 4 bullet points of what is inside; a form with first name and email, consent checkbox and a clear privacy note; a thank-you state that explains what happens next. Keep the page short, trustworthy and free of countdown timers or fake scarcity.",
  },
  {
    slug: "logo-brief",
    title: "Logo concept brief",
    category: "brand",
    tier: "free",
    use: "Turns a business description into three distinct logo directions.",
    prompt:
      "Act as a brand designer. My business is [NAME], which [WHAT IT DOES] for [AUDIENCE]. The personality should feel [3 ADJECTIVES]. Propose three distinct logo directions. For each give: the concept in one sentence, the type of mark (wordmark, lettermark, symbol + wordmark), a description of the shape, a suggested typeface style, a primary and secondary colour with hex codes, and where it works best. Avoid clichés common in [INDUSTRY].",
  },
  {
    slug: "brand-voice",
    title: "Brand voice guide",
    category: "brand",
    tier: "pro",
    use: "Defines how a brand writes, with do and don't examples.",
    prompt:
      "Create a one-page brand voice guide for [BRAND], a [TYPE OF BUSINESS] for [AUDIENCE]. Include: 3 voice traits, each with what it means, a \"we say\" example and a \"we don't say\" example; vocabulary to use and avoid; how the tone shifts across website, social posts, emails and support replies; and 5 rewritten sample sentences showing the voice in action.",
  },
  {
    slug: "product-scene",
    title: "Product scene on natural stone",
    category: "image",
    tier: "free",
    use: "For image generators: a premium product photo setup.",
    prompt:
      "Studio product photograph of [PRODUCT, e.g. a frosted glass serum bottle] standing on a slab of warm travertine, soft morning window light from the left, gentle long shadow, a sprig of [PLANT] out of focus in the background, neutral beige backdrop, shallow depth of field, 85 mm lens look, high detail, clean commercial style, no text, no logo.",
  },
  {
    slug: "hero-background",
    title: "Abstract hero background",
    category: "image",
    tier: "pro",
    use: "A dark, glowing background that sits behind website text.",
    prompt:
      "Abstract wide background for a website hero, deep navy to black, soft flowing ribbons of light in [COLOUR 1] and [COLOUR 2], gentle glow and fine grain, large calm empty area on the left for text, no objects, no text, cinematic, 16:9, high resolution.",
  },
  {
    slug: "about-page",
    title: "About page that builds trust",
    category: "copy",
    tier: "free",
    use: "Writes an honest About page from a few facts.",
    prompt:
      "Write an About page for [BUSINESS], based only on these facts: [FACTS — founding story, what you do, who you serve, how you work]. Structure: a short opening that says who we help and how; the story in 2 short paragraphs; 3 values with one sentence each; how working with us goes in 4 steps; a closing call to action. Plain, warm language. Do not invent numbers, awards, clients or testimonials.",
  },
  {
    slug: "ad-copy-set",
    title: "Ad copy set for Meta and Google",
    category: "copy",
    tier: "pro",
    use: "Variants of headlines and descriptions to test.",
    prompt:
      "Write ad copy for [PRODUCT / OFFER] aimed at [AUDIENCE]. Give: 5 Meta primary texts (under 125 characters), 5 Meta headlines (under 40 characters), 10 Google responsive search headlines (under 30 characters) and 4 descriptions (under 90 characters). Mix angles: benefit, problem, curiosity and offer. No exaggerated claims, no fake urgency, and follow each platform's advertising policies.",
  },
];

/* ── Video library ─────────────────────────────────────── */

/** The video library opens once the first clips are produced; these are the planned collections. */
export const VIDEO_COLLECTIONS = [
  { title: "Background loops", text: "Seamless abstract loops for website heroes and presentations." },
  { title: "Product reveals", text: "Short product turntables and reveals for ads and stores." },
  { title: "Social openers", text: "Vertical intros and transitions sized for Reels, TikTok and Shorts." },
  { title: "Brand stings", text: "Two- to five-second logo animations and end cards." },
] as const;
