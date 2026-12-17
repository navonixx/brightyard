/* eslint-disable @next/next/no-img-element -- screenshots come from an external capture service */
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, Phone } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { getLead } from "@/lib/leadengine/leads";
import { previewFor, segmentOf, socialLinks } from "@/lib/leadengine/hot";
import { history, nextTouch } from "@/lib/leadengine/cadence";
import { emailFooter, readPitch } from "@/lib/leadengine/pitch";
import { describe } from "@/lib/leadengine/outreach";
import { screenshotUrl } from "@/lib/sitecheck";
import { PageSkeleton } from "@/components/admin/skeleton";
import { LeadNav } from "@/components/admin/hot-leads/lead-nav";
import { FacebookPage } from "@/components/admin/hot-leads/finder";
import { BuildSiteButton, CopyLine, HasSite, Messages, PrepareButton, StatusButtons } from "@/components/admin/hot-leads/workbench";

// Building the website reads their site and writes it with AI inside a server action.
export const maxDuration = 60;

type SP = Promise<Record<string, string | string[] | undefined>>;

export default function HotLeadPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: SP }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Detail params={params} searchParams={searchParams} />
    </Suspense>
  );
}

const short = (url: string) => url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");
const when = (t: number | null) => (t ? new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : null);

async function Detail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: SP }) {
  await requireAdmin();
  const { id } = await params;
  const lead = Number.isInteger(Number(id)) ? await getLead(Number(id)) : null;
  if (!lead) notFound();
  // Request-time server render: reading the clock here is intended.
  // eslint-disable-next-line react-hooks/purity
  const now = Date.now();
  const [preview, settings] = await Promise.all([previewFor(lead), getSettings()]);
  const segment = segmentOf(lead);
  const socials = socialLinks(lead.socials ?? {}).filter((s) => !(s.key === "facebook" && lead.extra?.fbDead));
  const pitch = readPitch(lead);
  const sent = history(lead);
  const next = nextTouch(lead, now);
  const extra = lead.extra ?? {};
  const main = preview?.main;
  const stopped = Boolean(extra.optedOutAt) || main?.status === "opted_out";
  const claimed = Boolean(extra.claimAt);
  const google = `https://www.google.com/search?q=${encodeURIComponent(`${lead.name} ${lead.city ?? ""} ${lead.state ?? ""}`)}`;
  const findFacebook = `https://www.facebook.com/search/pages/?q=${encodeURIComponent(`${lead.name} ${lead.city ?? ""}`)}`;
  const pains = lead.pain_signals ?? [];
  const issues = (Array.isArray(extra.siteIssues) ? (extra.siteIssues as string[]) : []).slice(0, 6);
  const lookScore = extra.lookScore != null ? Number(extra.lookScore) : null;
  // Opened from a one-app list (Instagram, Email…): start on that message.
  const via = String((await searchParams).via ?? "");
  const firstTab = ["facebook", "instagram", "linkedin", "phone"].includes(via) ? "social" : lead.email ? "email" : "social";
  const fromSearch = extra.fbFrom === "name";
  const initialTab = claimed || lead.status === "replied" ? "yes" : next?.key === "social" ? "social" : next && ["emailFollow", "emailLast", "socialFollow"].includes(next.key) ? "follow" : firstTab;

  return (
    <div className="space-y-5">
      <LeadNav id={lead.id} />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-3xl font-semibold tracking-tight">{lead.name}</h1>
          <p className="text-muted">{describe(lead)}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${segment === "nosite" ? "bg-sky-100 text-sky-800" : "bg-amber-100 text-amber-900"}`}>{segment === "nosite" ? "No website" : "Weak website"}</span>
            {lead.rating != null ? (
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                ★ {lead.rating} · {lead.review_count ?? 0} Google reviews
                {extra.gReviewAt ? `, last one ${new Date(String(extra.gReviewAt)).toLocaleDateString("en-US", { month: "short", year: "numeric" })}` : ""}
              </span>
            ) : null}
          </div>
        </div>
        <StatusButtons id={lead.id} status={lead.status} />
      </div>

      {extra.gOk === false ? <p className="rounded-xl bg-amber-50 px-5 py-3 text-sm text-amber-900">This business looks inactive: {String(extra.gWhy ?? "")}. Better to spend your time on another lead.</p> : null}
      {stopped ? (
        <p className="rounded-xl bg-red-50 px-5 py-4 text-sm font-medium text-danger">They asked not to be contacted. Don&apos;t email or message them again.</p>
      ) : claimed ? (
        <section className="rounded-xl bg-emerald-50 px-5 py-4 text-emerald-950">
          <p className="text-lg font-semibold">They want the website for ${Number(extra.claimAmount)}.</p>
          <p className="mt-1 text-sm">
            Write to{" "}
            <a className="font-medium underline" href={`mailto:${String(extra.claimEmail)}`}>
              {String(extra.claimEmail)}
            </a>
            {lead.phone ? (
              <>
                {" "}
                or call{" "}
                <a className="font-medium underline" href={`tel:${lead.phone}`}>
                  {lead.phone}
                </a>
              </>
            ) : null}{" "}
            today, then send a PayPal invoice.
          </p>
          {extra.claimNote ? <p className="mt-2 whitespace-pre-line rounded-lg bg-white/70 px-4 py-3 text-sm">“{String(extra.claimNote)}”</p> : null}
        </section>
      ) : next ? (
        <p className="rounded-xl bg-brand-soft px-5 py-3 text-sm">
          <strong>Next:</strong> {next.label.toLowerCase()} {next.due <= now ? "now" : `on ${when(next.due)}`}{" "}
          <span className="text-muted">
            (step {next.n} of {next.of})
          </span>
        </p>
      ) : lead.status === "contacted" ? (
        <p className="rounded-xl bg-paper px-5 py-3 text-sm text-muted">Every step is done. Leave this one alone unless they write back.</p>
      ) : null}
      {extra.reply ? (
        <p className="rounded-xl bg-emerald-50 px-5 py-3 text-sm">
          <strong>Their reply:</strong> {String(extra.reply)}
        </p>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="min-w-0 space-y-5">
          <section className="card p-5">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <h2 className="text-lg font-semibold">Messages</h2>
              {pitch && !stopped ? <PrepareButton id={lead.id} segment={segment} hasPreview hasPitch lookScore={lookScore} /> : null}
            </div>
            {stopped || (claimed && !pitch) ? (
              <p className="text-sm text-muted">{stopped ? "Nothing to send." : "Write back to them personally, today."}</p>
            ) : pitch ? (
              <>
                {segment === "weak" && preview && !pitch.built && !sent.email && !extra.dmSentAt ? (
                  <p className="mb-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Their website is built now, but these messages were written before that. Press “Write new messages”.</p>
                ) : null}
                <Messages
                  id={lead.id}
                  email={lead.email}
                  phone={lead.phone}
                  pitch={pitch}
                  footer={emailFooter(settings)}
                  hasAddress={Boolean(settings.businessAddress.trim())}
                  socials={socials}
                  findFacebook={findFacebook}
                  previewUrl={preview?.url ?? null}
                  sent={{
                    email: when(sent.email),
                    social: extra.dmSentAt ? when(sent.social) : null,
                    via: (extra.dmVia as string) ?? null,
                    emailFollow: when(sent.emailFollow),
                    socialFollow: when(sent.socialFollow),
                    call: when(sent.call),
                  }}
                  initialTab={initialTab}
                />
              </>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-muted">
                  {segment === "nosite"
                    ? "Check on Google that they really have no website, then write the messages. The website itself is built after they say yes."
                    : "First we check how their current site looks. If it already looks good, you'll be told to skip it."}
                </p>
                <PrepareButton id={lead.id} segment={segment} hasPreview={Boolean(preview)} hasPitch={false} lookScore={lookScore} />
              </div>
            )}
          </section>

          <section className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">Their new website</h2>
              {preview ? (
                <div className="flex flex-wrap gap-2">
                  <a href={preview.url} target="_blank" rel="noopener noreferrer" className="btn-primary">
                    Open it <ExternalLink className="size-4" />
                  </a>
                  <CopyLine text={preview.url} label="Copy link" />
                  <Link href={`/admin/leads/${preview.main.id}`} className="btn-ghost">
                    Edit text and photos
                  </Link>
                </div>
              ) : null}
            </div>
            {preview ? (
              <div className="mt-4 space-y-4">
                <div className="overflow-hidden rounded-xl border border-line">
                  <iframe src={`/p/${preview.main.token}`} title={`New website for ${lead.name}`} loading="lazy" className="h-[560px] w-full" />
                </div>
                {lead.website ? (
                  <details>
                    <summary className="cursor-pointer text-sm text-muted hover:text-ink">See what they have now</summary>
                    <a href={lead.website} target="_blank" rel="noopener noreferrer" className="mt-3 block overflow-hidden rounded-xl border border-line">
                      <img src={screenshotUrl(lead.website)} alt={`Current website of ${lead.name}`} loading="lazy" className="aspect-[1280/820] w-full bg-paper object-cover object-top" />
                    </a>
                  </details>
                ) : null}
                <BuildSiteButton id={lead.id} rebuild />
              </div>
            ) : segment === "nosite" ? (
              <div className="mt-3 space-y-3">
                <p className="text-sm text-muted">Build this after they say yes. Ask them for 3 or 4 photos of their work: it makes the biggest difference.</p>
                <BuildSiteButton id={lead.id} />
              </div>
            ) : (
              <p className="mt-2 text-sm text-muted">
                Not built yet. Build it when they say yes, in the “When they say yes” tab.{lookScore != null ? ` Their current site looks ${lookScore}/10. ${String(extra.lookWhy ?? "")}` : ""}
              </p>
            )}
          </section>
        </div>

        <div className="min-w-0 space-y-5">
          <section className="card space-y-2 p-5 text-sm">
            <h2 className="mb-2 text-lg font-semibold">Business</h2>
            {lead.phone ? (
              <p className="flex items-center gap-2">
                <Phone className="size-4 text-muted" />{" "}
                <a href={`tel:${lead.phone}`} className="hover:underline">
                  {lead.phone}
                </a>
              </p>
            ) : null}
            <p className="break-words">{lead.email ? `✉️ ${lead.email}` : <span className="text-muted">✉️ No email found</span>}</p>
            {lead.website ? (
              <p>
                🌐{" "}
                <a href={lead.website} target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">
                  {lead.domain ?? short(lead.website)}
                </a>
              </p>
            ) : (
              <HasSite id={lead.id} />
            )}
            {lead.address ? <p>📍 {lead.address}</p> : null}
            {main?.ownerName ? <p>👤 {main.ownerName}</p> : Array.isArray(extra.people) && extra.people.length ? <p>👤 {(extra.people as string[]).join(", ")}</p> : null}
            <div className="flex flex-wrap gap-2 pt-2">
              {socials.map((s) => (
                <a key={s.key} href={s.page} target="_blank" rel="noopener noreferrer" className="btn-ghost px-3 py-1 text-xs">
                  {s.label} <ExternalLink className="size-3" />
                </a>
              ))}
              {!lead.socials?.facebook ? (
                <a href={findFacebook} target="_blank" rel="noopener noreferrer" className="btn-ghost px-3 py-1 text-xs">
                  Find on Facebook <ExternalLink className="size-3" />
                </a>
              ) : null}
              <a href={google} target="_blank" rel="noopener noreferrer" className="btn-ghost px-3 py-1 text-xs">
                Google them <ExternalLink className="size-3" />
              </a>
            </div>
          </section>

          {lead.socials?.facebook && fromSearch ? <p className="rounded-xl bg-amber-50 px-5 py-3 text-sm text-amber-900">This page was matched by name and town, not by phone number. Check it&apos;s really them before you write.</p> : null}
          {lead.socials?.facebook ? <FacebookPage id={lead.id} url={lead.socials.facebook} inactive={Boolean(extra.fbDead)} /> : null}

          {segment === "weak" && (pains.length || issues.length) ? (
            <section className="card p-5">
              <h2 className="text-lg font-semibold">What&apos;s wrong with their site</h2>
              <ul className="mt-3 space-y-2.5 text-sm">
                {issues.map((i) => (
                  <li key={i}>{i}</li>
                ))}
                {pains.map((s) => (
                  <li key={s.key}>
                    {s.label}
                    {s.solution ? <span className="block text-xs text-emerald-700">→ {s.solution}</span> : null}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-muted">Found by a program. Open their site on your phone before you mention any of it.</p>
            </section>
          ) : null}

          {lead.pay_signals?.length ? (
            <section className="card p-5">
              <h2 className="text-lg font-semibold">Why they can pay</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {lead.pay_signals.map((s) => (
                  <li key={s.key}>✅ {s.label}</li>
                ))}
              </ul>
            </section>
          ) : null}

          <Link href={`/admin/lead-engine/leads/${lead.id}`} className="block text-center text-xs text-muted hover:text-brand">
            Open in the Lead Engine →
          </Link>
        </div>
      </div>
    </div>
  );
}
