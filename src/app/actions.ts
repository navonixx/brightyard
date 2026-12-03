"use server";

import { createLead, logEvent } from "@/lib/data";
import { TRADES, type Trade } from "@/lib/db/schema";
import { scoreLead } from "@/lib/places";
import { notify } from "@/lib/notify";

export type InquiryState = {
  ok?: boolean;
  message?: string;
  values?: Record<string, string>;
} | null;

/** Public project inquiry. */
export async function submitInquiry(
  _: InquiryState,
  form: FormData,
): Promise<InquiryState> {
  // Honeypot: real people never fill this hidden field.
  if (String(form.get("company_url") ?? ""))
    return { message: "Unable to accept this request." };

  const get = (key: string) =>
    String(form.get(key) ?? "")
      .trim()
      .slice(0, 300) || null;
  const values = Object.fromEntries(
    [
      "name",
      "email",
      "businessName",
      "need",
      "origin",
      "budget",
      "timeline",
      "projectDetails",
    ].map((key) => [
      key,
      String(form.get(key) ?? "")
        .trim()
        .slice(0, key === "projectDetails" ? 2000 : 300),
    ]),
  );
  const businessName = get("businessName");
  const email = get("email")?.toLowerCase() ?? null;
  if (!businessName || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return {
      values,
      message: "Please add your business name and a valid email.",
    };
  }
  const tradeValue = get("trade");
  const needs = form
    .getAll("need")
    .map((v) => String(v).trim().slice(0, 60))
    .filter(Boolean)
    .slice(0, 12);
  const about = get("about");
  const details = String(form.get("projectDetails") ?? "")
    .trim()
    .slice(0, 2000);
  const fields = {
    businessName,
    email,
    ownerName: get("name"),
    city: get("city"),
    website: get("website"),
    trade: (TRADES.includes(tradeValue as Trade)
      ? tradeValue
      : "other") as Trade,
    notes:
      [
        about && `Business: ${about}`,
        needs.length && `Wants: ${needs.join(", ")}`,
        values.budget && `Budget: ${values.budget}`,
        values.timeline && `Timeline: ${values.timeline}`,
        details && `Project: ${details}`,
      ]
        .filter(Boolean)
        .join(" · ") || null,
  };
  let id: string | null;
  try {
    id = await createLead({
      ...fields,
      source: "inbound",
      score: scoreLead(fields) + 50,
    });
  } catch {
    return {
      values,
      message:
        "We couldn’t confirm receipt. Your brief is still here. Please try again later.",
    };
  }
  if (!id)
    return {
      values,
      message: "Your brief could not be saved. Please try again.",
    };
  await logEvent(id, "inbound").catch(() =>
    console.error("Inbound event logging failed"),
  );
  const wants = needs.length ? "\nWants: " + needs.join(", ") : "";
  await notify(`📥 New inbound request: ${businessName} — ${email}${wants}`);
  return {
    ok: true,
    message:
      "Your project brief has been saved. Alderwell Creative will follow up at the email you provided.",
  };
}
