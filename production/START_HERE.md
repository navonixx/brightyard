# Alderwell Creative — production handoff (v3, 2026-12-04)

Read these in order: `ALDERWELL_MASTER_PROMPT.md`, then `PRODUCTION_STATE.json`, `ASSET_MANIFEST.json`, `TASK_QUEUE.md`, `QA_REPORT.md`, `VIDEO_PROMPTS.md`.

## Contents of the delivery ZIP

| Folder | What it is |
|---|---|
| `website-source/` | **The website.** A Next.js 16.4 / React 19.3 / TypeScript app: the public site plus the private admin. Snapshot of git branch `site-cinematic`. Run `npm ci`, `npm run assets:build`, `npm run dev`. Checks: `npm run lint`, `npm run typecheck`, `npm run build`, `npm run test:e2e`. |
| `production-records/` | All records: state, manifest, task queue, QA, test, performance, development log, scene matrix, video prompts, blockers. Also the source images used by the asset pipeline, the review videos, the Flow frame pack and the complete previous handoff in `handoff-v2/`. |
| `website-source-previous/` | The ~100-line site that came with handoff v2. Preserved unchanged for reference only; not developed further. |
| `optimized-assets/`, `flow-frame-pack/` | As supplied in handoff v2, unchanged. |

## Status

- **Website.**
  - The homepage has 9 chapters and 37 scenes.
  - The hero was redesigned in this checkpoint.
  - There are 8 concept case studies, 8 working demo sites, and Services, Shop (sample listings, checkout disabled) and Contact pages. The contact form saves enquiries to the admin database.
  - The site is **not deployed**.
- **Images.**
  - 78 are published: 33 are new from handoff v2.
  - 22 candidates are blocked because their logo geometry is wrong.
  - 28 handoff-v2 images are not used, each with a reason recorded in `ASSET_MANIFEST.json`.
  - 3 exact-logo slots and 1 logo correction remain blocked until a clean transparent or vector Orbit-A master exists.
- **Videos.**
  - 3 of 5 sequences have user-rendered **review** clips:
    - V01 has two variants plus two earlier takes.
    - V02 is the portal into the gallery.
    - V03 is the brand board.
  - All of them are watermarked, so none is final and none is served by the site.
  - **V04 and V05 are not rendered.** Their frames and prompts are in `flow-frame-pack/` and `VIDEO_PROMPTS.md`.
- **Verification.** See `TEST_RESULTS.md` and `PERFORMANCE_REPORT.md`.
