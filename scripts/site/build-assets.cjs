/**
 * Alderwell site asset pipeline.
 * Reads the approved sources in production/assets (originals are never modified), writes
 * responsive WebP variants to public/assets/<group>/ and the typed registry data to
 * src/data/site/assets.generated.json.  Run: npm run assets:build
 *
 * Only entries listed in APPROVED are published. Candidates whose logo geometry differs from the
 * original Orbit-A, and everything under production/review, are listed in BLOCKED and never copied.
 */
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const ROOT = path.join(__dirname, "..", "..");
const SRC = path.join(ROOT, "production");
const OUT = path.join(ROOT, "public", "assets");
const c = (p) => `assets/candidates/${p}`;

// id, source, group, scenes, alt, priority, note
const APPROVED = [
  ["brand-lockup", c("phase_01/01_01.webp"), "brand", [4, 36], "Alderwell Creative logo: the folded-ribbon Orbit-A beside the wordmark", "lazy", "Original brand reference (Facebook cover)."],
  ["brand-roundel", c("phase_01/01_02.webp"), "brand", [4, 16, 36], "Alderwell Creative roundel: the Orbit-A above the wordmark inside a glowing ring", "high", "Original brand reference (profile image)."],
  ["cin-spark-white", c("phase_02/02_01.webp"), "cinematic", [1], "", "lazy", "Decorative. No logo."],
  ["cin-spark-magenta", c("phase_02/02_05.webp"), "cinematic", [2], "", "lazy", "Decorative. No logo."],
  ["cin-energy-trail", c("phase_02/02_02.webp"), "cinematic", [3, 6], "", "lazy", "Decorative. No logo."],
  ["cin-energy-swirl", c("phase_02/02_03.webp"), "cinematic", [3], "", "high", "Decorative. No logo."],
  ["cin-energy-ring", c("phase_02/02_04.webp"), "cinematic", [9], "", "lazy", "Decorative ring of light. No logo."],
  ["cin-logo-hero", c("phase_03/03_01.webp"), "cinematic", [5], "The Alderwell Orbit-A rendered as a glowing ribbon on a reflective floor", "high", "Logo geometry matches the original Orbit-A."],
  ["cin-logo-close", c("phase_03/03_04.webp"), "cinematic", [16], "Close view of the Alderwell Orbit-A ribbon", "lazy", "Logo geometry matches the original Orbit-A."],
  ["cin-portal-path", c("phase_04/04_01.webp"), "cinematic", [8], "A glowing path winding across dark water toward a ring of light", "lazy", "Simplified ribbon mark without the orbit; acceptable at this scale."],
  ["cin-logo-ring", c("phase_04/04_05.webp"), "cinematic", [36], "The Alderwell Orbit-A inside a ring of energy", "lazy", "Logo geometry matches the original Orbit-A."],
  ["cin-swoosh", c("phase_05/05_04.webp"), "cinematic", [13, 16], "", "lazy", "Decorative orbital swoosh from the mark."],
  ["cin-return", c("phase_12/12_03.webp"), "cinematic", [37], "The Alderwell Creative logo beside a stone ring that opens onto a sunrise", "lazy", "Simplified ribbon mark without the orbit; wordmark correct."],
  ["cin-backdrop", c("phase_12/12_04.webp"), "cinematic", [36, 37], "", "lazy", "Decorative backdrop. No logo."],
  ["cin-passage-ring", "assets/legacy/passage-ring.webp", "cinematic", [9, 10], "", "lazy", "From the earlier asset package; Orbit-A geometry correct. Decorative in the portal sequence."],
  ["cin-passage-tunnel", "assets/legacy/passage-tunnel.webp", "cinematic", [10], "", "lazy", "From the earlier asset package. Decorative in the portal sequence."],
  // Portfolio — fictional concept brands. Each keeps its own palette.
  ["velmora-01", c("phase_07/07_01.webp"), "portfolio", [17], "Green glass serum dropper and a jar of cream on a travertine block", "lazy", ""],
  ["velmora-02", c("phase_07/07_02.webp"), "portfolio", [17], "Serum bottle and open cream jar on travertine with white blossoms", "lazy", ""],
  ["velmora-03", c("phase_07/07_03.webp"), "portfolio", [17], "A woman applying serum with a dropper in soft daylight", "lazy", ""],
  ["velmora-04", c("phase_07/07_04.webp"), "portfolio", [17], "Serum and cream jar ringed by a splash of water", "lazy", ""],
  ["velmora-05", c("phase_07/07_05.webp"), "portfolio", [17], "Skincare set with carton and linen pouch on a stone ledge", "lazy", ""],
  ["ember-oak-01", c("phase_07/07_06.webp"), "portfolio", [18], "A cheeseburger with fries on a dark plate in a candle-lit dining room", "lazy", ""],
  ["ember-oak-02", c("phase_07/07_07.webp"), "portfolio", [18], "A chef finishing a burger with salt beside an open flame", "lazy", ""],
  ["ember-oak-03", c("phase_07/07_08.webp"), "portfolio", [18], "Restaurant interior with rust velvet seating and brass pendant lights", "lazy", ""],
  ["ember-oak-04", c("phase_07/07_09.webp"), "portfolio", [18], "Friends laughing over burgers at a wooden table", "lazy", ""],
  ["ember-oak-05", c("phase_07/07_10.webp"), "portfolio", [18], "Ember & Oak takeaway bag, burger box, fries and sauce bottle", "lazy", ""],
  ["northvale-01", c("phase_07/07_11.webp"), "portfolio", [19], "A man in a black hoodie and cargo trousers walking past concrete architecture", "lazy", ""],
  ["northvale-02", c("phase_07/07_12.webp"), "portfolio", [19], "A man seated on a concrete ledge in a black technical jacket", "lazy", ""],
  ["northvale-03", c("phase_07/07_13.webp"), "portfolio", [19], "Street portrait: black overshirt and stone wide-leg trousers", "lazy", ""],
  ["northvale-04", c("phase_07/07_14.webp"), "portfolio", [19], "Black hoodie and cargo trousers on a rail with cap, trainers and folded knitwear", "lazy", ""],
  ["northvale-05", c("phase_07/07_15.webp"), "portfolio", [19], "A man reclining on concrete steps in an all-black outfit", "lazy", ""],
  ["axent-01", c("phase_07/07_16.webp"), "portfolio", [20], "Matte-black AXENT headphones on volcanic rock in front of an orange disc", "lazy", ""],
  ["axent-02", c("phase_07/07_17.webp"), "portfolio", [20], "AXENT headphones beside their box, lit in orange", "lazy", ""],
  ["axent-03", c("phase_07/07_18.webp"), "portfolio", [20], "AXENT headphones on a desk at dusk with a city skyline behind", "lazy", ""],
  ["axent-04", c("phase_07/07_19.webp"), "portfolio", [20], "Close view of the AXENT ear cup against dark rock", "lazy", ""],
  ["axent-05", c("phase_07/07_20.webp"), "portfolio", [20], "AXENT headphones with a mug, notebook and phone on a dark desk", "lazy", ""],
  ["westhaven-01", c("phase_07/07_21.webp"), "portfolio", [21], "A modern two-storey home at sunset behind a Westhaven Estates stone sign", "lazy", ""],
  ["westhaven-02", c("phase_07/07_22.webp"), "portfolio", [21], "Double-height living room opening onto a terrace and hills", "lazy", ""],
  ["westhaven-03", c("phase_07/07_23.webp"), "portfolio", [21], "Aerial view of a hillside home with pool and gardens at sunset", "lazy", ""],
  ["westhaven-04", c("phase_07/07_24.webp"), "portfolio", [21], "Poolside terrace with loungers looking over a valley at dusk", "lazy", ""],
  // Concept brands — corrected photography from handoff v2 (2026-12-04).
  ["forge-01", "assets/corrections/phase_07/07_25.webp", "portfolio", [22], "An athlete in olive training wear taping her wrists in a daylight gym", "lazy", "Handoff v2 correction; no logo shown."],
  ["forge-02", "assets/corrections/phase_07/07_26.webp", "portfolio", [22], "An athlete lifting a kettlebell from a squat in a dark gym", "lazy", "Handoff v2 correction."],
  ["forge-03", "assets/corrections/phase_07/07_27.webp", "portfolio", [22], "An athlete resting on a riverside path at sunrise with the city behind", "lazy", "Handoff v2 correction."],
  ["forge-04", "assets/corrections/phase_07/07_28.webp", "portfolio", [22], "Black and olive training kit: bottle, duffel, gloves and towel on stone blocks", "lazy", "Handoff v2 correction."],
  ["forge-05", "assets/generated/phase_06/06_07.webp", "portfolio", [22], "An athlete chalking her hands beside a loaded barbell", "lazy", "Handoff v2 generated industry tile."],
  ["aurevant-01", "assets/corrections/phase_07/07_29.webp", "portfolio", [23], "A gold watch with a black dial resting on dark rock", "lazy", "Handoff v2 correction; dial verified consistent across the set."],
  ["aurevant-02", "assets/corrections/phase_07/07_30.webp", "portfolio", [23], "Close view of the gold case, baton indices and crown", "lazy", "Handoff v2 correction."],
  ["aurevant-03", "assets/corrections/phase_07/07_31.webp", "portfolio", [23], "The gold watch on a wrist in a dark suit, city lights behind", "lazy", "Handoff v2 correction."],
  ["aurevant-04", "assets/corrections/phase_07/07_32.webp", "portfolio", [23], "The gold watch on a cushion in an open black presentation box", "lazy", "Handoff v2 correction."],
  ["ember-oak-06", "assets/generated/phase_06/06_03.webp", "portfolio", [18], "A busy wood-fired dining room with steak, pizza and wine on the table", "lazy", "Handoff v2 generated."],
  ["ember-oak-07", "assets/generated/phase_09/09_03.webp", "portfolio", [18], "Sliced steak with roasted carrots and red wine by the fire", "lazy", "Handoff v2 generated."],
  ["northvale-06", "assets/generated/phase_06/06_04.webp", "portfolio", [19], "A man in a black technical jacket on a rain-wet city street at dusk", "lazy", "Handoff v2 generated."],
  ["axent-06", "assets/generated/phase_06/06_05.webp", "portfolio", [20], "Black headphones with copper accents on volcanic rock", "lazy", "Handoff v2 generated."],
  ["westhaven-05", "assets/generated/phase_06/06_06.webp", "portfolio", [21], "A single-storey stone house with a pool and lit terrace at sunset", "lazy", "Handoff v2 generated."],
  // Industry tiles (scene 12) — handoff v2 generated.
  ["ind-beauty", "assets/generated/phase_06/06_02.webp", "industry", [12], "A serum bottle and cream jar on travertine in morning light", "lazy", "Handoff v2 generated."],
  ["ind-watches", "assets/generated/phase_06/06_08.webp", "industry", [12], "A steel skeleton watch on dark stone", "lazy", "Handoff v2 generated; industry tile only (AUREVANT is gold)."],
  // Cinematic — handoff v2 generated (logo-free).
  ["cin-spark-particles", "assets/generated/phase_02/02_06.webp", "cinematic", [2], "", "lazy", "Handoff v2 generated. Decorative."],
  ["cin-energy-waves", "assets/generated/phase_02/02_07.webp", "cinematic", [6], "", "lazy", "Handoff v2 generated. Decorative."],
  ["cin-energy-horizon", "assets/generated/phase_02/02_08.webp", "cinematic", [5], "", "high", "Handoff v2 generated. Hero background."],
  ["cin-floating-panels", "assets/generated/phase_03/03_07.webp", "cinematic", [7], "", "lazy", "Handoff v2 generated. Decorative."],
  ["cin-neon-arch", "assets/generated/phase_03/03_08.webp", "cinematic", [9], "", "lazy", "Handoff v2 generated. Decorative."],
  ["cin-portal-arch", "assets/generated/phase_04/04_07.webp", "cinematic", [8], "", "lazy", "Handoff v2 generated. Decorative."],
  ["cin-neon-tunnel", "assets/generated/phase_04/04_08.webp", "cinematic", [10], "", "lazy", "Handoff v2 generated. Decorative."],
  ["cin-neon-gallery", "assets/generated/phase_04/04_09.webp", "cinematic", [11], "", "lazy", "Handoff v2 generated. Decorative."],
  ["anat-elements", "assets/generated/phase_05/05_05.webp", "cinematic", [13], "Interface elements — a chart card, a photo tile, a checklist, a button and a grid — glowing on a dark ground", "lazy", "Handoff v2 generated."],
  ["anat-swatches", "assets/generated/phase_05/05_06.webp", "cinematic", [14], "Material swatches in pink, magenta, purple, blue and cyan standing on a reflective floor", "lazy", "Handoff v2 generated."],
  ["anat-type", "assets/generated/phase_05/05_07.webp", "cinematic", [15], "A typography specimen: a large serif Aa framed by gradient letterforms", "lazy", "Handoff v2 generated."],
  ["anat-kit", "assets/generated/phase_05/05_08.webp", "cinematic", [16], "A brand kit laid flat: boxes, bag, envelopes, cards and colour chips in the Alderwell palette", "lazy", "Handoff v2 generated."],
  ["svc-code-ui", "assets/generated/phase_08/08_06.webp", "services", [25], "Lines of code streaming into a floating interface card", "lazy", "Handoff v2 generated."],
  ["svc-responsive", "assets/generated/phase_08/08_07.webp", "services", [27], "The same website on a desktop monitor and a phone", "lazy", "Handoff v2 generated."],
  ["shop-templates", "assets/generated/phase_10/10_05.webp", "services", [29], "A website template on a monitor in a violet studio", "lazy", "Handoff v2 generated."],
  ["shop-tablet", "assets/generated/phase_10/10_08.webp", "services", [30], "A design template on a tablet with a palette and toolbar", "lazy", "Handoff v2 generated."],
  ["cin-backdrop-2", "assets/generated/phase_12/12_05.webp", "cinematic", [37], "", "lazy", "Handoff v2 generated. Decorative."],
  // Services
  ["svc-web-team", c("phase_08/08_04.webp"), "services", [33], "Two designers reviewing a website layout on a large monitor", "lazy", "Simplified ribbon mark appears small on set dressing."],
  ["svc-web-desk", c("phase_08/08_05.webp"), "services", [27, 33], "A desk with a monitor showing a responsive website on three screen sizes", "lazy", "Simplified ribbon mark appears small on set dressing."],
  ["svc-photo-set", c("phase_11/11_03.webp"), "services", [34], "A perfume bottle on a mirrored plinth being photographed in a studio", "lazy", "Simplified ribbon mark on the studio wall."],
  ["svc-film-set", c("phase_11/11_05.webp"), "services", [34], "A cinema camera pointed at a lit studio stage beside an edit desk", "lazy", "Simplified ribbon mark on the studio wall."],
  ["svc-studio-wall", c("phase_11/11_06.webp"), "services", [32], "A designer at a curved desk under a wall of service panels", "lazy", "Wall logo matches the original Orbit-A."],
];

// Candidates held back after visual inspection, with the reason. Never copied to /public.
const NOT_USED_V2 = [
  ...["phase_07/07_33", "phase_07/07_34", "phase_07/07_36"].map((x) => ({ source: `assets/corrections/${x}.webp`, reason: "ClarityOS interface rendered in sage green; the ClarityOS identity is signal blue and the site shows its interface as live HTML instead." })),
  ...["phase_09/09_01", "phase_09/09_02"].map((x) => ({ source: `assets/corrections/${x}.webp`, reason: "VELMORA storefront mock-up shows amber bottles; VELMORA products are frosted sage glass, and the working demo replaces mock-ups." })),
  ...["phase_09/09_04", "phase_09/09_05", "phase_09/09_06", "phase_09/09_07", "phase_09/09_08", "phase_09/09_09", "phase_09/09_10", "phase_09/09_11", "phase_09/09_12", "phase_09/09_13", "phase_09/09_14", "phase_09/09_15", "phase_09/09_16", "phase_07/07_35"].map((x) => ({ source: `assets/generated/${x}.webp`, reason: "Website mock-up that does not match the built concept demo; the site links to the working demos instead of pictures of them." })),
  ...["phase_12/12_02"].map((x) => ({ source: `assets/generated/${x}.webp`, reason: "Energy-industry imagery unrelated to the agency or its portfolio." })),
  ...["phase_01/01_04", "phase_03/03_06", "phase_04/04_10", "phase_08/08_08", "phase_10/10_06", "phase_10/10_07", "phase_11/11_07"].map((x) => ({ source: `assets/generated/${x}.webp`, reason: "Approved by the handoff but not needed: an equivalent image is already used, or its palette sits outside the brand." })),
  { source: "assets/generated/phase_06/06_09.svg", reason: "Grey/green wireframe; ClarityOS is shown as a live interface." },
];

const BLOCKED = [
  ...["phase_03/03_02", "phase_03/03_03", "phase_04/04_02", "phase_04/04_03", "phase_04/04_04", "phase_04/04_06", "phase_05/05_01", "phase_05/05_02", "phase_05/05_03", "phase_06/06_01", "phase_08/08_01", "phase_08/08_02", "phase_08/08_03", "phase_10/10_01", "phase_10/10_02", "phase_10/10_03", "phase_10/10_04", "phase_11/11_01", "phase_11/11_02", "phase_11/11_04", "phase_11/11_08", "phase_12/12_01"].map((p) => ({
    source: c(`${p}.webp`),
    reason: "Shows a pointed triangular A instead of the original folded-ribbon Orbit-A (brand lock, section 05).",
  })),
];

const widthsFor = (w) => [480, 800, 1200, 1672].filter((x) => x < w).concat(w).filter((x, i, a) => a.indexOf(x) === i);
const hex = (n) => n.toString(16).padStart(2, "0");

(async () => {
  const registry = {};
  for (const [id, source, group, scenes, alt, priority, note] of APPROVED) {
    const file = path.join(SRC, source);
    if (!fs.existsSync(file)) throw new Error(`Missing source for ${id}: ${source}`);
    const img = sharp(file);
    const meta = await img.metadata();
    const { dominant } = await img.stats();
    const dir = path.join(OUT, group);
    fs.mkdirSync(dir, { recursive: true });
    const widths = widthsFor(meta.width);
    const files = [];
    for (const w of widths) {
      const name = `${id}-${w}.webp`;
      const dest = path.join(dir, name);
      if (!fs.existsSync(dest) || fs.statSync(dest).mtimeMs < fs.statSync(file).mtimeMs) {
        await sharp(file).resize({ width: w, withoutEnlargement: true }).webp({ quality: w >= 1600 ? 80 : 76, effort: 5 }).toFile(dest);
      }
      files.push({ width: w, bytes: fs.statSync(dest).size });
    }
    registry[id] = {
      id,
      group,
      source,
      base: `/assets/${group}/${id}`,
      width: meta.width,
      height: meta.height,
      widths,
      files,
      color: `#${hex(dominant.r)}${hex(dominant.g)}${hex(dominant.b)}`,
      alt,
      scenes,
      status: "approved",
      priority,
      note,
    };
  }
  const blocked = BLOCKED.map((b) => ({ ...b, exists: fs.existsSync(path.join(SRC, b.source)) }));
  const notUsed = NOT_USED_V2.map((b) => ({ ...b, exists: fs.existsSync(path.join(SRC, b.source)) }));
  const review = [];
  const walk = (d) => {
    for (const f of fs.readdirSync(d)) {
      const p = path.join(d, f);
      if (fs.statSync(p).isDirectory()) walk(p);
      else review.push(path.relative(SRC, p).split(path.sep).join("/"));
    }
  };
  walk(path.join(SRC, "review"));
  fs.writeFileSync(path.join(ROOT, "src", "data", "site", "assets.generated.json"), JSON.stringify({ assets: registry, blocked, notUsed, review }, null, 2) + "\n");
  const total = Object.values(registry).reduce((n, a) => n + a.files.reduce((m, f) => m + f.bytes, 0), 0);
  console.log(`${Object.keys(registry).length} approved assets, ${blocked.length} blocked, ${notUsed.length} not used, ${review.length} review-only. Published ${(total / 1048576).toFixed(1)} MB across all sizes.`);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
