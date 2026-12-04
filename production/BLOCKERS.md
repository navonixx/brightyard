# Blockers and external dependencies

The site works without these. Each item is something only the owner can supply or approve, and
each one says what the site does in the meantime.

| # | Blocker | Needed from | Current behaviour |
|---|---|---|---|
| 1 | **Asset approval.** 65 candidates were inspected by eye; 45 are published as "approved for this build" and 22 are blocked for logo geometry. A human sign-off on the 45 is still recommended. | Owner / creative director | The 45 are live in the site. To withdraw one, remove it from `APPROVED` in `scripts/site/build-assets.cjs` and run `npm run assets:build`. |
| 2 | **Exact transparent Orbit-A file (SVG or transparent PNG).** | Owner | The header uses the existing circular mark (`/brand/mark-96.png`). The large logo moments use the roundel reference image, masked to a circle. Nothing is redrawn. |
| 3 | **Corrected photography for FORGE Athletics, AUREVANT and ClarityOS.** Currently correction-required in `production/review`. | Owner | Case studies and homepage plates show artwork drawn in code. Each demo is fully drawn in CSS/SVG. |
| 4 | **Videos V01–V05.** The V01 takes have alternate logo geometry and a watermark; V02–V05 do not exist. | Owner / video production | The opening is pure CSS animation and no video is loaded anywhere. |
| 5 | **51 missing image slots** (see `MISSING_ITEMS.csv`). | Owner | Every scene renders without them, using a CSS/HTML/SVG equivalent (see `SCENE_IMPLEMENTATION_MATRIX.md`). |
| 6 | **Email copy of enquiries.** Set `GMAIL_USER` and `GMAIL_APP_PASSWORD`. | Owner (credentials) | Enquiries are saved to the database (admin → Leads) and a Telegram alert is sent if configured. The success message appears only after the database confirms the save. |
| 7 | **Payment provider** (e.g. Stripe) and real digital products. | Owner | Shop listings are labelled samples. Checkout is disabled with an explanation, and the cart can be sent with an enquiry. |
| 8 | **Verified social profile URLs.** | Owner | The footer omits a social column until `COMPANY.socials` in `src/data/site/company.ts` is filled in. |
| 9 | **Production deploy approval.** Work is on branch `site-cinematic`; pushing `main` deploys to Vercel. | Owner | Nothing has been pushed or deployed. |
| 10 | **Field performance** (LCP / INP on the deployed site with real users). | Needs deploy | Lab measurements only (`PERFORMANCE_REPORT.md`). |
