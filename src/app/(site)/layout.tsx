import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { CartDrawer } from "@/components/shop/cart-drawer";
import { grotesk, jakarta } from "@/lib/site-fonts";
import { siteUrl } from "@/lib/brand";
import "@/styles/site/site.css";
import "@/styles/site/shop.css";

const DESCRIPTION =
  "Alderwell Creative is a digital creative agency for businesses and modern brands: websites, apps, logos and brand identity, ad creatives, AI chatbots, AI photos and videos — plus a library of images, templates and prompts.";

export const metadata: Metadata = {
  title: { default: "Alderwell Creative — digital creative agency", template: "%s | Alderwell Creative" },
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: "Alderwell Creative",
    title: "Alderwell Creative — digital creative agency",
    description: DESCRIPTION,
    url: "/",
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title: "Alderwell Creative — digital creative agency", description: DESCRIPTION },
};

// Evaluated when the module loads (build time for static pages), so rendering stays deterministic.
const YEAR = new Date().getFullYear();

const ORGANIZATION = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Alderwell Creative",
  url: siteUrl(),
  logo: `${siteUrl()}/brand/mark-256.webp`,
  email: "alderwellcreative@gmail.com",
  description: DESCRIPTION,
};

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <div className={`aw ${jakarta.variable} ${grotesk.variable}`}>
      <a className="aw-skip" href="#main">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" className="aw-main">
        {children}
      </main>
      <SiteFooter year={YEAR} />
      <CartDrawer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION) }} />
    </div>
  );
}
