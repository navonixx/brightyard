import { z } from "zod";
import { INQUIRY_BUDGETS, INQUIRY_SERVICES, INQUIRY_TIMELINES } from "@/data/site/services";

/** One schema for the project enquiry, used by the browser (instant feedback) and the server (authoritative). */
const optionalUrl = z
  .string()
  .trim()
  .max(300, "Keep the address under 300 characters.")
  .transform((v) => (v && !/^https?:\/\//i.test(v) ? `https://${v}` : v))
  .refine((v) => !v || /^https?:\/\/[^\s/$.?#][^\s]*\.[^\s]{2,}$/i.test(v), "Enter a web address such as example.com.");

export const inquirySchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(120, "Keep your name under 120 characters."),
  email: z.string().trim().toLowerCase().max(200, "Keep the email under 200 characters.").email("Enter an email address such as name@example.com."),
  businessName: z.string().trim().min(2, "Enter your business name.").max(160, "Keep the business name under 160 characters."),
  website: optionalUrl,
  service: z.enum(INQUIRY_SERVICES, { message: "Choose the service you need." }),
  budget: z.enum(INQUIRY_BUDGETS, { message: "Choose an estimated budget." }),
  timeline: z.enum(INQUIRY_TIMELINES, { message: "Choose a timeline." }),
  description: z.string().trim().min(20, "Tell us a little more — at least 20 characters.").max(4000, "Keep the description under 4,000 characters."),
});

export type Inquiry = z.infer<typeof inquirySchema>;
export type InquiryField = keyof Inquiry;
export const INQUIRY_FIELDS: InquiryField[] = ["name", "email", "businessName", "website", "service", "budget", "timeline", "description"];

export type InquiryResult =
  | { status: "idle" }
  | { status: "error"; message: string; errors: Partial<Record<InquiryField, string>>; values: Partial<Record<InquiryField, string>> }
  | { status: "saved"; reference: string; emailed: boolean };

export function fieldErrors(error: z.ZodError): Partial<Record<InquiryField, string>> {
  const out: Partial<Record<InquiryField, string>> = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as InquiryField;
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}
