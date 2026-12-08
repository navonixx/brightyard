/* eslint-disable @next/next/no-img-element -- screenshots come from an external capture service */
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, Phone } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { getLead } from "@/lib/leadengine/leads";
import { previewFor, socialLinks, stageOf } from "@/lib/leadengine/dm";
import { describe } from "@/lib/leadengine/outreach";
import { THEMES, type ThemeKey } from "@/components/site-template";
import { BrowserRender } from "@/components/site-render";
import { TRADE_FALLBACK } from "@/lib/photos";
import { screenshotUrl } from "@/lib/sitecheck";
import { PageSkeleton } from "@/components/admin/skeleton";
import { BuildButton, CopyLine, DmBox, StatusButtons } from "@/components/admin/hot-leads/dm-box";

// Building the website reads their site and writes it with AI inside a server action.
export const maxDuration = 60;

export default function HotLeadPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Detail params={params} />
    </Suspense>
  );
}

const short = (url: string) => url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");
const when = (v: unknown) => {
  if (!v) return null;
  const d = new Date(String(v));
  return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

async function Detail({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const lead = Number.isFinite(Number(id)) ? await getLead(Number(id)) : null;
  if (!lead) notFound();
  const preview = await previewFor(lead);
  const socials = socialLinks(lead.socials ?? {});
  const stage = stageOf(lead);
  const extra = lead.extra ?? {};
  const dm = typeof extra.dm === "string" ? extra.dm : null;
  const main = preview?.main;
  const theme = main?.theme && main.theme in THEMES ? (main.theme as ThemeKey) : undefined;
  const images = main ? (main.images.length ? main.images : [TRADE_FALLBACK[main.trade]]) : [];
  const google = `https://www.google.com/search?q=${encodeURIComponent(`${lead.name} ${lead.city ?? ""} ${lead.state ?? ""}`)}`;
  const pains = lead.pain_signals ?? [];
  const solutions = [...new Set(pains.map((p) => p.solution).filter(Boolean))] as string[];

  return (
    <div className="space-y-5">
      <Link href="/admin/hot-leads" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> Hot leads
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-3xl font-semibold tracking-tight">{lead.name}</h1>
          {extra.dmSentAt ? (
            <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-sm font-semibold text-white">
              ✓ Message sent{extra.dmVia ? ` on ${String(extra.dmVia)[0].toUpperCase()}${String(extra.dmVia).slice(1)}` : ""} · {when(extra.dmSentAt)}
              {extra.dmFollowAt ? ` · follow-up ${when(extra.dmFollowAt)}` : ""}
            </p>
          ) : null}
          <p className="text-muted">{describe(lead)}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {socials.map((s) => (
              <a key={s.key} href={s.page} target="_blank" rel="noopener noreferrer" className="btn-ghost px-3 py-1 text-xs">
                {s.label} page <ExternalLink className="size-3" />
              </a>
            ))}
            <a href={google} target="_blank" rel="noopener noreferrer" className="btn-ghost px-3 py-1 text-xs">Google them <ExternalLink className="size-3" /></a>
          </div>
        </div>
        <div className="flex gap-3">
          <div className="card px-5 py-3 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">Can pay</p>
            <p className="font-display text-3xl font-semibold text-emerald-600">{lead.pay_score}</p>
          </div>
          <div className="card px-5 py-3 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">Pain</p>
            <p className="font-display text-3xl font-semibold text-pink-600">{lead.pain_score}</p>
          </div>
        </div>
      </div>

      {/* 1 · Website */}
      <section className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold">1 · Their new website</h2>
            <p className="text-sm text-muted">
              {preview ? "Built. Open it once and check the text before you send anything." : "We read their current site (or their page, if they have no site) and build a new homepage. Takes about a minute."}
            </p>
          </div>
          {preview ? (
            <div className="flex flex-wrap gap-2">
              <a href={preview.url} target="_blank" rel="noopener noreferrer" className="btn-primary">Open our website <ExternalLink className="size-4" /></a>
              <CopyLine text={preview.url} label="Copy link" />
            </div>
          ) : null}
        </div>
        {preview && main?.sample ? (
          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Before · what they have now</p>
              {lead.website ? (
                <a href={lead.website} target="_blank" rel="noopener noreferrer" className="group block">
                  <div className="overflow-hidden rounded-[12px] bg-white ring-1 ring-black/10">
                    <div className="truncate border-b border-black/5 bg-[#f3f3f5] px-3 py-2 text-center text-[11px] text-[#6e6e73]">{short(lead.website)}</div>
                    <img src={screenshotUrl(lead.website)} alt={`Current website of ${lead.name}`} loading="lazy" className="aspect-[1280/820] w-full bg-[#f3f3f5] object-cover object-top" />
                  </div>
                  <p className="mt-2 inline-flex items-center gap-1 text-sm group-hover:text-brand">{short(lead.website)} <ExternalLink className="size-3.5" /></p>
                </a>
              ) : (
                <div className="grid aspect-[1280/860] place-items-center rounded-[12px] bg-paper text-sm text-muted ring-1 ring-line">No website, only social media</div>
              )}
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-brand">After · the site we built</p>
              <a href={preview.url} target="_blank" rel="noopener noreferrer" className="group block">
                <BrowserRender data={{ ...main, sample: main.sample, images, theme }} url={short(preview.url)} scroll="hover" initialZoom={0.42} shadow={false} />
                <p className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-brand group-hover:underline">{short(preview.url)} <ExternalLink className="size-3.5" /></p>
              </a>
            </div>
          </div>
        ) : null}
        {!dm ? (
          <div className="mt-4">
            <BuildButton id={lead.id} hasPreview={Boolean(preview)} />
          </div>
        ) : null}
      </section>

      <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
        {/* 2 · Message */}
        <section className="card p-5">
          <h2 className="font-semibold">2 · Message to send</h2>
          <p className="mb-4 text-sm text-muted">
            Written for this business only. Read it, change anything you like, then press <strong>Copy message</strong> (or a Message button, which copies it too), paste it in their chat and send.
          </p>
          {dm ? (
            <DmBox
              id={lead.id}
              dm={dm}
              followUp={String(extra.dmFollow ?? "")}
              socials={socials}
              sentAt={when(extra.dmSentAt)}
              sentVia={(extra.dmVia as string) ?? null}
              followAt={when(extra.dmFollowAt)}
              followDue={stage === "nudge"}
            />
          ) : (
            <p className="rounded-xl bg-paper p-4 text-sm text-muted">The message appears here after the website is built (step 1).</p>
          )}

          <h3 className="mt-6 text-sm font-semibold">What happened?</h3>
          <div className="mt-2">
            <StatusButtons id={lead.id} status={lead.status} />
          </div>
        </section>

        {/* Business details */}
        <div className="space-y-5">
          <section className="card space-y-2 p-5 text-sm">
            <h2 className="mb-2 font-semibold">Business details</h2>
            {lead.phone ? (
              <p className="flex items-center gap-2"><Phone className="size-4 text-muted" /> <a href={`tel:${lead.phone}`} className="hover:underline">{lead.phone}</a></p>
            ) : null}
            <p>{lead.email ? `✉️ ${lead.email}` : <span className="text-muted">✉️ No email found</span>}</p>
            <p>
              {lead.website ? (
                <>🌐 <a href={lead.website} target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">{lead.domain ?? short(lead.website)}</a></>
              ) : (
                <span className="text-muted">🌐 No website</span>
              )}
            </p>
            {lead.address ? <p>📍 {lead.address}</p> : null}
            {lead.rating != null ? <p>⭐ {lead.rating} · {lead.review_count ?? 0} Google reviews</p> : null}
            {main?.ownerName ? <p>👤 Owner: {main.ownerName}</p> : Array.isArray(extra.people) && extra.people.length ? <p>👤 {(extra.people as string[]).join(", ")}</p> : null}
            {extra.about ? <p className="text-xs text-muted">“{String(extra.about).slice(0, 300)}”</p> : null}
            {lead.status === "contacted" && extra.contactVia !== "dm" ? <p className="rounded-lg bg-paper px-3 py-2 text-xs">Already emailed {when(lead.contacted_at) ?? ""}. A DM a few days later is fine, but don&apos;t send both on the same day.</p> : null}
          </section>

          <section className="card p-5">
            <h2 className="font-semibold">What&apos;s wrong → how we fix it</h2>
            <ul className="mt-3 space-y-2.5 text-sm">
              {pains.length ? (
                pains.map((s) => (
                  <li key={s.key}>
                    ⚠️ {s.label}
                    {s.solution ? <span className="block text-xs text-emerald-700">→ {s.solution}</span> : null}
                  </li>
                ))
              ) : (
                <li className="text-muted">No problems recorded.</li>
              )}
            </ul>
            {solutions.length ? (
              <div className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm">
                <p className="font-semibold text-emerald-700">What you can offer them</p>
                <p className="mt-1">{solutions.join(" · ")}</p>
              </div>
            ) : null}
          </section>

          <section className="card p-5">
            <h2 className="font-semibold">Why they can pay</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {(lead.pay_signals ?? []).map((s) => <li key={s.key}>✅ {s.label}</li>)}
            </ul>
          </section>

          <Link href={`/admin/lead-engine/leads/${lead.id}`} className="block text-center text-xs text-muted hover:text-brand">
            Open the full Lead Engine page (email, notes) →
          </Link>
        </div>
      </div>
    </div>
  );
}
