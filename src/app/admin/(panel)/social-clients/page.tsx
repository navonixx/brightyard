import { Suspense } from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { senderFirstName } from "@/lib/brand";
import { getSettings } from "@/lib/data";
import { nicheLabel } from "@/lib/leadengine/niches";
import { linksFor } from "@/lib/socialclients/links";
import { OFFERS, offerKey } from "@/lib/socialclients/offers";
import { DM_CAPS, FOLLOW_AFTER_DAYS, nicheCounts, replyList, results, START_NICHES, tabCounts, taskFor, today, waitingList, WARM_CAPS, type ResultRow, type SxLead } from "@/lib/socialclients/store";
import { sxFill } from "@/app/admin/social-clients-actions";
import { PageSkeleton } from "@/components/admin/skeleton";
import { CapPicker, Desk, type DeskLead } from "@/components/admin/social-clients/desk";
import { Replies, Waiting, type WaitingRow } from "@/components/admin/social-clients/lists";
import { ActionButton } from "@/components/admin/ui";

type SP = Promise<Record<string, string | string[] | undefined>>;
const PATH = "/admin/social-clients";
const TABS = { today: "Today", waiting: "Waiting", replies: "Replies", results: "Results" } as const;
type Tab = keyof typeof TABS;

const INTRO: Record<Tab, string> = {
  today: "Businesses whose website is set up for Facebook and Instagram ads, so they are likely to need videos, images and pages. Comment on a post first, send the message the next day.",
  waiting: "Everyone you commented on or messaged. When someone answers, find them here and press They replied.",
  replies: "People who wrote back. Answer these before you do anything else.",
  results: "What your comments and messages brought in.",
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
  texts: l.texts ?? {},
  via: l.via,
  commented: day(l.warmed_at),
  messaged: day(l.dm_at),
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
  const upNext = t.queue.filter((x) => x.lead.lead_id !== current?.lead.lead_id).slice(0, 8);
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
      <div className="grid gap-3 sm:grid-cols-2">
        <Meter label="Comments today" n={t.done.warm} of={t.cap.warm} picker={<CapPicker which="warm" value={t.cap.warm} options={WARM_CAPS} label="Comments a day" />} />
        <Meter
          label="Messages today"
          n={t.done.dm}
          of={t.cap.dm}
          picker={<CapPicker which="dm" value={t.cap.dm} options={DM_CAPS} label="Messages a day" />}
          note={t.heldBack ? `${t.heldBack} more ${t.heldBack === 1 ? "is" : "are"} ready and will wait for tomorrow.` : t.cap.dm > 5 ? "New account? Stay at 5 a day for the first two weeks." : undefined}
        />
      </div>
      <nav aria-label="Kind of business" className="flex flex-wrap items-center gap-2">
        {chip(null, "Gyms, salons and spas", start)}
        {START_NICHES.filter((k) => n(k)).map((k) => chip(k, nicheLabel(k), n(k)))}
        {others.length ? (
          <details className="basis-full" open={Boolean(single && !isStart(single))}>
            <summary className="cursor-pointer py-1 text-sm text-muted hover:text-ink">Other kinds of business</summary>
            <div className="mt-2 flex flex-wrap gap-2">{others.map((c) => chip(c.niche, nicheLabel(c.niche), c.n))}</div>
          </details>
        ) : null}
      </nav>
      <Desk
        current={current ? { lead: forDesk(current.lead), task: current.task } : null}
        upNext={upNext.map((u) => ({ id: u.lead.lead_id, name: u.lead.name, task: u.task }))}
        base={single ? `${PATH}?niche=${single}` : PATH}
        limitReached={t.done.dm >= t.cap.dm}
        empty={
          <div className="card p-6">
            <h2 className="font-semibold">Done for today</h2>
            <p className="mt-1 text-sm text-muted">
              {t.done.warm >= t.cap.warm ? "You did all of today's comments. The messages for them are ready tomorrow." : "Nobody is left in this group. Pick another kind of business above."} Check{" "}
              <Link href={`${PATH}?tab=waiting`} className="text-brand hover:underline">
                Waiting
              </Link>{" "}
              for new answers.
            </p>
          </div>
        }
      />
    </>
  );
}

function Meter({ label, n, of, picker, note }: { label: string; n: number; of: number; picker: React.ReactNode; note?: string }) {
  return (
    <div className="card px-5 py-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted">{label}</p>
        {picker}
      </div>
      <p className="mt-1 font-display text-2xl font-semibold tabular-nums">
        {n} <span className="text-base font-normal text-muted">of {of}</span>
      </p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line/70">
        <div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.min(100, (n / Math.max(1, of)) * 100)}%` }} />
      </div>
      {note ? <p className="mt-2 text-xs text-muted">{note}</p> : null}
    </div>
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
  const from = ms(l.dm_from) ?? 0;
  const followFrom = dm ? dm + FOLLOW_AFTER_DAYS * DAY : 0;
  let next: string;
  let ready = false;
  if (!dm) {
    ready = from <= now;
    next = ready ? "Message is ready to send" : `Message them ${inDays(from, now)}`;
  } else if (l.follow_at || now - dm > 30 * DAY) next = "Nothing more to send";
  else {
    ready = followFrom <= now;
    next = ready ? "Follow-up is ready to send" : `Follow up ${inDays(followFrom, now)}`;
  }
  return {
    id: l.lead_id,
    name: l.name,
    handle: l.handle,
    place: [l.city, l.state].filter(Boolean).join(", "),
    did: l.follow_at ? `Followed up ${day(l.follow_at)}` : dm ? `Messaged ${day(l.dm_at)} on ${l.via === "facebook" ? "Facebook" : "Instagram"}` : l.warmed_at ? `Commented ${day(l.warmed_at)}` : "Not commented",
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
      <Waiting rows={rows.map((r) => waitingRow(r, now))} empty={search ? `Nobody called "${search}" is waiting.` : "Nobody is waiting. Comment on a post in Today."} />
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
    { label: "Commented", v: Number(t?.commented ?? 0) },
    { label: "Messaged", v: Number(t?.messaged ?? 0) },
    { label: "Replied", v: Number(t?.replied ?? 0) },
    { label: "Got a sample", v: Number(t?.samples ?? 0) },
    { label: "Clients", v: Number(t?.clients ?? 0) },
  ];
  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {tiles.map((x) => (
          <div key={x.label} className="card px-5 py-4">
            <p className="text-sm text-muted">{x.label}</p>
            <p className="mt-1 font-display text-2xl font-semibold tabular-nums">{x.v.toLocaleString("en-US")}</p>
          </div>
        ))}
      </div>
      <p className="max-w-3xl text-sm text-muted">Judge a group only after about 50 messages. Below that, one reply more or less changes everything.</p>
      <Table title="By kind of business" first="Business" rows={r.niche} name={(k) => nicheLabel(k)} />
      <Table title="Comment first, or message straight away" first="Start" rows={r.start} name={(k) => (k === "cold" ? "Message only" : "Comment first")} />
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
              {["Commented", "Messaged", "Replied", "Reply rate", "Clients"].map((h) => (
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
                <td className={num}>{r.commented}</td>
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
