# Performance report

**Status:** these are lab measurements only. Field data (real users, the deployed site) does not exist yet because the site has not been deployed.

## Checkpoint v3 — 2026-12-04 (new hero, handoff v2 images)

Final build, measured right after a cold server start, same method as below.

| Profile | Route | LCP | CLS | Interaction | Initial JS | Initial total | Total after full scroll |
|---|---|---|---|---|---|---|---|
| Desktop | `/` | 1,108 ms | 0.001 | 28 ms | 232 KB | 839 KB | 2,553 KB |
| Desktop | `/work` | 616 ms | 0 | 8 ms | 232 KB | 851 KB | 858 KB |
| Desktop | `/work/velmora-skin` | 268 ms | 0 | 11 ms | 305 KB | 829 KB | 1,030 KB |
| Desktop | `/shop` | 312 ms | 0 | 14 ms | 230 KB | 495 KB | 558 KB |
| Desktop | `/contact` | 192 ms | 0 | 1 ms | 218 KB | 448 KB | 508 KB |
| Desktop | `/demo/velmora-skin` | 260 ms | 0 | 1 ms | 235 KB | 713 KB | 772 KB |
| Desktop | `/demo/clarityos` | 248 ms | 0 | 1 ms | 235 KB | 425 KB | 425 KB |
| Mobile 4G | `/` | 2,000 ms | 0 | 12 ms | 225 KB | 875 KB | 1,606 KB |
| Mobile 4G | `/work` | 1,324 ms | 0 | 4 ms | 227 KB | 809 KB | 1,061 KB |
| Mobile 4G | `/work/velmora-skin` | 1,216 ms | 0 | 9 ms | 300 KB | 649 KB | 1,157 KB |
| Mobile 4G | `/shop` | 1,440 ms | 0 | 15 ms | 221 KB | 455 KB | 482 KB |
| Mobile 4G | `/contact` | 888 ms | 0 | 4 ms | 206 KB | 437 KB | 456 KB |
| Mobile 4G | `/demo/velmora-skin` | 1,012 ms | 0 | 3 ms | 235 KB | 513 KB | 834 KB |
| Mobile 4G | `/demo/clarityos` | 924 ms | 0 | 3 ms | 235 KB | 425 KB | 425 KB |

**Changes since the first build**

- **Homepage weight.** Its initial transfer grew from about 760 to 840 KB on desktop and from 586 to 875 KB on mobile. The cause is the hero: the energy-horizon layer plus eight small orbit cards.
- **Homepage LCP.** Still inside target: 1.1 s desktop, 2.0 s mobile 4G.
- **Initial JS.** Unchanged at about 218–305 KB, still above the 200 KB target.

**Two layout-shift risks found and fixed**

1. **Scroll scenes.** Their sticky layout was applied only once GSAP had loaded, so a visitor who scrolled early saw the page jump by up to 2.4 viewports. It is now reserved before first paint.
2. **Route loading state on a cold server.** The loading state was short, so the footer was in view and then pushed down: CLS 0.609 on the first request to `/work` and `/`. It now fills the viewport.

## How it was measured

- **Server:** production build (`npm run build && next start`) on the development machine (Windows 11), local server, cache disabled.
- **Browser:** Chromium 159 through Playwright with CDP throttling.
- **Profiles:**
  - **Desktop:** 1440×900, no throttling.
  - **Mobile 4G:** 390×844 at DPR 3, 150 ms latency, 9 Mbit/s down, CPU slowed 4×.
- **What each number means:**
  - **LCP:** largest-contentful-paint, read before any scrolling.
  - **CLS:** cumulative layout shift, accumulated while scrolling through the whole page.
  - **Interaction:** time from a pointer event to the next painted frame. This is a proxy for INP, not INP itself.
  - **JS:** compressed bytes transferred before scrolling.
- **Script:** session scratchpad `tools/perf.cjs`.

## Results (final build, 2026-12-04)

| Profile | Route | LCP | CLS | Interaction | Initial JS | Initial total | Total after full scroll |
|---|---|---|---|---|---|---|---|
| Desktop | `/` | 572 ms | 0.001 | 12 ms | 231 KB | 760 KB | 1,975 KB |
| Desktop | `/work` | 312 ms | 0 | 9 ms | 237 KB | 791 KB | 797 KB |
| Desktop | `/work/velmora-skin` | 268 ms | 0 | 7 ms | 314 KB | 837 KB | 1,038 KB |
| Desktop | `/shop` | 276 ms | 0 | 11 ms | 231 KB | 494 KB | 562 KB |
| Desktop | `/contact` | 184 ms | 0 | 2 ms | 219 KB | 447 KB | 512 KB |
| Desktop | `/demo/velmora-skin` | 228 ms | 0 | 3 ms | 236 KB | 713 KB | 773 KB |
| Desktop | `/demo/clarityos` | 288 ms | 0 | 2 ms | 236 KB | 425 KB | 425 KB |
| Mobile 4G | `/` | 2,140 ms | 0 | 4 ms | 226 KB | 586 KB | 1,372 KB |
| Mobile 4G | `/work` | 1,880 ms | 0 | 9 ms | 233 KB | 815 KB | 985 KB |
| Mobile 4G | `/work/velmora-skin` | 1,320 ms | 0 | 3 ms | 309 KB | 657 KB | 1,183 KB |
| Mobile 4G | `/shop` | 1,368 ms | 0 | 12 ms | 217 KB | 450 KB | 477 KB |
| Mobile 4G | `/contact` | 828 ms | 0 | 3 ms | 202 KB | 432 KB | 452 KB |
| Mobile 4G | `/demo/velmora-skin` | 1,016 ms | 0 | 4 ms | 236 KB | 513 KB | 834 KB |
| Mobile 4G | `/demo/clarityos` | 1,004 ms | 0 | 4 ms | 236 KB | 425 KB | 425 KB |

## Against the targets

| Target | Result |
|---|---|
| LCP ≤ 2.5 s | **Met in the lab.** Worst case is 2.14 s, on the homepage with mobile 4G. |
| CLS ≤ 0.1 | **Met.** The maximum is 0.001. |
| INP ≤ 200 ms | **Not measured directly.** The interaction proxy is ≤ 17 ms in every run, but real INP needs field data. |
| Initial JS < 200 KB compressed | **Not met.** It is 202–314 KB. Most of it is the Next.js and React runtime shared by every page, including the admin. GSAP is not included: it loads only after hydration. The case-study page is heaviest (314 KB) because of the gallery and lightbox. |

## What was done for performance

- **Static rendering.** The homepage and most pages are prerendered static HTML.
  - `/work` and `/shop` read their filter from the URL on the server, so the HTML already has the right selection and nothing swaps during hydration.
- **Images.** Every image is a pre-built responsive WebP (480/800/1200/full) with width and height reserved.
  - Only the hero image is high priority; everything else is lazy.
  - The shop covers are pure CSS.
- **Motion.**
  - GSAP and ScrollTrigger are dynamically imported after hydration.
  - Animations use transform and opacity only.
  - Scroll scrubbing runs only on screens at least 900 px wide.
  - The intro is CSS only.
- **No video and no WebGL.**
- **Fixed during measurement.**
  - `/shop` CLS was 0.15–0.26 because the product grid appeared after hydration.
  - It now prerenders the full grid as the loading state and reads the filter on the server.

## Next steps

- Measure field LCP and INP after deploy (Vercel Speed Insights or PageSpeed Insights) and add them here.
- To reach < 200 KB initial JS:
  - audit shared client components (lucide icons in the header, the cart store);
  - consider moving the cart drawer behind a dynamic import.
