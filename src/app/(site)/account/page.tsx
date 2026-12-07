import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowUpRight, Heart, LifeBuoy, Sparkles } from "lucide-react";
import { FavoriteList } from "@/components/account/favorite-list";
import { PLANS } from "@/data/site/pricing";
import { requireUser } from "@/lib/accounts/session";
import { listFavorites } from "@/lib/accounts/users";

export const metadata: Metadata = { title: "Overview" };

export default function AccountPage({ searchParams }: PageProps<"/account">) {
  return (
    <Suspense fallback={<div className="aw-acct-loading" aria-busy="true" />}>
      <Overview searchParams={searchParams} />
    </Suspense>
  );
}

async function Overview({ searchParams }: { searchParams: PageProps<"/account">["searchParams"] }) {
  const user = await requireUser("/account");
  const [favorites, sp] = await Promise.all([listFavorites(user.id), searchParams]);
  const plan = PLANS.find((p) => p.id === user.plan) ?? PLANS[0];
  const first = user.name.split(" ")[0];
  const notice = sp.welcome ? "Your account is ready. Start by saving a few things from the library." : sp.reset ? "Your password has been changed." : null;

  return (
    <>
      <header className="aw-acct-head">
        <p className="aw-slate">Your account</p>
        <h1 className="aw-acct-title">{sp.welcome ? `Welcome, ${first}!` : `Hi, ${first}`}</h1>
        {notice && (
          <p className="aw-form-msg is-ok" role="status">
            {notice}
          </p>
        )}
      </header>

      <ul className="aw-acct-stats">
        <li className="aw-card">
          <Sparkles size={20} aria-hidden="true" />
          <small>Plan</small>
          <b>{plan.name}</b>
          <Link href="/account/plan" className="aw-link">
            <span>{user.plan === "free" ? "See Pro" : "Manage"}</span>
          </Link>
        </li>
        <li className="aw-card">
          <Heart size={20} aria-hidden="true" />
          <small>Saved items</small>
          <b>{favorites.length}</b>
          <Link href="/account/favorites" className="aw-link">
            <span>View all</span>
          </Link>
        </li>
        <li className="aw-card">
          <LifeBuoy size={20} aria-hidden="true" />
          <small>Need help?</small>
          <b>Support</b>
          <Link href="/support" className="aw-link">
            <span>Help center</span>
          </Link>
        </li>
      </ul>

      <section className="aw-acct-panel" aria-labelledby="recent-title">
        <div className="aw-acct-panel-head">
          <h2 id="recent-title">Recently saved</h2>
          {favorites.length > 0 && (
            <Link href="/account/favorites" className="aw-link">
              <span>All favourites</span> <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          )}
        </div>
        <FavoriteList favorites={favorites} limit={4} />
      </section>

      <section className="aw-acct-panel" aria-labelledby="next-title">
        <h2 id="next-title">Quick links</h2>
        <ul className="aw-acct-links">
          <li>
            <Link href="/gallery">AI image gallery</Link>
          </li>
          <li>
            <Link href="/prompts">Prompt library</Link>
          </li>
          <li>
            <Link href="/templates">Templates & demo sites</Link>
          </li>
          <li>
            <Link href="/contact">Start a custom project</Link>
          </li>
        </ul>
      </section>
    </>
  );
}
