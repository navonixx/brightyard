import type { AssetId } from "@/data/site/assets";

export type StepId = "cleanse" | "tone" | "treat" | "moisturise" | "sets";
export type ConcernId = "dryness" | "dullness" | "sensitivity" | "shine" | "texture";
export type VesselShape = "dropper" | "jar" | "pump" | "bottle" | "tube";
export type Tone = "ivory" | "travertine" | "sage" | "moss";

export type Size = { label: string; price: number };

export type Product = {
  id: string;
  name: string;
  kind: string;
  step: StepId;
  concerns: ConcernId[];
  shape: VesselShape;
  tone: Tone;
  photo?: AssetId;
  blurb: string;
  texture: string;
  sizes: Size[];
  ingredients: string[];
  inci: string;
  howTo: string[];
};

export const STEPS: { id: StepId; label: string; order: string }[] = [
  { id: "cleanse", label: "Cleanse", order: "01" },
  { id: "tone", label: "Tone", order: "02" },
  { id: "treat", label: "Treat", order: "03" },
  { id: "moisturise", label: "Moisturise", order: "04" },
  { id: "sets", label: "Sets", order: "05" },
];

export const CONCERNS: { id: ConcernId; label: string }[] = [
  { id: "dryness", label: "Dryness" },
  { id: "dullness", label: "Dullness" },
  { id: "sensitivity", label: "Sensitivity" },
  { id: "shine", label: "Shine" },
  { id: "texture", label: "Texture" },
];

export const PRODUCTS: Product[] = [
  {
    id: "sage-glass-serum",
    name: "Sage Glass Serum",
    kind: "Daily botanical serum",
    step: "treat",
    concerns: ["dullness", "texture"],
    shape: "dropper",
    tone: "travertine",
    photo: "velmora-01",
    blurb:
      "The bottle the house is named for. A water-light serum of sage leaf and white tea that sinks in before you have put the dropper back.",
    texture: "Water-light, no residue",
    sizes: [
      { label: "15 ml", price: 58 },
      { label: "30 ml", price: 96 },
    ],
    ingredients: ["Sage leaf extract", "White tea", "Glycerin from rapeseed", "Niacinamide"],
    inci: "Aqua, Glycerin, Salvia Officinalis Leaf Extract, Camellia Sinensis Leaf Extract, Niacinamide, Propanediol, Xanthan Gum, Sodium Phytate.",
    howTo: [
      "After cleansing and toning, draw the dropper half full.",
      "Press three or four drops between your palms, then onto face and neck.",
      "Give it a minute before your cream. Morning and evening.",
    ],
  },
  {
    id: "dew-cleansing-balm",
    name: "Dew Cleansing Balm",
    kind: "Melting cleanser",
    step: "cleanse",
    concerns: ["dryness", "sensitivity"],
    shape: "jar",
    tone: "sage",
    blurb:
      "A firm balm that turns to oil in warm hands and to milk under water. It lifts the day off without leaving skin feeling stripped.",
    texture: "Balm to oil to milk",
    sizes: [
      { label: "50 ml", price: 38 },
      { label: "100 ml", price: 62 },
    ],
    ingredients: ["Oat kernel oil", "Calendula", "Sunflower wax", "Chamomile"],
    inci: "Helianthus Annuus Seed Oil, Avena Sativa Kernel Oil, Helianthus Annuus Seed Wax, Polyglyceryl-4 Oleate, Calendula Officinalis Flower Extract, Chamomilla Recutita Flower Extract, Tocopherol.",
    howTo: [
      "Scoop an almond-sized amount onto dry fingers.",
      "Massage over dry skin for a slow minute, eyes included.",
      "Add water to turn it milky, then rinse or lift away with a warm cloth.",
    ],
  },
  {
    id: "morning-leaf-gel",
    name: "Morning Leaf Gel",
    kind: "Foaming gel cleanser",
    step: "cleanse",
    concerns: ["shine", "dullness"],
    shape: "pump",
    tone: "ivory",
    blurb:
      "A clear gel with a low, soft foam and a green, just-cut scent from the leaves themselves. Nothing added for fragrance.",
    texture: "Clear gel, soft foam",
    sizes: [
      { label: "150 ml", price: 32 },
      { label: "300 ml", price: 54 },
    ],
    ingredients: ["Green tea", "Sage leaf water", "Coconut-derived cleansers", "Aloe"],
    inci: "Aqua, Salvia Officinalis Leaf Water, Coco-Glucoside, Glycerin, Camellia Sinensis Leaf Extract, Aloe Barbadensis Leaf Juice, Citric Acid, Sodium Benzoate.",
    howTo: [
      "Wet your face with lukewarm water.",
      "Work one pump into a foam and massage for thirty seconds.",
      "Rinse well and pat dry with a clean towel.",
    ],
  },
  {
    id: "still-water-essence",
    name: "Still Water Essence",
    kind: "Hydrating essence",
    step: "tone",
    concerns: ["dryness", "dullness"],
    shape: "bottle",
    tone: "travertine",
    blurb:
      "Thicker than water, thinner than serum. Patted on with bare hands, it is the quiet step between cleansing and everything after.",
    texture: "Silky water",
    sizes: [
      { label: "100 ml", price: 44 },
      { label: "200 ml", price: 72 },
    ],
    ingredients: ["Birch sap", "Cucumber water", "Hyaluronic acid", "Rose geranium"],
    inci: "Betula Alba Juice, Aqua, Cucumis Sativus Fruit Water, Glycerin, Sodium Hyaluronate, Pelargonium Graveolens Flower Water, Levulinic Acid.",
    howTo: [
      "Shake a coin-sized pool into your palm.",
      "Press it into damp skin with flat hands. No cotton pad needed.",
      "Follow with serum while your skin is still slightly wet.",
    ],
  },
  {
    id: "night-moss-oil",
    name: "Night Moss Oil",
    kind: "Evening face oil",
    step: "treat",
    concerns: ["dryness", "sensitivity"],
    shape: "dropper",
    tone: "moss",
    blurb:
      "A deep green oil for the end of the day. Four cold-pressed seed oils and nothing else, in the darkest glass we make.",
    texture: "Dry-touch oil",
    sizes: [
      { label: "15 ml", price: 64 },
      { label: "30 ml", price: 108 },
    ],
    ingredients: ["Hemp seed oil", "Rosehip", "Squalane from olives", "Blue tansy"],
    inci: "Cannabis Sativa Seed Oil, Squalane, Rosa Canina Seed Oil, Simmondsia Chinensis Seed Oil, Tanacetum Annuum Flower Oil, Tocopherol.",
    howTo: [
      "Use in the evening as the last step, or mix one drop into your cream.",
      "Warm two or three drops between your fingertips.",
      "Press, do not rub, over cheeks, forehead and neck.",
    ],
  },
  {
    id: "travertine-cream",
    name: "Travertine Cream",
    kind: "Rich daily cream",
    step: "moisturise",
    concerns: ["dryness", "texture"],
    shape: "jar",
    tone: "ivory",
    photo: "velmora-04",
    blurb:
      "A dense cream that looks heavy in the jar and is not on the skin. Whipped shea and oat, sealed under a brass lid.",
    texture: "Whipped, cushioned",
    sizes: [
      { label: "30 ml", price: 54 },
      { label: "50 ml", price: 82 },
    ],
    ingredients: ["Shea butter", "Oat lipids", "Ceramide NP", "Sage leaf extract"],
    inci: "Aqua, Butyrospermum Parkii Butter, Caprylic/Capric Triglyceride, Glycerin, Avena Sativa Kernel Extract, Ceramide NP, Salvia Officinalis Leaf Extract, Cetearyl Alcohol.",
    howTo: [
      "Take a pea-sized amount with the spatula or clean fingers.",
      "Warm it between your fingertips until it loosens.",
      "Smooth outward from the centre of the face. Morning and evening.",
    ],
  },
  {
    id: "linen-day-lotion",
    name: "Linen Day Lotion",
    kind: "Light daily lotion",
    step: "moisturise",
    concerns: ["shine", "sensitivity"],
    shape: "tube",
    tone: "sage",
    blurb:
      "The lightest thing we make. A fluid lotion that dries to a soft, matte-linen finish and sits well under whatever comes next.",
    texture: "Fluid, matte finish",
    sizes: [
      { label: "40 ml", price: 36 },
      { label: "75 ml", price: 58 },
    ],
    ingredients: ["Willow bark", "Aloe", "Jojoba esters", "Zinc PCA"],
    inci: "Aqua, Aloe Barbadensis Leaf Juice, Jojoba Esters, Glycerin, Salix Alba Bark Extract, Zinc PCA, Cetearyl Olivate, Sorbitan Olivate.",
    howTo: [
      "Squeeze out a hazelnut-sized amount.",
      "Spread in light upward strokes over face and neck.",
      "In the morning, follow with the sun protection you already use.",
    ],
  },
  {
    id: "the-morning-set",
    name: "The Morning Set",
    kind: "Serum, cream and linen pouch",
    step: "sets",
    concerns: ["dullness", "dryness", "texture"],
    shape: "jar",
    tone: "travertine",
    photo: "velmora-05",
    blurb:
      "Sage Glass Serum and Travertine Cream in one carton, with a washed-linen pouch that outlives the contents.",
    texture: "Two formulas, one pouch",
    sizes: [
      { label: "Travel · 15 + 30 ml", price: 98 },
      { label: "Full · 30 + 50 ml", price: 158 },
    ],
    ingredients: ["Sage Glass Serum", "Travertine Cream", "Washed-linen pouch", "Recycled carton"],
    inci: "See Sage Glass Serum and Travertine Cream for the full ingredient list of each formula.",
    howTo: [
      "Serum first, on clean, slightly damp skin.",
      "Cream second, once the serum has settled.",
      "Keep the pouch. It is sized for a passport.",
    ],
  },
];

export type RitualStep = { step: string; productId: string; note: string };

export const RITUALS: { id: "morning" | "evening"; label: string; intro: string; steps: RitualStep[] }[] = [
  {
    id: "morning",
    label: "Morning",
    intro: "Four short steps and out of the door. Nothing here needs waiting on.",
    steps: [
      { step: "Cleanse", productId: "morning-leaf-gel", note: "One pump, thirty seconds." },
      { step: "Tone", productId: "still-water-essence", note: "Pressed in with flat hands." },
      { step: "Treat", productId: "sage-glass-serum", note: "Three drops on damp skin." },
      { step: "Moisturise", productId: "linen-day-lotion", note: "Then your usual sun protection." },
    ],
  },
  {
    id: "evening",
    label: "Evening",
    intro: "Slower, on purpose. The balm alone is a full minute.",
    steps: [
      { step: "Cleanse", productId: "dew-cleansing-balm", note: "On dry skin, then water." },
      { step: "Tone", productId: "still-water-essence", note: "A second layer if skin feels tight." },
      { step: "Treat", productId: "night-moss-oil", note: "Two drops, pressed not rubbed." },
      { step: "Moisturise", productId: "travertine-cream", note: "A pea-sized amount, warmed first." },
    ],
  },
];

export const BOTANICALS: { name: string; latin: string; part: string; foundIn: string }[] = [
  { name: "Sage", latin: "Salvia officinalis", part: "Leaf, steam-distilled water", foundIn: "Serum, gel, cream" },
  { name: "Oat", latin: "Avena sativa", part: "Kernel oil and lipids", foundIn: "Balm, cream" },
  { name: "Birch", latin: "Betula alba", part: "Spring sap", foundIn: "Essence" },
  { name: "White tea", latin: "Camellia sinensis", part: "Young leaf", foundIn: "Serum, gel" },
  { name: "Rosehip", latin: "Rosa canina", part: "Cold-pressed seed", foundIn: "Night oil" },
  { name: "Willow", latin: "Salix alba", part: "Bark", foundIn: "Day lotion" },
];
