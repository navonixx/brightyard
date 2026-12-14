"use client";

import { useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";

/** Filters apply the moment you pick one. The button and Enter work too, also without scripts. */
export function FilterForm({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <form
      action="/admin/hot-leads"
      aria-busy={pending}
      className={`card flex flex-wrap items-end gap-2 p-4 transition-opacity ${pending ? "opacity-60" : ""}`}
      onChange={(e) => {
        if (e.target instanceof HTMLSelectElement) e.currentTarget.requestSubmit();
      }}
      onSubmit={(e) => {
        e.preventDefault();
        const p = new URLSearchParams();
        for (const [k, v] of new FormData(e.currentTarget)) if (typeof v === "string" && v.trim()) p.set(k, v.trim());
        start(() => router.push(`/admin/hot-leads?${p}`));
      }}
    >
      {children}
    </form>
  );
}
