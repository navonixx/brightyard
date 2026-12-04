"use server";

import { headers } from "next/headers";
import { createLead, logEvent } from "@/lib/data";
import { sendMail, mailReady } from "@/lib/leadengine/mailer";
import { notify } from "@/lib/notify";
import { fieldErrors, INQUIRY_FIELDS, inquirySchema, type InquiryField, type InquiryResult } from "@/lib/site/inquiry-schema";

/**
 * Project enquiry. Validates on the server (the browser check is only a convenience), drops bots
 * (honeypot + minimum fill time), rate-limits per IP, then stores the enquiry in the admin Leads
 * list. "Received" is only reported after the database confirms the insert. If Gmail sending is
 * configured, a copy is also emailed to the studio inbox; nothing is ever sent to the visitor.
 */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
// Best effort: per server instance. Enough to stop a burst from one client.
const hits = new Map<string, number[]>();

function limited(ip: string, now: number): boolean {
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

export async function submitProjectInquiry(_: InquiryResult, form: FormData): Promise<InquiryResult> {
  const values = Object.fromEntries(INQUIRY_FIELDS.map((k) => [k, String(form.get(k) ?? "").slice(0, 4000)])) as Record<InquiryField, string>;
  const fail = (message: string, errors: Partial<Record<InquiryField, string>> = {}): InquiryResult => ({ status: "error", message, errors, values });

  // Bots: the hidden field must stay empty, and a person takes more than 3 seconds.
  const startedAt = Number(form.get("started_at") ?? 0);
  const now = Date.now();
  if (String(form.get("company_site") ?? "") || (startedAt > 0 && now - startedAt < 3000)) {
    return fail("We could not accept this submission. Please try again.");
  }

  const ip = ((await headers()).get("x-forwarded-for") ?? "local").split(",")[0].trim();
  if (limited(ip, now)) return fail("Too many submissions from this connection. Please wait a few minutes and try again.");

  const parsed = inquirySchema.safeParse(values);
  if (!parsed.success) return fail("Please correct the highlighted fields.", fieldErrors(parsed.error));
  const d = parsed.data;

  const fromCart = String(form.get("cart") ?? "").slice(0, 600);
  const notes = [
    `Website enquiry (/contact)`,
    `Service: ${d.service}`,
    `Budget: ${d.budget}`,
    `Timeline: ${d.timeline}`,
    fromCart && `Shop cart: ${fromCart}`,
    `Project: ${d.description}`,
  ]
    .filter(Boolean)
    .join(" · ");

  let id: string | null = null;
  try {
    id = await createLead({
      businessName: d.businessName,
      ownerName: d.name,
      email: d.email,
      website: d.website || null,
      trade: "other",
      source: "inbound",
      score: 80,
      notes,
    });
  } catch (error) {
    console.error("Enquiry could not be saved", error instanceof Error ? error.message : "unknown error");
  }
  if (!id) return fail("We couldn’t save your enquiry, so it has not been received. Your answers are still here — please try again, or email alderwellcreative@gmail.com.");

  await logEvent(id, "inbound").catch(() => console.error("Inbound event logging failed"));
  await notify(`📥 New website enquiry: ${d.businessName} — ${d.service}, ${d.budget}`);

  let emailed = false;
  if (mailReady()) {
    try {
      await sendMail({
        to: process.env.GMAIL_USER!,
        fromName: "Alderwell website",
        subject: `New enquiry: ${d.businessName} (${d.service})`,
        text: [
          `Name: ${d.name}`,
          `Email: ${d.email}`,
          `Business: ${d.businessName}`,
          `Website: ${d.website || "—"}`,
          `Service: ${d.service}`,
          `Budget: ${d.budget}`,
          `Timeline: ${d.timeline}`,
          ...(fromCart ? [`Shop cart: ${fromCart}`] : []),
          "",
          d.description,
        ]
          .join("\n"),
      });
      emailed = true;
    } catch (error) {
      console.error("Enquiry email copy failed", error instanceof Error ? error.message : "unknown error");
    }
  }

  return { status: "saved", reference: id.slice(0, 8).toUpperCase(), emailed };
}
