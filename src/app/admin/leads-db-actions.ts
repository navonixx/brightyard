"use server";

import { requireAdmin } from "@/lib/auth";
import { cleanFilters, filterOptions, isLeadTab, leadColumns, leadCount, leadPage, type LeadPage, type Option } from "@/lib/leads-db";

/**
 * Next page of rows for the Leads Database grid (read-only). With `withCount` it also returns
 * how many rows match — one round trip instead of two (server actions run one at a time).
 */
export async function ldQuery(tab: string, after: number, filters: unknown, withCount: boolean): Promise<LeadPage> {
  await requireAdmin();
  if (!isLeadTab(tab)) throw new Error("Unknown table");
  const f = cleanFilters(tab, filters);
  const columns = await leadColumns(tab);
  const [page, total] = await Promise.all([leadPage(tab, columns, Math.max(0, Math.floor(after) || 0), f), withCount ? leadCount(tab, f) : Promise.resolve(undefined)]);
  return { ...page, total };
}

/** Cities for the chosen state (the city dropdown narrows when a state is picked). */
export async function ldCities(tab: string, state: string): Promise<Option[]> {
  await requireAdmin();
  if (!isLeadTab(tab)) throw new Error("Unknown table");
  return filterOptions(tab, "city", String(state ?? "").slice(0, 60) || undefined);
}
