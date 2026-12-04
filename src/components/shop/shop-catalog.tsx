"use client";

import { useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { PRODUCT_CATEGORIES, PRODUCTS, categoryLabel, formatPrice, getProduct, type ProductCategoryId } from "@/data/site/products";
import { AddToCart } from "./add-to-cart";
import { ProductCover } from "./product-cover";

export const isCategory = (v: string | null | undefined): v is ProductCategoryId => !!v && PRODUCT_CATEGORIES.some((c) => c.id === v);

/**
 * Shop catalogue: category filter (in the URL), product grid and a product detail dialog
 * (?product=…). Every listing is a sample; the cart cannot check out.
 */
type Go = (next: { category?: string | null; product?: string | null }) => void;

/**
 * The URL (?category, ?product) is read on the server and passed in, so the server HTML already
 * shows the right selection and nothing is swapped during hydration.
 */
export function ShopCatalog({ category, product }: { category?: string; product?: string }) {
  const router = useRouter();
  const active: ProductCategoryId | "all" = isCategory(category) ? category : "all";
  const open = product ? getProduct(product) : undefined;

  const go: Go = (next) => {
    const q = new URLSearchParams();
    const cat = "category" in next ? next.category : active === "all" ? null : active;
    const prod = "product" in next ? next.product : (open?.slug ?? null);
    if (cat) q.set("category", cat);
    if (prod) q.set("product", prod);
    const s = q.toString();
    router.replace(s ? `/shop?${s}` : "/shop", { scroll: false });
  };
  return <ShopView active={active} open={open} go={go} />;
}

/**
 * Prerendered stand-in while the URL is read: the full, unfiltered catalogue with the same layout,
 * so nothing moves when the interactive version takes over.
 */
export function ShopCatalogFallback() {
  return <ShopView active="all" open={undefined} go={() => undefined} />;
}

const shopHref = (category: ProductCategoryId | "all", product?: string) => {
  const q = new URLSearchParams();
  if (category !== "all") q.set("category", category);
  if (product) q.set("product", product);
  const s = q.toString();
  return s ? `/shop?${s}` : "/shop";
};

function ShopView({ active, open, go }: { active: ProductCategoryId | "all"; open: ReturnType<typeof getProduct>; go: Go }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const list = active === "all" ? PRODUCTS : PRODUCTS.filter((p) => p.category === active);

  // Keep the native dialog in step with the URL (opening needs the element, so it happens in a ref callback).
  const dialogRef = (el: HTMLDialogElement | null) => {
    dialog.current = el;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  };

  return (
    <>
      <div className="aw-shop-bar">
        <nav className="aw-chips" aria-label="Filter by category">
          <Link href={shopHref("all")} replace scroll={false} className="aw-chip" aria-current={active === "all" ? "true" : undefined}>
            All <small>{PRODUCTS.length}</small>
          </Link>
          {PRODUCT_CATEGORIES.map((c) => (
            <Link key={c.id} href={shopHref(c.id)} replace scroll={false} className="aw-chip" aria-current={active === c.id ? "true" : undefined}>
              {c.label} <small>{PRODUCTS.filter((p) => p.category === c.id).length}</small>
            </Link>
          ))}
        </nav>
        <p className="aw-shop-count" role="status" aria-live="polite">
          {list.length} sample listing{list.length === 1 ? "" : "s"}
          {active !== "all" ? ` in ${categoryLabel(active)}` : ""}
        </p>
      </div>

      <ul className="aw-shop-grid">
        {list.map((p) => (
          <li key={p.slug} className="aw-shop-card">
            <Link href={shopHref(active, p.slug)} replace scroll={false} className="aw-shop-open" aria-label={`View details: ${p.name}`}>
              <ProductCover product={p} />
            </Link>
            <p className="aw-shop-meta">
              <span>
                <span className="aw-tag">Sample</span> {categoryLabel(p.category)}
              </span>
              <b>{formatPrice(p.price)}</b>
            </p>
            <h2>{p.name}</h2>
            <p className="aw-note">{p.summary}</p>
            <div className="aw-shop-actions">
              <AddToCart slug={p.slug} name={p.name} variant="ghost" />
              <Link href={shopHref(active, p.slug)} replace scroll={false} className="aw-shop-detail-btn">
                Details<span className="aw-sr"> for {p.name}</span>
              </Link>
            </div>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        className="aw-dialog aw-product"
        aria-labelledby="aw-product-title"
        onClose={() => {
          if (open) go({ product: null });
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        {open && (
          <div className="aw-product-inner">
            <button type="button" className="aw-icon-btn aw-product-close" aria-label="Close product details" onClick={() => dialog.current?.close()}>
              <X size={22} aria-hidden="true" />
            </button>
            <ProductCover product={open} />
            <div className="aw-product-body">
              <p className="aw-shop-meta">
                <span>
                  <span className="aw-tag">Sample listing</span> {categoryLabel(open.category)}
                </span>
              </p>
              <h2 id="aw-product-title" className="aw-h3">
                {open.name}
              </h2>
              <p className="aw-body">{open.summary}</p>
              <p className="aw-note">Format: {open.format}</p>
              <h3 className="aw-slate is-plain">What is included</h3>
              <ul className="aw-includes">
                {open.includes.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <p className="aw-shopch-buy">
                <span>
                  <b>{formatPrice(open.price)}</b> <span className="aw-note">sample price</span>
                </span>
                <AddToCart slug={open.slug} name={open.name} />
              </p>
              <p className="aw-note">This product is not available to buy yet. Add it to your cart to send us the list with an enquiry.</p>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
