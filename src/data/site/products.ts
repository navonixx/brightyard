/**
 * Digital shop catalogue. These are SAMPLE listings that show how the shop will work: the files do
 * not exist yet, nothing can be bought, and every listing is labelled as a sample in the UI.
 * Replace this list with real inventory (and configure a payment provider) before selling anything.
 */
export type ProductCategoryId = "templates" | "design-assets" | "social" | "prompts" | "branding" | "marketing";

export const PRODUCT_CATEGORIES: { id: ProductCategoryId; label: string; blurb: string }[] = [
  { id: "templates", label: "Website templates", blurb: "Responsive page layouts ready to adapt." },
  { id: "design-assets", label: "Design assets", blurb: "Backgrounds, shapes and textures." },
  { id: "social", label: "Social media templates", blurb: "Post, story and reel covers." },
  { id: "prompts", label: "Creative prompt packs", blurb: "Tested prompts for image and copy work." },
  { id: "branding", label: "Branding resources", blurb: "Guideline and identity starters." },
  { id: "marketing", label: "Digital marketing kits", blurb: "Campaign building blocks." },
];

export type Product = {
  slug: string;
  name: string;
  category: ProductCategoryId;
  /** Sample price in whole US dollars. */
  price: number;
  summary: string;
  format: string;
  includes: string[];
  /** Cover artwork drawn in CSS: two colours and a motif. */
  cover: { a: string; b: string; motif: "grid" | "rings" | "bars" | "type" | "dots" | "wave" };
};

export const PRODUCTS: Product[] = [
  {
    slug: "launch-one-page",
    name: "Launch — one-page site template",
    category: "templates",
    price: 49,
    summary: "A single-page layout for a product or service launch: hero, feature blocks, pricing and contact.",
    format: "HTML & CSS · Figma source",
    includes: ["Responsive one-page layout", "12 reusable sections", "Figma source file", "Setup notes"],
    cover: { a: "#7400EF", b: "#00D9FF", motif: "grid" },
  },
  {
    slug: "studio-portfolio",
    name: "Studio — portfolio site template",
    category: "templates",
    price: 69,
    summary: "A case-study-led portfolio for a small studio or freelancer, with a filterable work index.",
    format: "HTML & CSS · Figma source",
    includes: ["Home, work index and case-study pages", "Filterable project grid", "Figma source file", "Setup notes"],
    cover: { a: "#1645FF", b: "#F479F8", motif: "bars" },
  },
  {
    slug: "aurora-backgrounds",
    name: "Aurora — gradient background set",
    category: "design-assets",
    price: 19,
    summary: "Soft light-streak backgrounds for hero sections, slides and covers.",
    format: "PNG & WebP · 4K",
    includes: ["24 backgrounds", "Dark and light variants", "Web-ready WebP copies"],
    cover: { a: "#E52BFF", b: "#1645FF", motif: "wave" },
  },
  {
    slug: "orbit-shapes",
    name: "Orbit — 3D shape library",
    category: "design-assets",
    price: 24,
    summary: "Rings, ribbons and glass plates rendered on transparent backgrounds.",
    format: "PNG with transparency",
    includes: ["40 shapes", "Three lighting directions", "Layout examples"],
    cover: { a: "#00D9FF", b: "#7400EF", motif: "rings" },
  },
  {
    slug: "social-launch-kit",
    name: "Social launch kit",
    category: "social",
    price: 29,
    summary: "Post, story and reel-cover templates sized for the main platforms.",
    format: "Canva & Figma",
    includes: ["30 post templates", "15 story templates", "10 reel covers", "Caption starter sheet"],
    cover: { a: "#F479F8", b: "#7400EF", motif: "dots" },
  },
  {
    slug: "product-photo-prompts",
    name: "Product photography prompt pack",
    category: "prompts",
    price: 15,
    summary: "Prompts for studio-style product images, organised by surface, light and mood.",
    format: "PDF & text file",
    includes: ["120 prompts", "Lighting and lens glossary", "Worked before/after examples"],
    cover: { a: "#7400EF", b: "#F479F8", motif: "type" },
  },
  {
    slug: "brand-voice-prompts",
    name: "Brand voice prompt pack",
    category: "prompts",
    price: 15,
    summary: "Prompts that turn a short brief into taglines, product copy and social captions in one voice.",
    format: "PDF & text file",
    includes: ["80 prompts", "Voice-definition worksheet", "Editing checklist"],
    cover: { a: "#1645FF", b: "#00D9FF", motif: "type" },
  },
  {
    slug: "brand-guidelines-starter",
    name: "Brand guidelines starter",
    category: "branding",
    price: 39,
    summary: "A guidelines document you fill in: logo use, colour, type, imagery and tone.",
    format: "Figma & Google Slides",
    includes: ["28-page guidelines template", "Colour and type worksheets", "Logo clear-space diagrams"],
    cover: { a: "#00D9FF", b: "#1645FF", motif: "bars" },
  },
  {
    slug: "campaign-kit",
    name: "Campaign kit — ads & landing page",
    category: "marketing",
    price: 59,
    summary: "Matching ad creatives, a landing-page layout and an email in one coordinated set.",
    format: "Figma · HTML email",
    includes: ["18 ad layouts in 6 sizes", "Landing-page layout", "HTML email template", "Launch checklist"],
    cover: { a: "#E52BFF", b: "#00D9FF", motif: "grid" },
  },
];

export const getProduct = (slug: string) => PRODUCTS.find((p) => p.slug === slug);
export const categoryLabel = (id: ProductCategoryId) => PRODUCT_CATEGORIES.find((c) => c.id === id)?.label ?? id;
export const formatPrice = (n: number) => `$${n}`;
