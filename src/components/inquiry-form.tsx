"use client";

import { useActionState } from "react";
import { submitInquiry, type InquiryState } from "@/app/actions";

const interests = [
  "A new website",
  "Branding & logo",
  "Product photography",
  "Campaign graphics",
  "Video / motion ads",
  "Monthly creative",
  "Something else",
];

export function InquiryForm({
  service = "A new website",
}: {
  service?: string;
}) {
  const [state, action, pending] = useActionState<InquiryState, FormData>(
    submitInquiry,
    null,
  );
  const values = state?.values ?? {};
  if (state?.ok)
    return (
      <div className="ac-receipt" role="status">
        <h3>Request received</h3>
        <p>{state.message}</p>
      </div>
    );
  return (
    <form className="ac-form" action={action} aria-busy={pending}>
      <label>
        Your name
        <input
          name="name"
          autoComplete="name"
          defaultValue={values.name}
          maxLength={300}
        />
      </label>
      <label>
        Business name *
        <input
          name="businessName"
          required
          autoComplete="organization"
          defaultValue={values.businessName}
          maxLength={300}
        />
      </label>
      <label className="wide">
        Email *
        <input
          name="email"
          required
          type="email"
          autoComplete="email"
          defaultValue={values.email}
          maxLength={300}
        />
      </label>
      <label className="wide">
        Service interest
        <select
          key={service}
          name="need"
          defaultValue={values.origin === service ? values.need : service}
        >
          {Array.from(new Set([service, ...interests])).map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </label>
      <input type="hidden" name="origin" value={service} />
      <label>
        Budget range
        <input
          name="budget"
          placeholder="e.g. $3,000–$5,000"
          defaultValue={values.budget}
          maxLength={300}
        />
      </label>
      <label>
        Target launch
        <input
          name="timeline"
          placeholder="e.g. Early September"
          defaultValue={values.timeline}
          maxLength={300}
        />
      </label>
      <label className="wide">
        Project brief
        <textarea
          name="projectDetails"
          rows={4}
          maxLength={2000}
          defaultValue={values.projectDetails}
          placeholder="What do you want customers to see or do?"
        />
      </label>
      <input
        name="company_url"
        type="text"
        tabIndex={-1}
        aria-hidden="true"
        autoComplete="off"
      />
      {state?.message && (
        <p role="alert" className="wide">
          {state.message}
        </p>
      )}
      <div className="wide">
        <button type="submit" disabled={pending}>
          {pending ? "Sending…" : "Send project brief"}
        </button>
      </div>
      <p className="ac-form-note wide">
        We’ll use your details to follow up about this brief.
      </p>
    </form>
  );
}
