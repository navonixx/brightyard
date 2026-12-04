# Alderwell Creative production handoff

## Master prompt
Read `ALDERWELL_MASTER_PROMPT.md` for the consolidated continuation instructions, current completion state, brand rules and the two remaining video sequences.

## Website source
Open `website-source/`. Install Node.js 22+, then run `npm ci`, `npm run dev`. For release checks run `npm run lint`, `npm run typecheck`, `npm run build`, then `npm start`.

## Production records
`production-records/` contains the supplied brief and design/scene documents, asset queue and manifest, original candidate files, generated originals, corrected variants, Flow prompts, frame references, QA report, missing asset report, and deployment guide.

## Completion status
- Website: 37 scenes in nine chapters, eight fictional portfolio studies and eight interactive concept demos, responsive pages for work/services/shop/contact.
- Missing-slot images: 48/51 generated. The supplied profile and Facebook cover preserve the original Orbit-A mark. The website header now uses the supplied profile artwork via CSS crop; three standalone exact-logo slots still need a clean transparent/vector master.
- Inconsistent images: 13/14 corrected. The remaining logo correction needs a clean master/source geometry.
- Production assets: 61 optimized image files served successfully by the final HTTP smoke (48 generated missing-slot assets + 13 corrected exports).
- Videos: 3/5 sequences have user-rendered review clips (V01 has two variants); V04 and V05 remain unrendered. The two new V02/V03 clips are included as unmodified review copies. Both show a lower-right star watermark, so no clean final-approved video is claimed. Five Google Flow prompts and separate frame references are included.
- Checks: lint, typecheck, build passed; HTTP smoke passed 21/21 routes, 37 scene entries and 61/61 assets. Contact API explicitly returned HTTP 503 because no `CONTACT_ENDPOINT` is configured; the sample shop checkout is disabled.
- Desktop/mobile screenshots, accessibility automation and LCP/CLS/INP measurement were unavailable. Site deployment was not performed.

The scene script is marked as a reconstructed baseline in the supplied kit. A clean transparent/vector Orbit-A master and the original scene document were not supplied; original profile and cover references are preserved and the profile mark is used in the header.
