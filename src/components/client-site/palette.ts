/** Colors for a client's site: their own brand color when we know it, otherwise one that suits the trade. */

const BY_TRADE: Record<string, string> = {
  roofing: "#b4432f", hvac: "#1f6fb2", plumbing: "#0f6f9c", electrician: "#d98a0b", remodeling: "#b5541f", solar: "#d08a12", restoration: "#1d5f8a", pool: "#0b86a8",
  landscaping: "#2f7a3d", pest_control: "#4b7a2b", garage_door: "#3d5a80", fencing: "#8a5a2b", concrete: "#5f6670", flooring: "#8f5a33", painting: "#2f5fd0", moving: "#c4471d", cleaning: "#0d8a8c", locksmith: "#37474f",
  auto_dealer: "#b3261e", auto_repair: "#c2361f", auto_detailing: "#2443a8", towing: "#d2620a",
  salon: "#a83f6f", spa: "#7d5a8c", tattoo: "#8a2432", gym: "#d0391f",
  restaurant: "#b23a22", cafe: "#8a4f26", events: "#8b3f74", boutique: "#93405f", furniture: "#7a5230", florist: "#b03a66", pet: "#2e7f73", childcare: "#d06a1a",
  real_estate: "#1d5c8a", architect: "#3c4a55", mortgage: "#24598a",
};
const BY_GROUP: Record<string, string> = { Health: "#1b7a85", Professional: "#24476f", "Home services": "#b5541f", Auto: "#b3261e", "Beauty & fitness": "#a83f6f", "Food, retail & events": "#b23a22" };

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
const hex = (c: number[]) => `#${c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("")}`;
const mix = (a: string, b: string, k: number) => hex(rgb(a).map((v, i) => v * (1 - k) + rgb(b)[i] * k));

function luminance(color: string): number {
  const [r, g, b] = rgb(color).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

export function palette(own: string | null | undefined, niche: string | null, group: string | null) {
  const accent = own && /^#[0-9a-f]{6}$/i.test(own) ? own : ((niche && BY_TRADE[niche]) ?? (group && BY_GROUP[group]) ?? "#24598a");
  const ink = mix("#14181f", accent, 0.1);
  // A bright yellow stays yellow and gets dark words; a deep blue gets white ones.
  const on = contrast(accent, "#ffffff") >= 4.5 ? "#ffffff" : contrast(accent, ink) >= 4.5 ? ink : null;
  let fill = accent;
  for (let i = 0; i < 14 && !on && contrast(fill, "#ffffff") < 4.6; i++) fill = mix(fill, "#10141a", 0.08);
  // The same color, dark enough to read as words on white.
  let deep = fill;
  for (let i = 0; i < 16 && contrast(deep, "#ffffff") < 5; i++) deep = mix(deep, "#10141a", 0.1);
  return {
    accent: fill,
    words: deep,
    vars: {
      "--cs-accent": fill,
      "--cs-on": on ?? "#ffffff",
      "--cs-words": deep,
      "--cs-accent-deep": on === ink ? mix(fill, "#ffffff", 0.25) : mix(fill, "#0b0e14", 0.3),
      "--cs-night": mix(deep, "#0b0e14", 0.55),
      "--cs-accent-soft": mix(accent, "#ffffff", 0.9),
      "--cs-ink": ink,
      "--cs-muted": mix(ink, "#ffffff", 0.32),
      "--cs-line": mix(accent, "#ffffff", 0.82),
      "--cs-paper": mix(accent, "#ffffff", 0.965),
    },
  };
}
