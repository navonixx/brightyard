import type { Chapter, ChapterId, Scene } from "@/types/scene";

/**
 * Central scene registry: the 37 scenes of production/SCENE_SCRIPT.md, in order, with the decision
 * taken for each one. Components read their copy and assets from here; the implementation matrix
 * in production/SCENE_IMPLEMENTATION_MATRIX.md is generated from this file (npm run docs:scenes).
 */
export const CHAPTERS: Chapter[] = [
  { id: "opening", number: 1, title: "The Opening", anchor: "opening", scenes: [1, 4] },
  { id: "hero", number: 2, title: "Cinematic Hero", anchor: "hero", scenes: [5, 8] },
  { id: "journey", number: 3, title: "Portal Journey", anchor: "journey", scenes: [9, 12] },
  { id: "anatomy", number: 4, title: "Brand Anatomy", anchor: "anatomy", scenes: [13, 16] },
  { id: "portfolio", number: 5, title: "Industry Portfolio", anchor: "portfolio", scenes: [17, 24] },
  { id: "assembly", number: 6, title: "Website Assembly", anchor: "assembly", scenes: [25, 28] },
  { id: "shop", number: 7, title: "Digital Shop", anchor: "shop", scenes: [29, 31] },
  { id: "services", number: 8, title: "Creative Services", anchor: "services", scenes: [32, 35] },
  { id: "closing", number: 9, title: "Final Call", anchor: "start", scenes: [36, 37] },
];

/** Values shared by every scene of a chapter; each scene overrides what differs. */
type Base = Omit<Scene, "id" | "chapter" | "name" | "objective" | "text" | "assets" | "slot" | "component">;

const AGENCY_LIGHT = "Magenta key from the left, cyan rim from the right, on the #080619 background.";
const REVEAL: Base["motion"] = {
  entry: "Fade and 32px rise as the block crosses 80% of the viewport.",
  main: "None — the block rests once revealed.",
  exit: "Leaves with the normal page scroll.",
};
const A11Y = "Semantic section with a heading; copy is live HTML; decorative images have empty alt; visible focus on every control.";
const PERF = "Lazy image with reserved dimensions; transform/opacity only; GSAP loaded after hydration.";

const base = (over: Partial<Base>): Base => ({
  fallback: "none",
  background: "Site background #080619.",
  foreground: "Headline and supporting copy.",
  camera: "Flat, eye level.",
  lighting: AGENCY_LIGHT,
  motion: REVEAL,
  scroll: "Normal document flow; reveal triggers at 80% of the viewport, once.",
  desktop: "12-column layout inside a 1440px shell with 64px gutters.",
  tablet: "Same layout with columns collapsed to two.",
  mobile: "Single column, 20px gutters, no pinning, simplified transforms.",
  reducedMotion: "No animation: the final state is rendered immediately.",
  loading: "lazy",
  performance: PERF,
  accessibility: A11Y,
  ...over,
});

const OPENING = base({
  background: "Near-black stage inside the hero. The site header stays visible and usable above it.",
  foreground: "A centred caption line and the light source.",
  camera: "Centred, eye level, slow push-in.",
  motion: { entry: "CSS keyframes on page load.", main: "Timed sequence, 3.4 seconds in total.", exit: "Cross-fades into the next beat." },
  scroll: "Time-based, not scroll-based. Scrolling or pressing Skip ends it at once. Shown once per browser session.",
  desktop: "Full-viewport stage.",
  tablet: "Full-viewport stage.",
  mobile: "Full-viewport stage with smaller light source; same timing.",
  reducedMotion: "The sequence is skipped entirely: the hero with the logo is shown as a static brand reveal.",
  loading: "critical",
  performance: "Pure CSS animation of opacity and transform; one image (the energy swirl) at high priority; the hero underneath is already rendered so LCP is not delayed.",
  accessibility: "The overlay is aria-hidden and does not capture pointer or keyboard input, so navigation and both hero buttons work from the first frame. A real Skip intro button is provided.",
});

const HERO = base({
  camera: "Eye level; layers drift at different rates as the page scrolls.",
  loading: "high",
});

const JOURNEY = base({
  background: "Sticky full-viewport stage on the site background.",
  camera: "Forward dolly: layers scale toward the viewer as the page scrolls.",
  motion: {
    entry: "Scroll-scrubbed: the previous layer scales up and fades.",
    main: "Scale and opacity tied to scroll progress through a 300vh track (CSS sticky, no scroll hijack).",
    exit: "Scales past the camera and fades into the next layer.",
  },
  scroll: "CSS position: sticky inside a 300vh section, scrubbed by GSAP ScrollTrigger. Native scrolling throughout; a Skip link jumps past the sequence.",
  desktop: "Sticky scrubbed sequence (viewport ≥ 900px).",
  tablet: "Sticky scrubbed sequence at ≥ 900px, otherwise the stacked mobile version.",
  mobile: "No sticky stage: each beat is a normal block with a simple reveal, and the gallery is a swipeable row.",
  reducedMotion: "No sticky stage and no scaling: the beats are stacked as static blocks.",
  performance: "Three image layers, transform/opacity only, will-change limited to the active stage; the ScrollTrigger is killed on unmount.",
});

const ANATOMY = base({
  foreground: "Live HTML specimens: swatches, type samples, interface parts.",
  camera: "Flat, top-down, like a brand board on a table.",
  accessibility: "All specimens are real text and real colour values; swatches are a list with names and hex codes; no essential content is an image.",
});

const PORTFOLIO = base({
  background: "The concept brand's own background colour — never the Alderwell palette.",
  foreground: "Brand name in the brand's own typeface, the Concept Project label, one line, two links, brand photography.",
  camera: "Eye level; the lead image drifts slightly slower than the page.",
  lighting: "Natural light, as photographed for each brand.",
  motion: { entry: "The image is unmasked with a clip-path wipe; text rises in.", main: "Lead image parallax of ±6% on scroll.", exit: "Leaves with the normal page scroll." },
  desktop: "Two columns, alternating image side from plate to plate.",
  tablet: "Two columns with a narrower text column.",
  mobile: "Image above text, full-width, no parallax.",
  accessibility: "Each plate is an article with an h3; the Concept Project label is text; links name the brand; photography has descriptive alt text.",
});

const ASSEMBLY = base({
  foreground: "A code editor and a browser preview, both real HTML.",
  camera: "Flat, three-quarter product view on wide screens.",
  motion: {
    entry: "Scroll-scrubbed on wide screens; plays once on small screens.",
    main: "Code lines appear in step with the interface parts they describe.",
    exit: "Holds the finished state.",
  },
  accessibility: "The code is real text in a pre/code block; the preview is real markup; the viewport switcher is a group of buttons with pressed state.",
});

const SHOP = base({
  foreground: "Product covers drawn in CSS, with category filters and an Add to cart control.",
  fallback: "css",
  accessibility: "Listings are labelled Sample; cart changes are announced through a live region; checkout is disabled with an explanation.",
});

const SERVICES = base({
  foreground: "Service descriptions with studio photography.",
  camera: "Eye level, studio.",
});

const CLOSING = base({
  camera: "Centred, slow pull-back.",
  motion: { entry: "Brand colours converge toward the centre.", main: "The logo resolves and the headline rises in.", exit: "Rests on the footer." },
});

const BASES: Record<ChapterId, Base> = { opening: OPENING, hero: HERO, journey: JOURNEY, anatomy: ANATOMY, portfolio: PORTFOLIO, assembly: ASSEMBLY, shop: SHOP, services: SERVICES, closing: CLOSING };

type Entry = Pick<Scene, "id" | "chapter" | "name" | "objective" | "text" | "assets" | "slot" | "component"> & Partial<Base>;

const LOGO_BLOCK = "Candidate shows a pointed triangular A, not the original Orbit-A.";

const ENTRIES: Entry[] = [
  // Chapter 01 — The Opening
  { id: 1, chapter: "opening", name: "Darkness", objective: "Begin in darkness and set the tone before anything appears.", text: { headline: "Every great idea starts somewhere." }, assets: [], slot: { ref: "phase 02 / slot 01", decision: "replaced", note: "The white spark image is replaced by a CSS light so the first frame needs no download." }, fallback: "css", component: "chapters/opening.tsx" },
  { id: 2, chapter: "opening", name: "The Spark", objective: "A single magenta point of light appears at the centre.", text: { headline: "One spark." }, assets: [], slot: { ref: "phase 02 / slot 05", decision: "replaced", note: "Drawn as a CSS radial light so it can scale smoothly." }, fallback: "css", component: "chapters/opening.tsx" },
  { id: 3, chapter: "opening", name: "Energy Formation", objective: "The spark grows into pink, purple, blue and cyan energy.", text: { headline: "Ideas become energy." }, assets: ["cin-energy-swirl"], slot: { ref: "phase 02 / slot 03", decision: "used" }, component: "chapters/opening.tsx" },
  { id: 4, chapter: "opening", name: "Identity Formation", objective: "The energy resolves into the original Alderwell Orbit-A.", text: { headline: "Alderwell Creative" }, assets: ["brand-roundel"], slot: { ref: "phase 01 / slot 01", decision: "used", note: "Uses the roundel reference (slot 02 of the same phase), which holds the exact mark." }, component: "chapters/opening.tsx" },

  // Chapter 02 — Cinematic Hero
  { id: 5, chapter: "hero", name: "Brand Arrival", objective: "Introduce Alderwell Creative with the logo and the main headline.", text: { headline: "Creativity, Engineered to Move Brands Forward.", support: "We create digital experiences, compelling visuals and modern websites that help ambitious businesses stand out." }, assets: ["cin-logo-hero", "cin-energy-horizon", "velmora-01", "ember-oak-01", "northvale-01", "axent-01", "westhaven-01", "forge-02", "aurevant-01"], slot: { ref: "phase 03 / slot 01 + phase 02 / slot 08", decision: "used", note: "Headline follows the master prompt; the script line “Creative work that moves brands forward.” is the same idea. Hero redesigned with handoff v2: energy horizon (02_08) blended over the Orbit-A, the eight concept brands orbiting the mark, services ticker." }, loading: "critical", foreground: "H1 (line-by-line mask reveal), supporting copy, two calls to action, the Orbit-A on its reflective floor, an orbit of the eight concept brands, a services ticker.", motion: { entry: "Headline lines rise out of their masks as the opening clears; cards fade in.", main: "Pointer parallax on three depths; the brand orbit turns once every 64 s and pauses off screen.", exit: "Wide screens: a 175vh sticky track where the camera pushes into the mark and the orbit scatters (GSAP scrub). Elsewhere: normal scroll." }, component: "chapters/hero.tsx" },
  { id: 6, chapter: "hero", name: "Brand Promise", objective: "State what the agency does in three words.", text: { headline: "Design. Build. Create.", support: "Three disciplines under one roof, so the brand, the website and the images that fill it are made to fit each other." }, assets: ["cin-energy-trail"], slot: { ref: "phase 03 / slot 02", decision: "blocked", note: LOGO_BLOCK }, motion: { entry: "Each word fills with light as it is scrolled into view.", main: "The energy trail behind the words drifts sideways with scroll.", exit: "Leaves with the normal page scroll." }, component: "chapters/promise.tsx" },
  { id: 7, chapter: "hero", name: "Exploration", objective: "Give a first look at the work through layered imagery.", text: { headline: "Explore our work", support: "Eight concept brands, each with its own identity, photography and working website." }, assets: ["velmora-01", "ember-oak-01", "northvale-01", "axent-01", "westhaven-03"], slot: { ref: "phase 03 / slot 03", decision: "blocked", note: LOGO_BLOCK }, camera: "Slight perspective; five plates at different depths.", motion: { entry: "Plates rise in one after another.", main: "Each plate moves at its own rate with scroll.", exit: "Leaves with the normal page scroll." }, mobile: "Plates become a two-column staggered grid without parallax.", component: "chapters/explore.tsx" },
  { id: 8, chapter: "hero", name: "Portal Invitation", objective: "Invite the visitor further in, with both calls to action.", text: { headline: "Enter our creative universe." }, assets: ["cin-portal-arch"], slot: { ref: "phase 04 / slot 01", decision: "replaced", note: "Handoff v2 portal arch (04_07) replaces the path image, whose simplified mark lacked the orbit." }, foreground: "Headline over the path-to-portal image, with Explore Our Work and Start a Project.", component: "chapters/invitation.tsx" },

  // Chapter 03 — Portal Journey
  { id: 9, chapter: "journey", name: "Portal Threshold", objective: "Arrive at a ring of light.", text: { headline: "A different perspective." }, assets: ["cin-neon-arch"], slot: { ref: "phase 04 / slot 02", decision: "blocked", note: `${LOGO_BLOCK} Replaced by the handoff v2 neon arch (03_08).` }, component: "chapters/journey.tsx" },
  { id: 10, chapter: "journey", name: "Portal Transit", objective: "Move forward through the ring.", text: { headline: "Beyond the ordinary." }, assets: ["cin-neon-tunnel"], slot: { ref: "phase 04 / slot 03", decision: "blocked", note: `${LOGO_BLOCK} Replaced by the handoff v2 neon tunnel (04_08).` }, component: "chapters/journey.tsx" },
  { id: 11, chapter: "journey", name: "Creative Gallery Arrival", objective: "Arrive in a gallery of the eight portfolio brands.", text: { headline: "Explore what is possible." }, assets: ["cin-neon-gallery", "velmora-03", "ember-oak-02", "northvale-02", "axent-02", "westhaven-04", "forge-01", "aurevant-03"], slot: { ref: "phase 04 / slot 04", decision: "blocked", note: `${LOGO_BLOCK} The gallery is real panels in CSS 3D in front of the handoff v2 gallery hall (04_09).` }, fallback: "html", foreground: "Eight portrait panels on a curved wall, built in CSS 3D.", component: "chapters/journey.tsx" },
  { id: 12, chapter: "journey", name: "Gallery Orientation", objective: "Show how the portfolio is organised and how to move through it.", text: { headline: "Eight industries. Endless possibilities." }, assets: ["ind-beauty", "ember-oak-06", "northvale-06", "axent-06", "westhaven-05", "forge-05", "ind-watches"], slot: { ref: "phase 06 / slot 01", decision: "blocked", note: `${LOGO_BLOCK} Replaced by live navigation illustrated with the handoff v2 industry tiles (06_02–06_08).` }, fallback: "html", foreground: "Industry links to the filtered portfolio, each with a photograph.", motion: REVEAL, scroll: "Normal document flow.", desktop: "A row of eight industry links under the gallery.", mobile: "Wrapping list of industry links.", component: "chapters/journey.tsx" },

  // Chapter 04 — Brand Anatomy
  { id: 13, chapter: "anatomy", name: "Creative Elements", objective: "Name the building blocks of a brand.", text: { headline: "Identity starts with intention.", support: "A brand is a small set of decisions repeated consistently. These are the five we make first." }, assets: ["anat-elements"], slot: { ref: "phase 05 / slot 01", decision: "blocked", note: `${LOGO_BLOCK} Handoff v2 interface-elements render (05_05) used instead.` }, fallback: "html", component: "chapters/anatomy.tsx" },
  { id: 14, chapter: "anatomy", name: "Color System", objective: "Present the Alderwell palette and what each colour is for.", text: { headline: "Color with purpose.", support: "Five accents on one dark ground. Each has a job, so none of them has to shout." }, assets: ["anat-swatches"], slot: { ref: "phase 05 / slot 02", decision: "blocked", note: `${LOGO_BLOCK} Handoff v2 swatch render (05_06) used above the live HTML swatches.` }, fallback: "html", motion: { entry: "Swatches grow upward one after another.", main: "A swatch widens on hover or focus to show its role.", exit: "Leaves with the normal page scroll." }, component: "chapters/anatomy.tsx" },
  { id: 15, chapter: "anatomy", name: "Typography and Visual Language", objective: "Show how type, layout and imagery work together.", text: { headline: "A voice in every detail.", support: "Space Grotesk speaks in headlines. Inter does the explaining. The same scale runs through every page." }, assets: ["cin-swoosh"], slot: { ref: "phase 05 / slot 03", decision: "blocked", note: LOGO_BLOCK }, fallback: "html", component: "chapters/anatomy.tsx" },
  { id: 16, chapter: "anatomy", name: "Complete Brand System", objective: "Bring the elements together as one identity.", text: { headline: "Designed to work together." }, assets: ["brand-roundel", "brand-lockup", "cin-logo-close", "anat-kit"], slot: { ref: "phase 05 / slot 04", decision: "used", note: "Board adds the handoff v2 brand-kit render (05_08)." }, motion: { entry: "Board tiles slide in from scattered positions and lock into the grid.", main: "None.", exit: "Leaves with the normal page scroll." }, component: "chapters/anatomy.tsx" },

  // Chapter 05 — Industry Portfolio (fictional concept brands)
  { id: 17, chapter: "portfolio", name: "VELMORA Skin", objective: "Luxury skincare and beauty.", text: { headline: "Explore VELMORA Skin" }, assets: ["velmora-01", "velmora-04"], slot: { ref: "phase 07 / slot 01", decision: "used" }, component: "chapters/portfolio.tsx" },
  { id: 18, chapter: "portfolio", name: "Ember & Oak", objective: "Premium American restaurant and food photography.", text: { headline: "Explore Ember & Oak" }, assets: ["ember-oak-01", "ember-oak-03"], slot: { ref: "phase 07 / slot 06", decision: "used" }, component: "chapters/portfolio.tsx" },
  { id: 19, chapter: "portfolio", name: "NORTHVALE", objective: "Modern fashion and editorial campaigns.", text: { headline: "Explore NORTHVALE" }, assets: ["northvale-01", "northvale-04"], slot: { ref: "phase 07 / slot 11", decision: "used" }, component: "chapters/portfolio.tsx" },
  { id: 20, chapter: "portfolio", name: "AXENT Audio", objective: "Premium consumer electronics and matte-black headphones.", text: { headline: "Explore AXENT Audio" }, assets: ["axent-01", "axent-04"], slot: { ref: "phase 07 / slot 16", decision: "used" }, component: "chapters/portfolio.tsx" },
  { id: 21, chapter: "portfolio", name: "Westhaven Estates", objective: "Luxury property and architectural photography.", text: { headline: "Explore Westhaven Estates" }, assets: ["westhaven-01", "westhaven-02"], slot: { ref: "phase 07 / slot 21", decision: "used" }, component: "chapters/portfolio.tsx" },
  { id: 22, chapter: "portfolio", name: "FORGE Athletics", objective: "Athletic campaigns and fitness branding.", text: { headline: "Explore FORGE Athletics" }, assets: ["forge-02", "forge-04"], slot: { ref: "phase 07 / slot 25", decision: "used", note: "Handoff v2 corrected photography (07_25–07_28) approved: no logo, olive kit. The original candidates stay in review." }, fallback: "none", component: "chapters/portfolio.tsx" },
  { id: 23, chapter: "portfolio", name: "AUREVANT", objective: "Luxury watches and premium product advertising.", text: { headline: "Explore AUREVANT" }, assets: ["aurevant-01", "aurevant-04"], slot: { ref: "phase 07 / slot 29", decision: "used", note: "Handoff v2 corrected photography (07_29–07_32) approved: consistent gold case and black dial." }, fallback: "none", component: "chapters/portfolio.tsx" },
  { id: 24, chapter: "portfolio", name: "ClarityOS", objective: "Modern SaaS branding and interface design.", text: { headline: "Explore ClarityOS" }, assets: [], slot: { ref: "phase 07 / slot 33", decision: "review", note: "Handoff v2 corrections (07_33/34/36) render the interface in sage green, off the signal-blue identity, so they are not published. A live HTML interface stands in." }, fallback: "html", component: "chapters/portfolio.tsx" },

  // Chapter 06 — Website Assembly
  { id: 25, chapter: "assembly", name: "Code Foundation", objective: "Show a website beginning as code.", text: { headline: "From idea to interface.", support: "Every site we ship starts as plain, readable code. Here is one being written." }, assets: [], slot: { ref: "phase 08 / slot 01", decision: "blocked", note: `${LOGO_BLOCK} The scene is real HTML instead.` }, fallback: "html", component: "chapters/assembly.tsx" },
  { id: 26, chapter: "assembly", name: "Component Assembly", objective: "Navigation, type, cards and imagery assemble into a page.", text: { headline: "Every detail connects." }, assets: ["axent-04"], slot: { ref: "phase 08 / slot 02", decision: "blocked", note: `${LOGO_BLOCK} The scene is real HTML instead.` }, fallback: "html", component: "chapters/assembly.tsx" },
  { id: 27, chapter: "assembly", name: "Responsive Transformation", objective: "Show one layout adapting from desktop to tablet to phone.", text: { headline: "Built for every screen.", support: "The same page, measured three ways. Use the buttons to resize it." }, assets: ["velmora-02"], slot: { ref: "phase 08 / slot 03", decision: "blocked", note: `${LOGO_BLOCK} The scene is a live container-query layout instead.` }, fallback: "html", motion: { entry: "Reveal.", main: "The frame width animates between three sizes; the layout inside reflows with container queries.", exit: "Leaves with the normal page scroll." }, component: "chapters/responsive.tsx" },
  { id: 28, chapter: "assembly", name: "Live Website Demos", objective: "Link to the eight working concept sites.", text: { headline: "Explore interactive concept sites.", support: "Eight working websites, one for each concept brand. Click through them: the filters, bags, forms and dashboards all respond." }, assets: [], slot: { ref: "phase 09 / slot 01", decision: "review", note: "The mock-up screenshots are correction-required (unsupported claims). The scene links to the real demos instead." }, fallback: "html", motion: REVEAL, component: "chapters/demos.tsx" },

  // Chapter 07 — Digital Shop
  { id: 29, chapter: "shop", name: "Digital Marketplace Introduction", objective: "Introduce the digital creative resources.", text: { headline: "Creative resources for your next idea.", support: "Templates, asset packs and prompt packs made in the studio. The shop is being stocked: what you see here are sample listings." }, assets: [], slot: { ref: "phase 10 / slot 01", decision: "blocked", note: LOGO_BLOCK }, component: "chapters/shop.tsx" },
  { id: 30, chapter: "shop", name: "Product Collections", objective: "Present the product categories.", text: { headline: "Find your starting point." }, assets: [], slot: { ref: "phase 10 / slot 02", decision: "blocked", note: LOGO_BLOCK }, component: "chapters/shop.tsx" },
  { id: 31, chapter: "shop", name: "Product Details", objective: "Show what a product contains and let the visitor add it to the cart.", text: { headline: "See what is included." }, assets: [], slot: { ref: "phase 10 / slot 03", decision: "blocked", note: LOGO_BLOCK }, component: "chapters/shop.tsx" },

  // Chapter 08 — Creative Services
  { id: 32, chapter: "services", name: "Services Introduction", objective: "Present the agency's capabilities.", text: { headline: "Creative expertise, built around you.", support: "One team for the brand, the website and the content that fills it." }, assets: ["svc-studio-wall"], slot: { ref: "phase 11 / slot 01", decision: "blocked", note: `${LOGO_BLOCK} Replaced by the studio image from slot 06, whose logo is correct.` }, component: "chapters/services.tsx" },
  { id: 33, chapter: "services", name: "Website Design and Development", objective: "Showcase responsive design and development.", text: { headline: "Web experiences with purpose.", support: "Designed for the smallest screen first, built by hand, and tested on real devices before launch." }, assets: ["svc-web-team", "svc-web-desk"], slot: { ref: "phase 11 / slot 02", decision: "blocked", note: `${LOGO_BLOCK} Replaced by the workspace images from phase 08.` }, component: "chapters/services.tsx" },
  { id: 34, chapter: "services", name: "Visual Production", objective: "Show imagery, branding, advertising and video capabilities.", text: { headline: "Campaign visuals that tell a story.", support: "Product photography, campaign graphics and short films, art-directed as one set." }, assets: ["svc-photo-set", "svc-film-set"], slot: { ref: "phase 11 / slot 03", decision: "used" }, component: "chapters/services.tsx" },
  { id: 35, chapter: "services", name: "Creative Process", objective: "Present the five-step workflow.", text: { headline: "From brief to delivery." }, assets: [], slot: { ref: "phase 11 / slot 04", decision: "blocked", note: `${LOGO_BLOCK} The process is drawn in HTML.` }, fallback: "html", motion: { entry: "The connecting line draws from left to right.", main: "Steps light up in order as the line passes them.", exit: "Leaves with the normal page scroll." }, component: "chapters/services.tsx" },

  // Chapter 09 — Final Call and Footer
  { id: 36, chapter: "closing", name: "The Return", objective: "Bring the visual elements back together around the original logo.", text: { headline: "Bring your next idea to life." }, assets: ["cin-backdrop", "brand-roundel"], slot: { ref: "phase 12 / slot 01", decision: "blocked", note: `${LOGO_BLOCK} Replaced by the logo-free backdrop plus the original roundel.` }, component: "chapters/closing.tsx" },
  { id: 37, chapter: "closing", name: "Final Conversion", objective: "Ask for the project.", text: { headline: "Let’s Build Something Extraordinary.", support: "Tell us about your project." }, assets: ["cin-backdrop"], slot: { ref: "phase 12 / slot 03", decision: "replaced", note: "Headline follows the master prompt; the script line is the supporting sentence. The slot image repeats the lockup, which the scene already shows live." }, component: "chapters/closing.tsx" },
];

export const SCENES: Scene[] = ENTRIES.map((e) => ({ ...BASES[e.chapter], ...e }));

export function scene(id: number): Scene {
  const s = SCENES[id - 1];
  if (!s || s.id !== id) throw new Error(`Scene ${id} is not registered`);
  return s;
}
export const chapter = (id: ChapterId) => CHAPTERS.find((c) => c.id === id)!;
export const pad2 = (n: number) => String(n).padStart(2, "0");
