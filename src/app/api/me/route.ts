import { connection } from "next/server";
import { currentUser } from "@/lib/accounts/session";
import { listFavorites } from "@/lib/accounts/users";

/**
 * The signed-in visitor for client components on static pages (header account link, Save
 * buttons). Never cached; returns { user: null } when signed out or if the database is down.
 */
export async function GET() {
  // Per-request only: never prerendered at build time (must run outside the try below).
  await connection();
  try {
    const user = await currentUser();
    if (!user) return Response.json({ user: null, favorites: [] }, { headers: { "Cache-Control": "no-store" } });
    const favorites = (await listFavorites(user.id)).map((f) => `${f.item_type}:${f.item_id}`);
    return Response.json({ user: { name: user.name, email: user.email, plan: user.plan }, favorites }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("/api/me failed", error instanceof Error ? error.message : "unknown error");
    return Response.json({ user: null, favorites: [] }, { headers: { "Cache-Control": "no-store" } });
  }
}
