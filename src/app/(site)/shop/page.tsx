import { Suspense } from "react";
import type { Metadata } from "next";
import { Closing } from "@/components/chapters/closing";
import { ShopCatalog, ShopCatalogFallback } from "@/components/shop/shop-catalog";
import "@/styles/site/pages.css";

export const metadata: Metadata = {
  title: "Shop — digital creative resources",
  description: "Website templates, design assets, social templates, prompt packs and branding resources from Alderwell Creative. The shop is being stocked; listings are samples.",
  alternates: { canonical: "/shop" },
};

export default function ShopPage({ searchParams }: PageProps<"/shop">) {
  return (
    <>
      <section className="aw-shell aw-page-top aw-section" aria-labelledby="shop-page-title">
        <header className="aw-intro">
          <p className="aw-slate">
            <b>Shop</b> Digital resources
          </p>
          <h1 id="shop-page-title" className="aw-h1">
            Creative resources for your next idea.
          </h1>
          <p className="aw-lead">Templates, asset packs and prompt packs made in the studio.</p>
        </header>
        <p className="aw-shop-notice">
          <b>The shop is being stocked.</b> Every listing below is a sample that shows how the shop will work. Nothing can be bought yet and no payment is taken — you
          can add items to your cart and send us the list with an enquiry.
        </p>
        <Suspense fallback={<ShopCatalogFallback />}>
          <ShopFromUrl searchParams={searchParams} />
        </Suspense>
      </section>
      <Closing variant="page" />
    </>
  );
}

async function ShopFromUrl({ searchParams }: { searchParams: PageProps<"/shop">["searchParams"] }) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  return <ShopCatalog category={one(sp.category)} product={one(sp.product)} />;
}
