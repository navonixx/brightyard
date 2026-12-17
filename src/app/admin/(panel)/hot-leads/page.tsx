import { Suspense } from "react";
import Link from "next/link";
import { ChevronRight, Globe, Mail, MessageCircle, Phone } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { channelCounts, CHANNELS, dueOn, freshOn, HOT_PAGE, hotCounts, listHot, segmentOf, SOCIAL_CAPS, TABS, todayList, uncheckedCount, yesFromLeads, type Channel, type Tab, type TodayRow } from "@/lib/leadengine/hot";
import { checksThisMonth, MONTHLY_CHECKS } from "@/lib/leadengine/verify";
import { history, nextTouch, type TouchKey } from "@/lib/leadengine/cadence";
import type { Lead } from "@/lib/leadengine/leads";
import { STATES } from "@/lib/leadengine/cities";
import { NICHES, nicheLabel } from "@/lib/leadengine/niches";
import { PageSkeleton } from "@/components/admin/skeleton";
import { FilterForm } from "@/components/admin/hot-leads/filter-form";
import { RememberList } from "@/components/admin/hot-leads/lead-nav";
import { Finder } from "@/components/admin/hot-leads/finder";

type SP = Promise<Record<string, string | string[] | undefined>>;

export default function HotLeadsPage({ searchParams }: { searchParams: SP }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <HotLeads searchParams={searchParams} />
    </Suspense>
  );
}

const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const day = (t: number | null) => (t ? new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : null);

const INTRO: Record<Tab, string> = {
  today: "Work from the top. Follow-ups come first, then new businesses. Open one, read the message, send it.",
  yes: "People who said yes or wrote back. Answer these before anything else.",
  nosite: "Active businesses with no website, checked on Google. Ask first, and build the site only after they say yes.",
  weak: "Active businesses, checked on Google, whose website has a problem anyone can see. Offer to show them a better one.",
  sent: "Already contacted, no answer yet. Follow-ups show up in Send today on the right day.",
};

async function HotLeads({ searchParams }: { searchParams: SP }) {
  await requireAdmin();
  const sp = await searchParams;
  const tab = (Object.keys(TABS).includes(str(sp.tab)) ? str(sp.tab) : "today") as Tab;
  // Request-time server render: reading the clock here is intended.
  // eslint-disable-next-line react-hooks/purity
  const now = Date.now();
  const [counts, extraYes] = await Promise.all([hotCounts(), yesFromLeads()]);
  const badge: Record<Tab, number | null> = { today: null, yes: counts.yes + extraYes.length, nosite: counts.nosite, weak: counts.weak, sent: counts.sent };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">Hot leads</h1>
        <p className="mt-1 max-w-3xl text-sm text-muted">{INTRO[tab]}</p>
      </div>

      <nav className="flex flex-wrap gap-2" aria-label="Hot lead lists">
        {(Object.keys(TABS) as Tab[]).map((k) => (
          <Link
            key={k}
            href={k === "today" ? "/admin/hot-leads" : `/admin/hot-leads?tab=${k}`}
            aria-current={tab === k ? "page" : undefined}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium ${
              tab === k ? "border-brand bg-brand text-white" : k === "yes" && badge.yes ? "border-emerald-500 bg-emerald-50 text-emerald-800" : "border-line bg-card text-ink hover:border-brand"
            }`}
          >
            {TABS[k].label}
            {badge[k] != null ? <span className={`ml-1.5 ${tab === k ? "text-white/80" : "text-muted"}`}>{badge[k].toLocaleString("en-US")}</span> : null}
          </Link>
        ))}
      </nav>

      {tab === "today" ? <Today now={now} channel={Object.keys(CHANNELS).includes(str(sp.channel)) ? (str(sp.channel) as Channel) : null} show={Number(str(sp.show)) || CHUNK} /> : <List tab={tab} sp={sp} now={now} extraYes={tab === "yes" ? extraYes : []} />}
    </div>
  );
}

// ── Send today ─────────────────────────────────────────────────────────

const CHUNK = 50;
const DO: Record<Channel, { label: string; key: TouchKey }> = {
  facebook: { label: "Message on Facebook", key: "social" },
  instagram: { label: "Message on Instagram", key: "social" },
  linkedin: { label: "Message on LinkedIn", key: "social" },
  email: { label: "Send the first email", key: "email" },
  phone: { label: "Find them on Facebook or call", key: "call" },
};

async function Today({ now, channel, show }: { now: number; channel: Channel | null; show: number }) {
  const [list, counts, picked] = await Promise.all([todayList(now), channelCounts(), channel ? freshOn(channel, show) : null]);
  const { used, cap } = list;
  const due = channel ? list.due.filter((r) => dueOn(r, channel)) : list.due;
  const fresh = picked ? null : list.fresh;
  const href = (c: Channel | null, n?: number) => (c ? `/admin/hot-leads?channel=${c}${n ? `&show=${n}` : ""}` : "/admin/hot-leads");
  const order = [...due.map((r) => r.lead), ...(picked ?? list.fresh.map((r) => r.lead))];
  const meters = [
    { label: "Email", n: used.email, of: cap },
    { label: "Facebook", n: used.facebook, of: SOCIAL_CAPS.facebook },
    { label: "Instagram", n: used.instagram, of: SOCIAL_CAPS.instagram },
  ];
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-3">
        {meters.map((m) => (
          <div key={m.label} className="card px-5 py-4">
            <p className="text-sm text-muted">{m.label} sent today</p>
            <p className="mt-1 font-display text-2xl font-semibold tabular-nums">
              {m.n} <span className="text-base font-normal text-muted">of {m.of}</span>
            </p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line/70">
              <div className={`h-full rounded-full ${m.n >= m.of ? "bg-danger" : "bg-emerald-500"}`} style={{ width: `${Math.min(100, (m.n / Math.max(1, m.of)) * 100)}%` }} />
            </div>
          </div>
        ))}
      </div>
      <FinderCard />
      <nav aria-label="Show one way to reach them" className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-sm font-medium">Show</span>
        {([null, ...(Object.keys(CHANNELS) as Channel[])] as (Channel | null)[])
          .filter((c) => c === null || c === channel || counts[c] > 0)
          .map((c) => (
            <Link
              key={c ?? "all"}
              href={href(c)}
              scroll={false}
              aria-current={channel === c ? "page" : undefined}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium ${channel === c ? "border-ink bg-ink text-white" : "border-line bg-card hover:border-ink"}`}
            >
              {c ? CHANNELS[c].label : "Today's plan"}
              {c ? <span className={`ml-1.5 ${channel === c ? "text-white/75" : "text-muted"}`}>{counts[c].toLocaleString("en-US")}</span> : null}
            </Link>
          ))}
      </nav>
      <RememberList href={href(channel, show > CHUNK ? show : undefined)} leads={order.map((l) => ({ id: l.id, name: l.name }))} />
      {channel && !due.length ? null : <Group title="Follow-ups due" empty="No follow-ups due today." rows={due} via={channel} />}
      {channel && picked ? (
        <section>
          <h2 className="mb-2 font-semibold">
            New businesses {channel === "phone" ? "with only a phone number" : `on ${CHANNELS[channel].label}`} <span className="font-normal text-muted">({counts[channel].toLocaleString("en-US")})</span>
          </h2>
          <div className="card overflow-hidden">
            {picked.length ? (
              <ul className="divide-y divide-line">
                {picked.map((l) => (
                  <Row key={l.id} lead={l} action={DO[channel].label} actionKey={DO[channel].key} via={channel} />
                ))}
              </ul>
            ) : (
              <p className="p-6 text-center text-sm text-muted">Nobody new here right now.</p>
            )}
          </div>
          {picked.length < counts[channel] ? (
            <p className="mt-3 text-center">
              <Link href={href(channel, picked.length + CHUNK)} scroll={false} className="btn-ghost">
                Show {Math.min(CHUNK, counts[channel] - picked.length)} more
              </Link>
            </p>
          ) : null}
        </section>
      ) : null}
      {fresh ? <Group title="New businesses" empty={used.email >= cap ? "Today's limit is reached. Come back tomorrow." : "No checked businesses waiting. Press Find active businesses above."} rows={fresh} /> : null}
    </>
  );
}

async function FinderCard() {
  const [used, waiting] = await Promise.all([checksThisMonth(), uncheckedCount()]);
  return <Finder used={used} cap={MONTHLY_CHECKS} waiting={waiting} />;
}

function Group({ title, rows, empty, via }: { title: string; rows: TodayRow[]; empty: string; via?: Channel | null }) {
  return (
    <section>
      <h2 className="mb-2 font-semibold">
        {title} {rows.length ? <span className="font-normal text-muted">({rows.length})</span> : null}
      </h2>
      <div className="card overflow-hidden">
        {rows.length ? (
          <ul className="divide-y divide-line">
            {rows.map((r) => (
              <Row key={r.lead.id} lead={r.lead} action={r.touch.label} actionKey={r.touch.key} step={`${r.touch.n} of ${r.touch.of}`} via={via} />
            ))}
          </ul>
        ) : (
          <p className="p-6 text-center text-sm text-muted">{empty}</p>
        )}
      </div>
    </section>
  );
}

// ── Lists ──────────────────────────────────────────────────────────────

async function List({ tab, sp, now, extraYes }: { tab: Exclude<Tab, "today">; sp: Awaited<SP>; now: number; extraYes: Awaited<ReturnType<typeof yesFromLeads>> }) {
  const f = { tab, channel: str(sp.channel), state: str(sp.state), niche: str(sp.niche), q: str(sp.q).slice(0, 80), page: Number(str(sp.page)) || 1 };
  const { rows, total, page } = await listHot(f);
  const pages = Math.max(1, Math.ceil(total / HOT_PAGE));
  const href = (n: number) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...f, page: n })) if (v && !(k === "page" && v === 1)) p.set(k, String(v));
    return `/admin/hot-leads?${p}`;
  };
  return (
    <>
      <RememberList href={href(page)} leads={rows.map((l) => ({ id: l.id, name: l.name }))} />
      {tab !== "yes" ? (
        <FilterForm key={JSON.stringify({ ...f, page: 1 })}>
          <input type="hidden" name="tab" value={tab} />
          <input name="q" defaultValue={f.q} placeholder="Search business or city" aria-label="Search" className="input w-52 py-2" />
          <select name="niche" defaultValue={f.niche} className="input w-auto py-2" aria-label="Business type">
            <option value="">All business types</option>
            {NICHES.map((n) => (
              <option key={n.key} value={n.key}>
                {n.label}
              </option>
            ))}
          </select>
          <select name="channel" defaultValue={f.channel} className="input w-auto py-2" aria-label={tab === "sent" ? "Where you wrote to them" : "How to reach them"}>
            <option value="">{tab === "sent" ? "Sent anywhere" : "Any contact"}</option>
            <option value="email">{tab === "sent" ? "Sent by email" : "Has email"}</option>
            <option value="facebook">{tab === "sent" ? "Sent on Facebook" : "Has Facebook"}</option>
            <option value="instagram">{tab === "sent" ? "Sent on Instagram" : "Has Instagram"}</option>
            <option value="linkedin">{tab === "sent" ? "Sent on LinkedIn" : "Has LinkedIn"}</option>
            {tab === "nosite" ? <option value="loved">Good Google reviews</option> : null}
          </select>
          <select name="state" defaultValue={f.state} className="input w-auto py-2" aria-label="State">
            <option value="">All states</option>
            {STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <button className="btn-primary py-2">Filter</button>
          <Link href={`/admin/hot-leads?tab=${tab}`} className="btn-ghost py-2">
            Reset
          </Link>
        </FilterForm>
      ) : null}

      {tab === "nosite" || tab === "weak" ? <FinderCard /> : null}

      <div className="card overflow-hidden">
        {rows.length || extraYes.length ? (
          <ul className="divide-y divide-line">
            {extraYes.map((m) => (
              <li key={m.id}>
                <Link href={`/admin/leads/${m.id}`} className="flex items-center gap-4 bg-emerald-50/60 px-5 py-3.5 hover:bg-emerald-50">
                  <span className="min-w-0 flex-1">
                    <span className="font-semibold">{m.business_name}</span>
                    <span className="block truncate text-xs text-muted">{[[m.city, m.state].filter(Boolean).join(", "), m.email, m.phone].filter(Boolean).join(" · ")}</span>
                  </span>
                  <span className="text-sm font-semibold text-emerald-700">{m.offer_amount ? `Wants it for $${m.offer_amount}` : "Interested"}</span>
                  <ChevronRight className="size-4 text-muted" />
                </Link>
              </li>
            ))}
            {rows.map((l) => {
              const t = nextTouch(l, now);
              const result = l.extra?.claimAmount ? `Wants it for $${l.extra.claimAmount}` : l.status === "won" ? "Won" : l.status === "replied" ? "Replied" : null;
              const plan = t ? `${t.label}${t.due <= now ? " today" : ` on ${day(t.due)}`}` : "Plan finished";
              return <Row key={l.id} lead={l} action={tab === "yes" ? result : tab === "sent" ? plan : null} actionKey={tab === "sent" ? t?.key : undefined} won={tab === "yes"} />;
            })}
          </ul>
        ) : (
          <p className="p-10 text-center text-sm text-muted">{tab === "yes" ? "Nobody yet. The first yes shows up here, and you get an email the moment it happens." : tab === "sent" ? "Nothing here right now." : "Nothing here yet. Press Find active businesses above."}</p>
        )}
      </div>

      {pages > 1 ? (
        <div className="flex items-center justify-center gap-2 text-sm">
          {page > 1 ? (
            <Link href={href(page - 1)} className="btn-ghost">
              ← Prev
            </Link>
          ) : null}
          <span className="text-muted">
            Page {page} of {pages.toLocaleString("en-US")} · {total.toLocaleString("en-US")} businesses
          </span>
          {page < pages ? (
            <Link href={href(page + 1)} className="btn-ghost">
              Next →
            </Link>
          ) : null}
        </div>
      ) : null}
    </>
  );
}

const APPS = [
  { key: "facebook", short: "FB", label: "Facebook", color: "#1877f2" },
  { key: "instagram", short: "IG", label: "Instagram", color: "#d62976" },
  { key: "linkedin", short: "in", label: "LinkedIn", color: "#0a66c2" },
];

const ICON: Record<TouchKey, typeof Mail> = { email: Mail, emailFollow: Mail, emailLast: Mail, social: MessageCircle, socialFollow: MessageCircle, call: Phone };

function Row({ lead: l, action, actionKey, step, won, via: on }: { lead: Lead; action: string | null; actionKey?: TouchKey; step?: string; won?: boolean; via?: Channel | null }) {
  const seg = segmentOf(l);
  const loved = l.rating != null && (l.review_count ?? 0) >= 1;
  const reviewed = l.extra?.gReviewAt ? new Date(String(l.extra.gReviewAt)) : null;
  const quiet = l.extra?.gOk === false;
  const top = seg === "weak" ? l.pain_signals?.find((p) => ["not_mobile", "stale", "site_broken", "no_https"].includes(p.key)) : null;
  const h = history(l);
  const via = String(l.extra?.dmVia ?? "message");
  const marks = [h.email ? `Email ${day(h.email)}` : null, l.extra?.dmSentAt ? `${via[0].toUpperCase()}${via.slice(1)} ${day(h.social)}` : null].filter(Boolean);
  const Icon = actionKey ? ICON[actionKey] : null;
  return (
    <li className={marks.length ? "bg-emerald-50/30" : undefined}>
      <Link href={`/admin/hot-leads/${l.id}${on ? `?via=${on}` : ""}`} className="flex items-center gap-4 px-5 py-3.5 hover:bg-brand-soft/40">
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <span className="truncate font-semibold">{l.name}</span>
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${seg === "nosite" ? "bg-sky-100 text-sky-800" : "bg-amber-100 text-amber-900"}`}>{seg === "nosite" ? "No website" : "Weak website"}</span>
            {loved ? (
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                ★ {l.rating} · {l.review_count}
                {reviewed && !quiet ? ` · last ${reviewed.toLocaleDateString("en-US", { month: "short", year: "numeric" })}` : ""}
              </span>
            ) : null}
            {quiet ? <span className="rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-danger">Looks inactive: {String(l.extra?.gWhy ?? "")}</span> : null}
            {!marks.length && l.extra?.pitch ? <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[11px] font-semibold text-violet-800">Message ready</span> : null}
            {marks.map((m) => (
              <span key={m} className="rounded-full bg-emerald-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                ✓ {m}
              </span>
            ))}
          </span>
          <span className="mt-0.5 block truncate text-xs text-muted">
            {[nicheLabel(l.niche), [l.city, l.state].filter(Boolean).join(", "), top?.label].filter(Boolean).join(" · ")}
          </span>
        </span>
        <span className="hidden shrink-0 items-center gap-2 text-muted sm:flex">
          {l.email ? <Mail className="size-4" aria-label="Has email" /> : null}
          {APPS.filter((a) => l.socials?.[a.key] && !(a.key === "facebook" && l.extra?.fbDead)).map((a) => (
            <span key={a.key} title={a.label} className="grid h-5 min-w-5 place-items-center rounded px-1 text-[10px] font-bold text-white" style={{ background: a.color }}>
              {a.short}
            </span>
          ))}
          {l.phone ? <Phone className="size-4" aria-label="Has phone" /> : null}
          {l.website ? <Globe className="size-4" aria-label="Has website" /> : null}
        </span>
        {action ? (
          <span className={`hidden shrink-0 items-center gap-1.5 text-sm font-medium md:flex ${won ? "text-emerald-700" : "text-brand"}`}>
            {Icon ? <Icon className="size-4" /> : null}
            {action}
            {step ? <span className="text-xs font-normal text-muted">{step}</span> : null}
          </span>
        ) : null}
        <ChevronRight className="size-4 shrink-0 text-muted" />
      </Link>
    </li>
  );
}
