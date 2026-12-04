# Implementation plan — Alderwell Creative website

Written for the developer or designer who continues this build. It explains how the production
package was turned into the site, what was decided, and where everything lives.

## 1. Starting point

- **The application already existed.** `e:\mind\brightyard` is a Next.js 16.4 / React 19.3 / TypeScript (strict) app that also contains the private admin (lead engine, social, outreach). The public site was built inside it and the admin was not changed, apart from five one-line lint fixes.
- **The package is in `production/`.** It holds the scene script, the asset manifest and the trackers. Original images are kept untouched in `production/assets` and `production/review`.
- **The scene script is a reconstruction.** `SCENE_SCRIPT.md` says it is "proposed": the original 37-scene document was not in the package. Its scene names and copy lines are followed. Where the master prompt gives different headlines (scenes 05 and 37), the master prompt wins and the script line becomes the supporting sentence. Each conflict is recorded per scene in `src/data/site/scenes.ts`.

## 2. Asset decisions

Every candidate was inspected visually; the contact sheets are in the session scratchpad.

| Group | Count | Decision |
|---|---|---|
| Approved and published | 45 | Optimised to responsive WebP (480/800/1200/full) in `public/assets/<group>/`. |
| Blocked: wrong logo | 22 | They show a pointed triangular "A" instead of the original folded-ribbon Orbit-A, which breaks the brand lock (prompt §05). They are not copied to `/public`. |
| Review-only | 16 | Includes FORGE, AUREVANT and ClarityOS photography, VELMORA mock-ups with unsupported claims, and both V01 videos (alternate logo plus watermark). They stay in `production/review`. |

- **Logo-free replacements.** Where a blocked image held a scene, a logo-free image from the same package or the earlier package (the passage ring and tunnel) was used instead. Otherwise the scene is real HTML: brand anatomy, the website assembly, the gallery wall and the process.
- **Drawn stand-ins.** The three brands without approved photography have artwork drawn in code (`src/components/portfolio/brand-visual.tsx`), and their demos are fully drawn in CSS/SVG.
- **No video.** The two V01 takes are review-only and V02–V05 do not exist, so the opening is pure CSS animation.
- **Pipeline.** `npm run assets:build` regenerates `public/assets` and the registry `src/data/site/assets.generated.json`. `npm run assets:check` fails if a file is missing, a blocked or review file is published, or code references an unregistered id.

## 3. Architecture

```text
src/app/(site)/          public site routes (own layout: header, footer, cart, JSON-LD)
  page.tsx               homepage — 9 chapters / 37 scenes
  work/, work/[slug]/    portfolio index (URL filter) + 8 case studies
  services/, shop/, contact/, privacy/, terms/
  not-found.tsx, error.tsx, loading.tsx
src/app/demo/[slug]/     8 functional concept demos (+ the older template demos)
src/app/sitemap.ts, robots.ts
src/components/
  chapters/              one component per homepage chapter/scene group
  cinematic/             Motion (declarative GSAP), ChapterRail (progress)
  demos/<slug>/          each demo: demo.tsx, data.ts, demo.module.css
  layout/, portfolio/, shop/, forms/, ui/
src/data/site/           assets, scenes (typed registry), brands, products, services, company
src/lib/site/            gsap loader, cart store, inquiry schema
src/styles/site/         site.css (tokens + base), home.css, pages.css, shop.css
scripts/site/            build-assets, check-assets, scene-matrix
tests/e2e/               Playwright suite
```

- **Server components by default.** Client components are used only for motion, filters, cart, dialogs and forms.
- **GSAP is not in the first-load bundle.** It and ScrollTrigger are loaded dynamically after hydration (`src/lib/site/gsap.ts`).
- **No Three.js.** CSS 3D and GSAP cover every scene at a fraction of the cost, so WebGL was not worth adding (prompt §13 makes it optional).

## 4. Motion rules

- **Content is visible in the server HTML.** GSAP hides only what it is about to animate.
- **No scroll hijacking.** The two scrubbed sequences (Portal Journey and Website Assembly) use CSS `position: sticky` inside a tall track. They run only on screens at least 900px wide that allow motion, and the portal has a skip link.
- **The opening is time-based CSS (3.6 s).** It never blocks input, shows once per session, has a Skip button, and is removed entirely under reduced motion.
- **Reduced motion** disables every animation, the pinning and the intro.

## 5. Honesty constraints implemented

- **Concept labelling.** Every concept brand is labelled "Concept project" (case study, homepage plate, demo bar), and the footer and terms say the brands are fictional.
- **No invented claims.** There are no testimonials, client logos, metrics, ratings, office address or phone number.
- **Demos never claim a submission.** Their forms validate, then say nothing was sent. Demo checkouts explain that they are not connected.
- **Shop listings are labelled samples.** Checkout is disabled with an explanation, and the cart can be sent with an enquiry.
- **Contact reports success only after the database confirms the insert.**
  - Enquiries are stored in the admin Leads list with source `inbound`, and a Telegram alert is sent if configured.
  - A copy goes to the studio inbox only if `GMAIL_USER` and `GMAIL_APP_PASSWORD` are set.

## 6. Phases

D01 audit → D02 architecture & design system → D03 layout → D04 opening & hero → D05 journey & anatomy → D06 portfolio → D07 assembly → D08 demos → D09 shop → D10 services → D11 closing & contact → D12 SEO/a11y/security → D13 performance → D14 browser tests → D15 build & deploy prep.

Status of each phase: `TASK_QUEUE.md`. Results: `TEST_RESULTS.md`, `PERFORMANCE_REPORT.md`, `QA_REPORT.md`.
