# Scene implementation matrix

Generated from `src/data/site/scenes.ts` by `npm run docs:scenes`. Do not edit by hand.

Decision key: **used** = the package image named by the script is rendered · **replaced** = a better approved image or a code-drawn equivalent is used · **blocked** = the package candidate fails the brand lock (wrong logo geometry) and is not published · **review** = the candidate is correction-required and kept in `production/review`.

## Chapter 01 — The Opening (scenes 1–4, anchor `#opening`)

| # | Scene | Live copy | Assets rendered | Script slot → decision | Fallback | Component |
|---|---|---|---|---|---|---|
| 01 | Darkness | “Every great idea starts somewhere.” | — | phase 02 / slot 01 → **replaced** — The white spark image is replaced by a CSS light so the first frame needs no download. | css | `chapters/opening.tsx` |
| 02 | The Spark | “One spark.” | — | phase 02 / slot 05 → **replaced** — Drawn as a CSS radial light so it can scale smoothly. | css | `chapters/opening.tsx` |
| 03 | Energy Formation | “Ideas become energy.” | `cin-energy-swirl` | phase 02 / slot 03 → **used** | none | `chapters/opening.tsx` |
| 04 | Identity Formation | “Alderwell Creative” | `brand-roundel` | phase 01 / slot 01 → **used** — Uses the roundel reference (slot 02 of the same phase), which holds the exact mark. | none | `chapters/opening.tsx` |

<details><summary>Behaviour (shared by the chapter unless a scene overrides it)</summary>

- **Background:** Near-black stage inside the hero. The site header stays visible and usable above it.
- **Camera / lighting:** Centred, eye level, slow push-in. Magenta key from the left, cyan rim from the right, on the #080619 background.
- **Motion:** entry — CSS keyframes on page load. main — Timed sequence, 3.4 seconds in total. exit — Cross-fades into the next beat.
- **Scroll:** Time-based, not scroll-based. Scrolling or pressing Skip ends it at once. Shown once per browser session.
- **Desktop:** Full-viewport stage.
- **Tablet:** Full-viewport stage.
- **Mobile:** Full-viewport stage with smaller light source; same timing.
- **Reduced motion:** The sequence is skipped entirely: the hero with the logo is shown as a static brand reveal.
- **Loading:** critical. Pure CSS animation of opacity and transform; one image (the energy swirl) at high priority; the hero underneath is already rendered so LCP is not delayed.
- **Accessibility:** The overlay is aria-hidden and does not capture pointer or keyboard input, so navigation and both hero buttons work from the first frame. A real Skip intro button is provided.

</details>

## Chapter 02 — Cinematic Hero (scenes 5–8, anchor `#hero`)

| # | Scene | Live copy | Assets rendered | Script slot → decision | Fallback | Component |
|---|---|---|---|---|---|---|
| 05 | Brand Arrival | “Creativity, Engineered to Move Brands Forward.” | `cin-logo-hero`, `cin-energy-horizon`, `velmora-01`, `ember-oak-01`, `northvale-01`, `axent-01`, `westhaven-01`, `forge-02`, `aurevant-01` | phase 03 / slot 01 + phase 02 / slot 08 → **used** — Headline follows the master prompt; the script line “Creative work that moves brands forward.” is the same idea. Hero redesigned with handoff v2: energy horizon (02_08) blended over the Orbit-A, the eight concept brands orbiting the mark, services ticker. | none | `chapters/hero.tsx` |
| 06 | Brand Promise | “Design. Build. Create.” | `cin-energy-trail` | phase 03 / slot 02 → **blocked** — Candidate shows a pointed triangular A, not the original Orbit-A. | none | `chapters/promise.tsx` |
| 07 | Exploration | “Explore our work” | `velmora-01`, `ember-oak-01`, `northvale-01`, `axent-01`, `westhaven-03` | phase 03 / slot 03 → **blocked** — Candidate shows a pointed triangular A, not the original Orbit-A. | none | `chapters/explore.tsx` |
| 08 | Portal Invitation | “Enter our creative universe.” | `cin-portal-arch` | phase 04 / slot 01 → **replaced** — Handoff v2 portal arch (04_07) replaces the path image, whose simplified mark lacked the orbit. | none | `chapters/invitation.tsx` |

<details><summary>Behaviour (shared by the chapter unless a scene overrides it)</summary>

- **Background:** Site background #080619.
- **Camera / lighting:** Eye level; layers drift at different rates as the page scrolls. Magenta key from the left, cyan rim from the right, on the #080619 background.
- **Motion:** entry — Headline lines rise out of their masks as the opening clears; cards fade in. main — Pointer parallax on three depths; the brand orbit turns once every 64 s and pauses off screen. exit — Wide screens: a 175vh sticky track where the camera pushes into the mark and the orbit scatters (GSAP scrub). Elsewhere: normal scroll.
- **Scroll:** Normal document flow; reveal triggers at 80% of the viewport, once.
- **Desktop:** 12-column layout inside a 1440px shell with 64px gutters.
- **Tablet:** Same layout with columns collapsed to two.
- **Mobile:** Single column, 20px gutters, no pinning, simplified transforms.
- **Reduced motion:** No animation: the final state is rendered immediately.
- **Loading:** critical. Lazy image with reserved dimensions; transform/opacity only; GSAP loaded after hydration.
- **Accessibility:** Semantic section with a heading; copy is live HTML; decorative images have empty alt; visible focus on every control.

</details>

## Chapter 03 — Portal Journey (scenes 9–12, anchor `#journey`)

| # | Scene | Live copy | Assets rendered | Script slot → decision | Fallback | Component |
|---|---|---|---|---|---|---|
| 09 | Portal Threshold | “A different perspective.” | `cin-neon-arch` | phase 04 / slot 02 → **blocked** — Candidate shows a pointed triangular A, not the original Orbit-A. Replaced by the handoff v2 neon arch (03_08). | none | `chapters/journey.tsx` |
| 10 | Portal Transit | “Beyond the ordinary.” | `cin-neon-tunnel` | phase 04 / slot 03 → **blocked** — Candidate shows a pointed triangular A, not the original Orbit-A. Replaced by the handoff v2 neon tunnel (04_08). | none | `chapters/journey.tsx` |
| 11 | Creative Gallery Arrival | “Explore what is possible.” | `cin-neon-gallery`, `velmora-03`, `ember-oak-02`, `northvale-02`, `axent-02`, `westhaven-04`, `forge-01`, `aurevant-03` | phase 04 / slot 04 → **blocked** — Candidate shows a pointed triangular A, not the original Orbit-A. The gallery is real panels in CSS 3D in front of the handoff v2 gallery hall (04_09). | html | `chapters/journey.tsx` |
| 12 | Gallery Orientation | “Eight industries. Endless possibilities.” | `ind-beauty`, `ember-oak-06`, `northvale-06`, `axent-06`, `westhaven-05`, `forge-05`, `ind-watches` | phase 06 / slot 01 → **blocked** — Candidate shows a pointed triangular A, not the original Orbit-A. Replaced by live navigation illustrated with the handoff v2 industry tiles (06_02–06_08). | html | `chapters/journey.tsx` |

<details><summary>Behaviour (shared by the chapter unless a scene overrides it)</summary>

- **Background:** Sticky full-viewport stage on the site background.
- **Camera / lighting:** Forward dolly: layers scale toward the viewer as the page scrolls. Magenta key from the left, cyan rim from the right, on the #080619 background.
- **Motion:** entry — Scroll-scrubbed: the previous layer scales up and fades. main — Scale and opacity tied to scroll progress through a 300vh track (CSS sticky, no scroll hijack). exit — Scales past the camera and fades into the next layer.
- **Scroll:** CSS position: sticky inside a 300vh section, scrubbed by GSAP ScrollTrigger. Native scrolling throughout; a Skip link jumps past the sequence.
- **Desktop:** Sticky scrubbed sequence (viewport ≥ 900px).
- **Tablet:** Sticky scrubbed sequence at ≥ 900px, otherwise the stacked mobile version.
- **Mobile:** No sticky stage: each beat is a normal block with a simple reveal, and the gallery is a swipeable row.
- **Reduced motion:** No sticky stage and no scaling: the beats are stacked as static blocks.
- **Loading:** lazy. Three image layers, transform/opacity only, will-change limited to the active stage; the ScrollTrigger is killed on unmount.
- **Accessibility:** Semantic section with a heading; copy is live HTML; decorative images have empty alt; visible focus on every control.

</details>

## Chapter 04 — Brand Anatomy (scenes 13–16, anchor `#anatomy`)

| # | Scene | Live copy | Assets rendered | Script slot → decision | Fallback | Component |
|---|---|---|---|---|---|---|
| 13 | Creative Elements | “Identity starts with intention.” | `anat-elements` | phase 05 / slot 01 → **blocked** — Candidate shows a pointed triangular A, not the original Orbit-A. Handoff v2 interface-elements render (05_05) used instead. | html | `chapters/anatomy.tsx` |
| 14 | Color System | “Color with purpose.” | `anat-swatches` | phase 05 / slot 02 → **blocked** — Candidate shows a pointed triangular A, not the original Orbit-A. Handoff v2 swatch render (05_06) used above the live HTML swatches. | html | `chapters/anatomy.tsx` |
| 15 | Typography and Visual Language | “A voice in every detail.” | `cin-swoosh` | phase 05 / slot 03 → **blocked** — Candidate shows a pointed triangular A, not the original Orbit-A. | html | `chapters/anatomy.tsx` |
| 16 | Complete Brand System | “Designed to work together.” | `brand-roundel`, `brand-lockup`, `cin-logo-close`, `anat-kit` | phase 05 / slot 04 → **used** — Board adds the handoff v2 brand-kit render (05_08). | none | `chapters/anatomy.tsx` |

<details><summary>Behaviour (shared by the chapter unless a scene overrides it)</summary>

- **Background:** Site background #080619.
- **Camera / lighting:** Flat, top-down, like a brand board on a table. Magenta key from the left, cyan rim from the right, on the #080619 background.
- **Motion:** entry — Fade and 32px rise as the block crosses 80% of the viewport. main — None — the block rests once revealed. exit — Leaves with the normal page scroll.
- **Scroll:** Normal document flow; reveal triggers at 80% of the viewport, once.
- **Desktop:** 12-column layout inside a 1440px shell with 64px gutters.
- **Tablet:** Same layout with columns collapsed to two.
- **Mobile:** Single column, 20px gutters, no pinning, simplified transforms.
- **Reduced motion:** No animation: the final state is rendered immediately.
- **Loading:** lazy. Lazy image with reserved dimensions; transform/opacity only; GSAP loaded after hydration.
- **Accessibility:** All specimens are real text and real colour values; swatches are a list with names and hex codes; no essential content is an image.

</details>

## Chapter 05 — Industry Portfolio (scenes 17–24, anchor `#portfolio`)

| # | Scene | Live copy | Assets rendered | Script slot → decision | Fallback | Component |
|---|---|---|---|---|---|---|
| 17 | VELMORA Skin | “Explore VELMORA Skin” | `velmora-01`, `velmora-04` | phase 07 / slot 01 → **used** | none | `chapters/portfolio.tsx` |
| 18 | Ember & Oak | “Explore Ember & Oak” | `ember-oak-01`, `ember-oak-03` | phase 07 / slot 06 → **used** | none | `chapters/portfolio.tsx` |
| 19 | NORTHVALE | “Explore NORTHVALE” | `northvale-01`, `northvale-04` | phase 07 / slot 11 → **used** | none | `chapters/portfolio.tsx` |
| 20 | AXENT Audio | “Explore AXENT Audio” | `axent-01`, `axent-04` | phase 07 / slot 16 → **used** | none | `chapters/portfolio.tsx` |
| 21 | Westhaven Estates | “Explore Westhaven Estates” | `westhaven-01`, `westhaven-02` | phase 07 / slot 21 → **used** | none | `chapters/portfolio.tsx` |
| 22 | FORGE Athletics | “Explore FORGE Athletics” | `forge-02`, `forge-04` | phase 07 / slot 25 → **used** — Handoff v2 corrected photography (07_25–07_28) approved: no logo, olive kit. The original candidates stay in review. | none | `chapters/portfolio.tsx` |
| 23 | AUREVANT | “Explore AUREVANT” | `aurevant-01`, `aurevant-04` | phase 07 / slot 29 → **used** — Handoff v2 corrected photography (07_29–07_32) approved: consistent gold case and black dial. | none | `chapters/portfolio.tsx` |
| 24 | ClarityOS | “Explore ClarityOS” | — | phase 07 / slot 33 → **review** — Handoff v2 corrections (07_33/34/36) render the interface in sage green, off the signal-blue identity, so they are not published. A live HTML interface stands in. | html | `chapters/portfolio.tsx` |

<details><summary>Behaviour (shared by the chapter unless a scene overrides it)</summary>

- **Background:** The concept brand's own background colour — never the Alderwell palette.
- **Camera / lighting:** Eye level; the lead image drifts slightly slower than the page. Natural light, as photographed for each brand.
- **Motion:** entry — The image is unmasked with a clip-path wipe; text rises in. main — Lead image parallax of ±6% on scroll. exit — Leaves with the normal page scroll.
- **Scroll:** Normal document flow; reveal triggers at 80% of the viewport, once.
- **Desktop:** Two columns, alternating image side from plate to plate.
- **Tablet:** Two columns with a narrower text column.
- **Mobile:** Image above text, full-width, no parallax.
- **Reduced motion:** No animation: the final state is rendered immediately.
- **Loading:** lazy. Lazy image with reserved dimensions; transform/opacity only; GSAP loaded after hydration.
- **Accessibility:** Each plate is an article with an h3; the Concept Project label is text; links name the brand; photography has descriptive alt text.

</details>

## Chapter 06 — Website Assembly (scenes 25–28, anchor `#assembly`)

| # | Scene | Live copy | Assets rendered | Script slot → decision | Fallback | Component |
|---|---|---|---|---|---|---|
| 25 | Code Foundation | “From idea to interface.” | — | phase 08 / slot 01 → **blocked** — Candidate shows a pointed triangular A, not the original Orbit-A. The scene is real HTML instead. | html | `chapters/assembly.tsx` |
| 26 | Component Assembly | “Every detail connects.” | `axent-04` | phase 08 / slot 02 → **blocked** — Candidate shows a pointed triangular A, not the original Orbit-A. The scene is real HTML instead. | html | `chapters/assembly.tsx` |
| 27 | Responsive Transformation | “Built for every screen.” | `velmora-02` | phase 08 / slot 03 → **blocked** — Candidate shows a pointed triangular A, not the original Orbit-A. The scene is a live container-query layout instead. | html | `chapters/responsive.tsx` |
| 28 | Live Website Demos | “Explore interactive concept sites.” | — | phase 09 / slot 01 → **review** — The mock-up screenshots are correction-required (unsupported claims). The scene links to the real demos instead. | html | `chapters/demos.tsx` |

<details><summary>Behaviour (shared by the chapter unless a scene overrides it)</summary>

- **Background:** Site background #080619.
- **Camera / lighting:** Flat, three-quarter product view on wide screens. Magenta key from the left, cyan rim from the right, on the #080619 background.
- **Motion:** entry — Scroll-scrubbed on wide screens; plays once on small screens. main — Code lines appear in step with the interface parts they describe. exit — Holds the finished state.
- **Scroll:** Normal document flow; reveal triggers at 80% of the viewport, once.
- **Desktop:** 12-column layout inside a 1440px shell with 64px gutters.
- **Tablet:** Same layout with columns collapsed to two.
- **Mobile:** Single column, 20px gutters, no pinning, simplified transforms.
- **Reduced motion:** No animation: the final state is rendered immediately.
- **Loading:** lazy. Lazy image with reserved dimensions; transform/opacity only; GSAP loaded after hydration.
- **Accessibility:** The code is real text in a pre/code block; the preview is real markup; the viewport switcher is a group of buttons with pressed state.

</details>

## Chapter 07 — Digital Shop (scenes 29–31, anchor `#shop`)

| # | Scene | Live copy | Assets rendered | Script slot → decision | Fallback | Component |
|---|---|---|---|---|---|---|
| 29 | Digital Marketplace Introduction | “Creative resources for your next idea.” | — | phase 10 / slot 01 → **blocked** — Candidate shows a pointed triangular A, not the original Orbit-A. | css | `chapters/shop.tsx` |
| 30 | Product Collections | “Find your starting point.” | — | phase 10 / slot 02 → **blocked** — Candidate shows a pointed triangular A, not the original Orbit-A. | css | `chapters/shop.tsx` |
| 31 | Product Details | “See what is included.” | — | phase 10 / slot 03 → **blocked** — Candidate shows a pointed triangular A, not the original Orbit-A. | css | `chapters/shop.tsx` |

<details><summary>Behaviour (shared by the chapter unless a scene overrides it)</summary>

- **Background:** Site background #080619.
- **Camera / lighting:** Flat, eye level. Magenta key from the left, cyan rim from the right, on the #080619 background.
- **Motion:** entry — Fade and 32px rise as the block crosses 80% of the viewport. main — None — the block rests once revealed. exit — Leaves with the normal page scroll.
- **Scroll:** Normal document flow; reveal triggers at 80% of the viewport, once.
- **Desktop:** 12-column layout inside a 1440px shell with 64px gutters.
- **Tablet:** Same layout with columns collapsed to two.
- **Mobile:** Single column, 20px gutters, no pinning, simplified transforms.
- **Reduced motion:** No animation: the final state is rendered immediately.
- **Loading:** lazy. Lazy image with reserved dimensions; transform/opacity only; GSAP loaded after hydration.
- **Accessibility:** Listings are labelled Sample; cart changes are announced through a live region; checkout is disabled with an explanation.

</details>

## Chapter 08 — Creative Services (scenes 32–35, anchor `#services`)

| # | Scene | Live copy | Assets rendered | Script slot → decision | Fallback | Component |
|---|---|---|---|---|---|---|
| 32 | Services Introduction | “Creative expertise, built around you.” | `svc-studio-wall` | phase 11 / slot 01 → **blocked** — Candidate shows a pointed triangular A, not the original Orbit-A. Replaced by the studio image from slot 06, whose logo is correct. | none | `chapters/services.tsx` |
| 33 | Website Design and Development | “Web experiences with purpose.” | `svc-web-team`, `svc-web-desk` | phase 11 / slot 02 → **blocked** — Candidate shows a pointed triangular A, not the original Orbit-A. Replaced by the workspace images from phase 08. | none | `chapters/services.tsx` |
| 34 | Visual Production | “Campaign visuals that tell a story.” | `svc-photo-set`, `svc-film-set` | phase 11 / slot 03 → **used** | none | `chapters/services.tsx` |
| 35 | Creative Process | “From brief to delivery.” | — | phase 11 / slot 04 → **blocked** — Candidate shows a pointed triangular A, not the original Orbit-A. The process is drawn in HTML. | html | `chapters/services.tsx` |

<details><summary>Behaviour (shared by the chapter unless a scene overrides it)</summary>

- **Background:** Site background #080619.
- **Camera / lighting:** Eye level, studio. Magenta key from the left, cyan rim from the right, on the #080619 background.
- **Motion:** entry — Fade and 32px rise as the block crosses 80% of the viewport. main — None — the block rests once revealed. exit — Leaves with the normal page scroll.
- **Scroll:** Normal document flow; reveal triggers at 80% of the viewport, once.
- **Desktop:** 12-column layout inside a 1440px shell with 64px gutters.
- **Tablet:** Same layout with columns collapsed to two.
- **Mobile:** Single column, 20px gutters, no pinning, simplified transforms.
- **Reduced motion:** No animation: the final state is rendered immediately.
- **Loading:** lazy. Lazy image with reserved dimensions; transform/opacity only; GSAP loaded after hydration.
- **Accessibility:** Semantic section with a heading; copy is live HTML; decorative images have empty alt; visible focus on every control.

</details>

## Chapter 09 — Final Call (scenes 36–37, anchor `#start`)

| # | Scene | Live copy | Assets rendered | Script slot → decision | Fallback | Component |
|---|---|---|---|---|---|---|
| 36 | The Return | “Bring your next idea to life.” | `cin-backdrop`, `brand-roundel` | phase 12 / slot 01 → **blocked** — Candidate shows a pointed triangular A, not the original Orbit-A. Replaced by the logo-free backdrop plus the original roundel. | none | `chapters/closing.tsx` |
| 37 | Final Conversion | “Let’s Build Something Extraordinary.” | `cin-backdrop` | phase 12 / slot 03 → **replaced** — Headline follows the master prompt; the script line is the supporting sentence. The slot image repeats the lockup, which the scene already shows live. | none | `chapters/closing.tsx` |

<details><summary>Behaviour (shared by the chapter unless a scene overrides it)</summary>

- **Background:** Site background #080619.
- **Camera / lighting:** Centred, slow pull-back. Magenta key from the left, cyan rim from the right, on the #080619 background.
- **Motion:** entry — Brand colours converge toward the centre. main — The logo resolves and the headline rises in. exit — Rests on the footer.
- **Scroll:** Normal document flow; reveal triggers at 80% of the viewport, once.
- **Desktop:** 12-column layout inside a 1440px shell with 64px gutters.
- **Tablet:** Same layout with columns collapsed to two.
- **Mobile:** Single column, 20px gutters, no pinning, simplified transforms.
- **Reduced motion:** No animation: the final state is rendered immediately.
- **Loading:** lazy. Lazy image with reserved dimensions; transform/opacity only; GSAP loaded after hydration.
- **Accessibility:** Semantic section with a heading; copy is live HTML; decorative images have empty alt; visible focus on every control.

</details>

## Totals

37 scenes mapped. Slot decisions: replaced 4, used 12, blocked 19, review 2.
