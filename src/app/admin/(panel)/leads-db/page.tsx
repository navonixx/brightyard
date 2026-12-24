import { Suspense } from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { filterOptions, isLeadTab, LEAD_TABLES, leadColumns, leadCount, leadPage, SELECT_FILTERS, type LeadTab } from "@/lib/leads-db";
import { PageSkeleton } from "@/components/admin/skeleton";
import { LeadsGrid } from "@/components/admin/leads-db/grid";
import { ldCities, ldQuery } from "../../leads-db-actions";

export default function LeadsDbPage({ searchParams }: PageProps<"/admin/leads-db">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <LeadsDb searchParams={searchParams} />
    </Suspense>
  );
}

async function LeadsDb({ searchParams }: { searchParams: PageProps<"/admin/leads-db">["searchParams"] }) {
  await requireAdmin();
  const sp = await searchParams;
  const raw = Array.isArray(sp.tab) ? sp.tab[0] : sp.tab;
  const tab: LeadTab = isLeadTab(raw) ? raw : "engine";
  const order: LeadTab[] = ["finder", "engine"];
  // Lead Engine opens on businesses with proof of activity this year; "Activity: All" shows the rest.
  const defaults = tab === "engine" ? ({ activity: "active" } as const) : {};
  const columns = await leadColumns(tab);
  const [initial, totals, selects, shown] = await Promise.all([
    leadPage(tab, columns, 0, defaults),
    Promise.all(order.map((t) => leadCount(t))),
    Promise.all(SELECT_FILTERS[tab].map(async (s) => ({ key: s.key, label: s.label, options: await filterOptions(tab, s.key) }))),
    leadCount(tab, defaults),
  ]);
  const total = shown;

  return (
    <div className="flex min-h-[calc(100dvh-4rem)] flex-col gap-4 md:h-[calc(100dvh-4rem)]">
      <div className="flex flex-wrap items-end gap-x-6 gap-y-2 border-b border-line">
        <h1 className="pb-2 font-display text-2xl font-semibold tracking-tight">Leads Database</h1>
        <nav className="flex gap-1">
          {order.map((t, i) => (
            <Link
              key={t}
              href={`/admin/leads-db?tab=${t}`}
              className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium ${t === tab ? "border-brand text-ink" : "border-transparent text-muted hover:text-ink"}`}
            >
              {LEAD_TABLES[t].label} <span className="ml-1 rounded-full bg-paper px-2 py-0.5 text-xs tabular-nums text-muted">{totals[i].toLocaleString("en-US")}</span>
            </Link>
          ))}
        </nav>
      </div>
      <LeadsGrid key={tab} tab={tab} columns={columns} initial={initial} total={total} defaults={defaults} selects={selects} engine={tab === "engine"} query={ldQuery} cities={ldCities} />
    </div>
  );
}
