import { Suspense } from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { senderFirstName } from "@/lib/brand";
import { getSettings } from "@/lib/data";
import { nicheLabel } from "@/lib/leadengine/niches";
import { linksFor } from "@/lib/socialclients/links";
import { OFFERS, offerKey } from "@/lib/socialclients/offers";
import { DM_CAPS, FOLLOW_AFTER_DAYS, nicheCounts, replyList, results, READY_AHEAD, START_NICHES, tabCounts, taskFor, today, waitingList, type ResultRow, type SxLead } from "@/lib/socialclients/store";
import { sxFill } from "@/app/admin/social-clients-actions";
import { PageSkeleton } from "@/components/admin/skeleton";
import { CapPicker, Desk, GetReady, type DeskLead } from "@/components/admin/social-clients/desk";
import { Replies, Waiting, type WaitingRow } from "@/components/admin/social-clients/lists";
import { ActionButton } from "@/components/admin/ui";

type SP = Promise<Record<string, string | string[] | undefined>>;
const PATH = "/admin/social-clients";
const TABS = { today: "Today", waiting: "Waiting", replies: "Replies", results: "Results" } as const;
type Tab = keyof typeof TABS;

const INTRO: Record<Tab, string> = {
  today: "One business at a time, with the message already written. Press the button, paste, send. The next one comes by itself.",
  waiting: "Everyone you messaged. When someone answers, find them here and press They replied.",
  replies: "People who wrote back. Answer these before you do anything else.",
  results: "What your messages brought in.",
};

export default function SocialClientsPage({ searchParams }: { searchParams: SP }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SocialClients searchParams={searchParams} />
    </Suspense>
  );
}

const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const ms = (v: Date | string | null) => (v ? new Date(v).getTime() : null);
const day = (v: Date | string | null) => (v ? new Date(v).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : null);

const forDesk = (l: SxLead): DeskLead => ({
  id: l.lead_id,
  name: l.name,
  place: [l.city, l.state].filter(Boolean).join(", "),
  kind: l.niche ? nicheLabel(l.niche) : "",
  handle: l.handle,
  post: l.post ?? {},
  version: l.version,
  texts: l.texts ?? {},
  via: l.via,
  messaged: day(l.dm_at),
  phone: l.phone,
  email: l.email,
  address: l.address,
  google: l.rating ? `${Number(l.rating).toFixed(1)} stars${l.review_count ? `, ${l.review_count.toLocaleString("en-US")} reviews` : ""}` : null,
  // Only what is safe to say as a fact; a tracking tag on the site doesn't prove an ad is running.
  facts: (l.pay_signals ?? []).filter((s) => ["established", "hiring", "paid_tools"].includes(s.key)).map((s) => s.label),
  offer: l.post?.offer ? `${OFFERS[offerKey(l.post.offer)].label}${l.post.hook ? ` for ${l.post.hook}` : ""}` : null,
  links: linksFor(l),
});

async function SocialClients({ searchParams }: { searchParams: SP }) {
  await requireAdmin();
  const sp = await searchParams;
  const tab = (Object.keys(TABS).includes(str(sp.tab)) ? str(sp.tab) : "today") as Tab;
  const counts = await tabCounts();
  const badge: Record<Tab, number | null> = { today: null, waiting: counts.waiting, replies: counts.replies, results: null };
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">Social clients</h1>
        <p className="mt-1 max-w-3xl text-sm text-muted">{INTRO[tab]}</p>
      </div>
      <nav className="flex flex-wrap gap-2" aria-label="Social client lists">
        {(Object.keys(TABS) as Tab[]).map((k) => (
          <Link
            key={k}
            href={k === "today" ? PATH : `${PATH}?tab=${k}`}
            aria-current={tab === k ? "page" : undefined}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium ${tab === k ? "border-brand bg-brand text-white" : k === "replies" && badge.replies ? "border-emerald-500 bg-emerald-50 text-emerald-800" : "border-line bg-card hover:border-brand"}`}
          >
            {TABS[k]}
            {badge[k] != null ? <span className={`ml-1.5 ${tab === k ? "text-white/80" : "text-muted"}`}>{badge[k]}</span> : null}
          </Link>
        ))}
      </nav>
      {!counts.total ? <Empty /> : tab === "waiting" ? <WaitingTab search={str(sp.q)} /> : tab === "replies" ? <RepliesTab /> : tab === "results" ? <ResultsTab /> : <Today niche={str(sp.niche)} id={Number(str(sp.id)) || null} />}
    </div>
  );
}

const Empty = () => (
  <div className="card max-w-2xl p-6">
    <h2 className="font-semibold">Start with your list</h2>
    <p className="mt-1 mb-4 text-sm text-muted">This picks every business in the Lead Engine whose website is set up for Facebook or Instagram ads and that has its own Instagram account. It takes a few seconds.</p>
    <ActionButton action={sxFill} pendingText="Picking…">
      Get my list
    </ActionButton>
  </div>
);

// ── Today ──────────────────────────────────────────────────────────────

async function Today({ niche, id }: { niche: string; id: number | null }) {
  const counts = await nicheCounts();
  const single = counts.some((c) => c.niche === niche) ? niche : null;
  const [t, opened] = await Promise.all([today(single ? [single] : START_NICHES), id ? taskFor(id) : null]);
  const current = opened ?? t.queue[0] ?? null;
  const full = t.done >= t.cap;
  const n = (k: string) => counts.find((c) => c.niche === k)?.n ?? 0;
  const start = START_NICHES.reduce((a, k) => a + n(k), 0);
  const isStart = (k: string) => (START_NICHES as readonly string[]).includes(k);
  const others = counts.filter((c) => !isStart(c.niche));
  const chip = (key: string | null, label: string, count: number) => (
    <Link
      key={key ?? "start"}
      href={key ? `${PATH}?niche=${key}` : PATH}
      scroll={false}
      aria-current={single === key ? "page" : undefined}
      className={`rounded-full border px-3.5 py-1.5 text-sm ${single === key ? "border-ink bg-ink text-white" : "border-line bg-card hover:border-ink"}`}
    >
      {label} <span className={single === key ? "text-white/75" : "text-muted"}>{count.toLocaleString("en-US")}</span>
    </Link>
  );
  return (
    <>
      <div className="flex max-w-2xl flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <p>
          <span className="font-semibold tabular-nums">
            {t.done} of {t.cap}
          </span>{" "}
          sent today
        </p>
        <div className="h-1.5 min-w-24 flex-1 overflow-hidden rounded-full bg-line/70">
          <div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.min(100, (t.done / Math.max(1, t.cap)) * 100)}%` }} />
        </div>
        <CapPicker value={t.cap} options={DM_CAPS} />
        {t.cap > 5 ? <p className="basis-full text-muted">New account? Stay at 5 a day for the first two weeks.</p> : null}
      </div>
      {/* Always on the page, also while the next message is being written: it holds the Undo line. */}
      <Desk
        current={current ? { lead: forDesk(current.lead), task: current.task } : null}
        base={single ? `${PATH}?niche=${single}` : PATH}
        empty={
          full ? (
            <div className="card p-6">
              <h2 className="font-semibold">Done for today</h2>
              <p className="mt-1 text-sm text-muted">
                You sent today&apos;s {t.cap} messages. The next ones are ready tomorrow. Check{" "}
                <Link href={`${PATH}?tab=waiting`} className="text-brand hover:underline">
                  Waiting
                </Link>{" "}
                for new answers.
              </p>
            </div>
          ) : null
        }
      />
      <GetReady key={single ?? "start"} niche={single} short={t.ready < t.cap + READY_AHEAD} waiting={!current && !full} />
      <details className="max-w-2xl" open={Boolean(single)}>
        <summary className="cursor-pointer py-1 text-sm text-muted hover:text-ink">Choose another kind of business</summary>
        <nav aria-label="Kind of business" className="mt-2 flex flex-wrap gap-2">
          {chip(null, "Gyms, salons and spas", start)}
          {START_NICHES.filter((k) => n(k)).map((k) => chip(k, nicheLabel(k), n(k)))}
          {others.map((c) => chip(c.niche, nicheLabel(c.niche), c.n))}
        </nav>
      </details>
    </>
  );
}

// ── Waiting ────────────────────────────────────────────────────────────

const DAY = 86_400_000;
const inDays = (t: number, now: number) => {
  const d = Math.ceil((t - now) / DAY);
  return d <= 1 ? "tomorrow" : `in ${d} days`;
};

function waitingRow(l: SxLead, now: number): WaitingRow {
  const dm = ms(l.dm_at);
  const followFrom = dm ? dm + FOLLOW_AFTER_DAYS * DAY : 0;
  let next: string;
  let ready = false;
  if (l.follow_at || (dm && now - dm > 30 * DAY)) next = "Nothing more to send";
  else {
    ready = followFrom <= now;
    next = ready ? "Follow-up is ready to send" : `Follow up ${inDays(followFrom, now)}`;
  }
  return {
    id: l.lead_id,
    name: l.name,
    handle: l.handle,
    place: [l.city, l.state].filter(Boolean).join(", "),
    did: l.follow_at ? `Followed up ${day(l.follow_at)}` : `Messaged ${day(l.dm_at)} on ${l.via === "facebook" ? "Facebook" : "Instagram"}`,
    next,
    ready,
    href: `${PATH}?id=${l.lead_id}`,
  };
}

async function WaitingTab({ search }: { search: string }) {
  const rows = await waitingList(search);
  // Request-time server render: reading the clock here is intended.
  // eslint-disable-next-line react-hooks/purity
  const now = Date.now();
  return (
    <>
      <form action={PATH} className="flex max-w-xl gap-2">
        <input type="hidden" name="tab" value="waiting" />
        <input className="input" name="q" defaultValue={search} placeholder="Name or @instagram" aria-label="Find a business" />
        <button className="btn-ghost">Find</button>
      </form>
      <Waiting rows={rows.map((r) => waitingRow(r, now))} empty={search ? `Nobody called "${search}" is waiting.` : "Nobody is waiting. Send your first message in Today."} />
    </>
  );
}

// ── Replies ────────────────────────────────────────────────────────────

async function RepliesTab() {
  const [rows, settings] = await Promise.all([replyList(), getSettings()]);
  return <Replies empty="No open replies. When someone writes back, press They replied in Waiting and they show up here with the answer ready." me={senderFirstName(settings.senderName)} leads={rows.map((l) => ({ lead: forDesk(l), stage: l.stage as "replied" | "sample" }))} />;
}

// ── Results ────────────────────────────────────────────────────────────

const rate = (r: ResultRow) => (r.messaged ? `${Math.round((Number(r.replied) / Number(r.messaged)) * 1000) / 10}%` : "–");

async function ResultsTab() {
  const r = await results();
  const t = r.total;
  const tiles = [
    { label: "Messaged", v: Number(t?.messaged ?? 0) },
    { label: "Replied", v: Number(t?.replied ?? 0) },
    { label: "Got a sample", v: Number(t?.samples ?? 0) },
    { label: "Clients", v: Number(t?.clients ?? 0) },
  ];
  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {tiles.map((x) => (
          <div key={x.label} className="card px-5 py-4">
            <p className="text-sm text-muted">{x.label}</p>
            <p className="mt-1 font-display text-2xl font-semibold tabular-nums">{x.v.toLocaleString("en-US")}</p>
          </div>
        ))}
      </div>
      <p className="max-w-3xl text-sm text-muted">Judge a group only after about 50 messages. Below that, one reply more or less changes everything.</p>
      <Table title="By kind of business" first="Business" rows={r.niche} name={(k) => nicheLabel(k)} />
      <Table title="By free sample" first="Sample" rows={r.offer} name={(k) => OFFERS[offerKey(k)].label} />
      <div className="card flex flex-wrap items-center justify-between gap-4 p-5">
        <p className="max-w-xl text-sm text-muted">New businesses from the Lead Engine are not added by themselves. Press this after you collected more.</p>
        <ActionButton action={sxFill} pendingText="Looking…" className="btn-ghost">
          Add new businesses
        </ActionButton>
      </div>
    </>
  );
}

function Table({ title, first, rows, name }: { title: string; first: string; rows: ResultRow[]; name: (key: string) => string }) {
  if (!rows.length) return null;
  const num = "px-4 py-2.5 text-right tabular-nums";
  return (
    <section>
      <h2 className="mb-2 font-semibold">{title}</h2>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="border-b border-line text-muted">
            <tr>
              <th className="px-4 py-2.5 text-left font-medium">{first}</th>
              {["Messaged", "Replied", "Reply rate", "Clients"].map((h) => (
                <th key={h} className="px-4 py-2.5 text-right font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.key ?? "none"}>
                <td className="px-4 py-2.5 font-medium">{name(r.key)}</td>
                <td className={num}>{r.messaged}</td>
                <td className={num}>{r.replied}</td>
                <td className={num}>{rate(r)}</td>
                <td className={num}>{r.clients}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
