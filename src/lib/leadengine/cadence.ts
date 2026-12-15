import type { Lead } from "./leads";

/**
 * One contact plan per lead, stopped by any reply:
 *   email + social → email, DM (day 3), email follow-up (day 6), last DM (day 10)
 *   email only     → email, follow-up (day 4), last follow-up (day 8)
 *   social only    → DM, one follow-up (day 5)
 *   phone only     → a call
 */
export type TouchKey = "email" | "social" | "emailFollow" | "emailLast" | "socialFollow" | "call";
export type Touch = { key: TouchKey; label: string; due: number; n: number; of: number };

const DAY = 86_400_000;
const LABEL: Record<TouchKey, string> = {
  email: "Send the first email",
  social: "Message them on social media",
  emailFollow: "Send the email follow-up",
  emailLast: "Send the last email",
  socialFollow: "Send the last social message",
  call: "Call them",
};

const at = (v: unknown): number | null => {
  if (!v) return null;
  const t = new Date(v instanceof Date ? v : String(v)).getTime();
  return Number.isNaN(t) ? null : t;
};

/** A Facebook page nobody looks at any more doesn't count as a way to reach them. */
export const hasSocial = (l: Lead) => Boolean((l.socials?.facebook && !l.extra?.fbDead) || l.socials?.instagram || l.socials?.linkedin);

/** When each kind of contact happened. Older leads only have contacted_at, which meant an email. */
export function history(l: Lead) {
  const x = l.extra ?? {};
  // A message on a dead page reached nobody: plan as if it was never sent.
  const dm = x.fbDead && x.dmVia === "facebook" ? null : at(x.dmSentAt);
  const follows = Number(x.followups ?? 0);
  const firstWasEmail = Boolean(l.email) && x.contactVia !== "dm" && x.contactVia !== "call";
  const email = at(x.emailAt) ?? (firstWasEmail ? at(l.contacted_at) : null);
  return {
    email,
    social: dm ?? (!l.email && x.contactVia !== "call" && !x.fbDead ? at(l.contacted_at) : null),
    emailFollow: follows >= 1 ? (at(x.lastFollowUp) ?? email) : null,
    emailLast: follows >= 2 ? (at(x.lastFollowUp) ?? email) : null,
    socialFollow: dm == null && x.fbDead ? null : at(x.dmFollowAt),
    call: at(x.calledAt),
  } satisfies Record<TouchKey, number | null>;
}

const plan = (l: Lead): [TouchKey, number][] => {
  const social = hasSocial(l);
  if (l.email && social) return [["email", 0], ["social", 2], ["emailFollow", 5], ["socialFollow", 9]];
  if (l.email) return [["email", 0], ["emailFollow", 3], ["emailLast", 7]];
  if (social) return [["social", 0], ["socialFollow", 4]];
  return [["call", 0]];
};

/** The next thing to do for a lead, or null when it's finished, replied, or asked us to stop. */
export function nextTouch(l: Lead, now: number): Touch | null {
  const x = l.extra ?? {};
  if (!["new", "contacted"].includes(l.status) || x.optedOutAt || x.claimAt) return null;
  const steps = plan(l);
  const done = history(l);
  const times = Object.values(done).filter((t): t is number => t != null);
  const start = times.length ? Math.min(...times) : now;
  // A lead nobody finished within a month is cold: leave it alone rather than resume.
  if (times.length && now - start > 30 * DAY) return null;
  const i = steps.findIndex(([key]) => done[key] == null);
  if (i < 0) return null;
  const [key, offset] = steps[i];
  // At least two days between any two contacts, whatever order they were really sent in.
  const due = times.length ? Math.max(start + offset * DAY, Math.max(...times) + 2 * DAY) : now;
  return { key, label: LABEL[key], due, n: i + 1, of: steps.length };
}
