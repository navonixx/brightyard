import { isAdmin } from "@/lib/auth";
import { adminListUsers } from "@/lib/accounts/users";

const cell = (v: unknown) => {
  const s = v == null ? "" : String(v);
  // Neutralise spreadsheet formulas and quote every field.
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
};

/** Admin-only CSV of every site account (for your own records and opted-in email lists). */
export async function GET() {
  if (!(await isAdmin())) return new Response("Not signed in", { status: 401 });
  const { rows } = await adminListUsers({ limit: 100000 });
  const header = ["name", "email", "plan", "status", "marketing_opt_in", "saved_items", "joined", "last_login"];
  const lines = rows.map((u) => [u.name, u.email, u.plan, u.status, u.marketing_opt_in ? "yes" : "no", u.favorites, u.created_at, u.last_login_at ?? ""].map(cell).join(","));
  return new Response([header.join(","), ...lines].join("\r\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="site-users.csv"`, "Cache-Control": "no-store" },
  });
}
