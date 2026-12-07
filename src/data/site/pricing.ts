/**
 * Library plans. PROPOSED prices, not live: no payment provider is connected and nothing can be
 * bought. Change the numbers here and every pricing block updates. Custom projects (websites,
 * apps, branding, chatbots) are always quoted individually through the contact form.
 */
export type Plan = {
  id: "free" | "pro" | "business";
  name: string;
  price: number;
  period: string;
  line: string;
  features: string[];
  featured?: boolean;
};

export const PLANS: Plan[] = [
  {
    id: "free",
    name: "Free",
    price: 0,
    period: "forever",
    line: "Try the library with a free account.",
    features: ["Free images in standard resolution", "Free prompts and templates", "Live previews of every demo site", "Personal and commercial use of free items"],
  },
  {
    id: "pro",
    name: "Pro",
    price: 12,
    period: "per month",
    line: "Everything in the library, for creators and small teams.",
    features: ["Every image in full resolution", "All prompts and prompt packs", "All templates with source files", "Video library as it opens", "Commercial licence", "Priority support"],
    featured: true,
  },
  {
    id: "business",
    name: "Business",
    price: 39,
    period: "per month",
    line: "For agencies and teams using the library for clients.",
    features: ["Everything in Pro", "Up to 5 team seats", "Client-project licence", "Early access to new collections", "A monthly call with our team"],
  },
];

/** Pricing is in preview until a payment provider is connected. */
export const PRICING_LIVE = false;
