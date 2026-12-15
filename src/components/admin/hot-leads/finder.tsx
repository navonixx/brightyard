"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { BadgeCheck, Loader2, Pause, Search } from "lucide-react";
import { hlFindNext, hlPageInactive } from "@/app/admin/hot-leads-actions";

type Line = { name: string; good: boolean; why: string };

/** Checks businesses on Google one by one and keeps only the ones that are really working. */
export function Finder({ used: usedAtLoad, cap, waiting }: { used: number; cap: number; waiting: number }) {
  const router = useRouter();
  const [running, setRunning] = useState(false);
  const [lines, setLines] = useState<Line[]>([]);
  const [used, setUsed] = useState(usedAtLoad);
  const [note, setNote] = useState<string | null>(null);
  const stop = useRef(false);
  const good = lines.filter((l) => l.good).length;

  const run = async () => {
    stop.current = false;
    setRunning(true);
    setNote(null);
    let misses = 0;
    while (!stop.current) {
      try {
        const r = await hlFindNext();
        misses = 0;
        setUsed(r.used);
        if (r.done) {
          setNote(r.message ?? null);
          break;
        }
        setLines((prev) => [{ name: r.name ?? "", good: Boolean(r.good), why: r.why ?? "" }, ...prev]);
      } catch {
        if (++misses >= 3) {
          setNote("Google or the connection isn't answering. Try again in a few minutes.");
          break;
        }
      }
    }
    setRunning(false);
    router.refresh();
  };

  return (
    <section className="card p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold">Find active businesses</h2>
          <p className="mt-1 max-w-2xl text-sm text-muted">
            Google tells us who is open and got a customer review this year. Only businesses with no website or a weak one get listed. Free checks used this month: {used} of {cap}. Still to check: {waiting.toLocaleString("en-US")}.
          </p>
        </div>
        {running ? (
          <button type="button" className="btn-ghost" onClick={() => (stop.current = true)}>
            <Pause className="size-4" /> Stop
          </button>
        ) : (
          <button type="button" className="btn-primary" onClick={run} disabled={used >= cap}>
            <Search className="size-4" /> {used >= cap ? "Done for this month" : "Find active businesses"}
          </button>
        )}
      </div>
      {running || lines.length || note ? (
        <div className="mt-4 rounded-xl bg-paper p-4 text-sm" role="status">
          <p className="flex items-center gap-2 font-medium">
            {running ? <Loader2 className="size-4 animate-spin" /> : null}
            {lines.length} checked, {good} good
            {note ? <span className="font-normal text-muted">· {note}</span> : null}
          </p>
          {lines.length ? (
            <ul className="mt-2 max-h-40 space-y-1 overflow-y-auto">
              {lines.map((l, i) => (
                <li key={lines.length - i} className={l.good ? "font-medium text-emerald-700" : "text-muted"}>
                  {l.good ? <BadgeCheck className="mr-1 inline size-4" /> : null}
                  {l.name} · {l.why}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

/** Facebook's own page box: the date of their last post, without opening Facebook. */
export function FacebookPage({ id, url, inactive }: { id: number; url: string; inactive: boolean }) {
  const [pending, start] = useTransition();
  return (
    <section className="card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Their Facebook</h2>
        <button type="button" className="btn-ghost px-3 py-1.5 text-xs" disabled={pending} onClick={() => start(async () => void (await hlPageInactive(id, !inactive)))}>
          {pending ? "Saving…" : inactive ? "It is active after all" : "Page is inactive"}
        </button>
      </div>
      {inactive ? (
        <p className="mt-2 text-sm text-muted">Marked inactive. This lead is worked by email or phone only.</p>
      ) : (
        <>
          <p className="mt-1 text-sm text-muted">Look at the date of the last post. If it&apos;s old, press “Page is inactive” and use email instead.</p>
          <iframe
            title="Their latest Facebook posts"
            src={`https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(url)}&tabs=timeline&width=340&height=420&small_header=true&adapt_container_width=true&hide_cover=true&show_facepile=false`}
            width={340}
            height={420}
            loading="lazy"
            className="mt-3 w-full max-w-[340px] rounded-lg border border-line bg-white"
          />
        </>
      )}
    </section>
  );
}
