"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Download, Loader2, Search, X } from "lucide-react";
import type { Column, LeadPage, Option } from "@/lib/leads-db";
import { SocialIcons } from "@/components/admin/social-icons";

/**
 * Spreadsheet-style grid for very large tables: only the rows on screen are rendered
 * (fixed row height + spacer rows, re-rendered only when the visible block changes),
 * and the next page loads as you near the bottom.
 */
const ROW = 36;
const BLOCK = 8; // re-render only when scrolling crosses a block of rows
const OVERSCAN = 24;

type SelectDef = { key: string; label: string; options: Option[] };
type Filters = Record<string, string | boolean | undefined>;

function width(c: Column) {
  if (c.name === "id") return 80;
  if (c.name === "socials") return 170;
  if (SCORE[c.name]) return 130;
  if (/^(name|address|website|email|emails|socials|extra|pay_signals|pain_signals|site_issues|sources|category)$/.test(c.name)) return 260;
  if (c.numeric) return 110;
  return 170;
}

const SCORE: Record<string, string> = { pay_score: "#16a34a", pain_score: "#db2777", site_score: "#7c3aed" };
type Kind = "socials" | "score" | "num" | "text";
const kindOf = (c: Column): Kind => (c.name === "socials" ? "socials" : SCORE[c.name] ? "score" : c.numeric ? "num" : "text");

function socialsOf(v: string): Record<string, string> | null {
  if (!v.startsWith("{")) return null;
  try {
    return JSON.parse(v) as Record<string, string>;
  } catch {
    return null;
  }
}

function Value({ v, kind, color }: { v: string; kind: Kind; color?: string }) {
  if (!v) return null;
  if (kind === "socials") return <SocialIcons socials={socialsOf(v)} />;
  if (kind === "score") {
    const n = Math.max(0, Math.min(100, Number(v) || 0));
    return (
      <span className="flex items-center gap-2">
        <span className="h-1.5 w-14 overflow-hidden rounded-full bg-line/70">
          <span className="block h-full rounded-full" style={{ width: `${n}%`, background: color }} />
        </span>
        <span className="tabular-nums">{n}</span>
      </span>
    );
  }
  if (/^https?:\/\/\S+$/.test(v)) {
    return (
      <a href={v} target="_blank" rel="noreferrer" className="text-brand hover:underline">
        {v.replace(/^https?:\/\/(www\.)?/, "")}
      </a>
    );
  }
  return <>{v}</>;
}

const pretty = (v: string) => v.replace(/[_-]+/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());

const Row = memo(function Row({ index, cells, kinds, colors }: { index: number; cells: string[]; kinds: Kind[]; colors: (string | undefined)[] }) {
  return (
    <tr style={{ height: ROW }} className="hover:bg-brand-soft/40">
      <td className="sticky left-0 border-b border-r border-line bg-card px-2 tabular-nums text-muted">{index + 1}</td>
      {cells.map((v, j) => (
        <td
          key={j}
          className={`overflow-hidden text-ellipsis whitespace-nowrap border-b border-line px-2 ${kinds[j] === "num" ? "tabular-nums" : ""}`}
          title={kinds[j] === "text" && v.length > 24 ? v : undefined}
        >
          <Value v={v} kind={kinds[j]} color={colors[j]} />
        </td>
      ))}
    </tr>
  );
});

type Props = {
  tab: string;
  columns: Column[];
  initial: LeadPage;
  /** Filters the page opens with (and Clear goes back to); the first page of rows already uses them. */
  defaults?: Filters;
  total: number;
  selects: SelectDef[];
  engine: boolean;
  query: (tab: string, after: number, filters: Filters, withCount: boolean) => Promise<LeadPage>;
  cities: (tab: string, state: string) => Promise<Option[]>;
};

export function LeadsGrid({ tab, columns, initial, total: initialTotal, selects, engine, query, cities, defaults = {} }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [rows, setRows] = useState(initial.rows);
  const [next, setNext] = useState(initial.nextAfter);
  const [total, setTotal] = useState(initialTotal);
  const [loading, setLoading] = useState<"" | "more" | "reset">("");
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<Filters>(defaults);
  const [search, setSearch] = useState("");
  const [cityOptions, setCityOptions] = useState<Option[] | null>(null);
  const [block, setBlock] = useState({ first: 0, last: 40 });
  const busy = useRef(false);
  const generation = useRef(0);
  const firstRun = useRef(true);

  const widths = useMemo(() => columns.map(width), [columns]);
  const kinds = useMemo(() => columns.map(kindOf), [columns]);
  const colors = useMemo(() => columns.map((c) => SCORE[c.name]), [columns]);
  const tableWidth = 56 + widths.reduce((a, b) => a + b, 0);
  const active = Object.entries(filters).filter(([k, v]) => k !== "q" && v && defaults[k] !== v).length + Object.keys(defaults).filter((k) => !filters[k]).length;

  const set = (key: string, value: string | boolean | undefined) => setFilters((f) => ({ ...f, [key]: value || undefined, ...(key === "state" ? { city: undefined } : {}) }));

  // Typing in the search box waits a moment before reloading.
  useEffect(() => {
    const t = setTimeout(() => setFilters((f) => (f.q === (search.trim() || undefined) ? f : { ...f, q: search.trim() || undefined })), 350);
    return () => clearTimeout(t);
  }, [search]);

  // Picking a state narrows the city list.
  useEffect(() => {
    const state = typeof filters.state === "string" ? filters.state : "";
    if (!state) {
      const t = setTimeout(() => setCityOptions(null), 0);
      return () => clearTimeout(t);
    }
    let live = true;
    cities(tab, state)
      .then((o) => live && setCityOptions(o))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [filters.state, tab, cities]);

  // Any filter change → start again from the first row (with a fresh count).
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    const gen = ++generation.current;
    busy.current = true;
    const start = setTimeout(() => {
      setLoading("reset");
      setError(null);
    }, 0);
    query(tab, 0, filters, true)
      .then((page) => {
        if (gen !== generation.current) return;
        setRows(page.rows);
        setNext(page.nextAfter);
        setTotal(page.total ?? page.rows.length);
        box.current?.scrollTo({ top: 0 });
      })
      .catch(() => gen === generation.current && setError("Couldn't load — check the connection and try again."))
      .finally(() => {
        if (gen === generation.current) {
          busy.current = false;
          setLoading("");
        }
      });
    return () => clearTimeout(start);
  }, [filters, tab, query]);

  const more = useCallback(() => {
    if (busy.current || next === null) return;
    busy.current = true;
    setLoading("more");
    const gen = generation.current;
    query(tab, next, filters, false)
      .then((page) => {
        if (gen !== generation.current) return;
        setRows((r) => r.concat(page.rows));
        setNext(page.nextAfter);
        setError(null);
      })
      .catch(() => setError("Couldn't load more — scroll a little to retry."))
      .finally(() => {
        if (gen === generation.current) {
          busy.current = false;
          setLoading("");
        }
      });
  }, [query, next, filters, tab]);

  // Track which block of rows is on screen; state changes only when the block changes.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const first = Math.max(0, Math.floor(el.scrollTop / ROW / BLOCK) * BLOCK - OVERSCAN);
      const last = Math.ceil((el.scrollTop + el.clientHeight) / ROW / BLOCK) * BLOCK + OVERSCAN;
      setBlock((b) => (b.first === first && b.last === last ? b : { first, last }));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    raf = requestAnimationFrame(update);
    el.addEventListener("scroll", onScroll, { passive: true });
    const ro = new ResizeObserver(onScroll);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", onScroll);
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  const start = Math.min(block.first, rows.length);
  const end = Math.min(rows.length, block.last);

  // Near the bottom → fetch the next page early, so scrolling rarely has to wait.
  useEffect(() => {
    if (end >= rows.length - 80) more();
  }, [end, rows.length, more]);

  const selectClass = "h-9 rounded-lg border border-line bg-card px-2 text-sm outline-none focus:border-brand";

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <label className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, phone, website…"
            className="h-9 w-full rounded-lg border border-line bg-card pl-9 pr-3 text-sm outline-none focus:border-brand"
          />
        </label>
        {selects.map((s) => {
          const options = s.key === "city" && cityOptions ? cityOptions : s.options;
          const value = typeof filters[s.key] === "string" ? (filters[s.key] as string) : "";
          return (
            <select key={s.key} value={value} onChange={(e) => set(s.key, e.target.value)} className={`${selectClass} max-w-44 ${value ? "border-brand text-ink" : "text-muted"}`} aria-label={s.label}>
              <option value="">{s.label}: All</option>
              {options.map((o) => (
                <option key={o.v} value={o.v}>
                  {s.key === "state" || s.key === "city" ? o.v : pretty(o.v)} ({o.n.toLocaleString("en-US")})
                </option>
              ))}
            </select>
          );
        })}
        <select value={(filters.email as string) ?? ""} onChange={(e) => set("email", e.target.value)} className={`${selectClass} ${filters.email ? "border-brand text-ink" : "text-muted"}`} aria-label="Email">
          <option value="">Email: Any</option>
          <option value="yes">Has email</option>
          <option value="no">No email</option>
        </select>
        <select value={(filters.website as string) ?? ""} onChange={(e) => set("website", e.target.value)} className={`${selectClass} ${filters.website ? "border-brand text-ink" : "text-muted"}`} aria-label="Website">
          <option value="">Website: Any</option>
          <option value="yes">Has website</option>
          <option value="no">No website</option>
        </select>
        {engine ? (
          <>
            <select value={(filters.social as string) ?? ""} onChange={(e) => set("social", e.target.value)} className={`${selectClass} ${filters.social ? "border-brand text-ink" : "text-muted"}`} aria-label="Social media">
              <option value="">Social: Any</option>
              <option value="any">Has any social</option>
              <option value="facebook">Facebook</option>
              <option value="instagram">Instagram</option>
              <option value="linkedin">LinkedIn</option>
              <option value="youtube">YouTube</option>
              <option value="tiktok">TikTok</option>
              <option value="x">X / Twitter</option>
            </select>
            <select
              value={(filters.activity as string) ?? ""}
              onChange={(e) => set("activity", e.target.value)}
              className={`${selectClass} ${filters.activity ? "border-brand text-ink" : "text-muted"}`}
              aria-label="Active this year"
              title="Best chance = active this year, an email that receives mail, not contacted yet, and no website or a weak/old one. Active = a Google review this year, website updated this year, or registered this year."
            >
              <option value="best">⭐ Best chance</option>
              <option value="active">Active this year</option>
              <option value="unproven">No proof yet</option>
              <option value="inactive">Closed or old</option>
              <option value="">Activity: All</option>
            </select>
            <select
              value={(filters.proof as string) ?? ""}
              onChange={(e) => set("proof", e.target.value)}
              className={`${selectClass} ${filters.proof ? "border-brand text-ink" : "text-muted"}`}
              aria-label="Proof of activity"
            >
              <option value="">Proof: Any</option>
              <option value="google">Google review this year</option>
              <option value="website">Website updated this year</option>
              <option value="instagram">Instagram post this year</option>
              <option value="registered">New business (registered this year)</option>
              <option value="sec">Raised money (SEC filing)</option>
            </select>
            <button
              type="button"
              onClick={() => set("hot", !filters.hot)}
              className={`h-9 rounded-lg border px-3 text-sm font-medium ${filters.hot ? "border-brand bg-brand text-white" : "border-line bg-card text-muted hover:text-ink"}`}
            >
              🔥 Hot leads
            </button>
          </>
        ) : null}
        {active || search ? (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setFilters(defaults);
            }}
            className="flex h-9 items-center gap-1 rounded-lg px-2 text-sm text-muted hover:text-ink"
          >
            <X className="size-4" /> Clear
          </button>
        ) : null}
        {engine ? (
          <a
            href={`/admin/leads-db-export?f=${encodeURIComponent(JSON.stringify(filters))}`}
            className="flex h-9 items-center gap-1 rounded-lg border border-line bg-card px-3 text-sm font-medium text-muted hover:text-ink"
            title="Download these leads as a spreadsheet (up to 50,000)"
          >
            <Download className="size-4" /> Download CSV
          </a>
        ) : null}
        <p className="ml-auto text-sm text-muted">
          <b className="text-ink">{total.toLocaleString("en-US")}</b> leads · {rows.length.toLocaleString("en-US")} loaded · {columns.length} fields
        </p>
      </div>
      {error ? <p className="text-sm text-danger">{error}</p> : null}

      <div className="relative min-h-[420px] flex-1 overflow-hidden rounded-xl border border-line bg-card">
        {loading === "reset" ? (
          <div className="absolute inset-x-0 top-0 z-30 h-0.5 overflow-hidden bg-brand-soft">
            <div className="h-full w-1/3 animate-[ldbar_1s_ease-in-out_infinite] bg-brand" />
          </div>
        ) : null}
        <div ref={box} className={`absolute inset-0 overflow-auto overscroll-contain transition-opacity ${loading === "reset" ? "opacity-50" : ""}`} style={{ contain: "strict" }}>
          <table className="table-fixed border-separate border-spacing-0 text-xs" style={{ width: tableWidth }}>
            <colgroup>
              <col style={{ width: 56 }} />
              {widths.map((w, i) => (
                <col key={columns[i].name} style={{ width: w }} />
              ))}
            </colgroup>
            <thead>
              <tr>
                <th className="sticky left-0 top-0 z-20 border-b border-r border-line bg-paper px-2 py-2.5 text-left font-semibold text-muted">#</th>
                {columns.map((c) => (
                  <th key={c.name} className="sticky top-0 z-10 truncate border-b border-line bg-paper px-2 py-2.5 text-left font-semibold text-muted" title={c.name}>
                    {pretty(c.name)}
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
                <Row key={r.id} index={start + i} cells={r.cells} kinds={kinds} colors={colors} />
              ))}
              {end < rows.length ? (
                <tr style={{ height: (rows.length - end) * ROW }}>
                  <td colSpan={columns.length + 1} />
                </tr>
              ) : null}
            </tbody>
          </table>
          {!rows.length && !loading ? <p className="p-10 text-center text-sm text-muted">No leads match these filters.</p> : null}
          {next === null && rows.length ? <p className="p-4 text-center text-xs text-muted">That&apos;s every lead ({rows.length.toLocaleString("en-US")}).</p> : null}
          {next !== null ? <div style={{ height: ROW * 2 }} /> : null}
        </div>
        {loading === "more" ? (
          <div className="pointer-events-none absolute inset-x-0 bottom-3 z-30 flex justify-center">
            <span className="flex items-center gap-2 rounded-full bg-ink px-4 py-1.5 text-xs font-medium text-paper shadow-lg">
              <Loader2 className="size-3.5 animate-spin" /> Loading more leads…
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
