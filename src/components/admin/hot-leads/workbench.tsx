"use client";

import { useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, Hammer, Loader2, Mail, MessageCircle, PenLine, Phone, RotateCcw, Undo2 } from "lucide-react";
import { copyText } from "@/lib/copy-text";
import { NextLead } from "./lead-nav";
import { leMarkContacted } from "@/app/admin/lead-engine-actions";
import { hlBuild, hlCalled, hlCheckLook, hlFollowUpSent, hlHasFacebook, hlHasSite, hlMarkSent, hlSave, hlSendEmail, hlSetStatus, hlUndoSent, hlWrite } from "@/app/admin/hot-leads-actions";

type Social = { key: string; label: string; page: string; chat: string | null };
type Note = { ok?: boolean; text: string } | null;
type Result = { ok?: boolean; message?: string } | null | void;

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

function useAction() {
  const [pending, start] = useTransition();
  const [note, setNote] = useState<Note>(null);
  const run = (fn: () => Promise<Result>, after?: (r: Result) => void) =>
    start(async () => {
      try {
        const r = await fn();
        setNote(r?.message ? { ok: r.ok, text: r.message } : null);
        after?.(r);
      } catch {
        setNote({ ok: false, text: "Lost connection. Try again." });
      }
    });
  return { pending, note, run };
}

function useCopy() {
  const [copied, setCopied] = useState(false);
  return {
    copied,
    copy: async (text: string) => {
      if (await copyText(text)) {
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      }
    },
  };
}

function Msg({ note }: { note: Note }) {
  if (!note) return null;
  return (
    <p role="status" className={`text-sm ${note.ok ? "text-emerald-700" : "text-danger"}`}>
      {note.text}
    </p>
  );
}

const spin = (on: boolean, icon: ReactNode) => (on ? <Loader2 className="size-4 animate-spin" /> : icon);

/**
 * Gets a lead ready. The first message never carries a link, so a website isn't needed yet:
 * "message only" is the normal way, and the site is built the day they say yes. Building first
 * takes longer but lets the message truthfully say "I already redid your homepage".
 */
export function PrepareButton({ id, segment, hasPreview, hasPitch, lookScore }: { id: number; segment: "nosite" | "weak"; hasPreview: boolean; hasPitch: boolean; lookScore: number | null }) {
  const router = useRouter();
  const [step, setStep] = useState("");
  const [goodSite, setGoodSite] = useState<string | null>(null);
  const { pending, note, run } = useAction();

  const [mode, setMode] = useState<"message" | "site">("message");
  const choose = segment === "weak" && !hasPreview && !hasPitch;

  const prepare = (how: "message" | "site", force = false) =>
    run(async () => {
      setMode(how);
      setGoodSite(null);
      try {
        if (choose) {
          if (!force) {
            let score = lookScore;
            let said = score != null ? `Their site already looks good (${score}/10).` : "";
            if (score == null) {
              setStep("Looking at their site…");
              const look = await hlCheckLook(id);
              score = look.score;
              said = look.message;
            }
            if (score != null && score >= 7) {
              setGoodSite(said);
              return null;
            }
          }
          if (how === "site") {
            setStep("Building their new website… about a minute");
            const b = await hlBuild(id);
            if (!b?.ok) return b;
          }
        }
        setStep("Writing the messages…");
        return await hlWrite(id);
      } finally {
        setStep("");
      }
    });

  return (
    <div className="space-y-3">
      {choose ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col items-start gap-3 rounded-xl border-2 border-brand bg-brand-soft/50 p-4">
            <div>
              <p className="font-semibold">Message only</p>
              <p className="mt-1 text-sm text-muted">Quicker. The message asks if they&apos;d like to see a better homepage. Build it only if they say yes.</p>
            </div>
            <button type="button" className="btn-primary mt-auto" disabled={pending} onClick={() => prepare("message")}>
              {spin(pending && mode === "message", <PenLine className="size-4" />)} {pending && mode === "message" ? step || "Working…" : "Write the messages"}
            </button>
          </div>
          <div className="flex flex-col items-start gap-3 rounded-xl border border-line p-4">
            <div>
              <p className="font-semibold">Website first</p>
              <p className="mt-1 text-sm text-muted">Takes longer. The message says their new homepage is ready. Keep this for your best leads.</p>
            </div>
            <button type="button" className="btn-ghost mt-auto" disabled={pending} onClick={() => prepare("site")}>
              {spin(pending && mode === "site", <Hammer className="size-4" />)} {pending && mode === "site" ? step || "Working…" : "Build and write"}
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className={hasPitch ? "btn-ghost" : "btn-primary px-6 py-3"} disabled={pending} onClick={() => prepare("message")}>
          {spin(pending, hasPitch ? <RotateCcw className="size-4" /> : <PenLine className="size-4" />)} {pending ? step || "Working…" : hasPitch ? "Write new messages" : "Write the messages"}
        </button>
      )}
      {goodSite ? (
        <div className="rounded-xl bg-amber-50 p-3 text-sm">
          <p className="font-medium text-amber-900">{goodSite}</p>
          <p className="mt-1 text-amber-900/80">A redesign probably won&apos;t impress them. Better to pick another lead.</p>
          <div className="mt-2 flex gap-2">
            <button type="button" className="btn-ghost px-3 py-1.5 text-xs" onClick={() => run(() => hlSetStatus(id, "skip"), () => router.push("/admin/hot-leads"))}>
              Skip this lead
            </button>
            <button type="button" className="btn-ghost px-3 py-1.5 text-xs" onClick={() => prepare(mode, true)}>
              Continue anyway
            </button>
          </div>
        </div>
      ) : null}
      <Msg note={note} />
    </div>
  );
}

/** Builds (or rebuilds) their website on its own. */
export function BuildSiteButton({ id, rebuild = false }: { id: number; rebuild?: boolean }) {
  const { pending, note, run } = useAction();
  return (
    <div className="space-y-2">
      <button
        type="button"
        className={rebuild ? "btn-ghost" : "btn-primary"}
        disabled={pending}
        onClick={() => {
          if (rebuild && !window.confirm("Build it again? The text and photos on the current version will be replaced.")) return;
          run(() => hlBuild(id, rebuild));
        }}
      >
        {spin(pending, <Hammer className="size-4" />)} {pending ? "Building… about a minute" : rebuild ? "Build it again" : "Build their website"}
      </button>
      <Msg note={note} />
    </div>
  );
}

export type Pitch = { subject: string; email: string; dm: string; followEmail: string; followDm: string; yes: string };

type Sent = { email: string | null; social: string | null; via: string | null; emailFollow: string | null; socialFollow: string | null; call: string | null };

/** Every message for one lead, in the order they're sent. */
export function Messages({
  id,
  email,
  phone,
  pitch,
  footer,
  hasAddress,
  socials,
  findFacebook,
  previewUrl,
  sent,
  initialTab,
}: {
  id: number;
  email: string | null;
  phone: string | null;
  pitch: Pitch;
  footer: string;
  hasAddress: boolean;
  socials: Social[];
  findFacebook: string;
  previewUrl: string | null;
  sent: Sent;
  initialTab: "email" | "social" | "follow" | "yes";
}) {
  const [tab, setTab] = useState(initialTab);
  const tabs = [
    ...(email ? [{ k: "email" as const, label: "Email", done: sent.email }] : []),
    { k: "social" as const, label: socials.map((s) => s.label).join(" / ") || "Facebook", done: sent.social },
    ...(email || socials.length ? [{ k: "follow" as const, label: "Follow-ups", done: null }] : []),
    { k: "yes" as const, label: "When they say yes", done: null },
  ];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {tabs.map((t) => (
          <button
            key={t.k}
            type="button"
            aria-pressed={tab === t.k}
            onClick={() => setTab(t.k)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-medium ${tab === t.k ? "border-brand bg-brand text-white" : "border-line bg-card hover:border-brand"}`}
          >
            {t.done ? <Check className="size-3.5" /> : null} {t.label}
          </button>
        ))}
      </div>
      {tab === "email" && email ? <EmailTab id={id} to={email} pitch={pitch} footer={footer} hasAddress={hasAddress} sentAt={sent.email} /> : null}
      {tab === "social" ? <SocialTab id={id} text={pitch.dm} socials={socials} findFacebook={findFacebook} sentAt={sent.social} via={sent.via} /> : null}
      {tab === "follow" ? <FollowTab id={id} pitch={pitch} email={email} socials={socials} sent={sent} /> : null}
      {tab === "yes" ? <YesTab id={id} text={pitch.yes} previewUrl={previewUrl} /> : null}
      {!email && !socials.length && phone ? <CallBox id={id} phone={phone} calledAt={sent.call} /> : null}
    </div>
  );
}

/** A message box that saves itself when you click away. */
function Box({ id, field, value, saved, rows, label, onText }: { id: number; field: string; value: string; saved: string; rows: number; label: string; onText: (t: string) => void }) {
  const words = value.trim().split(/\s+/).filter(Boolean).length;
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <label className="label mb-0" htmlFor={`hl-${field}`}>
          {label}
        </label>
        <span className="shrink-0 text-xs text-muted">{words} words</span>
      </div>
      <textarea
        id={`hl-${field}`}
        value={value}
        rows={rows}
        className="input text-[15px] leading-relaxed"
        onChange={(e) => onText(e.target.value)}
        onBlur={() => {
          if (value !== saved && value.trim()) void hlSave(id, field, value);
        }}
      />
    </div>
  );
}

/** Local text that follows the saved version whenever a new one is written. */
function useDraft(saved: string) {
  const [text, setText] = useState(saved);
  const [seen, setSeen] = useState(saved);
  if (seen !== saved) {
    setSeen(saved);
    setText(saved);
  }
  return [text, setText] as const;
}

const SentPill = ({ children }: { children: ReactNode }) => (
  <p className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-sm font-semibold text-white">
    <Check className="size-4" /> {children}
  </p>
);

function EmailTab({ id, to, pitch, footer, hasAddress, sentAt }: { id: number; to: string; pitch: Pitch; footer: string; hasAddress: boolean; sentAt: string | null }) {
  const [subject, setSubject] = useDraft(pitch.subject);
  const [body, setBody] = useDraft(pitch.email);
  const { pending, note, run } = useAction();
  const full = `${body.trim()}\n${footer}`;
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(full)}`;
  return (
    <div className="space-y-3">
      {sentAt ? (
        <div className="flex flex-wrap items-center gap-3">
          <SentPill>Email sent · {sentAt}</SentPill>
          <NextLead id={id} />
        </div>
      ) : null}
      <div>
        <label className="label" htmlFor="hl-subject">
          Subject
        </label>
        <input
          id="hl-subject"
          className="input"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          onBlur={() => {
            if (subject !== pitch.subject && subject.trim()) void hlSave(id, "subject", subject);
          }}
        />
      </div>
      <Box id={id} field="email" value={body} saved={pitch.email} rows={9} label={`To ${to}`} onText={setBody} />
      <div className="rounded-xl bg-paper px-4 py-3 text-xs text-muted">
        <p className="mb-1 font-medium">Added at the end of the email:</p>
        <p className="whitespace-pre-line">{footer.trim()}</p>
      </div>
      {!hasAddress ? <p className="text-sm text-danger">Add your business postal address in Settings. US law requires it in every email, so sending is off until then.</p> : null}
      {!sentAt ? (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn-primary"
            disabled={pending || !hasAddress}
            onClick={() => {
              if (window.confirm(`Send this email to ${to} now?`)) run(() => hlSendEmail(id, "first", subject, body));
            }}
          >
            {spin(pending, <Mail className="size-4" />)} Send email now
          </button>
          {hasAddress ? (
            <a
              href={gmail}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost"
              onClick={() =>
                run(async () => {
                  await leMarkContacted(id);
                  return { ok: true, message: "Opened in Gmail and marked as sent." };
                })
              }
            >
              Open in Gmail
            </a>
          ) : null}
        </div>
      ) : null}
      <Msg note={note} />
    </div>
  );
}

function ChatLinks({ socials, text }: { socials: Social[]; text: string }) {
  return socials.map((s) => (
    <a key={s.key} href={s.chat ?? s.page} target="_blank" rel="noopener noreferrer" className="btn-ghost" onClick={() => void copyText(text)} title="Copies the message and opens their chat">
      <MessageCircle className="size-4" /> {s.chat ? `Message on ${s.label}` : `Open ${s.label}`}
    </a>
  ));
}

function SocialTab({ id, text: saved, socials, findFacebook, sentAt, via }: { id: number; text: string; socials: Social[]; findFacebook: string; sentAt: string | null; via: string | null }) {
  const [text, setText] = useDraft(saved);
  const { copied, copy } = useCopy();
  const { pending, note, run } = useAction();
  return (
    <div className="space-y-3">
      <Box id={id} field="dm" value={text} saved={saved} rows={6} label="Message" onText={setText} />
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-primary" onClick={() => copy(text)}>
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />} {copied ? "Copied" : "Copy message"}
        </button>
        <ChatLinks socials={socials} text={text} />
        {!socials.length ? (
          <a href={findFacebook} target="_blank" rel="noopener noreferrer" className="btn-ghost" onClick={() => void copyText(text)} title="Copies the message and searches Facebook for this business">
            <MessageCircle className="size-4" /> Find them on Facebook
          </a>
        ) : null}
      </div>
      {!socials.length ? (
        <form className="flex flex-wrap items-center gap-2 text-sm" action={(f) => run(() => hlHasFacebook(id, String(f.get("url") ?? "")))}>
          <input name="url" required placeholder="Found it? Paste the page link" aria-label="Their Facebook page" className="input w-72 py-1.5 text-sm" />
          <button className="btn-ghost px-3 py-1.5 text-xs" disabled={pending}>
            Save page
          </button>
        </form>
      ) : null}
      {sentAt ? (
        <div className="flex flex-wrap items-center gap-3">
          <SentPill>
            Sent{via ? ` on ${cap(via)}` : ""} · {sentAt}
          </SentPill>
          <button type="button" className="text-xs text-muted hover:text-ink" disabled={pending} onClick={() => run(() => hlUndoSent(id))}>
            <Undo2 className="inline size-3.5" /> Undo
          </button>
          <NextLead id={id} />
        </div>
      ) : (
        <div className="rounded-xl bg-paper p-4">
          <p className="text-sm font-medium">After you send it, press where:</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {[...(socials.length ? socials : [{ key: "facebook", label: "Facebook" }]).map((s) => ({ key: s.key, label: `Sent on ${s.label}` })), { key: "other", label: "Sent somewhere else" }].map((s) => (
              <button key={s.key} type="button" className="btn-ghost px-3 py-1.5 text-sm" disabled={pending} onClick={() => run(() => hlMarkSent(id, s.key))}>
                {s.label}
              </button>
            ))}
          </div>
        </div>
      )}
      <Msg note={note} />
    </div>
  );
}

function FollowTab({ id, pitch, email, socials, sent }: { id: number; pitch: Pitch; email: string | null; socials: Social[]; sent: Sent }) {
  const [mail, setMail] = useDraft(pitch.followEmail);
  const [dm, setDm] = useDraft(pitch.followDm);
  const { copied, copy } = useCopy();
  const { pending, note, run } = useAction();
  return (
    <div className="space-y-6">
      {email ? (
        <div className="space-y-2">
          <Box id={id} field="followEmail" value={mail} saved={pitch.followEmail} rows={4} label="Email follow-up, in the same Gmail thread" onText={setMail} />
          {sent.emailFollow ? (
            <p className="text-sm text-emerald-700">✓ Sent {sent.emailFollow}</p>
          ) : sent.email ? (
            <button type="button" className="btn-primary" disabled={pending} onClick={() => run(() => hlSendEmail(id, "follow", "", mail))}>
              {spin(pending, <Mail className="size-4" />)} Send follow-up
            </button>
          ) : (
            <p className="text-sm text-muted">Send the first email before this one.</p>
          )}
        </div>
      ) : null}
      {socials.length ? (
        <div className="space-y-2">
          <Box id={id} field="followDm" value={dm} saved={pitch.followDm} rows={4} label="Last message on social media" onText={setDm} />
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-ghost" onClick={() => copy(dm)}>
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />} {copied ? "Copied" : "Copy"}
            </button>
            <ChatLinks socials={socials} text={dm} />
            {sent.socialFollow ? (
              <span className="self-center text-sm text-emerald-700">✓ Sent {sent.socialFollow}</span>
            ) : sent.social ? (
              <button type="button" className="btn-primary" disabled={pending} onClick={() => run(() => hlFollowUpSent(id))}>
                I sent it
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
      <Msg note={note} />
    </div>
  );
}

function YesTab({ id, text, previewUrl }: { id: number; text: string; previewUrl: string | null }) {
  const ready = previewUrl ? text.split("{link}").join(previewUrl) : null;
  const { copied, copy } = useCopy();
  if (!ready) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-muted">They said yes? Build their website now and send the link the same day.</p>
        <BuildSiteButton id={id} />
      </div>
    );
  }
  return (
    <div className="space-y-3">
      <p className="whitespace-pre-line break-words rounded-xl bg-paper p-4 text-[15px] leading-relaxed">{ready}</p>
      <button type="button" className="btn-primary" onClick={() => copy(ready)}>
        {copied ? <Check className="size-4" /> : <Copy className="size-4" />} {copied ? "Copied" : "Copy answer with the link"}
      </button>
      <p className="text-sm text-muted">Open the link yourself first and read every line.</p>
    </div>
  );
}

function CallBox({ id, phone, calledAt }: { id: number; phone: string; calledAt: string | null }) {
  const { pending, note, run } = useAction();
  return (
    <div className="rounded-xl bg-paper p-4">
      <p className="text-sm">No email found. If they aren&apos;t on Facebook either, call them.</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <a href={`tel:${phone}`} className="btn-primary">
          <Phone className="size-4" /> {phone}
        </a>
        {calledAt ? (
          <span className="self-center text-sm text-emerald-700">✓ Called {calledAt}</span>
        ) : (
          <button type="button" className="btn-ghost" disabled={pending} onClick={() => run(() => hlCalled(id))}>
            I called them
          </button>
        )}
      </div>
      <Msg note={note} />
    </div>
  );
}

/** What happened next. */
export function StatusButtons({ id, status }: { id: number; status: string }) {
  const { pending, note, run } = useAction();
  const items = [
    { s: "replied", label: "They replied" },
    { s: "won", label: "Won" },
    { s: "lost", label: "Not interested" },
    { s: "skip", label: "Skip" },
    ...(["skip"].includes(status) ? [{ s: "new", label: "Put back in the list" }] : []),
  ];
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {items.map((i) => (
          <button
            key={i.s}
            type="button"
            aria-pressed={status === i.s}
            disabled={pending || status === i.s}
            className={`btn-ghost px-3 py-1.5 text-sm ${status === i.s ? "ring-2 ring-brand" : ""}`}
            onClick={() => run(() => hlSetStatus(id, i.s))}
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
    <button type="button" className="btn-ghost" onClick={() => copy(text)}>
      {copied ? <Check className="size-4" /> : <Copy className="size-4" />} {copied ? "Copied" : label}
    </button>
  );
}

/** "They do have a website": takes the lead out of the No website list. */
export function HasSite({ id }: { id: number }) {
  const [open, setOpen] = useState(false);
  const { pending, note, run } = useAction();
  return (
    <div>
      <p className="text-muted">🌐 No website found</p>
      {open ? (
        <form className="mt-1 flex flex-wrap gap-2" action={(f) => run(() => hlHasSite(id, String(f.get("url") ?? "")))}>
          <input name="url" required placeholder="theirsite.com" aria-label="Their website" className="input w-48 py-1.5 text-sm" />
          <button className="btn-ghost px-3 py-1.5 text-xs" disabled={pending}>
            Save
          </button>
        </form>
      ) : (
        <button type="button" className="text-xs text-brand hover:underline" onClick={() => setOpen(true)}>
          They do have one?
        </button>
      )}
      <Msg note={note} />
    </div>
  );
}
