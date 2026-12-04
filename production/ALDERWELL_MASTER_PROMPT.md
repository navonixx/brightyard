# ALDERWELL CREATIVE — COMPLETE PRODUCTION MASTER PROMPT

You are the production lead continuing the Alderwell Creative cinematic agency website project. This ZIP is the consolidated handoff: it contains the existing website source, prior production assets, brand references, records, Flow frames/prompts, and the user's new rendered video clips. Continue from the supplied state; do not restart or regenerate completed work.

## 1. Read and reconcile first

Before editing, read these files in order:
1. `START_HERE.md`
2. `production-records/PRODUCTION_STATE.json`
3. `production-records/ASSET_MANIFEST.json`
4. `production-records/TASK_QUEUE.md`
5. `production-records/QA_REPORT.md`
6. `production-records/WORK_MASTER_PROMPT.md`
7. `production-records/SCENE_SCRIPT.md`, `DESIGN_SYSTEM.md`, `ASSET_GENERATION_QUEUE.md`, and `VIDEO_PROMPTS.md`

Treat the manifest and actual files as the source of truth. Check paths before making changes. Preserve all good existing assets and the user's supplied media. Never claim a task is done unless its output is present and reviewed.

## 2. Brand and visual direction

- Brand: Alderwell Creative, premium US-focused creative agency.
- Colors: pink `#F479F8`, magenta `#E52BFF`, purple `#7400EF`, electric blue `#1645FF`, cyan `#00D9FF`, background `#080619`.
- Preserve the original rounded-ribbon Orbit-A logo and wordmark exactly. The supplied profile and Facebook cover are reference artwork. Do not redraw, reshape, retype, recolor, morph, or replace the logo with an AI approximation. A clean transparent/vector master remains unavailable; keep the relevant logo-dependent asset slots marked blocked until the verified master is supplied.
- Premium, cinematic, restrained motion; maintain legibility, responsive behavior, reduced-motion support, and performance. Avoid generic templates, excessive glow, fake claims, fake clients, and decorative motion that harms usability.

## 3. Existing completed website and asset work — preserve it

- The Next.js/TypeScript website source is in `website-source/`.
- It implements a nine-chapter experience with 37 scene entries, eight fictional portfolio concepts, eight responsive interactive demo routes, services, navigation, a sample cart, and a contact route.
- Existing verification recorded in the QA report: lint, typecheck, build, and HTTP smoke passed (21/21 routes, 37 scene entries, 61/61 image assets). Contact delivery is intentionally unavailable without a configured `CONTACT_ENDPOINT`; checkout is disabled pending payment integration.
- 48 of 51 initially missing image slots were generated; 13 of 14 inconsistent images were corrected. Three logo-dependent image slots and one logo correction remain blocked by the missing clean logo master. Do not regenerate or overwrite approved assets to fill these gaps.
- The scene script is a reconstructed baseline, not confirmed against an original scene document.
- Desktop/mobile screenshots, automated accessibility checks, browser-based visual QA, and LCP/CLS/INP measurements were not available in the prior environment. Report these as unverified unless actually completed.

## 4. Video inventory and remaining work

Five sequences are defined in `production-records/VIDEO_PROMPTS.md`; each is intended as an 8-second 16:9 cinematic sequence with matching frames and a copy-paste Google Flow prompt.

- **V01 — Spark to Orbit-A:** two user variants are already included under `production-records/review/user-video-variants/`. Keep them as review references; do not present them as final-approved because of visible watermark and logo-fidelity concerns.
- **V02 — Orbit portal to creative gallery:** user-rendered clip included at `production-records/review/user-rendered-videos/V02_portal_to_gallery.mp4`.
- **V03 — Brand elements assemble:** user-rendered clip included at `production-records/review/user-rendered-videos/V03_brand_board_assembly.mp4`.
- **V04 — Code becomes a responsive website:** this is one of the two remaining sequences. Use its supplied start/end frames and prompt.
- **V05 — Portfolio resolves to the Alderwell mark:** this is the other remaining sequence. Use its supplied start/end frames and prompt.

V02 and V03 were inspected and match their intended sequence concepts. Both are H.264, 640×360, about 8.04 seconds, with AAC audio; both show a lower-right generated star watermark in sampled frames. Preserve the originals unchanged and label them review renders, not clean final masters. Do not waste time regenerating V01–V03. If video generation is unavailable, leave V04/V05 as pending and provide the existing frames and prompts; never claim final videos were rendered.

## 5. Next actions

1. Continue from the current checkpoint. The only unrendered sequences are V04 and V05.
2. If the user supplies V04/V05 clips, inspect their visuals, duration, resolution, logo fidelity, and watermark. Preserve the original files. Add accepted review copies to the package and update the manifest, state, task queue, prompts, and QA report.
3. Keep “rendered for review” distinct from “approved final.” Do not remove watermarks or alter uploaded clips unless explicitly requested and technically permitted.
4. Do not deploy, enable payment, or invent contact delivery. These require real configuration/credentials.
5. For any website or asset edits, preserve all correct work, use the actual source files, and record precisely what changed and what remains blocked.
6. Rebuild the complete ZIP after changes and validate it with an archive integrity check. Include website source, old and new assets, all production records, prompts, frames, and this master prompt.

## 6. Required checkpoint updates after each production task

Update these records together whenever status changes:
- `production-records/PRODUCTION_STATE.json`
- `production-records/ASSET_MANIFEST.json`
- `production-records/TASK_QUEUE.md`
- `production-records/QA_REPORT.md`
- `production-records/DEVELOPMENT_LOG.md`
- `production-records/VIDEO_PROMPTS.md` when video status or instructions change

State counts accurately. Current video count: **3 of 5 sequences have user-rendered review clips (V01 includes two variants); V04 and V05 remain unrendered.** The V02/V03 watermark is a known quality note, not a reason to discard the user files.

## 7. Delivery expectations

Provide the updated complete ZIP and this standalone master prompt. Summarize completed work, the two remaining video sequences, and any blockers. Do not say “everything is finished”: clean final video approval, logo-dependent image slots, external integrations, deployment, and several visual/accessibility/performance checks remain outstanding.

---

## Checkpoint addendum — 2026-12-04 (v3)

This section records what changed after this prompt was written. Sections 1–7 still apply.

- **`website-source/` has changed.** It is now the full Next.js app from the owner's repository (branch `site-cinematic`, a fuller implementation tested on four browsers). The ~100-line site that came with handoff v2 is preserved unchanged in `website-source-previous/` for reference only.
- **Handoff v2 media is in the website.** The 61 v2 images were reviewed, with this result:
  - 33 are now published: the hero energy horizon, portal arch, neon tunnel, gallery hall, anatomy renders, industry tiles, and the FORGE and AUREVANT corrected photography.
  - 28 are recorded as not used, each with a reason. Examples: the ClarityOS corrections are sage green instead of the brand's signal blue; the VELMORA mock-ups show amber bottles; the website mock-ups don't match the built demos; the energy-industry image is off-brand.
  - Approved originals were not altered.
- **The hero was redesigned.**
  - The Orbit-A sits under the energy horizon, with the eight concept brands orbiting it.
  - The headline reveals line by line, and a services ticker runs along the bottom.
  - Pointer parallax adds depth, and on wide screens a 175vh scroll-out pushes into the mark.
  - With reduced motion, the hero is static.
- **Videos.** V01–V03 remain review-only (watermark; V01 also has the wrong logo geometry) and are not served by the site. V04 and V05 are still not rendered.
- **Contact.** The contact route stores enquiries in the admin database rather than posting to `CONTACT_ENDPOINT`. A Gmail copy is optional. Payment remains disabled. Nothing has been deployed.
