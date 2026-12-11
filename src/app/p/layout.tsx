import type { Metadata } from "next";
import { Bricolage_Grotesque } from "next/font/google";

// The display face of every client site.
const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"], weight: ["700", "800"] });

export const metadata: Metadata = {
  title: "Your homepage preview",
  robots: { index: false, follow: false },
};

export default function PreviewLayout({ children }: LayoutProps<"/p">) {
  return <div className={bricolage.variable}>{children}</div>;
}
