import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { PreviewNotice } from "@/components/kit/preview-notice";
import { PLANS } from "@/data/site/pricing";
import { requireUser } from "@/lib/accounts/session";

export const metadata: Metadata = { title: "Plan" };

export default function PlanPage() {
  return (
    <Suspense fallback={<div className="aw-acct-loading" aria-busy="true" />}>
      <Plan />
    </Suspense>
  );
}

async function Plan() {
  const user = await requireUser("/account/plan");
  return (
    <>
      <header className="aw-acct-head">
        <p className="aw-slate">Your account</p>
        <h1 className="aw-acct-title">Plan</h1>
      </header>
      <PreviewNotice>
        <b>Paid plans open soon.</b> Nothing is charged yet. Your free account keeps everything you save.
      </PreviewNotice>
      <ul className="aw-acct-plans">
        {PLANS.map((p) => {
          const current = p.id === user.plan;
          return (
            <li key={p.id} className={`aw-card${current ? " is-current" : ""}`}>
              <div className="aw-acct-row">
                <h2>{p.name}</h2>
                {current && <span className="aw-badge is-free">Current plan</span>}
              </div>
              <p className="aw-acct-price">
                <b>${p.price}</b> {p.period}
              </p>
              <p>{p.line}</p>
              <ul className="aw-ticks">
                {p.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
      <p className="aw-acct-note">
        Questions about plans? See <Link href="/pricing">pricing</Link> or the <Link href="/refund-policy">refund policy</Link>.
      </p>
    </>
  );
}
