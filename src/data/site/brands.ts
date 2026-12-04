import type { AssetId } from "./assets";

/**
 * The eight portfolio brands. Every one is a fictional concept project created by Alderwell
 * Creative to show range across industries — none is a paying client, and no results, reviews or
 * metrics are claimed for them. Each brand keeps its own palette and typography; the Alderwell
 * neon palette is never applied to them.
 */
export type IndustryId = "beauty" | "food" | "fashion" | "electronics" | "property" | "fitness" | "watches" | "saas";

export const INDUSTRIES: { id: IndustryId; label: string }[] = [
  { id: "beauty", label: "Beauty" },
  { id: "food", label: "Restaurants" },
  { id: "fashion", label: "Fashion" },
  { id: "electronics", label: "Electronics" },
  { id: "property", label: "Real estate" },
  { id: "fitness", label: "Fitness" },
  { id: "watches", label: "Watches" },
  { id: "saas", label: "SaaS" },
];

/** Which display face a brand uses. All three are already loaded by the root layout. */
export type BrandFace = "serif" | "condensed" | "grotesk" | "sans";

export type Brand = {
  slug: string;
  name: string;
  /** Scene number in the 37-scene script (17–24). */
  scene: number;
  industry: IndustryId;
  discipline: string;
  /** One line under the name. */
  line: string;
  overview: string;
  concept: string;
  identity: string;
  website: string;
  palette: { name: string; hex: string }[];
  face: BrandFace;
  typeNote: string;
  /** Plate colours on Alderwell pages (the brand's own, not Alderwell's). */
  theme: { bg: string; ink: string; accent: string; soft: string };
  /** Approved photography. Empty when the brand's images are still in review. */
  images: AssetId[];
  /** Drawn-in-code stand-in used while approved photography is missing. */
  fallback: "clarity" | null;
  deliverables: string[];
  demo: { title: string; features: string[] };
};

export const BRANDS: Brand[] = [
  {
    slug: "velmora-skin",
    name: "VELMORA Skin",
    scene: 17,
    industry: "beauty",
    discipline: "Luxury skincare & beauty",
    line: "Quiet luxury for a skincare line built on botanicals.",
    overview:
      "VELMORA Skin is a concept skincare house: a short range of serums and creams in frosted sage glass. The brief we set ourselves was to make a small range feel considered rather than sparse.",
    concept:
      "Stone, water and morning light. Every image places the product on travertine with real foliage and a single hard shadow, so the range reads as calm, natural and expensive without saying so.",
    identity:
      "A wide-set serif wordmark, a palette taken from the bottle itself, and generous white space. Gold appears only where the packaging has it: the collar and the lid.",
    website:
      "A storefront that lets shoppers browse by routine step or skin concern, open any product for sizes and ingredients, and build a bag. The demo is a working front end; checkout is intentionally not connected.",
    palette: [
      { name: "Sage glass", hex: "#8FA58A" },
      { name: "Moss", hex: "#2E3B2F" },
      { name: "Travertine", hex: "#E9DFD0" },
      { name: "Ivory", hex: "#F7F2EA" },
      { name: "Brass", hex: "#B08D57" },
    ],
    face: "serif",
    typeNote: "Display serif for names and headlines, a quiet sans for everything functional.",
    theme: { bg: "#EFE8DC", ink: "#232B23", accent: "#4F6B4C", soft: "#DDD3C2" },
    images: ["velmora-01", "velmora-02", "velmora-03", "velmora-04", "velmora-05"],
    fallback: null,
    deliverables: ["Brand identity", "Packaging direction", "Product photography", "Campaign imagery", "E-commerce website"],
    demo: { title: "Skincare storefront", features: ["Browse by routine step and concern", "Product detail with size selection", "Working shopping bag"] },
  },
  {
    slug: "ember-oak",
    name: "Ember & Oak",
    scene: 18,
    industry: "food",
    discipline: "American restaurant & food photography",
    line: "Wood-fired American cooking, photographed the way it tastes.",
    overview:
      "Ember & Oak is a concept neighbourhood restaurant built around a wood-fired grill. The project covers the identity, the food photography and a website whose only job is to fill tables.",
    concept:
      "Firelight. Food is shot low and close in the warm light of the room it is served in, with the grill, the chef's hands and the people at the table all part of the story.",
    identity:
      "An oak-leaf mark, a condensed poster face for the menu, and a palette of char, ember and cream that carries from the takeaway bag to the website.",
    website:
      "A menu you can filter by course, a gallery of the room and the food, and a reservation enquiry form. In the demo the form validates but sends nothing.",
    palette: [
      { name: "Char", hex: "#1A1210" },
      { name: "Ember", hex: "#D9591C" },
      { name: "Oak", hex: "#8A5A3B" },
      { name: "Cream", hex: "#F3E7D3" },
      { name: "Brass", hex: "#C9A15A" },
    ],
    face: "condensed",
    typeNote: "Condensed capitals for the menu and headlines, a warm sans for descriptions.",
    theme: { bg: "#1A1210", ink: "#F3E7D3", accent: "#E8672A", soft: "#2A1D18" },
    images: ["ember-oak-01", "ember-oak-02", "ember-oak-03", "ember-oak-04", "ember-oak-05", "ember-oak-06", "ember-oak-07"],
    fallback: null,
    deliverables: ["Brand identity", "Menu design", "Food & interior photography", "Packaging", "Restaurant website"],
    demo: { title: "Restaurant website", features: ["Menu filtered by course", "Food and interior gallery", "Reservation enquiry form"] },
  },
  {
    slug: "northvale",
    name: "NORTHVALE",
    scene: 19,
    industry: "fashion",
    discipline: "Fashion & editorial campaigns",
    line: "Monochrome essentials, shot against raw concrete.",
    overview:
      "NORTHVALE is a concept menswear label: heavyweight basics in black, bone and stone. The campaign had to make a short range of basics feel like a point of view.",
    concept:
      "Brutalist architecture as the studio. Hard daylight, long shadows and unposed movement keep attention on cut and weight instead of logos.",
    identity:
      "An all-caps wordmark with wide tracking, a strict greyscale palette and a grid borrowed from architectural drawings.",
    website:
      "A lookbook-led shop: filter the collection, open a piece, choose a size and add it to the bag. The bag works; payment is not connected in the demo.",
    palette: [
      { name: "Ink", hex: "#0E0E0E" },
      { name: "Graphite", hex: "#3B3A38" },
      { name: "Stone", hex: "#8C877E" },
      { name: "Concrete", hex: "#CFCBC4" },
      { name: "Bone", hex: "#EFECE6" },
    ],
    face: "sans",
    typeNote: "One sans family: wide-tracked capitals for the brand, regular weight for everything else.",
    theme: { bg: "#DAD6CF", ink: "#0E0E0E", accent: "#0E0E0E", soft: "#C9C4BB" },
    images: ["northvale-01", "northvale-02", "northvale-03", "northvale-04", "northvale-05", "northvale-06"],
    fallback: null,
    deliverables: ["Brand identity", "Campaign art direction", "Editorial photography", "Lookbook", "E-commerce website"],
    demo: { title: "Fashion store", features: ["Collection filters", "Product pages with size selection", "Working shopping bag"] },
  },
  {
    slug: "axent-audio",
    name: "AXENT Audio",
    scene: 20,
    industry: "electronics",
    discipline: "Consumer electronics & product launch",
    line: "A launch campaign for matte-black studio headphones.",
    overview:
      "AXENT Audio is a concept headphone brand. The work is a launch kit for one product: hero renders, packaging, lifestyle scenes and a product page that explains the hardware clearly.",
    concept:
      "Black on black, lit by a single orange source. The product is always the darkest thing in frame, so the one accent colour does all the talking.",
    identity:
      "A sharp geometric A, a technical grotesk for specifications, and exactly one accent colour used on the product, the box and every call to action.",
    website:
      "A product page with a finish selector, a specification table you can switch between sections, and a clear comparison of what is in the box.",
    palette: [
      { name: "Carbon", hex: "#0B0B0C" },
      { name: "Graphite", hex: "#1C1C1F" },
      { name: "Signal orange", hex: "#FF6A1A" },
      { name: "Ash", hex: "#A7A7AD" },
      { name: "White", hex: "#F5F5F5" },
    ],
    face: "grotesk",
    typeNote: "A geometric grotesk throughout; numerals set large for specifications.",
    theme: { bg: "#0B0B0C", ink: "#F5F5F5", accent: "#FF6A1A", soft: "#1C1C1F" },
    images: ["axent-01", "axent-02", "axent-03", "axent-04", "axent-05", "axent-06"],
    fallback: null,
    deliverables: ["Brand identity", "Packaging", "Product visualisation", "Launch campaign", "Product website"],
    demo: { title: "Product launch page", features: ["Finish and bundle selector", "Tabbed specifications", "What's in the box"] },
  },
  {
    slug: "westhaven-estates",
    name: "Westhaven Estates",
    scene: 21,
    industry: "property",
    discipline: "Luxury property & architecture",
    line: "Architectural photography for homes sold at golden hour.",
    overview:
      "Westhaven Estates is a concept brokerage for hillside homes. The project pairs architectural photography with a listings site designed to get a serious buyer to enquire.",
    concept:
      "Every home at the same hour. Exteriors, interiors and aerials are all shot in the last light of the day so a set of very different houses still reads as one portfolio.",
    identity:
      "A mountain-line mark and a classical serif wordmark set on limestone, with bronze used for small details only.",
    website:
      "Listings you can filter by bedrooms and price, a gallery for each home, and an enquiry form. In the demo the form validates but sends nothing.",
    palette: [
      { name: "Dusk", hex: "#14202B" },
      { name: "Olive", hex: "#5B6650" },
      { name: "Bronze", hex: "#A9793F" },
      { name: "Sand", hex: "#E8DCC8" },
      { name: "Limestone", hex: "#F6F1E8" },
    ],
    face: "serif",
    typeNote: "A classical serif for addresses and headlines, a clean sans for facts and figures.",
    theme: { bg: "#14202B", ink: "#F6F1E8", accent: "#D2A368", soft: "#1E2D3A" },
    images: ["westhaven-01", "westhaven-02", "westhaven-03", "westhaven-04", "westhaven-05"],
    fallback: null,
    deliverables: ["Brand identity", "Architectural photography", "Aerial imagery", "Listing templates", "Property website"],
    demo: { title: "Property listings site", features: ["Listings filtered by bedrooms and price", "Photo gallery per home", "Viewing enquiry form"] },
  },
  {
    slug: "forge-athletics",
    name: "FORGE Athletics",
    scene: 22,
    industry: "fitness",
    discipline: "Athletic campaigns & fitness branding",
    line: "A training brand built on volt green and hard numbers.",
    overview:
      "FORGE Athletics is a concept training club and equipment line: a campaign, a kit range and a club website for people who train with numbers.",
    concept:
      "Effort you can count. Sets, reps and seconds become the graphic language, set in heavy condensed capitals against carbon black with one volt accent.",
    identity:
      "A slanted F mark, condensed capitals and diagonal cuts at one fixed angle across every surface. Kit is made in olive drab; volt is kept for signals — timers, counters and calls to action.",
    website:
      "Training programmes you can filter by goal, a weekly session plan and a kit showcase. The demo runs on sample content.",
    palette: [
      { name: "Carbon", hex: "#101211" },
      { name: "Iron", hex: "#2A2E2C" },
      { name: "Steel", hex: "#8A8F8C" },
      { name: "Olive drab", hex: "#4E5A34" },
      { name: "Volt", hex: "#C6FF1A" },
      { name: "Chalk", hex: "#F2F4F1" },
    ],
    face: "condensed",
    typeNote: "Heavy condensed capitals for everything loud, a neutral sans for coaching notes.",
    theme: { bg: "#101211", ink: "#F2F4F1", accent: "#C6FF1A", soft: "#1B1F1D" },
    images: ["forge-02", "forge-01", "forge-03", "forge-04", "forge-05"],
    fallback: null,
    deliverables: ["Brand identity", "Campaign art direction", "Kit & equipment graphics", "Training content", "Club website"],
    demo: { title: "Training club site", features: ["Programmes filtered by goal", "Weekly session plan", "Kit showcase"] },
  },
  {
    slug: "aurevant",
    name: "AUREVANT",
    scene: 23,
    industry: "watches",
    discipline: "Luxury watches & product advertising",
    line: "Black dials, gold cases and nothing else.",
    overview:
      "AUREVANT is a concept watch house with one idea: black dials, gold cases and nothing else. The project covers the identity, the product photography and a collection website.",
    concept:
      "A single light on a single object. Advertising for the range uses one watch, one reflection and a line of copy, with the rest left dark.",
    identity:
      "A fine serif wordmark with wide letterspacing, an A monogram with a peaked apex, and two colours: onyx and gold.",
    website:
      "A collection you can browse by model, a detail view for each reference, and a section on how the watches are made. The demo runs on sample content.",
    palette: [
      { name: "Onyx", hex: "#0A0908" },
      { name: "Bronze black", hex: "#1D1810" },
      { name: "Gold", hex: "#C8A24B" },
      { name: "Champagne", hex: "#E9D9A8" },
      { name: "Ivory", hex: "#F5F0E4" },
    ],
    face: "serif",
    typeNote: "A display serif in wide-tracked capitals, with small sans captions.",
    theme: { bg: "#0A0908", ink: "#F5F0E4", accent: "#C8A24B", soft: "#17130D" },
    images: ["aurevant-01", "aurevant-02", "aurevant-03", "aurevant-04"],
    fallback: null,
    deliverables: ["Brand identity", "Advertising concepts", "Product art direction", "Packaging", "Collection website"],
    demo: { title: "Watch collection site", features: ["Collection by model", "Reference detail view", "Craftsmanship story"] },
  },
  {
    slug: "clarityos",
    name: "ClarityOS",
    scene: 24,
    industry: "saas",
    discipline: "SaaS branding & interface design",
    line: "A calm interface for a project tool that could have been noisy.",
    overview:
      "ClarityOS is a concept work-management product. The project covers the brand and the interface system; the interface is shown here as live HTML rather than screenshots.",
    concept:
      "One blue, plenty of white. Hierarchy comes from spacing and weight, so a screen full of numbers still feels quiet.",
    identity:
      "A rounded C mark, a single interface blue with a mint for positive states, and a type scale tuned for dense tables.",
    website:
      "An interactive dashboard: switch date ranges, filter the task list and change task status. Every figure in the demo is sample data.",
    palette: [
      { name: "Signal blue", hex: "#2057F5" },
      { name: "Midnight", hex: "#0F1B3D" },
      { name: "Mint", hex: "#19C29A" },
      { name: "Mist", hex: "#DCE5F7" },
      { name: "Cloud", hex: "#F4F7FD" },
    ],
    face: "sans",
    typeNote: "One sans family with tabular numerals for data.",
    theme: { bg: "#F4F7FD", ink: "#0F1B3D", accent: "#2057F5", soft: "#DCE5F7" },
    images: [],
    fallback: "clarity",
    deliverables: ["Brand identity", "Interface design system", "Dashboard design", "Marketing site direction", "Interactive prototype"],
    demo: { title: "Interactive dashboard", features: ["Switchable date ranges", "Filterable task list", "Editable task status"] },
  },
];

export const getBrand = (slug: string) => BRANDS.find((b) => b.slug === slug);
export const industryLabel = (id: IndustryId) => INDUSTRIES.find((i) => i.id === id)?.label ?? id;

export const FACE_VAR: Record<BrandFace, string> = {
  serif: "var(--font-serif-display), Georgia, serif",
  condensed: "var(--font-condensed), 'Arial Narrow', sans-serif",
  grotesk: "var(--font-grotesk), var(--font-inter), system-ui, sans-serif",
  sans: "var(--font-inter), system-ui, sans-serif",
};
