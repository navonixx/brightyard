import { Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";

/** Display face of the Alderwell site: clean, wide-open grotesque for headings and buttons. */
export const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap" });
/** Display face of the grotesk-led concept brands (demos, hero live build). Self-hosted by Next at build time. */
export const grotesk = Space_Grotesk({ variable: "--font-grotesk", subsets: ["latin"], display: "swap" });
