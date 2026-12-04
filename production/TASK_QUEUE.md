# Task queue

## Development phases (2026-12-04)

| Phase | Status |
|---|---|
| D01 Existing project and asset audit | Done |
| D02 Architecture and design system | Done |
| D03 Navigation, global layout, responsive foundation | Done |
| D04 Opening and cinematic hero | Done |
| D05 Portal journey and brand anatomy | Done |
| D06 Eight industry portfolio experiences | Done |
| D07 Website assembly animation | Done |
| D08 Eight functional website demos | Done |
| D09 Digital shop and product interactions | Done. Payments are deliberately not connected. |
| D10 Services and creative process | Done |
| D11 Final CTA, footer, contact | Done. Enquiries are stored in the database; the email copy needs Gmail credentials. |
| D12 SEO, accessibility, security | Done. No CSP yet, see `DEPLOYMENT_GUIDE.md`. |
| D13 Performance optimisation | Done in the lab. Initial JS is above the 200 KB target. |
| D14 Complete browser testing | Done: 164 passed, 0 failed, on 4 browser projects. |
| D15 Production build and deployment preparation | Done. **Not deployed; waiting for approval.** |

## Checkpoint v3 — 2026-12-04

- [x] Handoff v2 read, reconciled and integrated: 33 images published, 28 not used with reasons, originals preserved.
- [x] Hero redesigned (scene 05) and v2 imagery added to scenes 08–16, 22 and 23.
- [x] Records updated: state, manifest, missing items, video prompts, QA, tests, performance, log.
- [x] Delivery ZIP rebuilt and integrity-checked.
- [ ] **V04: code becomes a responsive website.** Not rendered.
- [ ] **V05: portfolio resolves to the mark.** Not rendered.
- [ ] Clean (watermark-free, exact-logo) masters for V01–V03.

## Remaining (owner)

1. Approve or replace the 78 published assets, and supply the transparent Orbit-A file.
2. Supply on-brand (signal-blue) ClarityOS interface renders. FORGE and AUREVANT photography is now in.
3. Render V04 and V05, and clean masters of V01–V03. The site works without them.
4. Set `GMAIL_USER` and `GMAIL_APP_PASSWORD` if enquiries should also arrive by email.
5. Choose a payment provider and real shop inventory.
6. Supply verified social profile URLs for the footer.
7. Approve the deploy: merge `site-cinematic` into `main`.
8. After deploy: measure field LCP and INP, and run a real screen-reader pass.

## Next engineering tasks

- Reduce the initial JS below 200 KB: audit shared client components, and lazy-load the cart drawer.
- Add a nonce-based Content-Security-Policy.
- Once corrected brand photography is approved, add it to `APPROVED` in `scripts/site/build-assets.cjs` and remove those brands' `fallback`.
