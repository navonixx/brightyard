# Test results

## Site accounts — 2026-12-07

- **Full e2e run:** 266 passed, 1 failed, 5 skipped. The failure was a Firefox browser crash ("Failed to connect WebRenderBridgeChild") on `/terms`, not a page error.
- **After the final changes** (AI photo & video copy, cart only after login): the affected tests were re-run, 88 of 88 passed.
- **New `tests/e2e/accounts.spec.ts`:**
  - sign-up, the dashboard, logout and login;
  - validation and duplicate emails;
  - saving while signed out goes to login and back, and favourites show in the dashboard;
  - rename, then delete the account;
  - account and admin pages are protected;
  - with a signed-in visitor, the cart works and checkout stays disabled;
  - the admin can find, suspend and delete a user. This test is skipped on WebKit, because the production admin cookie is HTTPS-only.
- **Isolation:** the test server is started with an empty `DATABASE_URL` and empty Telegram and Gmail settings, so it uses the local embedded database and sends nothing.

## Agency rebuild — 2026-12-07

| Check | Result |
|---|---|
| `npx tsc --noEmit` | **Pass.** |
| `eslint` on every changed site file | **Pass.** |
| `npm run build` | **Pass.** 37 public routes, including 6 service pages, 6 library and pricing pages, support and 6 policies. |
| `npm run test:e2e`, final run | **238 passed, 2 failed,** 4 skipped by design. |
| The 2 failures, re-run on their own | **6 of 6 passed.** |
| Visual check of the homepage, 1440 and 390, section by section | **Pass.** |
| Visual check of 12 inner pages at 1440 | **Pass.** No overflow, no page errors. |

- **The 2 failures** were both Firefox "Test timeout of 60000ms exceeded while setting up page" on `/videos` and `/work/northvale`. The browser context did not open under load, so the page code never ran. This is the same flake seen at checkpoint v3.
- **New tests:**
  - every section on the homepage is present and links to its page;
  - the live-build brand buttons switch the site, and typing completes;
  - the library tabs work with the keyboard;
  - with reduced motion there is no intro and the live build shows complete;
  - every new route loads, has one h1, and causes no errors or overflow.
- **Fixed during testing:** in WebKit on Windows the live build typed too slowly because of coarse timers. Typing speed now follows elapsed time, so a build takes about 5 s in every engine.

## Checkpoint v3 — 2026-12-04 (handoff v2 integrated and hero redesigned)

| Check | Result |
|---|---|
| `npm run typecheck` | **Pass.** |
| `npm run lint` | **Pass.** 0 errors, 1 warning, the pre-existing admin warning in `chip-picker.tsx`. |
| `npm run assets:check` | **Pass.** 78 approved assets present; 22 blocked and 25 review-only files kept out of `/public`. |
| `npm run build` | **Pass.** |
| `npm run test:e2e`, run 1 | **164 passed, 0 failed,** 4 skipped by design. |
| `npm run test:e2e`, final run, after the loading-state fix | **163 passed, 1 failed,** 4 skipped. |
| Responsive sweep: 16 routes × 9 widths, 320–1920 px | **Pass.** No overflow and no page errors. |
| Hidden-overflow sweep: 16 routes at 320, 375, 768 and 1440 px | **Pass.** |
| Client-side navigation from `/work` to `/` | **Pass.** The scroll-scene layout is applied: `html.aw-live`, sticky stages. |
| Cold-server layout shift: `/work`, `/`, `/work` on a freshly started server, measured twice | **Pass** after the fix. Before it, `/work` scored CLS 0.609. |

- **The final-run failure** was in Firefox: `/demo/northvale` hit "Test timeout of 60000ms exceeded while setting up page", meaning the browser context did not open under load and the page never ran. That test passed 3 out of 3 times when re-run on its own, and it passed in run 1.
- **New hero states, visually checked:** desktop 1440, the scroll-out at two points, phone 390, tablet 768, the intro playing, and reduced motion.

---

# Earlier results (first website build)

Final run on 2026-12-04, against the production build (`next start`), branch `site-cinematic`. Every result below was actually executed.

## Static checks

| Check | Command | Result |
|---|---|---|
| Type check | `npm run typecheck` | **Pass.** No errors. |
| Lint | `npm run lint` | **Pass.** 0 errors, 1 warning. The warning is pre-existing, in the admin file `src/components/admin/lead-engine/chip-picker.tsx`. |
| Production build | `npm run build` | **Pass.** Homepage, `/services`, `/privacy`, `/terms` and all 16 `/work` and `/demo` concept pages are prerendered. `/work`, `/shop` and `/contact` are partial prerenders: a static shell plus URL-dependent content. |
| Asset validation | `npm run assets:check` | **Pass.** 45 approved assets present; 22 blocked and 16 review-only files kept out of `/public`. |

## Browser tests — `npm run test:e2e` (`tests/e2e/site.spec.ts`)

| Project | Passed | Failed | Skipped |
|---|---|---|---|
| Chromium (desktop) | 41 | 0 | 1 |
| Mobile (Pixel 7, Chromium) | 42 | 0 | 0 |
| Firefox (desktop) | 41 | 0 | 1 |
| WebKit (desktop Safari) | 40 | 0 | 2 |
| **Total** | **164** | **0** | **4** |

**Skipped tests are skipped by design:**

- The mobile-menu test runs only on the mobile project, so it is skipped on the 3 desktop projects.
- The skip-link keyboard test is skipped on WebKit, because Safari does not move Tab focus to links by default.

**Coverage**

- **All 23 routes.** Each returns 200, has exactly one `<h1>`, has no console errors and no horizontal overflow, and nothing visible extends past the viewport outside a scroll container.
- **404s.** Unknown `/work` and `/demo` slugs and unknown paths return a real 404 status with the branded page.
- **Links.** Every internal link on the main pages resolves, more than 20 unique links. Every in-page anchor points at an existing id.
- **Homepage.**
  - The hero CTAs work while the intro is playing.
  - The intro can be skipped and does not replay in the session.
  - All 9 chapters and their scene labels are present.
  - The responsive preview changes width.
- **Reduced motion.** No intro overlay; the journey stays static; the content is visible.
- **Navigation.** The mobile menu opens, navigates and closes. The skip link moves focus to the main content.
- **Portfolio.**
  - The industry filter narrows the grid, and the filtered view is shareable by URL.
  - Lightbox: keyboard navigation, Escape closes, focus returns to the opener.
  - Next-project navigation works, and the concept-project disclaimer is shown.
  - Drawn artwork appears for brands without approved photos, with no broken images.
- **Demos.** All 8 are labelled as concept demos with a visible case-study link. No fake success messages appear.
- **Shop.** Category filter, product dialog, adding to the cart, quantity change and total, and disabled checkout.
- **Contact.**
  - Client-side validation with `aria-invalid`, linked error messages and focus moved to the first invalid field.
  - No success message on invalid input.
  - The form is prefilled when opened from a case study.
- **SEO.** Six unique titles, meta descriptions, `sitemap.xml`, and `robots.txt` disallowing `/admin`.

## Responsive sweep (session scratchpad scripts `tools/sweep.cjs` and `tools/hidden-overflow.cjs`)

- **Scope.** 16 routes (all public pages and all 8 demos) at 320, 375, 390, 412, 430, 768, 1024, 1440 and 1920 px.
- **Result.** No document overflow, no page errors, and no element pushed off-screen outside a scroll container.

## Interaction tests run by the demo builders

Each pair of demos was driven with its own Playwright script. Details are in each builder's report, summarised in `QA_REPORT.md`:

- **Filters and sorts** narrow the results.
- **Size selection is required** before Add to bag.
- **Bags and drawers** update totals.
- **Tabs** use roving tabindex.
- **Lightboxes and galleries** work with the keyboard.
- **The interval timer** runs, pauses and resets.
- **Every demo form** validates, then shows "concept demo — nothing was sent".

## Defects found by testing and fixed

1. **404 status.** Unknown `/work` and `/demo` slugs returned 200 on the first request. Fixed in the proxy.
2. **Default 404 page.** Unmatched URLs showed Next's default 404 page. A branded root `not-found` was added.
3. **Westhaven overflow.** The Westhaven demo overflowed by 16 px at 412 px wide.
4. **Hidden demo-bar link.** The demo bar hid the case-study link on phones.
5. **Intro flag not saved.** The flag was not stored when the page was reloaded before hydration. The inline script now sets it.
6. **Filter clicks lost in WebKit.** On WebKit, filter clicks during hydration were lost. Filters are now links, and the URL is read on the server.
7. **Journey text off-screen on phones.** The journey text was centred off-screen on phones, because the gallery row widened the grid column.
8. **Footer email overflow.** The footer email overflowed its column on phones.
9. **Missing shared styles.** The process and closing styles were missing on inner pages.
10. **Shop layout shift.** `/shop` had a CLS of 0.15–0.26; it is now 0.

## Not tested

- Real screen readers (NVDA, VoiceOver). Accessibility was checked through roles, labels, focus and keyboard tests only.
- Real phones and tablets. Device emulation only.
- Live email delivery of enquiries: Gmail credentials are not configured. The database save path is covered by the server code, but no real enquiry was submitted, to avoid writing test data to the live database.
