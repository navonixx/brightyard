"use client";

import { useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { toggleFavorite } from "@/app/(site)/auth-actions";
import { setMe, useMe } from "@/lib/accounts/me-client";

type Props = { type: "image" | "prompt" | "template"; id: string; label: string; initial?: boolean; className?: string };

/**
 * Heart button that saves a library item to the visitor's favourites. Signed-out visitors are sent
 * to log in and brought back. The state comes from /api/me (shared, one request per page).
 */
export function SaveButton({ type, id, label, initial, className = "" }: Props) {
  const me = useMe();
  const router = useRouter();
  const path = usePathname();
  const [pending, start] = useTransition();
  const [removed, setRemoved] = useState(false);
  const key = `${type}:${id}`;
  const saved = me ? me.favorites.includes(key) : !!initial && !removed;

  const click = () =>
    start(async () => {
      const res = await toggleFavorite(type, id);
      if ("error" in res) {
        if (res.error === "login") router.push(`/login?next=${encodeURIComponent(path)}`);
        return;
      }
      setRemoved(!res.saved);
      setMe((m) => ({ ...m, favorites: res.saved ? [...m.favorites, key] : m.favorites.filter((f) => f !== key) }));
      if (path.startsWith("/account")) router.refresh();
    });

  return (
    <button
      type="button"
      className={`aw-save${saved ? " is-saved" : ""} ${className}`}
      onClick={click}
      disabled={pending}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${label} from favourites` : `Save ${label} to favourites`}
      title={saved ? "Saved" : "Save"}
    >
      <Heart size={18} aria-hidden="true" fill={saved ? "currentColor" : "none"} />
    </button>
  );
}
