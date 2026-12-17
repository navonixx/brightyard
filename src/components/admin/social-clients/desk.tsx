"use client";

import { useState, useTransition, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, ExternalLink, Loader2, RefreshCw, Undo2 } from "lucide-react";
import { sxSaveText, sxSetCap, sxStep, sxUndo, sxWrite, type SxStep } from "@/app/admin/social-clients-actions";
import { copyNow, copyText } from "@/lib/copy-text";
import { OFFERS, offerKey, POSTS, type OfferKey } from "@/lib/socialclients/offers";
import type { Post, PostKind, SxTexts, Task } from "@/lib/socialclients/store";

export type DeskLead = {
  id: number;
  name: string;
  place: string;
  kind: string;
  handle: string;
  post: Post;
  texts: SxTexts;
  via: string | null;
  commented: string | null;
  messaged: string | null;
  links: { instagram: string; instagramChat: string; facebook: string | null; facebookChat: string | null; website: string | null; ads: string };
};

const TASK: Record<Task, string> = { warm: "Comment", dm: "Message", follow: "Follow up" };
type Run = (what: SxStep, said: string) => void;

/** One business at a time. Every finished step brings the next one by itself. */
export function Desk({ current, upNext, base, limitReached, empty }: { current: { lead: DeskLead; task: Task } | null; upNext: { id: number; name: string; task: Task }[]; base: string; limitReached: boolean; empty: ReactNode }) {
  const router = useRouter();
  const [busy, start] = useTransition();
  const [last, setLast] = useState<{ id: number; text: string; ok: boolean } | null>(null);
  const at = (id: number) => `${base}${base.includes("?") ? "&" : "?"}id=${id}`;

  const run: Run = (what, said) => {
    if (!current) return;
    const { id, name } = current.lead;
    start(async () => {
      const r = await sxStep(id, what);
      setLast({ id, ok: Boolean(r?.ok), text: r?.ok ? `${name}: ${said}` : (r?.message ?? "That didn't work. Try again.") });
      // No comment first: stay with this business and show its message.
      if (r?.ok && what === "nocomment") router.replace(at(id), { scroll: false });
    });
  };

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_280px]">
      <div className="min-w-0 space-y-3">
        <div role="status" aria-live="polite">
          {last ? (
            <p className={`flex flex-wrap items-center gap-3 rounded-xl px-4 py-2.5 text-sm ${last.ok ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-800"}`}>
              <span className="min-w-0 flex-1">{last.text}</span>
              {last.ok ? (
                <button
                  type="button"
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 font-medium underline underline-offset-2"
                  onClick={() =>
                    start(async () => {
                      const r = await sxUndo(last.id);
                      setLast(r?.ok ? null : { ...last, ok: false, text: r?.message ?? "That didn't work." });
                      if (r?.ok) router.replace(at(last.id), { scroll: false });
                    })
                  }
                >
                  <Undo2 className="size-3.5" /> Undo
                </button>
              ) : null}
            </p>
          ) : null}
        </div>
        {current ? (
          <section className={`card p-5 transition-opacity sm:p-6 ${busy ? "pointer-events-none opacity-60" : ""}`} aria-busy={busy} key={`${current.lead.id}:${current.task}`}>
            <Head lead={current.lead} task={current.task} />
            {limitReached && current.task !== "warm" ? <p className="mb-4 rounded-xl bg-amber-50 px-4 py-2.5 text-sm text-amber-900">You reached today&apos;s message limit. Sending more from a young account can get it blocked, so tomorrow is safer.</p> : null}
            {current.task === "warm" ? <Warm lead={current.lead} run={run} busy={busy} /> : <Send lead={current.lead} follow={current.task === "follow"} run={run} busy={busy} />}
          </section>
        ) : (
          empty
        )}
      </div>

      <aside className="card p-4 xl:sticky xl:top-6">
        <h2 className="px-1 text-sm font-semibold">Up next</h2>
        {upNext.length ? (
          <ul className="mt-2">
            {upNext.map((u) => (
              <li key={u.id}>
                <Link href={at(u.id)} scroll={false} className="flex items-center justify-between gap-3 rounded-lg px-2 py-2 text-sm hover:bg-brand-soft">
                  <span className="truncate">{u.name}</span>
                  <span className={`shrink-0 text-xs ${u.task === "warm" ? "text-muted" : "font-medium text-emerald-700"}`}>{TASK[u.task]}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 px-1 text-sm text-muted">Nobody else for today.</p>
        )}
      </aside>
    </div>
  );
}

function Head({ lead, task }: { lead: DeskLead; task: Task }) {
  const l = lead.links;
  return (
    <header className="mb-5 border-b border-line pb-5">
      <p className="text-sm font-medium text-emerald-700">{task === "warm" ? "Comment on a post" : task === "dm" ? "Send the first message" : "Send one follow-up"}</p>
      <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight">{lead.name}</h2>
      <p className="mt-0.5 text-sm text-muted">{[lead.kind, lead.place, `@${lead.handle}`].filter(Boolean).join(" · ")}</p>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <Out href={l.instagram}>Instagram</Out>
        {l.facebook ? <Out href={l.facebook}>Facebook</Out> : null}
        {l.website ? <Out href={l.website}>Website</Out> : null}
        <Out href={l.ads}>See their ads</Out>
      </div>
    </header>
  );
}

const Out = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-medium text-brand hover:underline">
    {children} <ExternalLink className="size-3.5" />
  </a>
);

function Chips<K extends string>({ label, options, value, onPick }: { label: string; options: { key: K; label: string }[]; value: K | undefined; onPick: (k: K) => void }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button key={o.key} type="button" aria-pressed={value === o.key} onClick={() => onPick(o.key)} className={`rounded-full border px-3.5 py-1.5 text-sm ${value === o.key ? "border-ink bg-ink text-white" : "border-line bg-card hover:border-ink"}`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

const offerOptions = (Object.keys(OFFERS) as OfferKey[]).map((key) => ({ key, label: OFFERS[key].label }));

/** A text you can change. Changes are kept when you leave the box. */
function Text({ id, field, label, value, onChange, rows = 4 }: { id: number; field: keyof SxTexts; label: string; value: string; onChange: (t: string) => void; rows?: number }) {
  const [saved, setSaved] = useState(value);
  const [state, setState] = useState<string | null>(null);
  return (
    <label className="block">
      <span className="label">{label}</span>
      <textarea
        className="input leading-relaxed"
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={async () => {
          if (value.trim() === saved.trim() || !value.trim()) return;
          const r = await sxSaveText(id, field, value);
          if (r?.ok) setSaved(value);
          setState(r?.message ?? null);
        }}
      />
      {state ? <span className="mt-1 block text-xs text-muted">{state}</span> : null}
    </label>
  );
}

/** Copies the text and opens the app in one press. */
function CopyOpen({ text, href, children, main = true, onDone }: { text: string; href: string; children: ReactNode; main?: boolean; onDone?: () => void }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className="inline-flex flex-col gap-1">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={main ? "btn-primary" : "btn-ghost"}
        onClick={() => {
          const ok = copyNow(text);
          if (!ok) void copyText(text).then((r) => setFailed(!r));
          onDone?.();
        }}
      >
        {children} <ExternalLink className="size-4" />
      </a>
      {failed ? <span className="text-xs text-danger">Couldn&apos;t copy. Select the text and copy it yourself.</span> : null}
    </span>
  );
}

// ── Step 1: look at their page, leave a real comment ───────────────────

function Warm({ lead, run, busy }: { lead: DeskLead; run: Run; busy: boolean }) {
  const [post, setPost] = useState<Post>({ offer: "video", ...lead.post });
  const [comment, setComment] = useState(lead.texts.comment ?? "");
  const [written, setWritten] = useState(Boolean(lead.texts.comment));
  const [version, setVersion] = useState(0);
  const [note, setNote] = useState<string | null>(null);
  const [writing, start] = useTransition();
  const [opened, setOpened] = useState(false);
  const named = (post.detail ?? "").trim().length > 2;

  const write = () =>
    start(async () => {
      const r = await sxWrite(lead.id, post);
      setNote(r.message);
      if (!r.ok || !r.texts?.comment) return;
      setComment(r.texts.comment);
      setWritten(true);
      setVersion((v) => v + 1);
    });

  return (
    <div className="space-y-6">
      <Part n={1} title="Open their Instagram and look at the newest post">
        <div className="flex flex-wrap items-center gap-2">
          <a href={lead.links.instagram} target="_blank" rel="noopener noreferrer" className={written ? "btn-ghost" : "btn-primary"}>
            Open their Instagram <ExternalLink className="size-4" />
          </a>
          <button type="button" className="btn-ghost" disabled={busy} onClick={() => run("skip:quiet", "skipped, not posting")}>
            No post in the last month
          </button>
          <button type="button" className="btn-ghost" disabled={busy} onClick={() => run("skip:wrong", "skipped, not a fit")}>
            Wrong account or a big chain
          </button>
        </div>
      </Part>

      <Part n={2} title="What is the newest post?">
        <Chips<PostKind> label="Kind of post" value={post.kind} onPick={(kind) => setPost({ ...post, kind })} options={(Object.keys(POSTS) as PostKind[]).map((key) => ({ key, label: POSTS[key].label }))} />
        <form
          className="mt-4 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (post.kind && named) write();
          }}
        >
          <label className="block max-w-md">
            <span className="label">Say it in 2 to 4 words. The message is built on this</span>
            <input className="input" value={post.detail ?? ""} maxLength={60} placeholder={`For example: ${POSTS[post.kind ?? "video"].hint}`} onChange={(e) => setPost({ ...post, detail: e.target.value })} />
          </label>
          <div className="flex flex-wrap gap-x-10 gap-y-4">
            <div>
              <p className="label">Do they run ads right now? (See their ads, above)</p>
              <Chips<"yes" | "no" | "skip"> label="Ads" value={post.ads ?? "skip"} onPick={(v) => setPost({ ...post, ads: v === "skip" ? undefined : v })} options={[{ key: "yes", label: "Yes" }, { key: "no", label: "No" }, { key: "skip", label: "Didn't look" }]} />
            </div>
          </div>
          <div>
            <p className="label">What would help them most?</p>
            <Chips<OfferKey> label="What to offer" value={offerKey(post.offer)} onPick={(offer) => setPost({ ...post, offer })} options={offerOptions} />
          </div>
          <button className={written ? "btn-ghost" : "btn-primary"} disabled={writing || !post.kind || !named}>
            {writing ? <Loader2 className="size-4 animate-spin" /> : written ? <RefreshCw className="size-4" /> : null}
            {writing ? "Writing…" : written ? "Write it again" : "Write my comment"}
          </button>
          {!post.kind || !named ? <span className="ml-3 text-sm text-muted">{!post.kind ? "Pick the kind of post first." : "Say in a few words what the post is."}</span> : null}
        </form>
      </Part>

      {written ? (
        <Part n={3} title="Follow them and leave the comment">
          <Text key={version} id={lead.id} field="comment" label="Your comment" value={comment} onChange={setComment} rows={2} />
          {note ? <p className="mt-1 text-xs text-muted">{note}</p> : null}
          <div className="mt-3 flex flex-wrap items-start gap-2">
            <CopyOpen text={comment} href={lead.links.instagram} main={!opened} onDone={() => setOpened(true)}>
              Copy and open Instagram
            </CopyOpen>
            <button type="button" className={opened ? "btn-primary" : "btn-ghost"} disabled={busy || writing} onClick={() => run("warmed", "commented. The message is ready tomorrow.")}>
              <Check className="size-4" /> I followed and commented
            </button>
          </div>
          <button type="button" className="mt-4 inline-flex items-center gap-1.5 text-sm text-muted underline underline-offset-2 hover:text-ink" disabled={busy || writing} onClick={() => run("nocomment", "no comment, message now")}>
            Skip the comment and message them now <ArrowRight className="size-3.5" />
          </button>
        </Part>
      ) : null}
    </div>
  );
}

const Part = ({ n, title, children }: { n: number; title: string; children: ReactNode }) => (
  <div>
    <h3 className="mb-3 font-semibold">
      <span className="mr-2 text-muted">{n}.</span>
      {title}
    </h3>
    {children}
  </div>
);

// ── Step 2 and 3: the message, then one follow-up ──────────────────────

function Send({ lead, follow, run, busy }: { lead: DeskLead; follow: boolean; run: Run; busy: boolean }) {
  const field = follow ? "follow" : "dm";
  const [text, setText] = useState(lead.texts[field] ?? "");
  const [offer, setOffer] = useState<OfferKey>(offerKey(lead.post.offer));
  const [version, setVersion] = useState(0);
  const [note, setNote] = useState<string | null>(null);
  const [writing, start] = useTransition();
  const [opened, setOpened] = useState<"instagram" | "facebook" | null>(null);

  const write = (next: OfferKey) =>
    start(async () => {
      setOffer(next);
      const r = await sxWrite(lead.id, { ...lead.post, offer: next });
      setNote(r.message);
      const t = r.texts?.[field];
      if (!r.ok || !t) return;
      setText(t);
      setVersion((v) => v + 1);
    });

  const chats: { key: "instagram" | "facebook"; label: string; href: string }[] = [{ key: "instagram", label: "Instagram", href: lead.links.instagramChat }];
  if (lead.links.facebookChat) chats.push({ key: "facebook", label: "Facebook", href: lead.links.facebookChat });
  // Instagram often blocks a second message until they accept the first, so the follow-up goes to the other app.
  if (follow && lead.via === "instagram") chats.reverse();

  return (
    <div className="space-y-5">
      <dl className="grid gap-x-8 gap-y-1 text-sm text-muted sm:grid-cols-[auto_1fr]">
        {lead.commented ? (
          <>
            <dt>Commented {lead.commented}</dt>
            <dd className="text-ink">{lead.texts.comment}</dd>
          </>
        ) : null}
        {follow && lead.messaged ? (
          <>
            <dt>
              Messaged {lead.messaged} on {lead.via === "facebook" ? "Facebook" : "Instagram"}
            </dt>
            <dd className="text-ink">{lead.texts.dm}</dd>
          </>
        ) : null}
      </dl>

      {follow ? null : (
        <div>
          <p className="label">What you offer them for free</p>
          <Chips<OfferKey> label="What to offer" value={offer} onPick={(k) => (k === offer || writing ? undefined : write(k))} options={offerOptions} />
        </div>
      )}

      <div>
        <Text key={version} id={lead.id} field={field} label={follow ? "Your follow-up" : "Your message"} value={text} onChange={setText} rows={follow ? 3 : 4} />
        {note ? <p className="mt-1 text-xs text-muted">{note}</p> : null}
        {follow ? null : (
          <button type="button" className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline" disabled={writing} onClick={() => write(offer)}>
            {writing ? <Loader2 className="size-3.5 animate-spin" /> : <RefreshCw className="size-3.5" />} {writing ? "Writing…" : "Write it another way"}
          </button>
        )}
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-start gap-2">
          {chats.map((c, i) => (
            <CopyOpen key={c.key} text={text} href={c.href} main={!opened && i === 0} onDone={() => setOpened(c.key)}>
              Copy and open {c.label}
            </CopyOpen>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
          <span className="mr-1 text-sm">After you sent it:</span>
          {chats.map((c) => (
            <button
              key={c.key}
              type="button"
              className={opened === c.key ? "btn-primary" : "btn-ghost"}
              disabled={busy || writing || !text.trim()}
              onClick={() => run(follow ? "follow" : `dm:${c.key}`, follow ? "follow-up sent. That was the last one." : `message sent on ${c.label}`)}
            >
              <Check className="size-4" /> Sent on {c.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <button type="button" className="text-muted underline underline-offset-2 hover:text-ink" disabled={busy} onClick={() => run("replied", "replied. You'll find them under Replies.")}>
            They already wrote back
          </button>
          {follow ? null : (
            <button type="button" className="text-muted underline underline-offset-2 hover:text-ink" disabled={busy} onClick={() => run("skip:nochat", "skipped, can't be messaged")}>
              They can&apos;t be messaged
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Small controls ─────────────────────────────────────────────────────

export function CapPicker({ which, value, options, label }: { which: "dm" | "warm"; value: number; options: readonly number[]; label: string }) {
  const [pending, start] = useTransition();
  return (
    <select aria-label={label} className="rounded-lg border border-line bg-card px-2 py-1 text-sm" value={value} disabled={pending} onChange={(e) => start(async () => void (await sxSetCap(which, Number(e.target.value))))}>
      {options.map((o) => (
        <option key={o} value={o}>
          {o} a day
        </option>
      ))}
    </select>
  );
}

export { CopyOpen, Text };
