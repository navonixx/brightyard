/**
 * Writes production/SCENE_IMPLEMENTATION_MATRIX.md from the scene registry (src/data/site/scenes.ts).
 * Run: npm run docs:scenes   (uses Node's TypeScript type-stripping; no build step needed)
 */
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..", "..");
// The registry only imports types, so it can be loaded directly with type stripping.
const { SCENES, CHAPTERS } = await import(pathToFileURL(path.join(root, "src/data/site/scenes.ts")).href);

const esc = (s) => String(s).replaceAll("|", "\|").replaceAll("\n", " ");
const lines = [
  "# Scene implementation matrix",
  "",
  "Generated from `src/data/site/scenes.ts` by `npm run docs:scenes`. Do not edit by hand.",
  "",
  "Decision key: **used** = the package image named by the script is rendered · **replaced** = a better approved image or a code-drawn equivalent is used · **blocked** = the package candidate fails the brand lock (wrong logo geometry) and is not published · **review** = the candidate is correction-required and kept in `production/review`.",
  "",
];
for (const ch of CHAPTERS) {
  lines.push(`## Chapter ${String(ch.number).padStart(2, "0")} — ${ch.title} (scenes ${ch.scenes[0]}–${ch.scenes[1]}, anchor \`#${ch.anchor}\`)`, "");
  lines.push("| # | Scene | Live copy | Assets rendered | Script slot → decision | Fallback | Component |", "|---|---|---|---|---|---|---|");
  for (const s of SCENES.filter((x) => x.chapter === ch.id)) {
    lines.push(
      `| ${String(s.id).padStart(2, "0")} | ${esc(s.name)} | “${esc(s.text.headline)}” | ${s.assets.length ? s.assets.map((a) => `\`${a}\``).join(", ") : "—"} | ${esc(s.slot.ref)} → **${s.slot.decision}**${s.slot.note ? ` — ${esc(s.slot.note)}` : ""} | ${s.fallback} | \`${s.component}\` |`,
    );
  }
  lines.push("");
  const first = SCENES.find((x) => x.chapter === ch.id);
  lines.push(
    "<details><summary>Behaviour (shared by the chapter unless a scene overrides it)</summary>",
    "",
    `- **Background:** ${first.background}`,
    `- **Camera / lighting:** ${first.camera} ${first.lighting}`,
    `- **Motion:** entry — ${first.motion.entry} main — ${first.motion.main} exit — ${first.motion.exit}`,
    `- **Scroll:** ${first.scroll}`,
    `- **Desktop:** ${first.desktop}`,
    `- **Tablet:** ${first.tablet}`,
    `- **Mobile:** ${first.mobile}`,
    `- **Reduced motion:** ${first.reducedMotion}`,
    `- **Loading:** ${first.loading}. ${first.performance}`,
    `- **Accessibility:** ${first.accessibility}`,
    "",
    "</details>",
    "",
  );
}
const counts = SCENES.reduce((m, s) => ((m[s.slot.decision] = (m[s.slot.decision] ?? 0) + 1), m), {});
lines.push("## Totals", "", `${SCENES.length} scenes mapped. Slot decisions: ${Object.entries(counts).map(([k, v]) => `${k} ${v}`).join(", ")}.`, "");
writeFileSync(path.join(root, "production/SCENE_IMPLEMENTATION_MATRIX.md"), lines.join("\n"));
console.log(`Wrote production/SCENE_IMPLEMENTATION_MATRIX.md (${SCENES.length} scenes).`);
