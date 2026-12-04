"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Minus, Plus, X } from "lucide-react";
import { formatPrice, getProduct } from "@/data/site/products";
import { cart, useCart } from "@/lib/site/cart";
import { ProductCover } from "./product-cover";

/**
 * Cart drawer. Payment processing is not configured, so there is no checkout: the cart is a list
 * the visitor can send with an enquiry. It never shows an order confirmation.
 */
export function CartDrawer() {
  const ref = useRef<HTMLDialogElement>(null);
  const lines = useCart().flatMap((l) => {
    const product = getProduct(l.slug);
    return product ? [{ ...l, product }] : [];
  });
  const total = lines.reduce((n, l) => n + l.product.price * l.qty, 0);
  const count = lines.reduce((n, l) => n + l.qty, 0);

  useEffect(() => {
    const open = () => {
      if (ref.current && !ref.current.open) ref.current.showModal();
    };
    window.addEventListener("aw:cart-open", open);
    return () => window.removeEventListener("aw:cart-open", open);
  }, []);

  const close = () => ref.current?.close();

  return (
    <dialog
      ref={ref}
      className="aw-dialog aw-cart"
      aria-labelledby="aw-cart-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="aw-cart-inner">
        <header>
          <h2 id="aw-cart-title" className="aw-h3">
            Cart <small>{count}</small>
          </h2>
          <button type="button" className="aw-icon-btn" aria-label="Close cart" onClick={close}>
            <X size={22} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </header>

        <p className="aw-sr" role="status" aria-live="polite">
          {count === 0 ? "Your cart is empty." : `${count} item${count === 1 ? "" : "s"} in your cart, ${formatPrice(total)} in sample prices.`}
        </p>

        {lines.length === 0 ? (
          <div className="aw-cart-empty">
            <p>Your cart is empty.</p>
            <Link href="/shop" className="aw-btn is-ghost" onClick={close}>
              Browse the shop
            </Link>
          </div>
        ) : (
          <>
            <ul className="aw-cart-lines">
              {lines.map(({ product, qty }) => (
                <li key={product.slug}>
                  <div className="aw-cart-cover">
                    <ProductCover product={product} />
                  </div>
                  <div className="aw-cart-info">
                    <p>{product.name}</p>
                    <p className="aw-note">{formatPrice(product.price)} · sample listing</p>
                    <div className="aw-qty">
                      <button type="button" aria-label={`Remove one ${product.name}`} onClick={() => cart.setQty(product.slug, qty - 1)}>
                        <Minus size={16} aria-hidden="true" />
                      </button>
                      <span aria-label={`Quantity ${qty}`}>{qty}</span>
                      <button type="button" aria-label={`Add one ${product.name}`} disabled={qty >= 9} onClick={() => cart.setQty(product.slug, qty + 1)}>
                        <Plus size={16} aria-hidden="true" />
                      </button>
                      <button type="button" className="aw-cart-remove" onClick={() => cart.remove(product.slug)}>
                        Remove<span className="aw-sr"> {product.name}</span>
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <footer>
              <p className="aw-cart-total">
                <span>Total (sample prices)</span>
                <b>{formatPrice(total)}</b>
              </p>
              <p className="aw-note" id="aw-checkout-note">
                Checkout is not open yet. These are sample listings and no payment provider is connected, so nothing can be bought. You can send us this list and we
                will tell you when the products are available.
              </p>
              <button type="button" className="aw-btn is-ghost" disabled aria-describedby="aw-checkout-note">
                Checkout unavailable
              </button>
              <Link href="/contact?from=cart" className="aw-btn is-primary" onClick={close}>
                Send this list with an enquiry
              </Link>
            </footer>
          </>
        )}
      </div>
    </dialog>
  );
}
