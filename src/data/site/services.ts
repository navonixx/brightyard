import type { AssetId } from "./assets";

/**
 * The six service lines, each with its own page at /services/<slug>. Copy states what is delivered
 * and how; it makes no claims about results, clients or years of experience.
 */
export type ServiceSlug = "web-development" | "app-development" | "branding" | "ad-creatives" | "ai-chatbots" | "photo-video";

export type Service = {
  slug: ServiceSlug;
  /** Exactly the matching option in INQUIRY_SERVICES, so "Enquire" links prefill the form. */
  title: string;
  /** Two or three words for cards and menus. */
  short: string;
  /** One sentence for cards. */
  line: string;
  summary: string;
  image: AssetId;
  /** What the client receives. */
  deliverables: string[];
  /** Typical project types, shown as chips. */
  examples: string[];
  /** How this service runs, in 3–4 plain steps. */
  steps: { title: string; text: string }[];
  faqs: { q: string; a: string }[];
};

export const SERVICES: Service[] = [
  {
    slug: "web-development",
    title: "Website design & development",
    short: "Websites",
    line: "Fast, responsive websites that explain what you do and turn visitors into enquiries.",
    summary:
      "We plan, design and build websites around one job: making it easy for a visitor to understand your business and take the next step, whether that is booking, buying or getting in touch.",
    image: "svc-web-desk",
    deliverables: ["Sitemap and wireframes", "Visual design for phone, tablet and desktop", "Front-end build in Next.js", "Content management set-up", "SEO basics: titles, metadata, sitemap", "Launch, hosting set-up and handover"],
    examples: ["Business websites", "Landing pages", "E-commerce stores", "Portfolios", "Booking sites", "Website redesigns"],
    steps: [
      { title: "Plan", text: "We agree the goal of the site, the pages it needs and the content each one carries." },
      { title: "Design", text: "You review designs for phone and desktop, and we refine them together." },
      { title: "Build", text: "We build, connect forms and content, and test on real browsers and devices." },
      { title: "Launch", text: "We put the site live, hand over access and show you how to update it." },
    ],
    faqs: [
      { q: "Can you redesign my existing website?", a: "Yes. We review what you have, keep what works, and rebuild the rest. Your domain and content can move across." },
      { q: "Will I be able to edit the site myself?", a: "Yes. We set up a simple way to change text, images and products, and walk you through it at handover." },
      { q: "Do you handle hosting and domains?", a: "We set up hosting on a modern platform and connect your domain. The accounts are in your name, so you always own them." },
    ],
  },
  {
    slug: "app-development",
    title: "App development",
    short: "Apps",
    line: "Web and mobile apps with clean interfaces, from first prototype to launch.",
    summary:
      "We design and build web apps, customer portals and mobile apps: the screens, the logic behind them and the admin tools your team uses every day.",
    image: "svc-code-ui",
    deliverables: ["Product scoping and user flows", "Clickable prototype", "Interface design", "Web app or cross-platform mobile build", "Admin dashboard", "Testing, release and handover"],
    examples: ["Customer portals", "Booking & scheduling apps", "Internal dashboards", "MVPs for startups", "Mobile companion apps", "SaaS products"],
    steps: [
      { title: "Scope", text: "We map the users, the key tasks and what the first version must do — and what can wait." },
      { title: "Prototype", text: "You click through the main screens before any code is written." },
      { title: "Build", text: "We build in short rounds and show you working software at every step." },
      { title: "Release", text: "We test, publish and hand over the code, documentation and access." },
    ],
    faqs: [
      { q: "Web app or mobile app — which do I need?", a: "Most businesses start with a web app that works on every device. We recommend a mobile app when you need offline use, notifications or app-store presence." },
      { q: "Who owns the code?", a: "You do. The code, the repository and every account are handed over at the end of the project." },
      { q: "Can you start from my idea, without designs?", a: "Yes. Scoping and a clickable prototype are the first steps, so you see the product before it is built." },
    ],
  },
  {
    slug: "branding",
    title: "Logo & brand identity",
    short: "Branding",
    line: "Logos, colours, type and guidelines that make a business instantly recognisable.",
    summary:
      "We create the mark, the palette, the typography and the rules for using them, delivered as a brand kit your team and partners can follow.",
    image: "anat-kit",
    deliverables: ["Logo and mark in every format", "Colour palette", "Typography system", "Brand guidelines (PDF)", "Social profile and favicon set", "Business card and stationery files"],
    examples: ["New logos", "Rebrands", "Brand guidelines", "Packaging direction", "Social brand kits", "Pitch-deck styling"],
    steps: [
      { title: "Discover", text: "We learn the business, the audience and the personality the brand should carry." },
      { title: "Explore", text: "You see a small set of distinct directions, each with reasoning." },
      { title: "Refine", text: "We develop the chosen direction into a complete identity." },
      { title: "Deliver", text: "You receive the brand kit: every logo file, colour, font and the guidelines." },
    ],
    faqs: [
      { q: "What files will I get?", a: "Vector and image files of every logo version (SVG, PDF, PNG), colour codes for print and screen, font details and a guidelines PDF." },
      { q: "How many logo options do you show?", a: "We present a small number of considered directions rather than dozens of quick sketches, then refine the one you choose." },
      { q: "Can you refresh my current logo instead of replacing it?", a: "Yes. A refresh keeps the recognition you have built while fixing what holds the logo back." },
    ],
  },
  {
    slug: "ad-creatives",
    title: "Ad creatives & social content",
    short: "Ad creatives",
    line: "Scroll-stopping ads and social posts in every size each channel needs.",
    summary:
      "We design campaign visuals, ad sets and social content that stay on-brand across Meta, Google, TikTok and LinkedIn, with templates your team can reuse.",
    image: "anat-elements",
    deliverables: ["Campaign key visual", "Ad sets in every channel size", "Social post and story designs", "Carousel and cover templates", "Email and landing-page artwork", "Caption guidance"],
    examples: ["Meta & Instagram ads", "Google display ads", "TikTok & Reels covers", "Product launch campaigns", "Monthly social content", "Promotional banners"],
    steps: [
      { title: "Brief", text: "We agree the offer, the audience and the channels the campaign runs on." },
      { title: "Concept", text: "You review a key visual and the message before we roll it out." },
      { title: "Produce", text: "We adapt the concept into every size and format the channels need." },
      { title: "Hand over", text: "You receive ready-to-upload files plus editable templates." },
    ],
    faqs: [
      { q: "Do you run the ads as well?", a: "We focus on creating the ads. We can prepare everything your ad manager or agency needs to launch them." },
      { q: "Which sizes do you deliver?", a: "Every size the chosen channels require — square, portrait, story and landscape — named and organised for upload." },
      { q: "Can we get content every month?", a: "Yes. Monthly content packs are available once the brand style is set." },
    ],
  },
  {
    slug: "ai-chatbots",
    title: "AI chatbots",
    short: "AI chatbots",
    line: "A chatbot trained on your business that answers customers day and night.",
    summary:
      "We build AI assistants for your website and channels that answer questions from your own content, capture leads and hand complex conversations to your team.",
    image: "cin-floating-panels",
    deliverables: ["Knowledge set-up from your website, FAQs and documents", "Chat widget styled to your brand", "Lead capture and handoff to email or CRM", "Guardrails: topics it will and will not answer", "Conversation reports", "Training for your team"],
    examples: ["Website support bots", "Lead qualification", "Booking assistants", "Product finders", "Internal help desks", "FAQ assistants"],
    steps: [
      { title: "Map", text: "We collect your content and agree what the bot should answer and when it hands over to a person." },
      { title: "Build", text: "We set up the assistant, its knowledge and its look on your site." },
      { title: "Test", text: "We test it against real customer questions and tune its answers." },
      { title: "Launch", text: "We go live, review conversations and improve it in the first weeks." },
    ],
    faqs: [
      { q: "Will the chatbot make things up?", a: "It is set up to answer only from your approved content, and to hand over to your team when it is not sure." },
      { q: "Where can the chatbot live?", a: "On your website first. It can also connect to channels such as WhatsApp or Messenger where the platform allows it." },
      { q: "Can it collect leads?", a: "Yes. It can ask for a name and email, record what the visitor needs and send it to your inbox or CRM." },
    ],
  },
  {
    slug: "photo-video",
    title: "AI photos & videos",
    short: "AI photo & video",
    line: "Product photos and short videos generated with AI — no studio shoot needed.",
    summary:
      "We create product images, lifestyle scenes and short videos with AI, based on your product photos and brand. Every image and clip is checked and refined by hand before delivery — no studio, crew or shipping samples.",
    image: "velmora-04",
    deliverables: ["Creative direction and mood board", "AI product photos on any background", "Lifestyle and seasonal scene variations", "Short AI videos for ads and social", "Vertical, square and horizontal formats", "Hand-checked, retouched final files"],
    examples: ["E-commerce product images", "Lifestyle scenes", "Ad visuals", "Reels & TikTok videos", "Website hero videos", "Seasonal campaigns"],
    steps: [
      { title: "Brief", text: "You send a few photos of your product, your logo and colours, and where the visuals will be used." },
      { title: "Generate", text: "We create image and video options with AI tools, directed to match your brand." },
      { title: "Refine", text: "We fix details, keep the product consistent across every frame and retouch the finals." },
      { title: "Deliver", text: "You receive files sized and named for each channel, ready to upload." },
    ],
    faqs: [
      { q: "Do you shoot with a camera?", a: "No. Everything is generated with AI from your product photos and brand guidelines, then checked and refined by hand." },
      { q: "What do you need from me?", a: "A few clear photos of your product from different angles, your logo and colours, and where the images or videos will be used." },
      { q: "Will the product look exactly like mine?", a: "We check every frame against your product and correct shape, label and colour details. If a detail can’t be matched reliably, we tell you before delivery." },
      { q: "Which video formats do you deliver?", a: "Vertical (9:16) for Reels, TikTok and Shorts, square for feeds, and horizontal (16:9) for websites and YouTube. Some platforms ask you to label AI-made content — we tell you where." },
    ],
  },
];

export const serviceBySlug = (slug: string) => SERVICES.find((s) => s.slug === slug);

export const PROCESS = [
  { step: "Discover", text: "We learn the business, the audience and what the project has to achieve." },
  { step: "Strategize", text: "We agree the message, the structure and what will be made." },
  { step: "Design", text: "We design the identity, the pages and the visuals, and refine them with you." },
  { step: "Develop", text: "We build, test on real devices and prepare everything for launch." },
  { step: "Deliver", text: "We launch, hand over the files and show you how to keep it running." },
] as const;

/** Options for the project enquiry form. The first six match the service titles above. */
export const INQUIRY_SERVICES = [
  "Website design & development",
  "App development",
  "Logo & brand identity",
  "Ad creatives & social content",
  "AI chatbots",
  "AI photos & videos",
  "Templates & digital products",
  "Not sure yet",
] as const;
export const INQUIRY_BUDGETS = ["Under $1,000", "$1,000 – $3,000", "$3,000 – $7,500", "$7,500 – $15,000", "Over $15,000", "Not sure yet"] as const;
export const INQUIRY_TIMELINES = ["As soon as possible", "Within 1 month", "1 – 3 months", "3+ months", "Flexible"] as const;
