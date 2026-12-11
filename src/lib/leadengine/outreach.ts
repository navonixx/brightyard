import type { Lead } from "./leads";
import { nicheLabel } from "./niches";

export type Sender = { name: string; company: string; address: string; site: string };

export const gmailLink = (to: string, subject: string, body: string) =>
  `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

export const describe = (lead: Lead) =>
  [lead.kind === "business" ? nicheLabel(lead.niche) : lead.category, [lead.city, lead.state].filter(Boolean).join(", ")].filter(Boolean).join(" · ");
