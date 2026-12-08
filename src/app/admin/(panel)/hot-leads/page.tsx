import { Suspense } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { HOT_PAGE, hotCounts, listHot, STAGES, stageOf, type Stage } from "@/lib/leadengine/dm";
import { STATES } from "@/lib/leadengine/cities";
import { nicheLabel } from "@/lib/leadengine/niches";
import { PageSkeleton } from "@/components/admin/skeleton";
import { SentMark } from "@/components/admin/hot-leads/dm-box";

type SP = Promise<Record<string, string | string[] | undefined>>;

export default function HotLeadsPage({ searchParams }: { searchParams: SP }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <HotLeads searchParams={searchParams} />
    </Suspense>
  );
}

const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

const PILL: Record<Stage, string> = {
  todo: "bg-paper text-muted",
  ready: "bg-sky-100 text-sky-700",
  sent: "bg-emerald-100 text-emerald-700",
  nudge: "bg-amber-100 text-amber-800",
  replied: "bg-brand-soft text-brand",
  all: "bg-paper text-muted",
};
const PILL_TEXT: Record<Stage, string> = { todo: "New", ready: "Message ready", sent: "", nudge: "Follow-up due", replied: "Replied" , all: "" };
const day = (v: unknown) => (v ? new Date(String(v)).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : null);
const ICON: Record<string, string> = { facebook: "Facebook", instagram: "Instagram", linkedin: "LinkedIn" };

async function HotLeads({ searchParams }: { searchParams: SP }) {
  await requireAdmin();
  const sp = await searchParams;
  const f = { stage: str(sp.stage) || "todo", platform: str(sp.platform), state: str(sp.state), q: str(sp.q).slice(0, 80), page: Number(str(sp.page)) || 1 };
  const [{ rows, total, page, stage }, counts] = await Promise.all([listHot(f), hotCounts()]);
  const pages = Math.max(1, Math.ceil(total / HOT_PAGE));
  const qs = (patch: Record<string, string | number | undefined>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...f, ...patch })) if (v !== undefined && v !== "" && !(k === "page" && v === 1) && !(k === "stage" && v === "todo")) p.set(k, String(v));
    const s = p.toString();
    return s ? `/admin/hot-leads?${s}` : "/admin/hot-leads";
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-brand">Hot leads</p>
        <h1 className="font-display text-3xl font-semibold tracking-tight">Message them on social media</h1>
        <p className="mt-1 max-w-3xl text-sm text-muted">
          Businesses that can pay, have a real problem with their website and have a Facebook, Instagram or LinkedIn page. Open one, build their website, copy the message and send it from your account. Send about 15 to 25 a day, by hand. Never use bots, they get accounts blocked.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(Object.keys(STAGES) as Stage[]).map((k) => (
          <Link
            key={k}
            href={qs({ stage: k, page: 1 })}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium ${stage === k ? "border-brand bg-brand text-white" : "border-line bg-card text-ink hover:border-brand"}`}
          >
            {STAGES[k].label} <span className={stage === k ? "text-white/80" : "text-muted"}>{counts[k].toLocaleString("en-US")}</span>
          </Link>
        ))}
      </div>

      <form className="card flex flex-wrap items-end gap-2 p-4" action="/admin/hot-leads">
        <input type="hidden" name="stage" value={stage} />
        <input name="q" defaultValue={f.q} placeholder="Search business or city" className="input w-60 py-2" />
        <select name="platform" defaultValue={f.platform} className="input w-auto py-2" aria-label="Platform">
          <option value="">All platforms</option>
          <option value="facebook">Facebook</option>
          <option value="instagram">Instagram</option>
          <option value="linkedin">LinkedIn</option>
        </select>
        <select name="state" defaultValue={f.state} className="input w-auto py-2" aria-label="State">
          <option value="">All states</option>
          {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <button className="btn-primary py-2">Filter</button>
        <Link href={qs({ q: undefined, platform: undefined, state: undefined, page: 1 })} className="btn-ghost py-2">Reset</Link>
      </form>

      <div className="card overflow-hidden">
        {rows.length ? (
          <ul className="divide-y divide-line">
            {rows.map((l, i) => {
              const st = stageOf(l);
              const top = l.pain_signals?.find((p) => p.key !== "site_unreachable") ?? l.pain_signals?.[0];
              const platforms = ["facebook", "instagram", "linkedin"].filter((p) => l.socials?.[p]);
              return (
                <li key={l.id} className={`flex items-center gap-3 pr-4 ${l.extra?.dmSentAt ? "border-l-4 border-emerald-500 bg-emerald-50/40" : "border-l-4 border-transparent"}`}>
                  <Link href={`/admin/hot-leads/${l.id}`} className="flex min-w-0 flex-1 items-center gap-4 py-3.5 pl-4 hover:bg-brand-soft/40">
                    <span className="w-8 shrink-0 text-right text-xs tabular-nums text-muted">{(page - 1) * HOT_PAGE + i + 1}</span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="truncate font-semibold">{l.name}</span>
                        {PILL_TEXT[st] ? <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${PILL[st]}`}>{PILL_TEXT[st]}</span> : null}
                        {l.lead_id && st === "todo" ? <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[11px] text-sky-700">Website built</span> : null}
                        {l.status === "contacted" && l.extra?.contactVia !== "dm" ? <span className="rounded-full bg-paper px-2 py-0.5 text-[11px] text-muted">Emailed</span> : null}
                      </span>
                      <span className="block truncate text-xs text-muted">
                        {[l.kind === "business" ? nicheLabel(l.niche) : l.category, [l.city, l.state].filter(Boolean).join(", ")].filter(Boolean).join(" · ")}
                        {top ? ` · ⚠️ ${top.label}` : ""}
                      </span>
                    </span>
                    <span className="hidden shrink-0 gap-1 sm:flex">
                      {platforms.map((p) => (
                        <span key={p} className="rounded-md border border-line px-2 py-0.5 text-[11px] text-muted">{ICON[p]}</span>
                      ))}
                    </span>
                    <span className="hidden w-28 shrink-0 text-right text-xs text-muted md:block">
                      pay <strong className="text-emerald-600">{l.pay_score}</strong> · pain <strong className="text-pink-600">{l.pain_score}</strong>
                    </span>
                    <ChevronRight className="size-4 shrink-0 text-muted" />
                  </Link>
                  <SentMark id={l.id} sentAt={day(l.extra?.dmSentAt)} sentVia={(l.extra?.dmVia as string) ?? null} platforms={platforms} />
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="p-10 text-center text-sm text-muted">
            {stage === "todo" ? "No hot leads with social media yet. Press Start on the Lead Engine and they show up here." : "Nothing here right now."}
          </p>
        )}
      </div>

      {pages > 1 ? (
        <div className="flex items-center justify-center gap-2 text-sm">
          {page > 1 ? <Link href={qs({ page: page - 1 })} className="btn-ghost">← Prev</Link> : null}
          <span className="text-muted">Page {page} of {pages.toLocaleString("en-US")} · {total.toLocaleString("en-US")} businesses</span>
          {page < pages ? <Link href={qs({ page: page + 1 })} className="btn-ghost">Next →</Link> : null}
        </div>
      ) : null}
    </div>
  );
}
