import { Suspense } from "react";
import Link from "next/link";
import { Download } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { adminListUsers, adminStats, PLANS, STATUSES } from "@/lib/accounts/users";
import { PageSkeleton } from "@/components/admin/skeleton";

const PER_PAGE = 50;

export default function SiteUsersPage({ searchParams }: PageProps<"/admin/site-users">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SiteUsers searchParams={searchParams} />
    </Suspense>
  );
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const ago = (iso: string | null) => {
  if (!iso) return "—";
  const d = (Date.now() - new Date(iso).getTime()) / 1000;
  if (d < 60) return "just now";
  if (d < 3600) return `${Math.floor(d / 60)} min ago`;
  if (d < 86400) return `${Math.floor(d / 3600)} h ago`;
  if (d < 86400 * 30) return `${Math.floor(d / 86400)} d ago`;
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

async function SiteUsers({ searchParams }: { searchParams: PageProps<"/admin/site-users">["searchParams"] }) {
  await requireAdmin();
  const sp = await searchParams;
  const search = one(sp.q).slice(0, 100);
  const plan = one(sp.plan);
  const status = one(sp.status);
  const page = Math.max(1, Number(one(sp.page)) || 1);
  const [stats, { rows, total }] = await Promise.all([adminStats(), adminListUsers({ search, plan, status, limit: PER_PAGE, offset: (page - 1) * PER_PAGE })]);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const qs = (p: number) => `?${new URLSearchParams({ ...(search && { q: search }), ...(plan && { plan }), ...(status && { status }), page: String(p) })}`;

  const cards = [
    { label: "Total accounts", value: stats.total },
    { label: "New today", value: stats.today },
    { label: "New this week", value: stats.week },
    { label: "Active this week", value: stats.active7 },
    { label: "Paid plans", value: stats.pro },
    { label: "Suspended", value: stats.suspended },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Site users</h1>
          <p className="mt-1 text-sm text-muted">People who created an account on the public website.</p>
        </div>
        <a href="/admin/site-users-export" className="btn-ghost">
          <Download className="size-4" /> Export CSV
        </a>
      </div>

      {one(sp.deleted) && <p className="rounded-lg bg-brand-soft p-3 text-sm">The account was deleted.</p>}

      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {cards.map((c) => (
          <li key={c.label} className="card p-4">
            <p className="text-xs text-muted">{c.label}</p>
            <p className="mt-1 font-display text-2xl font-semibold tabular-nums">{c.value.toLocaleString("en-US")}</p>
          </li>
        ))}
      </ul>

      <form className="card grid gap-3 p-4 sm:grid-cols-[1fr_auto_auto_auto]" role="search">
        <input name="q" defaultValue={search} placeholder="Search name or email" className="input" aria-label="Search name or email" />
        <select name="plan" defaultValue={plan} className="input" aria-label="Plan">
          <option value="">All plans</option>
          {PLANS.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <select name="status" defaultValue={status} className="input" aria-label="Status">
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <button className="btn-primary">Filter</button>
      </form>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="border-b border-line text-left text-xs text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">User</th>
              <th className="px-4 py-3 font-medium">Plan</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Saved</th>
              <th className="px-4 py-3 font-medium">Emails OK</th>
              <th className="px-4 py-3 font-medium">Joined</th>
              <th className="px-4 py-3 font-medium">Last login</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-muted">
                  {search || plan || status ? "No accounts match these filters." : "No one has signed up yet."}
                </td>
              </tr>
            )}
            {rows.map((u) => (
              <tr key={u.id} className="border-b border-line last:border-0 hover:bg-paper">
                <td className="px-4 py-3">
                  <Link href={`/admin/site-users/${u.id}`} className="font-medium hover:underline">
                    {u.name}
                  </Link>
                  <p className="text-xs text-muted">{u.email}</p>
                </td>
                <td className="px-4 py-3 capitalize">{u.plan}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs ${u.status === "active" ? "bg-brand-soft text-brand" : "bg-danger/10 text-danger"}`}>{u.status}</span>
                </td>
                <td className="px-4 py-3 tabular-nums">{u.favorites}</td>
                <td className="px-4 py-3">{u.marketing_opt_in ? "Yes" : "No"}</td>
                <td className="px-4 py-3 text-muted">{ago(u.created_at)}</td>
                <td className="px-4 py-3 text-muted">{ago(u.last_login_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <nav className="flex items-center justify-between text-sm" aria-label="Pages">
          <span className="text-muted">
            {total.toLocaleString("en-US")} accounts · page {page} of {pages}
          </span>
          <span className="flex gap-2">
            {page > 1 && (
              <Link href={qs(page - 1)} className="btn-ghost">
                Previous
              </Link>
            )}
            {page < pages && (
              <Link href={qs(page + 1)} className="btn-ghost">
                Next
              </Link>
            )}
          </span>
        </nav>
      )}
    </div>
  );
}
