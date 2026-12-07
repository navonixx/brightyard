import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SaveButton } from "@/components/library/save-button";
import { TierBadge } from "@/components/kit/tier-badge";
import { SiteImage } from "@/components/ui/site-image";
import { GALLERY, PROMPTS, TEMPLATES } from "@/data/site/library";
import type { FavoriteType } from "@/lib/accounts/users";

type Fav = { item_type: FavoriteType; item_id: string };

/** Saved library items, grouped by kind, each with a remove (unsave) button. */
export function FavoriteList({ favorites, limit }: { favorites: Fav[]; limit?: number }) {
  const pick = (t: FavoriteType) => favorites.filter((f) => f.item_type === t).slice(0, limit);
  const images = pick("image").map((f) => GALLERY.find((g) => g.id === f.item_id)).filter((x) => !!x);
  const prompts = pick("prompt").map((f) => PROMPTS.find((p) => p.slug === f.item_id)).filter((x) => !!x);
  const templates = pick("template").map((f) => TEMPLATES.find((t) => t.slug === f.item_id)).filter((x) => !!x);

  if (!images.length && !prompts.length && !templates.length)
    return (
      <div className="aw-acct-empty">
        <p>Nothing saved yet. Tap the heart on any image, prompt or template in the library to keep it here.</p>
        <Link href="/library" className="aw-btn is-light is-small">
          Browse the library <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
    );

  return (
    <div className="aw-acct-favs">
      {images.length > 0 && (
        <section aria-labelledby="fav-images">
          <h3 id="fav-images">Images</h3>
          <ul className="aw-acct-images">
            {images.map((g) => (
              <li key={g.id}>
                <Link href="/gallery" className="aw-acct-img">
                  <SiteImage id={g.id} sizes="(max-width: 700px) 50vw, 240px" alt={g.title} />
                </Link>
                <div className="aw-acct-row">
                  <span>{g.title}</span>
                  <SaveButton type="image" id={g.id} label={g.title} initial />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      {prompts.length > 0 && (
        <section aria-labelledby="fav-prompts">
          <h3 id="fav-prompts">Prompts</h3>
          <ul className="aw-acct-list">
            {prompts.map((p) => (
              <li key={p.slug}>
                <Link href={`/prompts#${p.slug}`}>{p.title}</Link>
                <TierBadge tier={p.tier} />
                <SaveButton type="prompt" id={p.slug} label={p.title} initial />
              </li>
            ))}
          </ul>
        </section>
      )}
      {templates.length > 0 && (
        <section aria-labelledby="fav-templates">
          <h3 id="fav-templates">Templates</h3>
          <ul className="aw-acct-list">
            {templates.map((t) => (
              <li key={t.slug}>
                <Link href={t.demo}>{t.name}</Link>
                <TierBadge tier={t.tier} />
                <SaveButton type="template" id={t.slug} label={t.name} initial />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
