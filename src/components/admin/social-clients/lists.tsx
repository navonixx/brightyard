"use client";

import { useState, useTransition, type ReactNode } from "react";
import { Check, ExternalLink, Loader2 } from "lucide-react";
import { sxStep, sxUndo, type SxStep } from "@/app/admin/social-clients-actions";
import { CopyButton } from "@/components/admin/ui";
import { OFFERS, offerKey, quickAnswers } from "@/lib/socialclients/offers";
import { CopyOpen, Text, type DeskLead } from "./desk";

/** Holds the last press, because the row itself is gone once it worked. */
export function WithUndo({ children }: { children: (run: (id: number, what: SxStep, said: string) => void, busy: boolean) => ReactNode }) {
  const [busy, start] = useTransition();
  const [last, setLast] = useState<{ id: number; text: string; ok: boolean } | null>(null);
  return (
    <div className="space-y-3">
      <div role="status" aria-live="polite">
        {last ? (
          <p className={`flex flex-wrap items-center gap-3 rounded-xl px-4 py-2.5 text-sm ${last.ok ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-800"}`}>
            <span className="min-w-0 flex-1">{last.text}</span>
            {last.ok ? (
              <button
                type="button"
                disabled={busy}
                className="font-medium underline underline-offset-2"
                onClick={() =>
                  start(async () => {
                    const r = await sxUndo(last.id);
                    setLast(r?.ok ? null : { ...last, ok: false, text: r?.message ?? "That didn't work." });
                  })
                }
              >
                Undo
              </button>
            ) : null}
          </p>
        ) : null}
      </div>
      {children(
        (id, what, said) =>
          start(async () => {
            const r = await sxStep(id, what);
            setLast({ id, ok: Boolean(r?.ok), text: r?.ok ? said : (r?.message ?? "That didn't work. Try again.") });
          }),
        busy,
      )}
    </div>
  );
}

export type WaitingRow = { id: number; name: string; handle: string; place: string; did: string; next: string; ready: boolean; href: string | null };

const Nobody = ({ text }: { text: string }) => <p className="card p-6 text-sm text-muted">{text}</p>;

export function Waiting({ rows, empty }: { rows: WaitingRow[]; empty: string }) {
  return (
    <WithUndo>
      {(run, busy) =>
        !rows.length ? <Nobody text={empty} /> : (
        <ul className="card divide-y divide-line overflow-hidden">
          {rows.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4">
              <div className="min-w-0 flex-1 basis-64">
                <p className="font-medium">{r.name}</p>
                <p className="text-sm text-muted">
                  <a href={`https://www.instagram.com/${r.handle}/`} target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">
                    @{r.handle}
                  </a>
                  {r.place ? ` · ${r.place}` : ""}
                </p>
              </div>
              <div className="min-w-0 basis-56 text-sm">
                <p>{r.did}</p>
                <p className={r.ready ? "font-medium text-emerald-700" : "text-muted"}>
                  {r.ready && r.href ? (
                    <a href={r.href} className="underline underline-offset-2">
                      {r.next}
                    </a>
                  ) : (
                    r.next
                  )}
                </p>
              </div>
              <div className="flex gap-2">
                <button type="button" className="btn-primary" disabled={busy} onClick={() => run(r.id, "replied", `${r.name} replied. Open Replies to answer them.`)}>
                  They replied
                </button>
                <button type="button" className="btn-ghost" disabled={busy} onClick={() => run(r.id, "no", `${r.name} said no. Nobody will write to them again.`)}>
                  Said no
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </WithUndo>
  );
}

export function Replies({ leads, me, empty }: { leads: { lead: DeskLead; stage: "replied" | "sample" }[]; me: string; empty: string }) {
  return (
    <WithUndo>
      {(run, busy) => (
        <div className="space-y-4">
          {leads.length ? null : <Nobody text={empty} />}
          {leads.map(({ lead, stage }) => (
            <Reply key={`${lead.id}:${stage}`} lead={lead} stage={stage} me={me} run={(w, s) => run(lead.id, w, s)} busy={busy} />
          ))}
        </div>
      )}
    </WithUndo>
  );
}

function Reply({ lead, stage, me, run, busy }: { lead: DeskLead; stage: "replied" | "sample"; me: string; run: (what: SxStep, said: string) => void; busy: boolean }) {
  const [t, setT] = useState({ yes: lead.texts.yes ?? "", sample: lead.texts.sample ?? "", monthly: lead.texts.monthly ?? "" });
  const offer = OFFERS[offerKey(lead.post.offer)];
  const onFacebook = lead.via === "facebook" && lead.links.facebookChat;
  const chat = onFacebook ? lead.links.facebookChat! : lead.links.instagramChat;
  const app = onFacebook ? "Facebook" : "Instagram";
  return (
    <section className={`card p-5 sm:p-6 ${busy ? "opacity-60" : ""}`}>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold tracking-tight">{lead.name}</h2>
          <p className="text-sm text-muted">{[lead.kind, lead.place, `@${lead.handle}`].filter(Boolean).join(" · ")}</p>
        </div>
        <a href={chat} target="_blank" rel="noopener noreferrer" className="btn-ghost">
          Open the {app} chat <ExternalLink className="size-4" />
        </a>
      </header>
      {lead.texts.dm ? <p className="mt-3 max-w-2xl text-sm text-muted">You wrote: {lead.texts.dm}</p> : null}

      {stage === "replied" ? (
        <div className="mt-5 grid gap-6 lg:grid-cols-2">
          <div>
            <h3 className="mb-2 font-semibold">If they say yes</h3>
            <Text id={lead.id} field="yes" label="Your answer" value={t.yes} onChange={(yes) => setT({ ...t, yes })} rows={3} />
            <div className="mt-2">
              <CopyOpen text={t.yes} href={chat}>
                Copy and open {app}
              </CopyOpen>
            </div>
            <details className="mt-4 text-sm">
              <summary className="cursor-pointer font-medium">They asked something else</summary>
              <ul className="mt-2 space-y-3">
                {quickAnswers(me).map((a) => (
                  <li key={a.label}>
                    <p className="font-medium">{a.label}</p>
                    <p className="text-muted">{a.text}</p>
                    <span className="mt-1 inline-block">
                      <CopyButton text={a.text} label="Copy answer" />
                    </span>
                  </li>
                ))}
              </ul>
            </details>
          </div>
          <div>
            <h3 className="mb-2 font-semibold">Make the free sample: {offer.label.toLowerCase()}</h3>
            <p className="mb-4 text-sm text-muted">{offer.todo}</p>
            <Text id={lead.id} field="sample" label="Text to send with it" value={t.sample} onChange={(sample) => setT({ ...t, sample })} rows={2} />
            <div className="mt-2 flex flex-wrap gap-2">
              <CopyOpen text={t.sample} href={chat} main={false}>
                Copy and open {app}
              </CopyOpen>
              <Do busy={busy} onClick={() => run("sample", `${lead.name}: sample sent.`)}>
                I sent the sample
              </Do>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-5 max-w-2xl">
          <h3 className="mb-2 font-semibold">They have the sample. If they like it, offer the paid work</h3>
          <Text id={lead.id} field="monthly" label="Your message" value={t.monthly} onChange={(monthly) => setT({ ...t, monthly })} rows={3} />
          <div className="mt-2">
            <CopyOpen text={t.monthly} href={chat}>
              Copy and open {app}
            </CopyOpen>
          </div>
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-4">
        <Do busy={busy} main={stage === "sample"} onClick={() => run("client", `${lead.name} is a client now. Well done.`)}>
          They are a client
        </Do>
        <button type="button" className="btn-ghost" disabled={busy} onClick={() => run("no", `${lead.name} is closed. Nobody will write to them again.`)}>
          Not interested
        </button>
      </div>
    </section>
  );
}

const Do = ({ busy, main = false, onClick, children }: { busy: boolean; main?: boolean; onClick: () => void; children: ReactNode }) => (
  <button type="button" className={main ? "btn-primary" : "btn-ghost"} disabled={busy} onClick={onClick}>
    {busy ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />} {children}
  </button>
);
