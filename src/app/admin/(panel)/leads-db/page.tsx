import { Suspense } from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { isLeadTab, LEAD_TABLES, leadColumns, leadCount, leadPage, type LeadTab } from "@/lib/leads-db";
import { PageSkeleton } from "@/components/admin/skeleton";
import { LeadsGrid } from "@/components/admin/leads-db/grid";
import { ldCount, ldPage } from "../../leads-db-actions";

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
  const tab: LeadTab = isLeadTab(raw) ? raw : "finder";
  const columns = await leadColumns(tab);
  const [initial, total, counts] = await Promise.all([
    leadPage(tab, columns),
    leadCount(tab),
    Promise.all((Object.keys(LEAD_TABLES) as LeadTab[]).map(async (t) => [t, t === tab ? null : await leadCount(t)] as const)),
  ]);
  const totals = Object.fromEntries(counts.map(([t, n]) => [t, n ?? total])) as Record<LeadTab, number>;
  const order: LeadTab[] = ["finder", "engine"];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">Leads Database</h1>
        <p className="mt-1 max-w-3xl text-sm text-muted">
          Every lead in one place, with every field. Business Finder and Lead Engine keep their own lists — switch between them below. Scroll and more rows load by themselves.
        </p>
      </div>
      <div className="flex gap-1 border-b border-line">
        {order.map((t) => (
          <Link
            key={t}
            href={`/admin/leads-db?tab=${t}`}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium ${t === tab ? "border-brand text-ink" : "border-transparent text-muted hover:text-ink"}`}
          >
            {LEAD_TABLES[t].label} <span className="ml-1 rounded-full bg-paper px-2 py-0.5 text-xs tabular-nums text-muted">{totals[t].toLocaleString("en-US")}</span>
          </Link>
        ))}
      </div>
      <LeadsGrid key={tab} tab={tab} columns={columns} initial={initial} total={total} load={ldPage} count={ldCount} />
    </div>
  );
}
