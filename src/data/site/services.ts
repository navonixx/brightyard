import type { AssetId } from "./assets";

/** Creative services. Descriptions state what is delivered; no claims about results or experience. */
export type Service = {
  id: string;
  /** Scene in the 37-scene script this service belongs to (33 = web, 34 = visual production). */
  scene: 33 | 34;
  title: string;
  summary: string;
  deliverables: string[];
  image: AssetId | null;
};

export const SERVICES: Service[] = [
  {
    id: "web",
    scene: 33,
    title: "Website design & development",
    summary: "Responsive websites designed around one job: making it easy for a visitor to understand you and get in touch or buy.",
    deliverables: ["Structure and wireframes", "Visual design for every screen size", "Front-end build", "Launch and handover"],
    image: "svc-web-team",
  },
  {
    id: "identity",
    scene: 33,
    title: "Brand identity",
    summary: "A mark, a palette, a type system and the rules for using them, delivered as guidelines your team can follow.",
    deliverables: ["Logo and mark", "Colour and typography", "Imagery direction", "Brand guidelines"],
    image: "cin-logo-close",
  },
  {
    id: "photography",
    scene: 34,
    title: "Commercial product photography",
    summary: "Studio and lifestyle images of your product, art-directed to match the brand and cropped for every placement.",
    deliverables: ["Art direction", "Hero and detail shots", "Lifestyle scenes", "Retouched files for web and print"],
    image: "svc-photo-set",
  },
  {
    id: "ai-production",
    scene: 34,
    title: "AI-powered creative production",
    summary: "Concept images, scene variations and visual explorations produced with AI tools and finished by hand.",
    deliverables: ["Concept boards", "Scene and background variations", "Retouching and clean-up", "Usage guidance"],
    image: null,
  },
  {
    id: "marketing",
    scene: 34,
    title: "Marketing visuals",
    summary: "Campaign graphics, ad creatives and landing-page art in the sizes each channel needs.",
    deliverables: ["Campaign key visual", "Ad creatives in channel sizes", "Email and landing-page art"],
    image: null,
  },
  {
    id: "social",
    scene: 34,
    title: "Social media content",
    summary: "A consistent set of post, story and cover designs, with a template system for the weeks after launch.",
    deliverables: ["Post and story designs", "Template system", "Caption guidance"],
    image: null,
  },
  {
    id: "video",
    scene: 34,
    title: "Short-form video production",
    summary: "Short product and brand films cut for vertical and horizontal formats.",
    deliverables: ["Storyboard", "Edit and motion graphics", "Vertical and horizontal cuts"],
    image: "svc-film-set",
  },
  {
    id: "products",
    scene: 34,
    title: "Digital creative products",
    summary: "Templates, asset packs and prompt packs you can use on your own.",
    deliverables: ["Website templates", "Design asset packs", "Prompt packs"],
    image: null,
  },
];

export const PROCESS = [
  { step: "Discover", text: "We learn the business, the audience and what the project has to achieve." },
  { step: "Strategize", text: "We agree the message, the structure and what will be made." },
  { step: "Design", text: "We design the identity, the pages and the visuals, and refine them with you." },
  { step: "Develop", text: "We build, test on real devices and prepare everything for launch." },
  { step: "Deliver", text: "We launch, hand over the files and show you how to keep it running." },
] as const;

/** Options for the project enquiry form. */
export const INQUIRY_SERVICES = [
  "Website design & development",
  "Brand identity",
  "Product photography",
  "AI-powered creative production",
  "Marketing visuals",
  "Social media content",
  "Short-form video",
  "Digital products",
  "Not sure yet",
] as const;
export const INQUIRY_BUDGETS = ["Under $1,000", "$1,000 – $3,000", "$3,000 – $7,500", "$7,500 – $15,000", "Over $15,000", "Not sure yet"] as const;
export const INQUIRY_TIMELINES = ["As soon as possible", "Within 1 month", "1 – 3 months", "3+ months", "Flexible"] as const;
