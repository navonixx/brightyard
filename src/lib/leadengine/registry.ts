import "server-only";
import { getSetting, q, setSetting } from "./db";
import { saveLeads } from "./leads";
import { runCt } from "./sources/ct";

/**
 * Brings in the businesses registered since the last import (Connecticut registry), and moves the
 * cursor on. Runs from the daily job and from the Lead Engine; safe to run twice (duplicates merge).
 */
export async function importNewRegistrations(max = 3000): Promise<string> {
  const since = await getSetting("ctSince", `${new Date().getUTCFullYear()}-01-01`);
  const r = await runCt({ since, max });
  const domains = [...new Set(r.leads.map((l) => l.email?.split("@")[1]).filter(Boolean))] as string[];
  const crowded = new Set(
    domains.length
      ? (
          await q<{ d: string }>(
            "SELECT split_part(email, '@', 2) d FROM le_leads WHERE source = 'ct' AND split_part(email, '@', 2) = ANY($1::text[]) GROUP BY 1 HAVING count(DISTINCT name_key) >= 2",
            ["{" + domains.map((d) => '"' + d.replace(/"/g, "") + '"').join(",") + "}"],
          )
        ).map((x) => x.d)
      : [],
  );
  const fresh = r.leads.filter((l) => !l.website || !crowded.has(l.email!.split("@")[1]));
  const { added, merged } = await saveLeads(fresh);
  if (r.cursor) await setSetting("ctSince", r.cursor);
  await setSetting("ctImportedOn", new Date().toISOString().slice(0, 10));
  return `${r.note}. +${added} new, ${merged} merged`;
}
