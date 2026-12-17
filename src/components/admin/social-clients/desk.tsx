"use client";

import { useEffect, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, ExternalLink, Loader2, RefreshCw, Undo2 } from "lucide-react";
import { sxRewrite, sxSaveText, sxSetCap, sxStep, sxUndo, type SxStep } from "@/app/admin/social-clients-actions";
import { copyNow, copyText } from "@/lib/copy-text";
import type { Post, SxTexts, Task } from "@/lib/socialclients/store";

export type DeskLead = {
  id: number;
  name: string;
  place: string;
  kind: string;
  handle: string;
  post: Post;
  version: number;
  texts: SxTexts;
  via: string | null;
  messaged: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  google: string | null;
  facts: string[];
  offer: string | null;
  links: { instagram: string; instagramChat: string; facebook: string | null; facebookChat: string | null; website: string | null; ads: string };
};

type Last = { id: number; name: string; text: string; ok: boolean; sent: boolean };

/** One business, one button. The press copies the message, opens the chat, counts it and brings the next one. */
export function Desk({ current, base, empty }: { current: { lead: DeskLead; task: Task } | null; base: string; empty: ReactNode }) {
  const router = useRouter();
  const [busy, start] = useTransition();
  const [last, setLast] = useState<Last | null>(null);
  const at = (id: number) => `${base}${base.includes("?") ? "&" : "?"}id=${id}`;

  const run = (id: number, name: string, what: SxStep, said: string) =>
    start(async () => {
      const r = await sxStep(id, what);
      setLast({ id, name, ok: Boolean(r?.ok), sent: what.startsWith("dm:"), text: r?.ok ? said : (r?.message ?? "That didn't work. Try again.") });
      // Opened by its link: go back to the list, so the next one shows up.
      if (r?.ok) router.replace(base, { scroll: false });
    });

  return (
    <div className="max-w-2xl space-y-3">
      <div role="status" aria-live="polite">
        {last ? (
          <div className={`flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl px-4 py-2.5 text-sm ${last.ok ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-800"}`}>
            <span className="min-w-0 flex-1">{last.text}</span>
            {last.ok && last.sent ? (
              <button type="button" disabled={busy} className="font-medium underline underline-offset-2" onClick={() => run(last.id, last.name, "nochat", `${last.name}: not counted, they can't be messaged.`)}>
                It wouldn&apos;t send
              </button>
            ) : null}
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
          </div>
        ) : null}
      </div>
      {current ? (
        <section className={`card p-5 transition-opacity sm:p-6 ${busy ? "pointer-events-none opacity-60" : ""}`} aria-busy={busy}>
          <One key={`${current.lead.id}:${current.task}:${current.lead.version}`} lead={current.lead} follow={current.task === "follow"} busy={busy} run={(what, said) => run(current.lead.id, current.lead.name, what, said)} />
        </section>
      ) : (
        empty
      )}
    </div>
  );
}

function One({ lead, follow, busy, run }: { lead: DeskLead; follow: boolean; busy: boolean; run: (what: SxStep, said: string) => void }) {
  const field = follow ? "follow" : "dm";
  const [text, setText] = useState(lead.texts[field] ?? "");
  const [writing, start] = useTransition();
  const [note, setNote] = useState<string | null>(null);
  const l = lead.links;

  const apps: { key: "instagram" | "facebook"; label: string; href: string }[] = [{ key: "instagram", label: "Instagram", href: l.instagramChat }];
  if (l.facebookChat) apps.push({ key: "facebook", label: "Facebook", href: l.facebookChat });
  // Instagram often blocks a second message until they accept the first, so the follow-up goes to the other app.
  if (follow && lead.via === "instagram") apps.reverse();
  const [main, other] = apps;
  const send = (a: (typeof apps)[number]) => run(follow ? "follow" : `dm:${a.key}`, follow ? `${lead.name}: follow-up counted as sent.` : `${lead.name}: counted as sent on ${a.label}.`);

  return (
    <div className="space-y-5">
      <header>
        <h2 className="font-display text-2xl font-semibold tracking-tight">{lead.name}</h2>
        <p className="mt-0.5 text-sm text-muted">{[lead.kind, lead.place, `@${lead.handle}`].filter(Boolean).join(" · ")}</p>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <Out href={l.instagram}>Instagram</Out>
          {l.facebook ? <Out href={l.facebook}>Facebook</Out> : null}
          {l.website ? <Out href={l.website}>Website</Out> : null}
          <Out href={l.ads}>See their ads</Out>
        </div>
        <dl className="mt-4 grid gap-x-6 gap-y-2 border-t border-line pt-4 text-sm sm:grid-cols-2">
          <Fact name="Phone">{lead.phone ? <a href={`tel:${lead.phone.replace(/[^\d+]/g, "")}`} className="hover:underline">{lead.phone}</a> : null}</Fact>
          <Fact name="Email">{lead.email}</Fact>
          <Fact name="Address">{lead.address}</Fact>
          <Fact name="Google">{lead.google}</Fact>
          <Fact name="Active">{lead.post.proof}</Fact>
          <Fact name="You offer">{lead.offer}</Fact>
          <Fact name="About them">{lead.facts.join(". ")}</Fact>
        </dl>
      </header>

      {follow ? (
        <p className="text-sm text-muted">
          You wrote on {lead.messaged}: {lead.texts.dm}
        </p>
      ) : null}

      <Text id={lead.id} field={field} label={follow ? "Follow-up, ready to send" : "Message, ready to send"} value={text} onChange={setText} rows={4} />

      <div>
        <div className="flex flex-wrap items-start gap-3">
          <CopyOpen text={text} href={main.href} disabled={busy || writing || !text.trim()} big onDone={() => send(main)}>
            Send on {main.label}
          </CopyOpen>
          <CopyOnly text={text} />
        </div>
        <p className="mt-2 text-sm text-muted">Send on {main.label} copies the message, opens the chat and counts it as sent. Paste it there (Ctrl + V) and press send.</p>
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line pt-4 text-sm">
        {other ? (
          <CopyOpen text={text} href={other.href} disabled={busy || writing || !text.trim()} plain onDone={() => send(other)}>
            Send on {other.label} instead
          </CopyOpen>
        ) : null}
        {follow ? (
          <button type="button" className={LINK} disabled={busy} onClick={() => run("replied", `${lead.name} replied. You'll find them under Replies.`)}>
            They already wrote back
          </button>
        ) : (
          <>
            <button
              type="button"
              className={`${LINK} inline-flex items-center gap-1.5`}
              disabled={busy || writing}
              onClick={() =>
                start(async () => {
                  const r = await sxRewrite(lead.id);
                  setNote(r?.ok ? null : (r?.message ?? "That didn't work."));
                })
              }
            >
              {writing ? <Loader2 className="size-3.5 animate-spin" /> : <RefreshCw className="size-3.5" />} {writing ? "Writing…" : "Write another message"}
            </button>
            <button type="button" className={LINK} disabled={busy || writing} onClick={() => run("skip", `${lead.name} skipped.`)}>
              Skip
            </button>
          </>
        )}
        {note ? <span className="text-danger">{note}</span> : null}
      </div>
    </div>
  );
}

/** Only copies. Nothing is opened or counted. */
function CopyOnly({ text }: { text: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  return (
    <button
      type="button"
      className="btn-ghost w-full justify-center py-4 text-base sm:w-auto sm:px-8"
      disabled={!text.trim()}
      onClick={async () => {
        setState((await copyText(text)) ? "copied" : "failed");
        setTimeout(() => setState("idle"), 2000);
      }}
    >
      {state === "copied" ? <Check className="size-4" /> : <Copy className="size-4" />} {state === "copied" ? "Copied" : state === "failed" ? "Couldn't copy" : "Copy message"}
    </button>
  );
}

const Fact = ({ name, children }: { name: string; children: ReactNode }) =>
  children ? (
    <div className="min-w-0">
      <dt className="text-muted">{name}</dt>
      <dd className="break-words">{children}</dd>
    </div>
  ) : null;

const LINK = "text-muted underline underline-offset-2 hover:text-ink";

const Out = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-medium text-brand hover:underline">
    {children} <ExternalLink className="size-3.5" />
  </a>
);

/** Keeps messages lying ready. Works in the background, a few businesses at a time. */
export function GetReady({ niche, short, waiting }: { niche: string | null; short: boolean; waiting: boolean }) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "working" | "none" | string>(short ? "working" : "idle");
  useEffect(() => {
    if (!short) return;
    const stop = new AbortController();
    (async () => {
      setState("working");
      let before = -1;
      let stuck = 0;
      // Most rounds bring two to four; the limit only keeps a bad day from running forever.
      for (let round = 0; round < 15; round++) {
        const r = (await fetch(`/api/social-clients/prepare${niche ? `?niche=${niche}` : ""}`, { method: "POST", signal: stop.signal }).then((x) => x.json())) as { ready?: number; want?: number; left?: boolean; error?: string };
        if (r.ready == null) return setState(r.error ?? "Couldn't get messages ready. Reload the page to try again.");
        if (r.ready !== before) router.refresh();
        stuck = r.error && r.ready === before ? stuck + 1 : 0;
        before = r.ready;
        if (r.ready >= (r.want ?? 0)) return setState("idle");
        if (!r.left) return setState(r.ready ? "idle" : "none");
        if (stuck >= 2) return setState("Couldn't get messages ready. Reload the page to try again.");
      }
      setState("idle");
    })().catch(() => {
      if (!stop.signal.aborted) setState("Couldn't get messages ready. Check the internet and reload the page.");
    });
    return () => stop.abort();
  }, [short, niche, router]);

  if (!waiting || state === "idle") return null;
  if (state === "working")
    return (
      <p role="status" className="card flex max-w-2xl items-center gap-3 p-6 text-sm">
        <Loader2 className="size-4 shrink-0 animate-spin" /> Reading websites and writing your messages. The first one is here in about 20 seconds.
      </p>
    );
  return <p role="status" className="card max-w-2xl p-6 text-sm">{state === "none" ? "Nobody is left in this group. Pick another kind of business below." : state}</p>;
}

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

/** Copies the text and opens the app in one press. If copying fails nothing else happens, so nothing is counted. */
function CopyOpen({ text, href, children, main = true, big = false, plain = false, disabled = false, onDone }: { text: string; href: string; children: ReactNode; main?: boolean; big?: boolean; plain?: boolean; disabled?: boolean; onDone?: () => void }) {
  const [failed, setFailed] = useState(false);
  const look = plain ? LINK : `${main ? "btn-primary" : "btn-ghost"} ${big ? "w-full justify-center py-4 text-base sm:w-auto sm:px-10" : ""}`;
  return (
    <span className={`inline-flex flex-col gap-1 ${big ? "w-full sm:w-auto" : ""}`}>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-disabled={disabled || undefined}
        className={`${look} ${disabled ? "pointer-events-none opacity-60" : ""}`}
        onClick={(e) => {
          if (disabled) return e.preventDefault();
          if (!copyNow(text)) {
            e.preventDefault();
            void copyText(text).then((ok) => setFailed(!ok));
            return;
          }
          onDone?.();
        }}
      >
        {children} {plain ? null : <ExternalLink className="size-4" />}
      </a>
      {failed ? <span className="text-xs text-danger">Couldn&apos;t copy. Select the text and copy it yourself.</span> : null}
    </span>
  );
}

export function CapPicker({ value, options }: { value: number; options: readonly number[] }) {
  const [pending, start] = useTransition();
  return (
    <select aria-label="Messages a day" className="rounded-lg border border-line bg-card px-2 py-1 text-sm" value={value} disabled={pending} onChange={(e) => start(async () => void (await sxSetCap(Number(e.target.value))))}>
      {options.map((o) => (
        <option key={o} value={o}>
          {o} a day
        </option>
      ))}
    </select>
  );
}

export { CopyOpen, Text };
