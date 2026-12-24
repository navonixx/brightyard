import { aliveBatch } from "@/lib/leadengine/alive";
import { enrichBatch } from "@/lib/leadengine/enrich";
import { igBatch } from "@/lib/leadengine/instagram";
import { mxBatch } from "@/lib/leadengine/mx";
import { importFunded, importNewRegistrations, importTrucking } from "@/lib/leadengine/registry";

// Vercel Cron calls this once a day (see vercel.json) with `Authorization: Bearer $CRON_SECRET`.
// It keeps the "active this year" answers fresh without anyone pressing Start: new leads' websites are
// checked, answers older than 60 days are checked again, and the websites of newly proven businesses
// are read for emails and socials.
export const maxDuration = 300;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Unauthorized", { status: 401 });
  const started = Date.now();
  // Yesterday's new registrations first (a few hundred a day), then the website checks.
  const registrations = await importNewRegistrations().catch((e) => `registrations: ${e instanceof Error ? e.message : String(e)}`);
  const trucking = await importTrucking().catch((e) => `trucking: ${e instanceof Error ? e.message : String(e)}`);
  const funded = await importFunded(2).catch((e) => `funded: ${e instanceof Error ? e.message : String(e)}`);
  const mx = await mxBatch(400).catch(() => ({ checked: 0, dead: 0 }));
  const instagram = await igBatch(150).catch((e) => ({ checked: 0, active: 0, paused: String(e) }));
  let checked = 0;
  let fresh = 0;
  let read = 0;
  while (Date.now() - started < 240_000) {
    const a = await aliveBatch(40, 40).catch(() => ({ checked: 0, fresh: 0 }));
    checked += a.checked;
    fresh += a.fresh;
    const n = await enrichBatch(36, 36).catch(() => 0);
    read += n;
    if (!a.checked && !n) break;
  }
  return Response.json({ ok: true, registrations, trucking, funded, mx, instagram, checked, fresh, read });
}
