import type { CSSProperties } from "react";
import type { Product } from "@/data/site/products";

/**
 * Product cover drawn in CSS. No shop imagery is approved yet (the package candidates show the
 * wrong logo geometry), so covers are generated from two colours and a motif per product.
 */
export function ProductCover({ product }: { product: Product }) {
  return (
    <span className={`aw-cover is-${product.cover.motif}`} style={{ "--ca": product.cover.a, "--cb": product.cover.b } as CSSProperties} aria-hidden="true">
      <span className="aw-cover-motif" />
      <span className="aw-cover-label">{product.name.split(" — ")[0]}</span>
    </span>
  );
}
