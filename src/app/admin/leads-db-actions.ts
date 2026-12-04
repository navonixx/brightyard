"use server";

import { requireAdmin } from "@/lib/auth";
import { isLeadTab, leadColumns, leadCount, leadPage, type LeadPage } from "@/lib/leads-db";

/** Next page of rows for the Leads Database grid (read-only). */
export async function ldPage(tab: string, after: number, search: string): Promise<LeadPage> {
  await requireAdmin();
  if (!isLeadTab(tab)) throw new Error("Unknown table");
  return leadPage(tab, await leadColumns(tab), Math.max(0, Math.floor(after) || 0), String(search ?? "").slice(0, 100));
}

/** How many rows match a search (shown above the grid). */
export async function ldCount(tab: string, search: string): Promise<number> {
  await requireAdmin();
  if (!isLeadTab(tab)) throw new Error("Unknown table");
  return leadCount(tab, String(search ?? "").slice(0, 100));
}
