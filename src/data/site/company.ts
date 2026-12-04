/**
 * Verified business details only. Nothing here is invented: there is no office address, phone
 * number or registration on file, so none is shown. Add social profile URLs to `socials` once the
 * owner supplies them — the footer renders that column only when the list is non-empty.
 */
export const COMPANY = {
  name: "Alderwell Creative",
  descriptor: "Digital creative agency",
  email: "alderwellcreative@gmail.com",
  socials: [] as { label: string; href: string }[],
} as const;

export const NAV = [
  { href: "/work", label: "Work" },
  { href: "/services", label: "Services" },
  { href: "/shop", label: "Shop" },
  { href: "/contact", label: "Contact" },
] as const;

export const SERVICE_LINES = [
  "Website design & development",
  "Brand identity",
  "Commercial product photography",
  "AI-powered creative production",
  "Marketing visuals",
  "Social media content",
  "Short-form video production",
  "Digital creative products",
] as const;
