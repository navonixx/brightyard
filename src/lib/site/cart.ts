"use client";

import { useSyncExternalStore } from "react";

/**
 * Shop cart: a list of product slugs with quantities, kept in localStorage.
 * It is a wish-list until a payment provider is configured — nothing here charges anyone.
 */
export type CartLine = { slug: string; qty: number };

const KEY = "aw-cart-v1";
const EMPTY: CartLine[] = [];
let cache: { raw: string | null; lines: CartLine[] } = { raw: null, lines: EMPTY };
const listeners = new Set<() => void>();

function read(): CartLine[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    return cache.lines;
  }
  if (raw === cache.raw) return cache.lines;
  let lines: CartLine[] = EMPTY;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) {
      lines = parsed
        .filter((l): l is CartLine => !!l && typeof l === "object" && typeof (l as CartLine).slug === "string" && Number.isInteger((l as CartLine).qty))
        .map((l) => ({ slug: l.slug, qty: Math.min(9, Math.max(1, l.qty)) }));
    }
  } catch {
    lines = EMPTY;
  }
  cache = { raw, lines };
  return lines;
}

function write(lines: CartLine[]) {
  const raw = JSON.stringify(lines);
  cache = { raw, lines };
  try {
    window.localStorage.setItem(KEY, raw);
  } catch {
    // Storage unavailable (private mode): the cart still works for this page view.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => e.key === KEY && listener();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useCart(): CartLine[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export const cart = {
  add(slug: string) {
    const lines = read();
    const hit = lines.find((l) => l.slug === slug);
    write(hit ? lines.map((l) => (l.slug === slug ? { ...l, qty: Math.min(9, l.qty + 1) } : l)) : [...lines, { slug, qty: 1 }]);
  },
  setQty(slug: string, qty: number) {
    write(qty < 1 ? read().filter((l) => l.slug !== slug) : read().map((l) => (l.slug === slug ? { ...l, qty: Math.min(9, qty) } : l)));
  },
  remove(slug: string) {
    write(read().filter((l) => l.slug !== slug));
  },
  clear() {
    write([]);
  },
};

/** Opens the cart drawer from anywhere (the drawer listens for this event). */
export const openCart = () => window.dispatchEvent(new Event("aw:cart-open"));
