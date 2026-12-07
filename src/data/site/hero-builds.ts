import type { AssetId } from "./assets";

/**
 * The hero "live build": code is typed in an editor while the matching website assembles in a
 * browser beside it, one concept brand after another. Each build has the same structure (nav,
 * image, heading, text, button, three cards), so one renderer and one code template serve all.
 */
export type BuildPart = "nav" | "media" | "title" | "text" | "cta" | "card-0" | "card-1" | "card-2";

export type HeroBuild = {
  slug: string;
  name: string;
  file: string;
  url: string;
  theme: { bg: string; ink: string; muted: string; accent: string; onAccent: string; soft: string; face: string };
  image: AssetId;
  imageFile: string;
  logo: string;
  links: string;
  title: string;
  text: string;
  cta: string;
  cards: [string, string, string];
};

export const HERO_BUILDS: HeroBuild[] = [
  {
    slug: "velmora-skin",
    name: "VELMORA Skin",
    file: "velmora.html",
    url: "velmora.example",
    theme: { bg: "#EFE8DC", ink: "#232B23", muted: "#5E6A5C", accent: "#2E3B2F", onAccent: "#F7F2EA", soft: "#DDD3C2", face: "var(--font-serif-display), Georgia, serif" },
    image: "velmora-02",
    imageFile: "serum.webp",
    logo: "VELMORA",
    links: "Shop · Ritual · Story",
    title: "Skin, in its own time.",
    text: "Botanical serums and creams in frosted sage glass.",
    cta: "Shop the range",
    cards: ["Cleanse", "Treat", "Moisturise"],
  },
  {
    slug: "axent-audio",
    name: "AXENT Audio",
    file: "axent.html",
    url: "axent.example",
    theme: { bg: "#0B0B0C", ink: "#F5F5F5", muted: "#A7A7AD", accent: "#FF6A1A", onAccent: "#0B0B0C", soft: "#1C1C1F", face: "var(--font-grotesk), var(--font-inter), sans-serif" },
    image: "axent-01",
    imageFile: "axent-one.webp",
    logo: "AXENT",
    links: "Product · Sound · Reserve",
    title: "Sound, without the noise.",
    text: "Studio headphones in matte black, tuned for long sessions.",
    cta: "Reserve yours",
    cards: ["40 mm drivers", "Wired + wireless", "Folds flat"],
  },
  {
    slug: "ember-oak",
    name: "Ember & Oak",
    file: "ember-oak.html",
    url: "emberandoak.example",
    theme: { bg: "#1A1210", ink: "#F3E7D3", muted: "#C9B79F", accent: "#E8672A", onAccent: "#1A1210", soft: "#2A1D18", face: "var(--font-condensed), 'Arial Narrow', sans-serif" },
    image: "ember-oak-07",
    imageFile: "from-the-fire.webp",
    logo: "EMBER & OAK",
    links: "Menu · Gallery · Book",
    title: "Cooked over open fire.",
    text: "Wood-fired American food, served late in the Riverside District.",
    cta: "Book a table",
    cards: ["Starters", "From the fire", "Desserts"],
  },
];

/** Syntax token kinds: tag punctuation/name, attribute, string, plain text. */
export type Token = { k: "t" | "a" | "s" | "x"; s: string };
export type CodeLine = { indent: number; tokens: Token[]; reveals?: BuildPart };

const t = (s: string): Token => ({ k: "t", s });
const a = (s: string): Token => ({ k: "a", s });
const str = (s: string): Token => ({ k: "s", s });
const x = (s: string): Token => ({ k: "x", s });
const attr = (name: string, value: string) => [x(" "), a(name), t("="), str(`"${value}"`)];

/** The HTML that "builds" a page. Each line that completes a part reveals it in the browser. */
export function codeFor(b: HeroBuild): CodeLine[] {
  return [
    { indent: 0, tokens: [t("<header"), ...attr("class", "nav"), t(">")] },
    { indent: 1, tokens: [t("<a"), ...attr("class", "logo"), t(">"), x(b.logo), t("</a>")] },
    { indent: 1, tokens: [t("<nav>"), x(b.links), t("</nav>")] },
    { indent: 0, tokens: [t("</header>")], reveals: "nav" },
    { indent: 0, tokens: [t("<section"), ...attr("class", "hero"), t(">")] },
    { indent: 1, tokens: [t("<img"), ...attr("src", b.imageFile), ...attr("loading", "lazy"), t(">")], reveals: "media" },
    { indent: 1, tokens: [t("<h1>"), x(b.title), t("</h1>")], reveals: "title" },
    { indent: 1, tokens: [t("<p>"), x(b.text), t("</p>")], reveals: "text" },
    { indent: 1, tokens: [t("<a"), ...attr("class", "button"), t(">"), x(b.cta), t("</a>")], reveals: "cta" },
    { indent: 0, tokens: [t("</section>")] },
    { indent: 0, tokens: [t("<ul"), ...attr("class", "cards"), t(">")] },
    ...b.cards.map((c, i): CodeLine => ({ indent: 1, tokens: [t("<li>"), x(c), t("</li>")], reveals: `card-${i}` as BuildPart })),
    { indent: 0, tokens: [t("</ul>")] },
  ];
}

export const lineLength = (l: CodeLine) => l.indent * 2 + l.tokens.reduce((n, tk) => n + tk.s.length, 0);
