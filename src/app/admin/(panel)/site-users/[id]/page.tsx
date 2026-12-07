import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { adminUserSessions, getUser, listFavorites, PLANS, STATUSES } from "@/lib/accounts/users";
import { GALLERY, PROMPTS, TEMPLATES } from "@/data/site/library";
import { ActionButton, ActionForm, SubmitButton } from "@/components/admin/ui";
import { PageSkeleton } from "@/components/admin/skeleton";
import { deleteSiteUser, saveSiteUser, signOutSiteUser } from "../../../site-users-actions";

export default function SiteUserPage({ params }: PageProps<"/admin/site-users/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SiteUser params={params} />
    </Suspense>
  );
}

const when = (iso: string | null) => (iso ? new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }) : "—");

function itemName(type: string, id: string) {
  if (type === "image") return GALLERY.find((g) => g.id === id)?.title ?? id;
  if (type === "prompt") return PROMPTS.find((p) => p.slug === id)?.title ?? id;
  return TEMPLATES.find((t) => t.slug === id)?.name ?? id;
}

async function SiteUser({ params }: { params: PageProps<"/admin/site-users/[id]">["params"] }) {
  await requireAdmin();
  const { id } = await params;
  const user = await getUser(id);
  if (!user) notFound();
  const [favorites, sessions] = await Promise.all([listFavorites(id), adminUserSessions(id)]);

  return (
    <div className="max-w-4xl space-y-6">
      <Link href="/admin/site-users" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> All site users
      </Link>
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">{user.name}</h1>
        <p className="mt-1 text-muted">
          <a href={`mailto:${user.email}`} className="hover:underline">
            {user.email}
          </a>
        </p>
      </div>

      <dl className="card grid gap-4 p-5 text-sm sm:grid-cols-4">
        <div>
          <dt className="text-xs text-muted">Joined</dt>
          <dd className="mt-1">{when(user.created_at)}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Last login</dt>
          <dd className="mt-1">{when(user.last_login_at)}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Marketing emails</dt>
          <dd className="mt-1">{user.marketing_opt_in ? "Opted in" : "Not opted in"}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Saved items</dt>
          <dd className="mt-1">{favorites.length}</dd>
        </div>
      </dl>

      <section className="card p-5">
        <h2 className="font-semibold">Manage account</h2>
        <ActionForm action={saveSiteUser} className="mt-4 space-y-3">
          <input type="hidden" name="id" value={user.id} />
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="text-sm">
              <label htmlFor="su-plan" className="mb-1 block text-muted">
                Plan
              </label>
              <select id="su-plan" name="plan" defaultValue={user.plan} className="input">
                {PLANS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div className="text-sm">
              <label htmlFor="su-status" className="mb-1 block text-muted">
                Status
              </label>
              <select id="su-status" name="status" defaultValue={user.status} className="input">
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <label className="block text-sm">
            <span className="mb-1 block text-muted">Private note (only you see this)</span>
            <textarea name="note" defaultValue={user.admin_note ?? ""} rows={3} className="input" />
          </label>
          <p className="text-xs text-muted">Payments are not live, so changing the plan here only changes what the account shows. Suspending signs the person out and blocks login.</p>
          <SubmitButton>Save changes</SubmitButton>
        </ActionForm>
      </section>

      <section className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold">Signed-in devices ({sessions.length})</h2>
          {sessions.length > 0 && (
            <ActionButton action={signOutSiteUser.bind(null, user.id)} className="btn-ghost" pendingText="Signing out…">
              Sign out everywhere
            </ActionButton>
          )}
        </div>
        <ul className="mt-3 divide-y divide-line text-sm">
          {sessions.length === 0 && <li className="py-2 text-muted">Not signed in anywhere.</li>}
          {sessions.map((s, i) => (
            <li key={i} className="py-2">
              <p className="truncate">{s.user_agent ?? "Unknown device"}</p>
              <p className="text-xs text-muted">
                Since {when(s.created_at)} · expires {when(s.expires_at)}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="card p-5">
        <h2 className="font-semibold">Saved items ({favorites.length})</h2>
        <ul className="mt-3 divide-y divide-line text-sm">
          {favorites.length === 0 && <li className="py-2 text-muted">Nothing saved yet.</li>}
          {favorites.map((f) => (
            <li key={`${f.item_type}:${f.item_id}`} className="flex justify-between gap-3 py-2">
              <span>{itemName(f.item_type, f.item_id)}</span>
              <span className="text-xs capitalize text-muted">{f.item_type}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="card border-danger/30 p-5">
        <h2 className="font-semibold text-danger">Delete account</h2>
        <p className="mt-1 text-sm text-muted">Removes the account, its sessions and saved items permanently.</p>
        <div className="mt-3">
          <ActionButton action={deleteSiteUser.bind(null, user.id)} className="btn-ghost text-danger" confirm={`Delete ${user.email} permanently?`} pendingText="Deleting…">
            Delete account
          </ActionButton>
        </div>
      </section>
    </div>
  );
}
