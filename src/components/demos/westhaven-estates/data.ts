import type { AssetId } from "@/data/site/assets";

export type HomeType = "Modern estate" | "Hillside villa" | "Courtyard residence";
export type Crop = "left" | "center" | "right";

export type Shot = { id: AssetId; crop: Crop; label: string };

export type Listing = {
  id: string;
  address: string;
  neighbourhood: string;
  price: number;
  beds: number;
  baths: number;
  sqft: number;
  lot: string;
  built: number;
  type: HomeType;
  summary: string;
  description: string[];
  features: string[];
  /** First shot is the lead photo. */
  shots: Shot[];
};

export const HOME_TYPES: HomeType[] = ["Modern estate", "Hillside villa", "Courtyard residence"];

export const BED_OPTIONS: { value: number; label: string }[] = [
  { value: 0, label: "Any" },
  { value: 3, label: "3+" },
  { value: 4, label: "4+" },
  { value: 5, label: "5+" },
];

export const PRICE_OPTIONS: { value: number; label: string }[] = [
  { value: 0, label: "No maximum" },
  { value: 2000000, label: "$2,000,000" },
  { value: 3000000, label: "$3,000,000" },
  { value: 4000000, label: "$4,000,000" },
  { value: 5000000, label: "$5,000,000" },
  { value: 7000000, label: "$7,000,000" },
];

export const LISTINGS: Listing[] = [
  {
    id: "marlowe-ridge-14",
    address: "14 Marlowe Ridge Road",
    neighbourhood: "Marlowe Ridge",
    price: 4850000,
    beds: 5,
    baths: 6,
    sqft: 6240,
    lot: "0.9 acres",
    built: 2021,
    type: "Modern estate",
    summary: "Two storeys of limestone and glass at the top of the ridge road.",
    description: [
      "Set behind a stone forecourt and old olive trees, the house steps back from the road in two cantilevered levels. Every principal room faces west.",
      "The upper floor is given entirely to the main suite and a study, each opening onto a glass-fronted terrace that runs the width of the house.",
    ],
    features: ["West-facing terraces on both levels", "Double-height entrance hall", "Pool and outdoor kitchen", "Three-car garage"],
    shots: [
      { id: "westhaven-01", crop: "right", label: "Front elevation at dusk" },
      { id: "westhaven-02", crop: "center", label: "Living room and terrace" },
      { id: "westhaven-04", crop: "center", label: "Pool terrace" },
      { id: "westhaven-03", crop: "center", label: "From above" },
    ],
  },
  {
    id: "juniper-terrace-3",
    address: "3 Juniper Terrace",
    neighbourhood: "Marlowe Ridge",
    price: 2150000,
    beds: 3,
    baths: 3,
    sqft: 2960,
    lot: "0.3 acres",
    built: 2018,
    type: "Courtyard residence",
    summary: "A single great room, a long fireplace and the valley beyond the glass.",
    description: [
      "The smallest home in the portfolio and the easiest to live in. One double-height room holds the kitchen, dining and seating, with a linear fireplace along the inner wall.",
      "Sliding glass panels pocket away completely, so the terrace becomes part of the room for most of the year.",
    ],
    features: ["Double-height great room", "Linear gas fireplace", "Mezzanine library", "Private entry courtyard"],
    shots: [
      { id: "westhaven-02", crop: "left", label: "Great room" },
      { id: "westhaven-02", crop: "right", label: "Terrace doors and view" },
      { id: "westhaven-04", crop: "left", label: "Terrace seating" },
    ],
  },
  {
    id: "sable-canyon-22",
    address: "22 Sable Canyon Drive",
    neighbourhood: "Sable Canyon",
    price: 6900000,
    beds: 6,
    baths: 7,
    sqft: 8450,
    lot: "2.4 acres",
    built: 2022,
    type: "Modern estate",
    summary: "A flat-roofed estate on its own shoulder of the canyon, above the lake.",
    description: [
      "Approached by a private drive through pines, the house sits on the largest parcel in Sable Canyon. Lawn, pool and motor court are arranged on a single level.",
      "Inside, two wings meet at a glazed gallery: family rooms to the south, guest suites and a separate studio to the north.",
    ],
    features: ["2.4 landscaped acres", "Lap pool and sun terrace", "Guest wing with separate entrance", "Motor court and four-car garage"],
    shots: [
      { id: "westhaven-03", crop: "center", label: "The grounds from above" },
      { id: "westhaven-04", crop: "right", label: "Pool at last light" },
      { id: "westhaven-02", crop: "center", label: "Main living room" },
      { id: "westhaven-01", crop: "right", label: "Entrance" },
    ],
  },
  {
    id: "lantern-hollow-7",
    address: "7 Lantern Hollow Lane",
    neighbourhood: "Hollow Crest",
    price: 3275000,
    beds: 4,
    baths: 5,
    sqft: 4180,
    lot: "0.6 acres",
    built: 2019,
    type: "Hillside villa",
    summary: "An infinity edge, a fire table and an uninterrupted western horizon.",
    description: [
      "Built into the slope so that the living floor, the terrace and the pool share one level. The water runs to the edge of the hill and stops.",
      "Bedrooms are on the quieter lower floor, each with a door to the garden. The main suite has its own terrace.",
    ],
    features: ["Infinity-edge pool", "Covered outdoor dining", "Lower-level garden suites", "Wine room"],
    shots: [
      { id: "westhaven-04", crop: "center", label: "Pool terrace at dusk" },
      { id: "westhaven-02", crop: "right", label: "Living room" },
      { id: "westhaven-03", crop: "right", label: "Pool and gardens from above" },
    ],
  },
  {
    id: "quarry-light-41",
    address: "41 Quarry Light Way",
    neighbourhood: "Stonegate Heights",
    price: 2780000,
    beds: 4,
    baths: 4,
    sqft: 3640,
    lot: "0.8 acres",
    built: 2017,
    type: "Hillside villa",
    summary: "Terraced gardens stepping down to a pool, with the lake in the distance.",
    description: [
      "A stone-and-timber villa at the end of a quiet lane. The gardens fall away in planted terraces, lit along every path.",
      "The plan is simple: a kitchen and family room on the garden side, a formal sitting room to the front, four bedrooms above.",
    ],
    features: ["Terraced, lit gardens", "Heated pool with sun deck", "Lake views from the upper floor", "Separate garden studio"],
    shots: [
      { id: "westhaven-03", crop: "right", label: "Gardens and pool from above" },
      { id: "westhaven-04", crop: "left", label: "Terrace loungers" },
      { id: "westhaven-02", crop: "left", label: "Family room" },
    ],
  },
  {
    id: "olive-press-9",
    address: "9 Olive Press Court",
    neighbourhood: "Verano Bluffs",
    price: 1895000,
    beds: 3,
    baths: 3,
    sqft: 2410,
    lot: "0.25 acres",
    built: 2016,
    type: "Courtyard residence",
    summary: "A courtyard house under one old oak, with a stone outdoor room.",
    description: [
      "Arranged around a sheltered courtyard, this is a house for evenings outside. Timber ceilings run from the kitchen straight out over the terrace.",
      "Three bedrooms, a snug and a study make it a practical full-time home as well as a retreat.",
    ],
    features: ["Covered outdoor living room", "Mature oak and olive planting", "Plunge pool", "Lock-and-leave security"],
    shots: [
      { id: "westhaven-04", crop: "left", label: "Courtyard terrace" },
      { id: "westhaven-01", crop: "center", label: "Street elevation" },
      { id: "westhaven-02", crop: "center", label: "Living room" },
    ],
  },
];

export const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
export const num = (n: number) => n.toLocaleString("en-US");
