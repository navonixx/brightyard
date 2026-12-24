import { isAdmin } from "@/lib/auth";
import { cleanFilters, leadCsv } from "@/lib/leads-db";

export const maxDuration = 60;

/** Leads Database → Download CSV: the Lead Engine rows that match the filters on screen. */
export async function GET(request: Request) {
  if (!(await isAdmin())) return new Response("Please log in again.", { status: 401 });
  let raw: unknown = {};
  try {
    raw = JSON.parse(new URL(request.url).searchParams.get("f") ?? "{}");
  } catch {}
  const csv = await leadCsv(cleanFilters("engine", raw));
  const day = new Date().toISOString().slice(0, 10);
  return new Response("\ufeff" + csv, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="leads-${day}.csv"`, "Cache-Control": "no-store" },
  });
}
