"use client";

import { useState, useTransition } from "react";
import { Check, Copy, Loader2, MessageCircle, RotateCcw, Sparkles, Undo2 } from "lucide-react";
import { copyText } from "@/lib/copy-text";
import { hlBuild, hlFollowUpSent, hlMarkSent, hlSaveDm, hlSetStatus, hlUndoSent, hlWriteDm } from "@/app/admin/hot-leads-actions";

type Social = { key: string; label: string; page: string; chat: string | null };
type Note = { ok?: boolean; text: string } | null;

function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  return {
    copied,
    copy: async (key: string, text: string) => {
      if (await copyText(text)) {
        setCopied(key);
        setTimeout(() => setCopied(null), 1600);
      }
    },
  };
}

function Msg({ note }: { note: Note }) {
  if (!note) return null;
  return <p className={`text-sm ${note.ok === false ? "text-danger" : "text-emerald-700"}`}>{note.text}</p>;
}

/** Step 1: build the website, then write the message (two calls, each under a minute). */
export function BuildButton({ id, hasPreview }: { id: number; hasPreview: boolean }) {
  const [pending, start] = useTransition();
  const [step, setStep] = useState("");
  const [note, setNote] = useState<Note>(null);
  return (
    <div className="space-y-2">
      <button
        type="button"
        className="btn-primary px-6 py-3"
        disabled={pending}
        onClick={() =>
          start(async () => {
            setNote(null);
            if (!hasPreview) {
              setStep("Building their website… (about a minute)");
              const b = await hlBuild(id);
              if (!b?.ok) {
                setNote({ ok: false, text: b?.message ?? "Build failed." });
                setStep("");
                return;
              }
            }
            setStep("Writing the message…");
            const w = await hlWriteDm(id);
            setNote(w?.message ? { ok: w.ok, text: w.message } : null);
            setStep("");
          })
        }
      >
        {pending ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
        {pending ? step : hasPreview ? "Write the message" : "Build website + write message"}
      </button>
      <Msg note={note} />
    </div>
  );
}

/** Step 2: the message. Copy it, open their chat, paste, send — then tell us where you sent it. */
export function DmBox({
  id,
  dm,
  followUp,
  socials,
  sentAt,
  sentVia,
  followAt,
  followDue,
}: {
  id: number;
  dm: string;
  followUp: string;
  socials: Social[];
  sentAt: string | null;
  sentVia: string | null;
  followAt: string | null;
  followDue: boolean;
}) {
  const [text, setText] = useState(dm);
  const [seen, setSeen] = useState(dm);
  if (seen !== dm) {
    setSeen(dm);
    setText(dm);
  }
  const [pending, start] = useTransition();
  const [note, setNote] = useState<Note>(null);
  const { copied, copy } = useCopy();
  const edited = text !== dm;
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const run = (fn: () => Promise<{ ok?: boolean; message?: string } | null | void>) =>
    start(async () => {
      const r = await fn();
      setNote(r?.message ? { ok: r.ok, text: r.message } : null);
    });

  return (
    <div className="space-y-4">
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label htmlFor="dm" className="label mb-0">Message</label>
          <span className="text-xs text-muted">{words} words{edited ? " · edited" : ""}</span>
        </div>
        <textarea
          id="dm"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={() => edited && run(() => hlSaveDm(id, text))}
          rows={11}
          className="input text-[15px] leading-relaxed"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="btn-primary" onClick={() => copy("dm", text)}>
          {copied === "dm" ? <Check className="size-4" /> : <Copy className="size-4" />} {copied === "dm" ? "Copied" : "Copy message"}
        </button>
        {socials.map((s) => (
          <a
            key={s.key}
            href={s.chat ?? s.page}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => void copyText(text)}
            className="btn-ghost"
            title={s.chat ? `Copies the message and opens a ${s.label} chat with them` : `Copies the message and opens their ${s.label} page`}
          >
            <MessageCircle className="size-4" /> {s.chat ? `Message on ${s.label}` : `Open ${s.label}`}
          </a>
        ))}
        <button
          type="button"
          className="btn-ghost"
          disabled={pending}
          onClick={() => {
            if (edited && !window.confirm("Write a new version? Your edits will be replaced.")) return;
            run(() => hlWriteDm(id));
          }}
        >
          {pending ? <Loader2 className="size-4 animate-spin" /> : <RotateCcw className="size-4" />} New version
        </button>
      </div>

      {sentAt ? (
        <div className="space-y-3 rounded-xl bg-emerald-50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium text-emerald-800">
              ✓ Sent on {sentVia ? sentVia[0].toUpperCase() + sentVia.slice(1) : "social media"} · {sentAt}
            </p>
            <button type="button" className="text-xs text-muted hover:text-ink" disabled={pending} onClick={() => run(() => hlUndoSent(id))}>
              <Undo2 className="inline size-3.5" /> Undo
            </button>
          </div>
          <div className="rounded-lg bg-white p-3">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">
              Follow-up {followAt ? `· sent ${followAt}` : followDue ? "· due now" : "· send in 3 days if no reply"}
            </p>
            <p className="whitespace-pre-line text-sm">{followUp}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" className="btn-ghost px-3 py-1.5 text-xs" onClick={() => copy("fu", followUp)}>
                {copied === "fu" ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} {copied === "fu" ? "Copied" : "Copy follow-up"}
              </button>
              {!followAt ? (
                <button type="button" className={`${followDue ? "btn-primary" : "btn-ghost"} px-3 py-1.5 text-xs`} disabled={pending} onClick={() => run(() => hlFollowUpSent(id))}>
                  I sent the follow-up
                </button>
              ) : null}
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-xl bg-paper p-4">
          <p className="text-sm font-medium">After you send it, mark where:</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {[...socials.map((s) => ({ key: s.key, label: s.label })), { key: "other", label: "Somewhere else" }].map((s) => (
              <button key={s.key} type="button" className="btn-ghost px-3 py-1.5 text-sm" disabled={pending} onClick={() => run(() => hlMarkSent(id, s.key, text))}>
                Sent on {s.label}
              </button>
            ))}
          </div>
        </div>
      )}
      <Msg note={note} />
    </div>
  );
}

/** What happened next. */
export function StatusButtons({ id, status }: { id: number; status: string }) {
  const [pending, start] = useTransition();
  const [note, setNote] = useState<Note>(null);
  const items = [
    { s: "replied", label: "They replied", cls: "btn-ghost" },
    { s: "won", label: "Won", cls: "btn-ghost" },
    { s: "lost", label: "Not interested", cls: "btn-ghost" },
    { s: "skip", label: "Skip this one", cls: "btn-ghost" },
  ];
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {items.map((i) => (
          <button
            key={i.s}
            type="button"
            disabled={pending || status === i.s}
            className={`${i.cls} px-3 py-1.5 text-sm ${status === i.s ? "ring-2 ring-brand" : ""}`}
            onClick={() =>
              start(async () => {
                const r = await hlSetStatus(id, i.s);
                setNote(r?.message ? { ok: r.ok, text: r.message } : null);
              })
            }
          >
            {i.label}
          </button>
        ))}
      </div>
      <Msg note={note} />
    </div>
  );
}

export function CopyLine({ text, label }: { text: string; label: string }) {
  const { copied, copy } = useCopy();
  return (
    <button type="button" className="btn-ghost px-3 py-1.5 text-xs" onClick={() => copy("x", text)}>
      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} {copied ? "Copied" : label}
    </button>
  );
}

/**
 * The "sent" mark on a list row. Not sent: a small "Mark sent" button (for the platform you'd use).
 * Sent: a green ✓ with where and when; click it to undo.
 */
export function SentMark({ id, sentAt, sentVia, platforms }: { id: number; sentAt: string | null; sentVia: string | null; platforms: string[] }) {
  const [pending, start] = useTransition();
  const [open, setOpen] = useState(false);
  const name = (k: string) => ({ facebook: "Facebook", instagram: "Instagram", linkedin: "LinkedIn", other: "Other" })[k] ?? k;
  if (sentAt) {
    return (
      <button
        type="button"
        disabled={pending}
        title="Click to undo"
        onClick={() => window.confirm("Remove the sent mark?") && start(async () => void (await hlUndoSent(id)))}
        className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
      >
        {pending ? <Loader2 className="size-3.5 animate-spin" /> : <Check className="size-3.5" />} Sent{sentVia ? ` · ${name(sentVia)}` : ""} · {sentAt}
      </button>
    );
  }
  return (
    <span className="relative inline-flex">
      <button type="button" disabled={pending} onClick={() => setOpen((v) => !v)} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-3 py-1 text-xs font-medium text-muted hover:border-emerald-500 hover:text-emerald-700">
        {pending ? <Loader2 className="size-3.5 animate-spin" /> : <Check className="size-3.5" />} Mark sent
      </button>
      {open ? (
        <span className="absolute right-0 top-full z-10 mt-1 flex flex-col overflow-hidden rounded-xl border border-line bg-card text-sm shadow-lg">
          {[...platforms, "other"].map((p) => (
            <button
              key={p}
              type="button"
              className="whitespace-nowrap px-4 py-2 text-left hover:bg-emerald-50"
              onClick={() => {
                setOpen(false);
                start(async () => void (await hlMarkSent(id, p, "")));
              }}
            >
              Sent on {name(p)}
            </button>
          ))}
        </span>
      ) : null}
    </span>
  );
}
