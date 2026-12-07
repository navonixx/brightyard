# Task queue

## Agency rebuild — 2026-12-07 (branch `site-cinematic`, not deployed)

The owner rejected the cinematic homepage (font, broken headline, orbit and scroll zoom, header line, and too many repeated sections). The site was rebuilt as a full agency site.

- [x] **Phase 1, foundation.** Plus Jakarta Sans for display, a neutral navy-black palette with the logo's pink, purple and cyan as accents, an always-solid header, a new footer (services, library, company, support and legal links), and a shared kit: light sections, cards, Free/Pro badges, FAQ, CTA band.
- [x] **Phase 2, homepage.** 11 sections, each with one job:
  - hero with the logo-zoom intro and the live build (code types while a website assembles, cycling VELMORA → AXENT → Ember & Oak);
  - capabilities ticker, services, selected work, library teaser (tabs), AI chatbot offer (example conversation), process, pricing teaser, FAQ, final CTA.
  - The 37-scene chapters, the chapter rail and the scroll scenes are removed. `src/data/site/scenes.ts` and `production/SCENE_IMPLEMENTATION_MATRIX.md` are now historical records only.
- [x] **Phase 3, services.** `/services`, six service pages (`/services/<slug>`) and `/about`.
- [x] **Phase 4, library (preview).** `/library`, `/gallery`, `/templates`, `/prompts` (free prompts copyable), `/videos` (coming soon) and `/pricing`. Nothing can be downloaded or bought yet, and every page says so.
- [x] **Phase 7, policies.** `/support` (FAQ and contact routes; the AI assistant is marked "coming soon"), plus `/privacy`, `/terms`, `/license`, `/refund-policy`, `/cookies` and `/ai-policy`. Every policy page asks for a lawyer review before launch.
- [x] **Phase 5, accounts (2026-12-07).**
  - Visitor side: `/signup`, `/login`, `/forgot-password` and `/reset-password` (the reset email needs Gmail settings), plus `/account` with overview, favourites, plan, and settings including delete.
  - Admin side: `/admin/site-users` with stats, search, plan and status changes, suspend, sign out everywhere, delete and CSV export.
  - Favourite (heart) buttons are on the gallery, prompts and templates. The header cart and add-to-cart appear only after login.
  - Data is in separate `acct_*` tables. Tested only on the local embedded database.
  - Not done yet: Google sign-in (needs OAuth credentials from the owner), and passing signups into the Leads list.
- [ ] **Phase 6, live support assistant.** Claude-powered, answering from the site's FAQ and policies, with handoff to a ticket.
- [ ] **Phase 8, payments.** Lemon Squeezy or Paddle (global) plus Razorpay (India). This is the owner's decision.
- [ ] **Phase 9, content.** More library images, the video library and prompt packs. Check the generator's commercial licence before selling.
- [ ] **Owner to confirm:**
  - plan prices in `src/data/site/pricing.ts`;
  - governing law in `/terms`;
  - the policy numbers (24-month retention, 14-day refunds, liability cap);
  - the AI-provider no-training promise in `/ai-policy`.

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
