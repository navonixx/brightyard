export type FinishId = "signal" | "ash" | "carbon";
export type BundleId = "solo" | "stand" | "studio";
export type SpecTabId = "sound" | "battery" | "connectivity" | "build";

export type Finish = {
  id: FinishId;
  name: string;
  /** Colour of the trim line in the drawing and the swatch. */
  trim: string;
  note: string;
  surcharge: number;
  sku: string;
};

export type Bundle = {
  id: BundleId;
  name: string;
  short: string;
  blurb: string;
  add: number;
  sku: string;
};

export type BoxItem = {
  id: string;
  name: string;
  detail: string;
  bundles: readonly BundleId[];
};

export type SpecFigure = { value: string; unit: string; label: string };
export type SpecRow = { label: string; value: string };
export type SpecTab = {
  id: SpecTabId;
  label: string;
  lead: string;
  figures: readonly SpecFigure[];
  rows: readonly SpecRow[];
};

export const PRODUCT = { name: "AXENT One", basePrice: 349, skuRoot: "AX1" } as const;

export const FINISHES: readonly Finish[] = [
  {
    id: "signal",
    name: "Signal",
    trim: "#FF6A1A",
    note: "Orange hinge line and cup ring. The launch finish.",
    surcharge: 0,
    sku: "SIG",
  },
  {
    id: "ash",
    name: "Ash",
    trim: "#A7A7AD",
    note: "Bead-blasted grey trim. Quiet under studio light.",
    surcharge: 0,
    sku: "ASH",
  },
  {
    id: "carbon",
    name: "Carbon",
    trim: "#5C5C63",
    note: "Tone-on-tone trim, anodised twice. Almost invisible.",
    surcharge: 20,
    sku: "CRB",
  },
];

export const BUNDLES: readonly Bundle[] = [
  {
    id: "solo",
    name: "Headphones only",
    short: "Solo",
    blurb: "AXENT One, hard case and both cables.",
    add: 0,
    sku: "HO",
  },
  {
    id: "stand",
    name: "With stand",
    short: "Stand",
    blurb: "Adds the weighted aluminium stand with a charging contact.",
    add: 49,
    sku: "ST",
  },
  {
    id: "studio",
    name: "Studio kit",
    short: "Studio",
    blurb: "Stand, spare velour pads, 3 m coiled cable and 6.35 mm adapter.",
    add: 129,
    sku: "SK",
  },
];

const ALL: readonly BundleId[] = ["solo", "stand", "studio"];

export const BOX_ITEMS: readonly BoxItem[] = [
  { id: "phones", name: "AXENT One headphones", detail: "In your chosen trim", bundles: ALL },
  { id: "case", name: "Hard-shell case", detail: "Moulded, 58 mm deep", bundles: ALL },
  { id: "usbc", name: "USB-C cable", detail: "1.2 m, braided — charge and audio", bundles: ALL },
  { id: "jack", name: "3.5 mm cable", detail: "1.5 m, straight", bundles: ALL },
  { id: "stand", name: "Aluminium stand", detail: "1.1 kg base, charging contact", bundles: ["stand", "studio"] },
  { id: "pads", name: "Spare velour pads", detail: "One pair, tool-free swap", bundles: ["studio"] },
  { id: "coil", name: "Coiled studio cable", detail: "3 m extended", bundles: ["studio"] },
  { id: "adapter", name: "6.35 mm adapter", detail: "Threaded, gold-plated", bundles: ["studio"] },
];

export const SPEC_TABS: readonly SpecTab[] = [
  {
    id: "sound",
    label: "Sound",
    lead: "A 40 mm driver in a sealed, damped chamber. Tuned flat, then left alone.",
    figures: [
      { value: "40", unit: "mm", label: "Dynamic driver" },
      { value: "102", unit: "dB", label: "Sensitivity, SPL / 1 mW" },
      { value: "32", unit: "Ω", label: "Impedance" },
    ],
    rows: [
      { label: "Driver", value: "40 mm dynamic, beryllium-coated diaphragm" },
      { label: "Frequency response", value: "5 Hz – 40 kHz" },
      { label: "Noise cancelling", value: "Adaptive, 3 levels and passthrough" },
      { label: "Microphones", value: "6 beam-forming, 2 for calls" },
      { label: "Tuning", value: "Reference flat, with a 5-band EQ" },
    ],
  },
  {
    id: "battery",
    label: "Battery",
    lead: "Long enough to forget the charger. Fast enough when you remember it.",
    figures: [
      { value: "60", unit: "h", label: "Playback, noise cancelling off" },
      { value: "42", unit: "h", label: "Playback, noise cancelling on" },
      { value: "10", unit: "min", label: "Charge for about 5 hours" },
    ],
    rows: [
      { label: "Cell", value: "1,200 mAh lithium-polymer" },
      { label: "Full charge", value: "About 2 hours over USB-C" },
      { label: "Stand charging", value: "Contact pad on the optional stand" },
      { label: "Standby", value: "Auto sleep after 10 minutes off-head" },
      { label: "Wired use", value: "Works passively with a flat battery" },
    ],
  },
  {
    id: "connectivity",
    label: "Connectivity",
    lead: "Wireless for the commute, a cable for the session. Both always available.",
    figures: [
      { value: "5.4", unit: "BT", label: "Bluetooth version" },
      { value: "2", unit: "×", label: "Devices connected at once" },
      { value: "24", unit: "bit", label: "USB-C audio, up to 96 kHz" },
    ],
    rows: [
      { label: "Wireless", value: "Bluetooth 5.4, multipoint" },
      { label: "Wired", value: "USB-C digital and 3.5 mm analogue" },
      { label: "Range", value: "Up to 12 m, line of sight" },
      { label: "Latency mode", value: "Low-latency setting for video and monitoring" },
      { label: "Controls", value: "Three physical buttons and a volume dial" },
    ],
  },
  {
    id: "build",
    label: "Build",
    lead: "Aluminium where it flexes, matte polymer where it rests. Every pad is replaceable.",
    figures: [
      { value: "268", unit: "g", label: "Weight without cable" },
      { value: "90", unit: "°", label: "Cup rotation, folds flat" },
      { value: "2", unit: "yr", label: "Sample warranty term" },
    ],
    rows: [
      { label: "Frame", value: "Anodised aluminium yokes, steel band core" },
      { label: "Cups", value: "Matte polymer, soft-touch coat" },
      { label: "Pads", value: "Memory foam, protein leather or velour" },
      { label: "Headband", value: "11 click-stop positions each side" },
      { label: "Serviceable", value: "Pads, headband cushion and cables" },
    ],
  },
];

export const NAV_LINKS = [
  { href: "#configure", label: "Configure" },
  { href: "#specs", label: "Specs" },
  { href: "#in-the-box", label: "In the box" },
  { href: "#bundles", label: "Bundles" },
] as const;
