import type { Metadata } from "next";
import { Suspense } from "react";
import { FavoriteList } from "@/components/account/favorite-list";
import { requireUser } from "@/lib/accounts/session";
import { listFavorites } from "@/lib/accounts/users";

export const metadata: Metadata = { title: "Favourites" };

export default function FavoritesPage() {
  return (
    <Suspense fallback={<div className="aw-acct-loading" aria-busy="true" />}>
      <Favorites />
    </Suspense>
  );
}

async function Favorites() {
  const user = await requireUser("/account/favorites");
  const favorites = await listFavorites(user.id);
  return (
    <>
      <header className="aw-acct-head">
        <p className="aw-slate">Your account</p>
        <h1 className="aw-acct-title">Favourites</h1>
        <p className="aw-lead">Everything you saved from the library. Downloads open with accounts soon — your favourites will be ready.</p>
      </header>
      <section className="aw-acct-panel" aria-label="Saved items">
        <FavoriteList favorites={favorites} />
      </section>
    </>
  );
}
