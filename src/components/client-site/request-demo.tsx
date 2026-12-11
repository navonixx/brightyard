"use client";

import { useState, type ReactNode } from "react";
import { Check, MessageSquareText } from "lucide-react";

const WHEN = ["Today", "This week", "Just looking"];

/**
 * A working request form next to the owner's phone. On the preview nothing is sent or saved: the
 * point is that the owner fills it in and sees the text message a real customer would cause.
 */
export function RequestDemo({ services, business, children }: { services: string[]; business: string; children: ReactNode }) {
  const [service, setService] = useState<string | null>(null);
  const [when, setWhen] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [sent, setSent] = useState(0);
  const step = service ? (when ? 3 : 2) : 1;
  const who = name.trim() || "Sarah M.";

  return (
    <div className="cs-request">
      <form
        className="cs-request-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (service && when) setSent((n) => n + 1);
        }}
      >
        <div>{children}</div>
        <fieldset>
          <legend>What do you need?</legend>
          <div className="cs-chips">
            {services.map((s) => (
              <button key={s} type="button" aria-pressed={service === s} onClick={() => { setService(s); setSent(0); }}>
                {s}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset disabled={step < 2}>
          <legend>When?</legend>
          <div className="cs-chips">
            {WHEN.map((w) => (
              <button key={w} type="button" aria-pressed={when === w} onClick={() => { setWhen(w); setSent(0); }}>
                {w}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset disabled={step < 3}>
          <legend>
            <label htmlFor="cs-name">Your name</label>
          </legend>
          <div className="cs-request-send">
            <input id="cs-name" value={name} onChange={(e) => setName(e.target.value.slice(0, 40))} placeholder="Sarah M." autoComplete="off" />
            <button type="submit" className="cs-btn">
              {sent ? <Check className="size-4" /> : null} {sent ? "Sent" : "Send request"}
            </button>
          </div>
        </fieldset>
      </form>

      <div className="cs-phone-wrap">
        <div className="cs-phone" key={sent} data-buzz={sent ? "yes" : "no"}>
          <span className="cs-phone-notch" />
          <p className="cs-phone-time">9:41</p>
          <p className="cs-phone-date">Your phone</p>
          <div className="cs-phone-note" data-on={sent ? "yes" : "no"} role="status">
            <span className="cs-phone-icon">
              <MessageSquareText className="size-4" />
            </span>
            <div>
              <p className="cs-phone-app">
                {business} <span>now</span>
              </p>
              {sent ? (
                <p>
                  <strong>New request: {service}.</strong> {who} needs it {when === "Today" ? "today" : when === "This week" ? "this week" : "soon, just looking for now"}. Tap to call back.
                </p>
              ) : (
                <p>{service ? "Keep going. The request lands right here." : "Fill in the form and watch what happens here."}</p>
              )}
            </div>
          </div>
        </div>
        <p className="cs-phone-tip">Try it. This is how a customer&apos;s request reaches you, even at night. Nothing you type here is saved.</p>
      </div>
    </div>
  );
}
