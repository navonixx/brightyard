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

// Pricing is not in the menu: each service is priced on its own, and the plans are only for the Library
// (the Library page and its items link to /pricing when a plan is needed).
export const NAV = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/work", label: "Work" },
  { href: "/library", label: "Library" },
  { href: "/support", label: "Support" },
] as const;

export const FOOTER_COMPANY = [
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/pricing", label: "Pricing" },
  { href: "/shop", label: "Store" },
  { href: "/contact", label: "Start a project" },
] as const;

export const FOOTER_LIBRARY = [
  { href: "/gallery", label: "AI image gallery" },
  { href: "/templates", label: "Templates & demo sites" },
  { href: "/prompts", label: "Prompt library" },
  { href: "/videos", label: "Video library" },
] as const;

export const FOOTER_SUPPORT = [
  { href: "/support", label: "Help center" },
  { href: "/contact", label: "Contact us" },
] as const;

export const LEGAL = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/license", label: "License" },
  { href: "/refund-policy", label: "Refunds" },
  { href: "/cookies", label: "Cookies" },
  { href: "/ai-policy", label: "AI use" },
] as const;
