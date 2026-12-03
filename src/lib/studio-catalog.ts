import { DEMOS } from "./demos";

export const industries = [
  "Home Services",
  "Auto Services",
  "Beauty & Wellness",
  "Restaurants & Food",
  "E-commerce",
  "Professional Services",
  "Real Estate",
  "Creators & Online Businesses",
] as const;
export type DemoCard = {
  name: string;
  industry: string;
  slug: string;
  cover: string;
  note: string;
};
const demoInfo: Record<string, [number, string]> = {
  "greenline-lawn": [0, "Service area & quote requests"],
  "fresh-coat-painting": [0, "Painting services & estimates"],
  "noir-hair-studio": [2, "Salon menu & appointments"],
  "forge-fitness": [2, "Training programs & memberships"],
  "maison-bakery": [3, "Bakery menu & location"],
  "oak-and-ember": [3, "Coffee menu & opening hours"],
};
const sites = DEMOS.map((d) => ({
  name: d.businessName,
  slug: d.slug,
  industry: industries[demoInfo[d.slug][0]],
  cover: "/brand/demo-" + d.slug + ".webp",
  note: demoInfo[d.slug][1],
}));
const featured = ["greenline-lawn", "noir-hair-studio"];
export const demoCards: DemoCard[] = [
  ...featured.flatMap((slug) => sites.filter((d) => d.slug === slug)),
  {
    name: "Nock Vale",
    industry: industries[4],
    slug: "nock-vale",
    cover: "/work/nock-vale/01.webp",
    note: "Product gallery & shopping bag",
  },
  ...sites.filter((d) => !featured.includes(d.slug)),
];

export const offers = [
  {
    title: "Prompt & Copy Packs",
    format: "Download preview",
    detail:
      "Editable service descriptions, email prompts and worked copy examples for your next campaign.",
    image: "/work/folio-relay/01.webp",
    sectors: [0, 1, 2, 3, 4, 5, 6, 7],
  },
  {
    title: "Canva Marketing Kits",
    format: "Canva template preview",
    detail:
      "Editable feed posts, covers and banners for businesses that publish in Canva.",
    image: "/work/line-parish/04.webp",
    sectors: [2, 3, 4, 6, 7],
  },
  {
    title: "Website Templates + Live Demos",
    format: "Live concepts",
    detail:
      "Explore responsive layouts and working pages before choosing a direction for your site.",
    image: "/brand/demo-noir-hair-studio.webp",
    sectors: [0, 2, 3, 4],
  },
  {
    title: "New Business Launch Kits",
    format: "Custom bundle",
    detail:
      "A starter website, visual identity and opening campaign tailored to your business.",
    image: "/studio/identity.webp",
    sectors: [0, 1, 2, 3, 4, 5, 6, 7],
  },
  {
    title: "Product Launch Kits",
    format: "Custom bundle",
    detail:
      "A product page, studio images, campaign graphics and a short promotional edit.",
    image: "/brand/orbit-pendant.webp",
    sectors: [3, 4, 7],
  },
  {
    title: "Lead & Booking Page Kits",
    format: "Custom bundle",
    detail:
      "A focused quote or appointment page with a contact flow and confirmation state.",
    image: "/brand/demo-greenline-lawn.webp",
    sectors: [0, 1, 2, 5, 6],
  },
];
export const customOffers = [
  [
    "Done-for-You Website Launch",
    "Launch service",
    "We adapt a demo to your business, connect your domain and set up your quote or booking flow.",
  ],
  [
    "Custom Websites & 3D Experiences",
    "Custom quote",
    "Original layouts, interactive scenes and motion built around your customer’s next step.",
  ],
  [
    "One-Time Creative Packs",
    "Per campaign",
    "Commission a logo, product stills, campaign graphics or short video ads with an agreed scope.",
  ],
  [
    "Monthly Creative Subscription",
    "Monthly retainer",
    "Plan recurring drops of posts, banners and video edits with a monthly scope and delivery schedule.",
  ],
];
