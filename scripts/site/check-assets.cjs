/**
 * Asset validation: every file referenced by the registry exists in /public, no review-only or
 * blocked source was published, and every asset id used in the source code is registered.
 * Run: npm run assets:check  (exit code 1 on any problem)
 */
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..", "..");
const reg = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/site/assets.generated.json"), "utf8"));
const problems = [];

for (const a of Object.values(reg.assets)) {
  for (const w of a.widths) {
    const f = path.join(ROOT, "public", `${a.base}-${w}.webp`);
    if (!fs.existsSync(f)) problems.push(`missing file for ${a.id}: ${a.base}-${w}.webp`);
  }
  if (a.source.startsWith("review/")) problems.push(`${a.id} is published from review/`);
  if (reg.blocked.some((b) => b.source === a.source)) problems.push(`${a.id} uses a blocked source`);
}

const ids = new Set(Object.keys(reg.assets));
const walk = (d, out = []) => {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
};

// Asset props in code: id="…", image="…", image: "…", images: [...], assets: [...].
const looksLikeAsset = /^(brand|cin|svc)-[a-z-]+$|^(brand|cin|svc)-[a-z]+-[a-z]+$|^(velmora|ember-oak|northvale|axent|westhaven)-\d{2}$/;
const patterns = [
  /\bid=["']([a-z0-9-]+)["']/g,
  /\bimage=["']([a-z0-9-]+)["']/g,
  /\bimage: ["']([a-z0-9-]+)["']/g,
  /\bimages: \[([^\]]*)\]/g,
  /\bassets: \[([^\]]*)\]/g,
];
for (const file of walk(path.join(ROOT, "src")).filter((f) => /\.(tsx?|mjs)$/.test(f))) {
  const text = fs.readFileSync(file, "utf8");
  if (!/SiteImage|BrandVisual|AssetId/.test(text)) continue;
  for (const re of patterns) {
    for (const m of text.matchAll(re)) {
      const found = m[1].includes('"') ? [...m[1].matchAll(/"([a-z0-9-]+)"/g)].map((x) => x[1]) : [m[1]];
      for (const id of found) {
        if (!looksLikeAsset.test(id) || /-title$/.test(id)) continue;
        if (!ids.has(id)) problems.push(`${path.relative(ROOT, file)} references unknown asset "${id}"`);
      }
    }
  }
}

// Nothing from production/review may appear under /public.
const pub = walk(path.join(ROOT, "public")).map((p) => path.basename(p));
for (const r of reg.review) if (pub.includes(path.basename(r))) problems.push(`review file published: ${r}`);

if (problems.length) {
  console.error(`Asset check failed (${problems.length}):\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log(
  `Asset check passed: ${ids.size} approved assets, all files present; ${reg.blocked.length} blocked and ${reg.review.length} review-only files kept out of /public.`,
);
