"use client";

import { useActionState, useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { X } from "lucide-react";
import { STUDIO } from "@/lib/brand";
import { claimPreview, optOut, recordView, type ClaimState } from "../actions";

type Props = {
  token: string;
  businessName: string;
  claimed: boolean;
  prices: number[];
  children: ReactNode;
};

/* eslint-disable @next/next/no-img-element -- a 13 KB mark, already the right size */
function Maker({ className = "" }: { className?: string }) {
  return (
    <a href={STUDIO.url} target="_blank" rel="noopener" className={`inline-flex shrink-0 items-center gap-2 font-semibold hover:underline ${className}`}>
      <img src={STUDIO.mark} alt="" width={24} height={24} className="size-6" /> {STUDIO.name}
    </a>
  );
}

/**
 * What surrounds a prospect's preview: one slim bar on top, and one clear choice after the last
 * section. Nothing covers the site itself, because the site has to make the case.
 */
export function PreviewChrome({ token, businessName, claimed, prices, children }: Props) {
  const tracked = useRef(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const [amount, setAmount] = useState<number>(prices[1] ?? 99);
  const [custom, setCustom] = useState("");
  const [optedOut, setOptedOut] = useState(false);
  const [optPending, startOpt] = useTransition();
  const [state, action, pending] = useActionState<ClaimState, FormData>(claimPreview.bind(null, token), null);
  const done = claimed || state?.ok;

  useEffect(() => {
    if (tracked.current) return;
    tracked.current = true;
    void recordView(token);
  }, [token]);

  useEffect(() => {
    if (state?.ok) dialog.current?.close();
  }, [state]);

  const open = () => dialog.current?.showModal();

  return (
    <>
      <div className="sticky top-0 z-40 flex h-11 items-center justify-between gap-3 bg-[#050a1c] px-3 text-sm text-white sm:px-5">
        <span className="flex min-w-0 items-center gap-3">
          <Maker />
          <span className="hidden truncate text-white/75 sm:inline">A preview made for {businessName}</span>
        </span>
        {done ? (
          <span className="text-white/85">Thanks. We&apos;ll email you.</span>
        ) : optedOut ? (
          <span className="text-white/85">Got it. We won&apos;t contact you again.</span>
        ) : (
          <button type="button" onClick={open} className="shrink-0 rounded-full bg-[#2f6dff] px-4 py-1.5 font-semibold text-white transition-transform active:scale-95">
            Keep this website
          </button>
        )}
      </div>

      {children}

      <section className="bg-[#050a1c] px-5 py-16 text-center text-white sm:py-24">
        {done ? (
          <>
            <h2 className="text-3xl font-bold tracking-tight sm:text-5xl">Thank you</h2>
            <p className="mx-auto mt-4 max-w-md text-lg text-white/80">We have your request and will email you shortly about putting this live.</p>
            {state?.paypalLink ? (
              <a href={`${state.paypalLink.replace(/\/$/, "")}/${state.amount}`} className="mt-6 inline-block rounded-full bg-white px-6 py-3 font-semibold text-[#050a1c]">
                Pay ${state.amount} with PayPal
              </a>
            ) : null}
          </>
        ) : optedOut ? (
          <>
            <h2 className="text-3xl font-bold tracking-tight sm:text-5xl">No problem</h2>
            <p className="mx-auto mt-4 max-w-md text-lg text-white/80">We won&apos;t contact you again. Thanks for looking.</p>
          </>
        ) : (
          <>
            <h2 className="mx-auto max-w-2xl text-balance text-3xl font-bold tracking-tight sm:text-5xl">Want to keep it?</h2>
            <p className="mx-auto mt-4 max-w-lg text-pretty text-lg text-white/80">
              You decide what it&apos;s worth. We put it on your own web address, with your photos and any changes you ask for.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button type="button" onClick={open} className="rounded-full bg-[#2f6dff] px-8 py-4 text-lg font-semibold text-white transition-transform active:scale-95">
                Keep this website
              </button>
              <button
                type="button"
                disabled={optPending}
                onClick={() =>
                  startOpt(async () => {
                    await optOut(token);
                    setOptedOut(true);
                  })
                }
                className="rounded-full px-6 py-4 text-white/75 underline-offset-4 hover:text-white hover:underline"
              >
                {optPending ? "One moment…" : "Not for me"}
              </button>
            </div>
          </>
        )}
        <p className="mt-12 flex items-center justify-center gap-2 text-sm text-white/70">
          Made by <Maker className="text-white" />
        </p>
      </section>

      <dialog
        ref={dialog}
        aria-labelledby="keep-title"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
        className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-[22px] bg-white p-0 text-[#10141f] backdrop:bg-black/50"
      >
        <form action={action} className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="keep-title" className="text-2xl font-bold tracking-tight">
                Keep this website
              </h2>
              <p className="mt-1.5 text-[15px] text-[#4a5160]">Pay whatever it&apos;s worth to you. The amounts are only ideas. You pay after we&apos;ve agreed the details by email.</p>
            </div>
            <button type="button" onClick={() => dialog.current?.close()} aria-label="Close" className="-m-2 p-2 text-[#4a5160]">
              <X className="size-5" />
            </button>
          </div>

          <div className="mt-5 grid grid-cols-4 gap-2">
            {prices.map((p) => (
              <button
                type="button"
                key={p}
                aria-pressed={amount === p && !custom}
                onClick={() => {
                  setAmount(p);
                  setCustom("");
                }}
                className={`rounded-xl border py-3 font-semibold ${amount === p && !custom ? "border-[#2f6dff] bg-[#2f6dff] text-white" : "border-[#d5dae4]"}`}
              >
                ${p}
              </button>
            ))}
          </div>
          <label className="sr-only" htmlFor="own-amount">
            Your own amount in dollars
          </label>
          <input id="own-amount" className="input mt-2" inputMode="numeric" placeholder="Or type your own amount" value={custom} onChange={(e) => setCustom(e.target.value.replace(/[^\d]/g, ""))} />
          <input type="hidden" name="amount" value={custom || amount} />

          <label className="label mt-4" htmlFor="email">
            Your email
          </label>
          <input id="email" name="email" type="email" required className="input" autoComplete="email" />
          <label className="label mt-3" htmlFor="note">
            Anything you&apos;d change? (optional)
          </label>
          <textarea id="note" name="note" rows={3} maxLength={1000} className="input" />

          {state?.message ? (
            <p role="alert" className="mt-3 text-sm text-danger">
              {state.message}
            </p>
          ) : null}
          <button className="mt-5 w-full rounded-full bg-[#2f6dff] px-6 py-4 text-lg font-semibold text-white disabled:opacity-60" disabled={pending}>
            {pending ? "Sending…" : `Keep it for $${custom || amount}`}
          </button>
        </form>
      </dialog>
    </>
  );
}
