# Development log

## 2026-12-04 — website build, phases D01–D15 (branch `site-cinematic`)

### D01 — Audit

- **Package.** Extracted `Alderwell_Final_Production.zip` into `production/`; the originals are untouched.
- **Docs.** Read every document and chapter prompt.
- **Images.**
  - Inspected all 81 images on contact sheets.
  - 22 candidates were blocked because they show a pointed triangular "A" instead of the original folded-ribbon Orbit-A.
  - Review-only assets and both V01 videos stay out of `/public`.
- **Existing app.** Inspected the Next.js 16.4 app: the admin, the old homepage and the template demos.

### D02 — Architecture and design system

- **Route group and styles.** Added the `(site)` route group with its own layout, and the design tokens from `DESIGN_SYSTEM.md` in `src/styles/site/site.css`, scoped under `.aw`.
- **Typed data.** Added typed registries for assets, scenes (37), brands (8), products, services and company details.
- **Asset pipeline.** `scripts/site/build-assets.cjs` produces 45 assets as responsive WebP (about 9 MB across all sizes).
- **Dependencies.** Added GSAP 3.15.1, loaded dynamically, and `@playwright/test` 1.64.1. No Three.js.

### D03 — Layout

- **Header.** Sticky, with a native-dialog mobile menu, a cart button with a count, and the original mark.
- **Footer.** Navigation, services, portfolio, contact, privacy and terms; no invented address or phone.
- **Accessibility.** Skip link; JSON-LD Organization.

### D04–D05 — Opening, hero, journey and anatomy

- **Opening.** CSS-only, 3.6 s, shown once per session, with a Skip button; removed under reduced motion; never blocks input.
- **Hero.** Headline and CTAs from the master prompt.
- **Portal Journey.** A scrubbed sticky sequence on wide screens and stacked blocks elsewhere, with a skip link.
- **Brand Anatomy.** Live HTML swatches, a type specimen and a brand board.

### D06–D08 — Portfolio, assembly and demos

- **Portfolio.** Eight brand plates in each brand's own palette and typeface, all labelled "Concept project".
- **Website Assembly.** A real `<pre>` code editor plus live preview markup, assembled on scroll.
- **Responsive Transformation.** Uses CSS container queries, so the preview genuinely reflows.
- **Demos.** Eight functional demo sites, built by four parallel agents to one shared brief.
  - All validate their forms, never claim a submission, have no network calls, and keep overflow at 0 from 320 to 1920 px.
  - The four agents hit an API rate limit mid-build and resumed after the reset.

### D09–D11 — Shop, services, closing and contact

- **Shop.** URL-driven category filter, product dialog, localStorage cart, and disabled checkout with an explanation.
- **Services and closing.** Services page, process timeline, and the Final Call section.
- **Contact.**
  - One zod schema used on both client and server; honeypot field plus a minimum fill time; per-IP rate limit.
  - Saves to admin → Leads; optional Telegram alert and Gmail copy.
  - Success is shown only after the database confirms the save.

### D12 — SEO, accessibility and security

- **SEO.** Unique titles and descriptions, Open Graph, canonical URLs, sitemap, robots, and JSON-LD (Organization, CreativeWork).
- **Accessibility.** Focus styles, aria-pressed, live regions, native dialogs and labelled controls.
- **Security headers.** `nosniff`, `Referrer-Policy`, `X-Frame-Options` and `Permissions-Policy`.

### D13–D15 — Performance, tests and build

See `PERFORMANCE_REPORT.md` and `TEST_RESULTS.md`.

**Fixes made from test findings:**

- **404 status.** Unknown `/work` and `/demo` slugs returned status 200 because params were awaited inside `<Suspense>`. Params are now awaited outside it, so they return 404.
- **Westhaven demo.** 16 px of horizontal overflow at 412 px wide; fixed.
- **Demo bar.** It hid the "Case study" link on phones; the link now stays visible.
- **Intro flag.** It was never saved when hydration finished after the CSS sequence, as on slow devices; fixed.
- **Shared CSS.** The process and closing styles were only on the homepage; moved to shared CSS.
- **Hydration warning.** The intro flag on `<html>` caused one; fixed with `suppressHydrationWarning` on `<html>`.

**Other changes:**

- **Removed.** The old homepage components, now unused.
- **Lint.** Fixed five lint errors in the admin, all one-line and with no behaviour change, so `npm run lint` reports 0 errors.
