"use client";

import { useEffect, useState } from "react";

export type Me = { user: { name: string; email: string; plan: string } | null; favorites: string[] };

let request: Promise<Me> | null = null;
const listeners = new Set<(m: Me) => void>();
let latest: Me | null = null;

/** One /api/me request per page load, shared by every component that needs it. */
function load(): Promise<Me> {
  request ??= fetch("/api/me", { cache: "no-store", credentials: "same-origin" })
    .then((r) => (r.ok ? (r.json() as Promise<Me>) : { user: null, favorites: [] }))
    .catch(() => ({ user: null, favorites: [] }))
    .then((m) => {
      latest = m;
      return m;
    });
  return request;
}

export function setMe(update: (m: Me) => Me) {
  if (!latest) return;
  latest = update(latest);
  request = Promise.resolve(latest);
  listeners.forEach((l) => l(latest!));
}

/** Signed out (logout button): forget the user everywhere on the page. */
export function signedOut() {
  latest = { user: null, favorites: [] };
  request = Promise.resolve(latest);
  listeners.forEach((l) => l(latest!));
}

/**
 * `key` (usually the pathname): the answer is fetched again when it changes,
 * so the header notices a login or account deletion that happened through a client-side redirect.
 */
export function useMe(key?: string): Me | null {
  const [me, setState] = useState<Me | null>(latest);
  useEffect(() => {
    let alive = true;
    listeners.add(setState);
    if (latest) request = null;
    load().then((m) => alive && setState(m));
    return () => {
      alive = false;
      listeners.delete(setState);
    };
  }, [key]);
  return me;
}
