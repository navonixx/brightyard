"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, LogIn, Plus } from "lucide-react";
import { useMe } from "@/lib/accounts/me-client";
import { cart, openCart, useCart } from "@/lib/site/cart";

/**
 * Adds a sample product to the cart and announces it. No purchase is possible from here.
 * The cart is for signed-in visitors: signed-out visitors are asked to log in and come back.
 */
export function AddToCart({ slug, name, variant = "primary" }: { slug: string; name: string; variant?: "primary" | "ghost" | "light" }) {
  const inCart = useCart().some((l) => l.slug === slug);
  const [message, setMessage] = useState("");
  const me = useMe();

  if (me && !me.user)
    return (
      <span className="aw-add">
        <Link href={`/login?next=${encodeURIComponent(`/shop?product=${slug}`)}`} className={`aw-btn is-${variant} is-small`}>
          <LogIn size={16} aria-hidden="true" /> Log in to add to cart
          <span className="aw-sr"> — {name}</span>
        </Link>
      </span>
    );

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
