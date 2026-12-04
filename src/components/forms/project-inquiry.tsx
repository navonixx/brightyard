"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { submitProjectInquiry } from "@/app/(site)/contact/actions";
import { INQUIRY_BUDGETS, INQUIRY_SERVICES, INQUIRY_TIMELINES } from "@/data/site/services";
import { getProduct } from "@/data/site/products";
import { useCart } from "@/lib/site/cart";
import { fieldErrors, inquirySchema, type InquiryField, type InquiryResult } from "@/lib/site/inquiry-schema";

type Props = { defaultService?: string; defaultDescription?: string };

/**
 * Project enquiry form. Checks every field in the browser for instant feedback, then the server
 * validates again and stores it. Success is shown only when the server confirms it saved the
 * enquiry; otherwise the visitor's answers stay in the form.
 */
export function ProjectInquiry({ defaultService, defaultDescription = "" }: Props) {
  const [state, action, pending] = useActionState<InquiryResult, FormData>(submitProjectInquiry, { status: "idle" });
  const [clientErrors, setClientErrors] = useState<Partial<Record<InquiryField, string>>>({});
  const [startedAt, setStartedAt] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const cart = useCart().flatMap((l) => {
    const p = getProduct(l.slug);
    return p ? [`${p.name} ×${l.qty}`] : [];
  });

  // Timestamp for the bot check is taken after hydration (render stays pure).
  useEffect(() => {
    const t = setTimeout(() => setStartedAt(String(Date.now())), 0);
    return () => clearTimeout(t);
  }, []);

  // Move focus to the result so keyboard and screen-reader users hear it.
  useEffect(() => {
    if (state.status === "saved") statusRef.current?.focus();
    if (state.status === "error") {
      const first = Object.keys(state.errors)[0];
      const el = first ? formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`) : null;
      (el ?? statusRef.current)?.focus();
    }
  }, [state]);

  if (state.status === "saved") {
    return (
      <div ref={statusRef} tabIndex={-1} className="aw-form-done" role="status">
        <p className="aw-slate is-plain">
          <b>Received</b> Reference {state.reference}
        </p>
        <h2 className="aw-h3">Thank you — your enquiry has been saved.</h2>
        <p className="aw-body">
          It is in our project inbox{state.emailed ? " and a copy has been emailed to the studio" : ""}. We will reply to the email address you gave, usually within two working
          days.
        </p>
        <Link href="/work" className="aw-btn is-ghost">
          Explore our work while you wait
        </Link>
      </div>
    );
  }

  const values = state.status === "error" ? state.values : {};
  const errors = { ...(state.status === "error" ? state.errors : {}), ...clientErrors };

  const validate = (form: HTMLFormElement) => {
    const data = Object.fromEntries(new FormData(form).entries());
    const parsed = inquirySchema.safeParse(data);
    return parsed.success ? {} : fieldErrors(parsed.error);
  };

  const field = (name: InquiryField) => ({
    id: `f-${name}`,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `e-${name}` : undefined,
    onBlur: (e: React.FocusEvent<HTMLElement>) => {
      if (!clientErrors[name] && !(state.status === "error" && state.errors[name])) return;
      const next = validate(e.currentTarget.closest("form")!);
      setClientErrors((prev) => ({ ...prev, [name]: next[name] }));
    },
  });
  const err = (name: InquiryField) =>
    errors[name] ? (
      <p id={`e-${name}`} className="aw-error">
        {errors[name]}
      </p>
    ) : null;

  return (
    <form
      ref={formRef}
      className="aw-form"
      action={action}
      noValidate
      aria-busy={pending}
      onSubmit={(e) => {
        const found = validate(e.currentTarget);
        setClientErrors(found);
        if (Object.keys(found).length) {
          e.preventDefault();
          const first = Object.keys(found)[0];
          e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
        }
      }}
    >
      <div ref={statusRef} tabIndex={-1} className="aw-form-status" aria-live="assertive">
        {state.status === "error" && <p className="aw-error">{state.message}</p>}
      </div>

      <div className="aw-form-grid">
        <div className="aw-field">
          <label htmlFor="f-name">Your name</label>
          <input {...field("name")} className="aw-input" autoComplete="name" required maxLength={120} defaultValue={values.name} />
          {err("name")}
        </div>
        <div className="aw-field">
          <label htmlFor="f-email">Email</label>
          <input {...field("email")} className="aw-input" type="email" autoComplete="email" inputMode="email" required maxLength={200} defaultValue={values.email} />
          {err("email")}
        </div>
        <div className="aw-field">
          <label htmlFor="f-businessName">Business name</label>
          <input {...field("businessName")} className="aw-input" autoComplete="organization" required maxLength={160} defaultValue={values.businessName} />
          {err("businessName")}
        </div>
        <div className="aw-field">
          <label htmlFor="f-website">
            Website <i>(optional)</i>
          </label>
          <input {...field("website")} className="aw-input" type="text" inputMode="url" autoComplete="url" placeholder="example.com" maxLength={300} defaultValue={values.website} />
          {err("website")}
        </div>
        <div className="aw-field is-wide">
          <label htmlFor="f-service">Service you need</label>
          <select {...field("service")} className="aw-input" required defaultValue={values.service ?? (INQUIRY_SERVICES.find((s) => s === defaultService) ?? "")}>
            <option value="" disabled>
              Choose a service
            </option>
            {INQUIRY_SERVICES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          {err("service")}
        </div>
        <div className="aw-field">
          <label htmlFor="f-budget">Estimated budget</label>
          <select {...field("budget")} className="aw-input" required defaultValue={values.budget ?? ""}>
            <option value="" disabled>
              Choose a range
            </option>
            {INQUIRY_BUDGETS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          {err("budget")}
        </div>
        <div className="aw-field">
          <label htmlFor="f-timeline">Timeline</label>
          <select {...field("timeline")} className="aw-input" required defaultValue={values.timeline ?? ""}>
            <option value="" disabled>
              Choose a timeline
            </option>
            {INQUIRY_TIMELINES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          {err("timeline")}
        </div>
        <div className="aw-field is-wide">
          <label htmlFor="f-description">Project description</label>
          <textarea
            {...field("description")}
            className="aw-input"
            required
            minLength={20}
            maxLength={4000}
            rows={6}
            placeholder="What are you making, who is it for, and what should it achieve?"
            defaultValue={values.description ?? defaultDescription}
          />
          {err("description")}
        </div>
      </div>

      {cart.length > 0 && (
        <p className="aw-note">
          Your shop cart will be included: {cart.join(", ")}.<input type="hidden" name="cart" value={cart.join(", ")} />
        </p>
      )}

      {/* Bot checks: a field people never see, and the time the form was opened. */}
      <div className="aw-hp" aria-hidden="true">
        <label>
          Company site
          <input type="text" name="company_site" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <input type="hidden" name="started_at" value={startedAt} />

      <div className="aw-form-foot">
        <button type="submit" className="aw-btn is-primary" disabled={pending}>
          {pending ? "Sending…" : "Send enquiry"}
        </button>
        <p className="aw-note">
          We use these details only to reply about your project. See our <Link href="/privacy">privacy note</Link>.
        </p>
      </div>
    </form>
  );
}
