/** "Joseph Bussell, Dds - Little Rock Pro Dental" → "Joseph Bussell"; strips LLC/Inc and SEO tails. */
export function shortBusinessName(name: string): string {
  const first = name.split(/\s+[-|–—]\s+|\s*\|\s*/)[0];
  return first.replace(/,?\s+(llc|l\.l\.c\.|inc|co|corp|ltd|pllc|pc|dds|dmd|md)\.?$/i, "").replace(/,\s*$/, "").trim() || name;
}
