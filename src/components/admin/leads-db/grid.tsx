"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Loader2, Search } from "lucide-react";
import type { Column, LeadPage } from "@/lib/leads-db";

/**
 * Spreadsheet-style grid for very large tables: only the rows on screen are rendered
 * (fixed row height + spacer rows), and the next page loads as you near the bottom.
 */
const ROW = 36;
const OVERSCAN = 12;

function width(c: Column) {
  if (c.name === "id") return 80;
  if (/^(name|address|website|email|emails|socials|extra|pay_signals|pain_signals|site_issues|sources|category)$/.test(c.name)) return 260;
  if (c.numeric) return 110;
  return 170;
}

function Cell({ value }: { value: string }) {
  if (/^https?:\/\/\S+$/.test(value)) {
    return (
      <a href={value} target="_blank" rel="noreferrer" className="text-brand hover:underline">
        {value.replace(/^https?:\/\/(www\.)?/, "")}
      </a>
    );
  }
  return <>{value}</>;
}

type Props = {
  tab: string;
  columns: Column[];
  initial: LeadPage;
  total: number;
  load: (tab: string, after: number, search: string) => Promise<LeadPage>;
  count: (tab: string, search: string) => Promise<number>;
};

export function LeadsGrid({ tab, columns, initial, total: initialTotal, load, count }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [rows, setRows] = useState(initial.rows);
  const [next, setNext] = useState(initial.nextAfter);
  const [total, setTotal] = useState(initialTotal);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [view, setView] = useState({ top: 0, height: 800 });
  const busy = useRef(false);
  const generation = useRef(0);

  const widths = useMemo(() => columns.map(width), [columns]);
  const tableWidth = 56 + widths.reduce((a, b) => a + b, 0);

  // A new search starts again from the first row.
  useEffect(() => {
    const t = setTimeout(() => setQuery(search.trim()), 350);
    return () => clearTimeout(t);
  }, [search]);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const gen = ++generation.current;
    busy.current = true;
    setLoading(true);
    setError(null);
    Promise.all([load(tab, 0, query), count(tab, query)])
      .then(([page, n]) => {
        if (gen !== generation.current) return;
        setRows(page.rows);
        setNext(page.nextAfter);
        setTotal(n);
        box.current?.scrollTo({ top: 0 });
      })
      .catch(() => gen === generation.current && setError("Couldn't load — check the connection and try again."))
      .finally(() => {
        if (gen === generation.current) {
          busy.current = false;
          setLoading(false);
        }
      });
  }, [query, tab, load, count]);

  const more = useCallback(() => {
    if (busy.current || next === null) return;
    busy.current = true;
    setLoading(true);
    const gen = generation.current;
    load(tab, next, query)
      .then((page) => {
        if (gen !== generation.current) return;
        setRows((r) => [...r, ...page.rows]);
        setNext(page.nextAfter);
        setError(null);
      })
      .catch(() => setError("Couldn't load more — scroll again to retry."))
      .finally(() => {
        if (gen === generation.current) {
          busy.current = false;
          setLoading(false);
        }
      });
  }, [load, next, query, tab]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      setView({ top: el.scrollTop, height: el.clientHeight });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    raf = requestAnimationFrame(update);
    el.addEventListener("scroll", onScroll, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", onScroll);
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  const start = Math.max(0, Math.floor(view.top / ROW) - OVERSCAN);
  const end = Math.min(rows.length, Math.ceil((view.top + view.height) / ROW) + OVERSCAN);

  // Near the bottom → fetch the next page.
  useEffect(() => {
    if (end >= rows.length - 40) more();
  }, [end, rows.length, more]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <label className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, city, state, website, phone"
            className="w-full rounded-xl border border-line bg-card py-2 pl-9 pr-3 text-sm outline-none focus:border-brand"
          />
        </label>
        <p className="text-sm text-muted">
          Showing <b className="text-ink">{rows.length.toLocaleString("en-US")}</b> of <b className="text-ink">{total.toLocaleString("en-US")}</b> · {columns.length} fields
          {loading ? <Loader2 className="ml-2 inline size-4 animate-spin align-[-3px]" /> : null}
        </p>
        {error ? <p className="text-sm text-danger">{error}</p> : null}
      </div>

      <div ref={box} className="h-[calc(100dvh-260px)] min-h-[360px] overflow-auto rounded-xl border border-line bg-card">
        <table className="table-fixed border-separate border-spacing-0 text-xs" style={{ width: tableWidth }}>
          <colgroup>
            <col style={{ width: 56 }} />
            {widths.map((w, i) => (
              <col key={columns[i].name} style={{ width: w }} />
            ))}
          </colgroup>
          <thead>
            <tr>
              <th className="sticky left-0 top-0 z-20 border-b border-r border-line bg-paper px-2 py-2 text-left font-semibold text-muted">#</th>
              {columns.map((c) => (
                <th key={c.name} className="sticky top-0 z-10 truncate border-b border-line bg-paper px-2 py-2 text-left font-semibold text-muted" title={c.name}>
                  {c.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {start > 0 ? (
              <tr style={{ height: start * ROW }}>
                <td colSpan={columns.length + 1} />
              </tr>
            ) : null}
            {rows.slice(start, end).map((r, i) => (
              <tr key={r.id} style={{ height: ROW }} className="hover:bg-brand-soft/40">
                <td className="sticky left-0 border-b border-r border-line bg-card px-2 tabular-nums text-muted">{start + i + 1}</td>
                {r.cells.map((v, j) => (
                  <td key={j} className={`overflow-hidden text-ellipsis whitespace-nowrap border-b border-line px-2 ${columns[j].numeric ? "text-right tabular-nums" : ""}`} title={v.length > 24 ? v : undefined}>
                    <Cell value={v} />
                  </td>
                ))}
              </tr>
            ))}
            {end < rows.length ? (
              <tr style={{ height: (rows.length - end) * ROW }}>
                <td colSpan={columns.length + 1} />
              </tr>
            ) : null}
          </tbody>
        </table>
        {!rows.length && !loading ? <p className="p-10 text-center text-sm text-muted">No leads match.</p> : null}
        {next === null && rows.length ? <p className="p-4 text-center text-xs text-muted">That&apos;s every lead.</p> : null}
      </div>
    </div>
  );
}
