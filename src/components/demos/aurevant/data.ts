export type Family = "automatic" | "chronograph" | "moonphase" | "gmt";
export type Finish = "yellow" | "rose" | "steel";
export type DialTone = "onyx" | "green" | "midnight";
export type Strap = "onyx-calf" | "bronze-calf" | "bracelet";
export type IndexStyle = "baton" | "dot";

export const FAMILIES: { id: Family; label: string }[] = [
  { id: "automatic", label: "Automatic" },
  { id: "chronograph", label: "Chronograph" },
  { id: "moonphase", label: "Moonphase" },
  { id: "gmt", label: "GMT" },
];

export const FINISHES: { id: Finish; label: string; chip: [string, string, string] }[] = [
  { id: "yellow", label: "Yellow gold", chip: ["#F7E9B5", "#C8A24B", "#7A5A1C"] },
  { id: "rose", label: "Rose gold", chip: ["#F3D2B8", "#C58F6C", "#7A4A30"] },
  { id: "steel", label: "Black steel", chip: ["#8E8C86", "#3A3835", "#121110"] },
];

export const DIALS: { id: DialTone; label: string; chip: [string, string] }[] = [
  { id: "onyx", label: "Onyx", chip: ["#2A2620", "#0A0908"] },
  { id: "green", label: "Deep green", chip: ["#1F4634", "#081710"] },
  { id: "midnight", label: "Midnight", chip: ["#22335C", "#080D1C"] },
];

export const STRAPS: { id: Strap; label: string; note: string }[] = [
  { id: "onyx-calf", label: "Onyx calfskin", note: "Hand-stitched, pin buckle" },
  { id: "bronze-calf", label: "Bronze calfskin", note: "Hand-stitched, pin buckle" },
  { id: "bracelet", label: "Link bracelet", note: "Three-link, folding clasp, matched to the case" },
];

export type Reference = {
  id: string;
  ref: string;
  name: string;
  family: Family;
  line: string;
  story: string;
  indices: IndexStyle;
  date: boolean;
  defaults: { finish: Finish; dial: DialTone; strap: Strap };
  specs: { label: string; value: string }[];
};

export const REFERENCES: Reference[] = [
  {
    id: "nocturne-39",
    ref: "AV·3901",
    name: "Nocturne 39",
    family: "automatic",
    line: "Three hands and a date.",
    story: "The reference the house is built around. A polished bezel, twelve applied batons and nothing on the dial that does not tell the time.",
    indices: "baton",
    date: true,
    defaults: { finish: "yellow", dial: "onyx", strap: "onyx-calf" },
    specs: [
      { label: "Case", value: "39 mm · 9.6 mm thick" },
      { label: "Movement", value: "Self-winding mechanical" },
      { label: "Power reserve", value: "68 hours" },
      { label: "Water resistance", value: "50 metres" },
      { label: "Crystal", value: "Domed sapphire" },
      { label: "Functions", value: "Hours, minutes, seconds, date" },
    ],
  },
  {
    id: "nocturne-36",
    ref: "AV·3602",
    name: "Nocturne 36",
    family: "automatic",
    line: "The same idea, drawn smaller.",
    story: "A slimmer case and pearl indices in place of batons. No date window, so the dial stays symmetrical from every side.",
    indices: "dot",
    date: false,
    defaults: { finish: "rose", dial: "onyx", strap: "bronze-calf" },
    specs: [
      { label: "Case", value: "36 mm · 8.9 mm thick" },
      { label: "Movement", value: "Self-winding mechanical" },
      { label: "Power reserve", value: "60 hours" },
      { label: "Water resistance", value: "30 metres" },
      { label: "Crystal", value: "Domed sapphire" },
      { label: "Functions", value: "Hours, minutes, seconds" },
    ],
  },
  {
    id: "tempo-41",
    ref: "AV·4110",
    name: "Tempo 41",
    family: "chronograph",
    line: "Three registers, one pusher apart.",
    story: "A column-wheel chronograph with running seconds at nine. The registers are sunk half a millimetre so the dial keeps its depth in low light.",
    indices: "baton",
    date: false,
    defaults: { finish: "yellow", dial: "midnight", strap: "bracelet" },
    specs: [
      { label: "Case", value: "41 mm · 12.8 mm thick" },
      { label: "Movement", value: "Self-winding chronograph" },
      { label: "Power reserve", value: "60 hours" },
      { label: "Water resistance", value: "100 metres" },
      { label: "Crystal", value: "Box sapphire" },
      { label: "Functions", value: "Chronograph, 30-minute and 12-hour counters" },
    ],
  },
  {
    id: "lune-38",
    ref: "AV·3820",
    name: "Lune 38",
    family: "moonphase",
    line: "A gold moon in a dark window.",
    story: "The moon disc sits at six behind a cut aperture. It advances once a day, slowly enough that you only notice it has moved.",
    indices: "baton",
    date: false,
    defaults: { finish: "rose", dial: "onyx", strap: "onyx-calf" },
    specs: [
      { label: "Case", value: "38 mm · 10.2 mm thick" },
      { label: "Movement", value: "Hand-wound mechanical" },
      { label: "Power reserve", value: "72 hours" },
      { label: "Water resistance", value: "30 metres" },
      { label: "Crystal", value: "Domed sapphire" },
      { label: "Functions", value: "Hours, minutes, seconds, moonphase" },
    ],
  },
  {
    id: "meridian-40",
    ref: "AV·4030",
    name: "Meridian 40",
    family: "gmt",
    line: "A second time zone, quietly.",
    story: "A fourth hand circles the dial once every twenty-four hours against an engraved bezel. Home time stays where you left it.",
    indices: "baton",
    date: true,
    defaults: { finish: "steel", dial: "green", strap: "bracelet" },
    specs: [
      { label: "Case", value: "40 mm · 11.4 mm thick" },
      { label: "Movement", value: "Self-winding mechanical, GMT" },
      { label: "Power reserve", value: "70 hours" },
      { label: "Water resistance", value: "100 metres" },
      { label: "Crystal", value: "Flat sapphire" },
      { label: "Functions", value: "Hours, minutes, seconds, date, second time zone" },
    ],
  },
];

export const CRAFT: { id: "movement" | "dial" | "case" | "strap"; numeral: string; title: string; text: string }[] = [
  {
    id: "movement",
    numeral: "I",
    title: "The movement",
    text: "Each calibre is assembled by one watchmaker at one bench, then regulated in six positions before it is allowed near a case.",
  },
  {
    id: "dial",
    numeral: "II",
    title: "The dial",
    text: "The plate is lacquered and polished in layers until it stops reflecting the room. Indices are applied by hand, one at a time.",
  },
  {
    id: "case",
    numeral: "III",
    title: "The case",
    text: "Turned from a single block, then finished twice: brushed along the flanks and mirror-polished on the bezel.",
  },
  {
    id: "strap",
    numeral: "IV",
    title: "The strap",
    text: "Cut, skived and saddle-stitched with a single waxed thread. The bracelet is assembled link by link and matched to its case.",
  },
];
