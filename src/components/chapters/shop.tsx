import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Motion } from "@/components/cinematic/motion";
import { AddToCart } from "@/components/shop/add-to-cart";
import { ProductCover } from "@/components/shop/product-cover";
import { PRODUCT_CATEGORIES, PRODUCTS, categoryLabel, formatPrice } from "@/data/site/products";
import { pad2, scene } from "@/data/site/scenes";

/** Chapter 07 — Digital Shop (scenes 29–31): introduction, collections, and one product in detail. */
export function ShopChapter() {
  const [intro, collections, detail] = [scene(29), scene(30), scene(31)];
  const featured = PRODUCTS.find((p) => p.slug === "social-launch-kit") ?? PRODUCTS[0];
  const row = PRODUCTS.filter((p) => p.slug !== featured.slug).slice(0, 3);

  return (
    <Motion as="section" id="shop" className="aw-shopch aw-section" data-chapter="shop" aria-labelledby="shop-title">
      <div className="aw-shell">
        <header className="aw-shopch-head">
          <p className="aw-slate" data-reveal="fade">
            <b>CH 07</b> Digital Shop · SC {pad2(intro.id)}
          </p>
          <h2 id="shop-title" className="aw-h2" data-reveal>
            {intro.text.headline}
          </h2>
          <p className="aw-lead" data-reveal data-delay="0.1">
            {intro.text.support}
          </p>
        </header>

        {/* Scene 30 — Product Collections */}
        <div className="aw-shopch-cats">
          <p className="aw-slate" data-reveal="fade">
            <b>SC {pad2(collections.id)}</b> {collections.text.headline}
          </p>
          <ul data-stagger>
            {PRODUCT_CATEGORIES.map((c, i) => (
              <li key={c.id}>
                <Link href={`/shop?category=${c.id}`}>
                  <small>{pad2(i + 1)}</small>
                  <b>{c.label}</b>
                  <span>{c.blurb}</span>
                  <ArrowUpRight size={18} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Scene 31 — Product Details */}
        <div className="aw-shopch-detail">
          <div className="aw-shopch-cover" data-reveal="scale">
            <ProductCover product={featured} />
          </div>
          <div className="aw-shopch-info">
            <p className="aw-slate" data-reveal="fade">
              <b>SC {pad2(detail.id)}</b> {detail.text.headline}
            </p>
            <p className="aw-shopch-kicker" data-reveal>
              <span className="aw-tag">Sample listing</span> {categoryLabel(featured.category)}
            </p>
            <h3 className="aw-h3" data-reveal>
              {featured.name}
            </h3>
            <p className="aw-body" data-reveal data-delay="0.05">
              {featured.summary}
            </p>
            <ul className="aw-includes" data-stagger>
              {featured.includes.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <div className="aw-shopch-buy" data-reveal>
              <p>
                <b>{formatPrice(featured.price)}</b> <span>sample price · {featured.format}</span>
              </p>
              <AddToCart slug={featured.slug} name={featured.name} />
            </div>
          </div>
        </div>

        <ul className="aw-shopch-row" data-stagger>
          {row.map((p) => (
            <li key={p.slug}>
              <Link href={`/shop?product=${p.slug}`}>
                <ProductCover product={p} />
                <b>{p.name}</b>
                <span>
                  {categoryLabel(p.category)} · {formatPrice(p.price)} sample price
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="aw-shopch-more" data-reveal>
          <Link href="/shop" className="aw-btn is-ghost">
            Open the shop <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </p>
      </div>
    </Motion>
  );
}
