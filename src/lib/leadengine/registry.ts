import "server-only";
import { getSetting, q, setSetting } from "./db";
import { saveLeads } from "./leads";
import { runCt } from "./sources/ct";
import { runSec } from "./sources/sec";
import { runFmcsa } from "./sources/fmcsa";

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

/** Companies that filed an SEC Form D (raised private money) in the last `days` days. */
export async function importFunded(days = 3): Promise<string> {
  const r = await runSec({ days, states: [], minAmount: 0 });
  const { added, merged } = await saveLeads(r.leads);
  return `${r.note}. +${added} new, ${merged} merged`;
}

/** Trucking companies added to the USDOT register this month and last month (the data is updated about monthly). */
export async function importTrucking(): Promise<string> {
  const names = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const m = new Date().getUTCMonth();
  const r = await runFmcsa({ months: m ? [names[m - 1], names[m]] : [names[0]], minTrucks: 2, max: 10_000 });
  const { added, merged } = await saveLeads(r.leads);
  return `${r.note}. +${added} new, ${merged} merged`;
}
