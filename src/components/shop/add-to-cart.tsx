"use client";

import { useState } from "react";
import { Check, Plus } from "lucide-react";
import { cart, openCart, useCart } from "@/lib/site/cart";

/** Adds a sample product to the cart and announces it. No purchase is possible from here. */
export function AddToCart({ slug, name, variant = "primary" }: { slug: string; name: string; variant?: "primary" | "ghost" | "light" }) {
  const inCart = useCart().some((l) => l.slug === slug);
  const [message, setMessage] = useState("");

  return (
    <span className="aw-add">
      <button
        type="button"
        className={`aw-btn is-${variant} is-small`}
        onClick={() => {
          cart.add(slug);
          setMessage(`${name} added to your cart.`);
        }}
      >
        {inCart ? <Check size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
        {inCart ? "Add another" : "Add to cart"}
        <span className="aw-sr"> — {name}</span>
      </button>
      {inCart && (
        <button type="button" className="aw-add-view" onClick={openCart}>
          View cart
        </button>
      )}
      <span className="aw-sr" role="status" aria-live="polite">
        {message}
      </span>
    </span>
  );
}
