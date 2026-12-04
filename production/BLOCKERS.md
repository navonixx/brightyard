# Blockers and external dependencies

The site works without these. Each item is something only the owner can supply or approve, and
each one says what the site does in the meantime.

| # | Blocker | Needed from | Current behaviour |
|---|---|---|---|
| 1 | **Asset approval.** 78 images are published (45 from the first package after visual inspection, 33 from handoff v2), and 22 candidates are blocked for logo geometry. A human sign-off on the 78 is still recommended. | Owner / creative director | The 78 are live in the site. To withdraw one, remove it from `APPROVED` in `scripts/site/build-assets.cjs` and run `npm run assets:build`. |
| 2 | **Exact transparent Orbit-A file (SVG or transparent PNG).** | Owner | The header uses the existing circular mark (`/brand/mark-96.png`). The large logo moments use the roundel reference image, masked to a circle. Nothing is redrawn. |
| 3 | **On-brand ClarityOS renders.** The handoff v2 corrections are sage green; the brand is signal blue. FORGE and AUREVANT photography is resolved. | Owner | ClarityOS is shown as a live HTML interface and code-drawn artwork. |
| 4 | **Videos.** V01–V03 are review renders: watermarked, and V01 has the wrong logo geometry. V04 and V05 are not rendered. | Owner / video production | No video is served. The opening is CSS, and scenes 09–16 use the v2 stills. |
| 5 | **3 exact-logo image slots and 1 logo correction** (see `MISSING_ITEMS.csv`). The other 48 missing slots were filled by handoff v2. | Owner (clean transparent or vector Orbit-A) | The site uses the original profile and cover artwork; nothing is redrawn. |
| 6 | **Email copy of enquiries.** Set `GMAIL_USER` and `GMAIL_APP_PASSWORD`. | Owner (credentials) | Enquiries are saved to the database (admin → Leads) and a Telegram alert is sent if configured. The success message appears only after the database confirms the save. |
| 7 | **Payment provider** (e.g. Stripe) and real digital products. | Owner | Shop listings are labelled samples. Checkout is disabled with an explanation, and the cart can be sent with an enquiry. |
| 8 | **Verified social profile URLs.** | Owner | The footer omits a social column until `COMPANY.socials` in `src/data/site/company.ts` is filled in. |
| 9 | **Production deploy approval.** Work is on branch `site-cinematic`; pushing `main` deploys to Vercel. | Owner | Nothing has been pushed or deployed. |
| 10 | **Field performance** (LCP / INP on the deployed site with real users). | Needs deploy | Lab measurements only (`PERFORMANCE_REPORT.md`). |
