"use client";

import { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";

/**
 * Work through a list without going back to it. The list page leaves its order here, and every
 * lead's page reads it. It is a snapshot on purpose: a lead you just wrote to drops out of the
 * live list, but "next" must still mean the one that was below it.
 */
type Queue = { href: string; leads: { id: number; name: string }[] };
const KEY = "hot-leads-list";

const subscribe = (cb: () => void) => {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
};
const read = () => {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

function useQueue(): Queue | null {
  const raw = useSyncExternalStore(subscribe, read, () => null);
  if (!raw) return null;
  try {
    const q = JSON.parse(raw) as Queue;
    return Array.isArray(q.leads) && q.href?.startsWith("/admin/hot-leads") ? q : null;
  } catch {
    return null;
  }
}

/** On a list page: remembers which leads are shown, in order. */
export function RememberList({ href, leads }: Queue) {
  const value = JSON.stringify({ href, leads });
  useEffect(() => {
    try {
      window.localStorage.setItem(KEY, value);
    } catch {
      /* private mode: the lead pages simply have no Next button */
    }
  }, [value]);
  return null;
}

/** Came from the Instagram list? Then every next lead opens on its Instagram message too. */
function viaOf(href: string): string {
  const p = new URL(href, "http://x").searchParams;
  const c = p.get("channel");
  return c && p.get("tab") !== "sent" && ["facebook", "instagram", "linkedin", "email", "phone"].includes(c) ? `?via=${c}` : "";
}

function usePlace(id: number) {
  const queue = useQueue();
  const i = queue ? queue.leads.findIndex((l) => l.id === id) : -1;
  return { via: queue && i >= 0 ? viaOf(queue.href) : "", back: queue && i >= 0 ? queue.href : "/admin/hot-leads", i, total: queue?.leads.length ?? 0, prev: i > 0 ? queue!.leads[i - 1] : null, next: i >= 0 ? (queue!.leads[i + 1] ?? null) : null };
}

/** Stays at the top of a lead's page while you scroll. */
export function LeadNav({ id }: { id: number }) {
  const { back, i, total, prev, next, via } = usePlace(id);
  return (
    <nav aria-label="Leads in this list" className="sticky top-0 z-30 -mx-4 -mt-6 flex items-center justify-between gap-3 border-b border-line bg-paper/95 px-4 py-3 backdrop-blur sm:-mx-8 sm:-mt-8 sm:px-8">
      <Link href={back} className="inline-flex shrink-0 items-center gap-1 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> Hot leads
      </Link>
      {i >= 0 ? (
        <div className="flex min-w-0 items-center gap-2">
          <span className="hidden shrink-0 text-sm tabular-nums text-muted sm:inline">
            {i + 1} of {total}
          </span>
          {prev ? (
            <Link href={`/admin/hot-leads/${prev.id}${via}`} className="btn-ghost shrink-0 px-3 py-2 text-sm" title={prev.name} aria-label={`Previous lead: ${prev.name}`}>
              <ArrowLeft className="size-4" />
            </Link>
          ) : null}
          {next ? (
            <Link href={`/admin/hot-leads/${next.id}${via}`} className="btn-primary min-w-0 px-4 py-2 text-sm" title={next.name}>
              <span className="shrink-0">Next lead</span>
              <span className="hidden max-w-48 truncate font-normal opacity-80 md:inline">{next.name}</span>
              <ArrowRight className="size-4 shrink-0" />
            </Link>
          ) : (
            <Link href={back} className="btn-primary px-4 py-2 text-sm">
              Last one. Back to the list
            </Link>
          )}
        </div>
      ) : null}
    </nav>
  );
}

/** The same step, right where you finished sending. */
export function NextLead({ id }: { id: number }) {
  const { next, via } = usePlace(id);
  if (!next) return null;
  return (
    <Link href={`/admin/hot-leads/${next.id}${via}`} className="btn-primary" title={next.name}>
      Next lead <ArrowRight className="size-4" />
    </Link>
  );
}
