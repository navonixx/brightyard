import type { AssetId } from "@/data/site/assets";

export type Category = "outerwear" | "tops" | "bottoms" | "accessories";
export type Colour = "black" | "bone" | "stone";
export type Garment =
  | "shell"
  | "overshirt"
  | "hoodie"
  | "tee"
  | "knit"
  | "cargo"
  | "trouser"
  | "cap"
  | "tote"
  | "beanie";
export type SortId = "newest" | "low" | "high";

export type Piece = {
  id: string;
  code: string;
  name: string;
  category: Category;
  colour: Colour;
  garment: Garment;
  price: number;
  /** Fixed release order: 1 is the newest piece. */
  drop: number;
  sizes: string[];
  look?: AssetId;
  line: string;
  fabric: string;
  weight: string;
  fit: string;
  care: string;
};

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: "outerwear", label: "Outerwear" },
  { id: "tops", label: "Tops" },
  { id: "bottoms", label: "Bottoms" },
  { id: "accessories", label: "Accessories" },
];

export const COLOURS: { id: Colour; label: string }[] = [
  { id: "black", label: "Black" },
  { id: "bone", label: "Bone" },
  { id: "stone", label: "Stone" },
];

export const SORTS: { id: SortId; label: string }[] = [
  { id: "newest", label: "Newest first" },
  { id: "low", label: "Price, low to high" },
  { id: "high", label: "Price, high to low" },
];

const ALPHA = ["S", "M", "L", "XL"];
const WAIST = ["28", "30", "32", "34", "36"];
const ONE = ["One size"];

export const PIECES: Piece[] = [
  {
    id: "shell-jacket-black",
    code: "NV-001",
    name: "Shell Jacket",
    category: "outerwear",
    colour: "black",
    garment: "shell",
    price: 320,
    drop: 1,
    sizes: ALPHA,
    look: "northvale-02",
    line: "A three-layer shell with a stand collar and no visible branding. Cut square so it sits over a hoodie.",
    fabric: "3-layer recycled nylon",
    weight: "210 g/m²",
    fit: "Boxy, hip length",
    care: "Cold wash, hang dry",
  },
  {
    id: "overshirt-black",
    code: "NV-002",
    name: "Overshirt",
    category: "outerwear",
    colour: "black",
    garment: "overshirt",
    price: 210,
    drop: 3,
    sizes: ALPHA,
    look: "northvale-03",
    line: "Heavier than a shirt, lighter than a jacket. Two flat chest pockets, horn-effect buttons, a straight hem.",
    fabric: "Brushed cotton twill",
    weight: "340 g/m²",
    fit: "Relaxed, straight hem",
    care: "30° wash, reshape damp",
  },
  {
    id: "overshirt-stone",
    code: "NV-003",
    name: "Overshirt",
    category: "outerwear",
    colour: "stone",
    garment: "overshirt",
    price: 210,
    drop: 4,
    sizes: ALPHA,
    line: "The same overshirt in stone, garment-dyed so the seams hold a slightly darker line.",
    fabric: "Brushed cotton twill",
    weight: "340 g/m²",
    fit: "Relaxed, straight hem",
    care: "30° wash, reshape damp",
  },
  {
    id: "hoodie-black",
    code: "NV-004",
    name: "Heavyweight Hoodie",
    category: "tops",
    colour: "black",
    garment: "hoodie",
    price: 160,
    drop: 2,
    sizes: ALPHA,
    look: "northvale-01",
    line: "The piece the label started with. A dense loopback that holds its shape, a double-layer hood and no drawcord.",
    fabric: "Organic cotton loopback",
    weight: "480 g/m²",
    fit: "Dropped shoulder, cropped body",
    care: "30° wash inside out",
  },
  {
    id: "hoodie-bone",
    code: "NV-005",
    name: "Heavyweight Hoodie",
    category: "tops",
    colour: "bone",
    garment: "hoodie",
    price: 160,
    drop: 6,
    sizes: ALPHA,
    line: "The hoodie in undyed bone. The colour is the cotton, washed once and left alone.",
    fabric: "Organic cotton loopback",
    weight: "480 g/m²",
    fit: "Dropped shoulder, cropped body",
    care: "30° wash inside out",
  },
  {
    id: "box-tee-bone",
    code: "NV-006",
    name: "Box Tee",
    category: "tops",
    colour: "bone",
    garment: "tee",
    price: 65,
    drop: 8,
    sizes: ALPHA,
    line: "A wide, short tee in a jersey heavy enough to hang straight. Bound neck, twin-needle hem.",
    fabric: "Combed cotton jersey",
    weight: "260 g/m²",
    fit: "Wide body, short sleeve",
    care: "30° wash, no tumble",
  },
  {
    id: "rib-crew-stone",
    code: "NV-007",
    name: "Rib Crewneck",
    category: "tops",
    colour: "stone",
    garment: "knit",
    price: 185,
    drop: 5,
    sizes: ALPHA,
    look: "northvale-04",
    line: "A full-rib knit in stone. Close through the body, long in the cuff, meant to be worn under the shell.",
    fabric: "Merino and cotton rib",
    weight: "7-gauge knit",
    fit: "Close, long cuff",
    care: "Hand wash, dry flat",
  },
  {
    id: "cargo-black",
    code: "NV-008",
    name: "Cargo Trouser",
    category: "bottoms",
    colour: "black",
    garment: "cargo",
    price: 190,
    drop: 7,
    sizes: WAIST,
    look: "northvale-01",
    line: "A straight cargo with bellows pockets set low on the thigh and a hem you can cinch or leave open.",
    fabric: "Cotton ripstop",
    weight: "290 g/m²",
    fit: "Straight, mid rise",
    care: "30° wash, hang dry",
  },
  {
    id: "straight-trouser-stone",
    code: "NV-009",
    name: "Straight Trouser",
    category: "bottoms",
    colour: "stone",
    garment: "trouser",
    price: 175,
    drop: 9,
    sizes: WAIST,
    look: "northvale-03",
    line: "A plain-front trouser with a pressed crease and a full-length straight leg. The quiet half of any look.",
    fabric: "Cotton and wool twill",
    weight: "310 g/m²",
    fit: "Straight, full length",
    care: "Dry clean or cool wash",
  },
  {
    id: "cap-black",
    code: "NV-010",
    name: "Six-Panel Cap",
    category: "accessories",
    colour: "black",
    garment: "cap",
    price: 55,
    drop: 10,
    sizes: ONE,
    look: "northvale-04",
    line: "An unstructured six-panel cap with a tonal eyelet and a matte slide buckle. No front logo.",
    fabric: "Washed cotton canvas",
    weight: "Unstructured crown",
    fit: "Adjustable, 55 to 61 cm",
    care: "Spot clean",
  },
  {
    id: "tote-bone",
    code: "NV-011",
    name: "Carry Tote",
    category: "accessories",
    colour: "bone",
    garment: "tote",
    price: 70,
    drop: 11,
    sizes: ONE,
    line: "A deep canvas tote with webbing handles long enough for a shoulder and one internal pocket.",
    fabric: "Undyed cotton canvas",
    weight: "540 g/m²",
    fit: "40 × 44 × 14 cm",
    care: "Spot clean",
  },
  {
    id: "beanie-stone",
    code: "NV-012",
    name: "Rib Beanie",
    category: "accessories",
    colour: "stone",
    garment: "beanie",
    price: 45,
    drop: 12,
    sizes: ONE,
    line: "A short-cuff beanie in the same rib as the crewneck. Sits on the crown, not over the ears.",
    fabric: "Merino and cotton rib",
    weight: "7-gauge knit",
    fit: "One size, short cuff",
    care: "Hand wash, dry flat",
  },
];

export type Look = { no: string; title: string; place: string; image: AssetId; pieceIds: string[] };

export const LOOKS: Look[] = [
  {
    no: "01",
    title: "Walkway",
    place: "North ramp, 08:40",
    image: "northvale-01",
    pieceIds: ["hoodie-black", "cargo-black"],
  },
  { no: "02", title: "Ledge", place: "Level two, 11:15", image: "northvale-02", pieceIds: ["shell-jacket-black"] },
  {
    no: "03",
    title: "Street",
    place: "East face, 13:05",
    image: "northvale-03",
    pieceIds: ["overshirt-black", "straight-trouser-stone"],
  },
  {
    no: "04",
    title: "Rail",
    place: "Studio, flat light",
    image: "northvale-04",
    pieceIds: ["hoodie-black", "cargo-black", "cap-black", "rib-crew-stone"],
  },
  {
    no: "05",
    title: "Steps",
    place: "South stair, 16:30",
    image: "northvale-05",
    pieceIds: ["shell-jacket-black", "cargo-black"],
  },
];

export const SIZE_GUIDE: { size: string; chest: string; length: string; sleeve: string }[] = [
  { size: "S", chest: "112", length: "64", sleeve: "58" },
  { size: "M", chest: "118", length: "66", sleeve: "59" },
  { size: "L", chest: "124", length: "68", sleeve: "60" },
  { size: "XL", chest: "130", length: "70", sleeve: "61" },
];
