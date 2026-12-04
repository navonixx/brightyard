# QA report

## Checkpoint v3 — 2026-12-04

**Assets: all 61 handoff v2 images were reviewed on contact sheets.**

- **Published: 33.** These fit the brand and the existing photography.
- **Not used: 28,** each with a reason recorded in `ASSET_MANIFEST.json` (`site.decision`):
  - The ClarityOS corrections are sage green, but the brand is signal blue.
  - The VELMORA storefront mock-ups show amber bottles, but the products are sage glass.
  - Thirteen website mock-ups don't match the built demos. Examples: the NORTHVALE mock-up shows coloured technical jackets, and the AUREVANT mock-up shows silver watches with cream dials.
  - The energy-industry panorama has nothing to do with the agency.
- **Corrected sets now published:**
  - The FORGE set has no logo, olive kit and a consistent athlete. The FORGE palette now records "Olive drab" for kit, with volt kept for signals.
  - The AUREVANT set has a consistent gold case and black dial.

**Videos (ffmpeg metadata plus sampled frames)**

- **V01.** Variant A is the smoother take. Variant B distorts more mid-sequence. Both show sharp-A geometry and a watermark.
- **V02.** It opens on the original roundel and pushes into the gallery, which matches the prompt. A watermark is present.
- **V03.** Interface elements turn into a brand-kit flat lay, which matches the prompt. A watermark is present.
- **V01–V03 stay review-only and none of them is used on the site.** V04 and V05 are not rendered.

**Hero, visually checked at 1440, 768 and 390**

- **Checked states:** with the intro playing, with reduced motion, and at two points in the scroll-out.
- **Fixed before sign-off:**
  - On phones the hero layers sat under the stage background.
  - Clipped text-shadow drew dark boxes on the headline.
  - Orbit cards crossed the headline.
  - Cards showed as thin slivers when edge-on.
  - The page went fully dark at the end of the scroll-out.
- **Accepted:** on phones the orbit sits behind the upper part of the logo, which keeps the headline clear.

---


Updated 2026-12-04 after the website build. The original package QA notes are kept at the end.

## Visual QA

- **Desktop.** The homepage was reviewed while scrolling at 1440×900, with the scrubbed sequences captured mid-scroll: hero, promise, explore, invitation, portal ring → tunnel → gallery wall, anatomy, eight portfolio plates, code-to-website assembly, responsive preview, demo index, shop, services, process and closing.
- **Mobile.** The homepage was reviewed at 390×844.
- **Inner pages.** `/work`, `/work/aurevant`, `/services`, `/shop` and `/contact` were reviewed at 1440 and 375.
- **Demos.** Each of the eight demos was reviewed by its builder at 375 and 1440 full page, plus the dialog states.
- **Screenshots.** In `production/qa/screenshots/`.

| Area | Finding | Status |
|---|---|---|
| Brand lock | 22 package candidates show a triangular "A". None of them is published, and every logo on the site is the original Orbit-A. | OK |
| Concept labelling | "Concept project" appears on every plate, case study and demo bar. The footer and terms say the brands are fictional. | OK |
| Honesty | No testimonials, client logos, metrics, ratings, address or phone. Demo forms never claim to have sent anything. Shop listings are labelled samples and checkout is disabled. | OK |
| Hero | The headline overlapped the bright logo art on desktop. The art was moved right and the text given a shadow. | Fixed |
| Portal journey (mobile) | Text was centred off-screen because the gallery row widened the grid column. | Fixed |
| Demo index (scene 28) | The grid columns collapsed on desktop. | Fixed |
| Inner pages | The process and closing sections were unstyled because their CSS lived only in the homepage stylesheet. | Fixed |
| Footer (mobile) | The email address overflowed its column. | Fixed |
| Westhaven demo | 16 px of horizontal overflow at 412 px wide. | Fixed |
| Brand board | Some tiles on the anatomy board have a lot of empty space at 1440. | Accepted (minor) |
| AUREVANT case study | The drawn watch appears twice (hero and imagery) while the photography is in review. | Accepted until photos are approved |

## Accessibility (WCAG 2.2 AA target)

- **Page structure.**
  - One `<h1>` per page, with sections labelled by headings.
  - Skip links: to the content, and past the portal sequence.
- **Focus and controls.**
  - A visible cyan focus ring.
  - Touch targets of at least 44 px.
  - Native `<dialog>` for the menu, cart, product, lightbox and every demo dialog, with focus returned to the opener.
  - Filters expose `aria-pressed` or `aria-current`.
- **Announcements.** Live regions announce changes to the cart, filters and forms.
- **Forms.** Every control has a label. Errors are linked with `aria-describedby` and marked with `aria-invalid`, and focus moves to the first invalid field.
- **Motion.** Reduced motion removes the intro, the pinning and all animation, and the content stays fully visible.
- **Contrast.** Brand text colours were chosen for at least 4.5:1, using a lighter violet `#B99CFF` for text on the dark background. This was not measured with an automated contrast tool.

## Package QA notes (original)

> Image slots: {'candidate': 65, 'missing': 51, 'correction': 14}. Prior audit reused; new assets mapped provisionally. No blanket final approval. Both uploaded videos inspected at final frame: alternate logo and visible mark; 640x360. No website or browser performance testing performed. VELMORA desktop/mobile mockups disagree; desktop contains unsupported claims. Keep review assets out of production.
