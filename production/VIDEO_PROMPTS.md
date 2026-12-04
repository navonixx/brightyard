# Google Flow video prompts — Alderwell Creative

## Status — 2026-12-04 (website checkpoint)

| Sequence | Status | File(s) | Website use |
|---|---|---|---|
| V01 Spark to Orbit-A | Rendered for review (2 variants + 2 earlier takes) | `review/user-video-variants/`, `review/v01-take-*.mp4` | Not used: sharp-A geometry and watermark. The opening is CSS. |
| V02 Portal to gallery | Rendered for review | `review/user-rendered-videos/V02_portal_to_gallery.mp4` | Not used: watermark. Scenes 09–11 use the handoff v2 stills (neon arch, tunnel, gallery hall). |
| V03 Brand board assembly | Rendered for review | `review/user-rendered-videos/V03_brand_board_assembly.mp4` | Not used: watermark. Scenes 13–16 use the v2 stills (elements, swatches, brand kit). |
| **V04** Code to responsive website | **Not rendered** | frames in `flow-frame-pack/frames/V04/` | Scene 25–27 stays live HTML. |
| **V05** Portfolio to the mark | **Not rendered** | frames in `flow-frame-pack/frames/V05/` | Scene 36 stays a still. |

When a clean master (no watermark, exact logo) is approved, it can be placed in its scene with a poster frame, muted inline playback and lazy loading; until then no video is served.

## Shared Flow settings
- Make each sequence 8 seconds, landscape 16:9.
- Use the named first and last image as Flow start/end frames when available.
- One continuous, smooth camera move; no cuts, dialogue, captions, invented UI text, metrics, or testimonials.
- Keep the final supplied brand artwork still for the last 2 seconds. Do not redraw or morph the logo. If Flow adds its own watermark, keep it; do not remove it.

## V01 — Energy spark to Orbit-A (optional replacement for the two supplied variants)
**Use:** `assets/video-frames/V01_start_spark.png` as the start frame. Upload the supplied `profile-1080(2).webp` as the exact end frame.

**Copy-paste prompt:**
> Begin on the single magenta spark in the supplied start frame against a deep midnight background. Let it pulse once, then release a controlled bloom of pink, purple, electric-blue and cyan particles. The particles sweep in one smooth orbital path around the center and reveal the exact supplied Alderwell profile artwork as the final image. Keep the profile artwork flat, crisp and unchanged: do not redraw, reshape, recolor, retype or animate the Orbit-A mark, outer ring or wordmark. Ease the camera to a stop and hold the exact supplied end frame for the last two seconds. No extra text, no cuts, no dialogue.

**Review of your two variants:** `75200216` is the stronger motion reference: the spark-to-logo transition is smoother and the final hold is steadier. `26203f9e` has more visible shape distortion in the middle frames. Both are 640×360, about 8 seconds, and both show a small lower-right watermark; neither is final because its A-shape differs from the supplied profile artwork.

## V02 — Orbit portal to creative gallery
**Use:** supplied profile artwork as the start frame; `assets/video-frames/V02_end_gallery.png` as the end frame.

**Copy-paste prompt:**
> Start on the exact supplied Alderwell profile artwork, perfectly still and undistorted. Let the circular orbit glow gently and widen into a portal around the logo while the logo itself remains unchanged. The camera glides forward through the open center of the portal into a premium dark creative gallery, revealing separate image panels at varied depths with restrained pink, purple and cyan light. Finish on the supplied gallery end frame and hold it still for the final two seconds. One continuous shot, smooth easing, no logo morph, no extra text, no cuts, no dialogue.

## V03 — Brand elements assemble
**Use:** `assets/video-frames/V03_start_elements.png` as the start frame; `assets/video-frames/V03_end_brandboard_concept.png` as the end frame.

**Copy-paste prompt:**
> In a dark studio, bring the separate brand-color and material panels from the supplied start frame into a calm, precise brand board. Let pink, magenta, purple, electric-blue and cyan swatches settle beside abstract typography samples and image panels. Keep all new panel copy blank or unreadable. Where the Alderwell logo appears, use only the exact supplied logo artwork as a locked flat image; do not redraw or distort it. End on the supplied brand-board frame, hold for two seconds. Slow editorial camera drift, no cuts, no dialogue, no invented words.

## V04 — Code becomes a responsive website
**Use:** `assets/video-frames/V04_start_components_alderwell.png` as the start frame; `assets/video-frames/V04_end_website_alderwell.png` as the end frame.

**Copy-paste prompt:**
> Begin with the abstract code components in the supplied start frame. The colored blocks align into one polished browser window with a clear navigation bar, spacious hero, portfolio cards and responsive layouts. The camera pulls back slightly to reveal the supplied Alderwell website concept end frame in a restrained midnight studio. Keep interface copy blank or softly unreadable; do not invent prices, performance numbers, reviews or business claims. Use the exact supplied logo artwork without changing its geometry. One continuous smooth shot, then hold the end frame for two seconds. No cuts or dialogue.

## V05 — Portfolio resolves to the Alderwell mark
**Use:** `assets/video-frames/V05_start_portfolio.png` as the start frame; supplied `profile-1080(2).webp` as the exact end frame.

**Copy-paste prompt:**
> Begin in the supplied portfolio gallery. Let the separate project panels dim and release small pink, purple, blue and cyan points of light. The points travel inward in a measured spiral while the camera eases toward the center. Resolve into the exact supplied Alderwell profile artwork as one unchanged, crisp final image; do not regenerate its A-shaped ribbon, orbit, circle or wordmark. Hold the exact supplied end frame for the last two seconds. One continuous shot, no extra lettering, no cuts, no dialogue.

## V01 review record
The two uploaded V01 variants are preserved in `review/user-video-variants/`. Variant A (`75200216`) is preferred for motion only; both remain review-only because they use alternate A geometry and show a lower-right watermark. A reference-based logo cutout and three scene/monochrome drafts were generated but rejected for exact-logo production because the geometry is not pixel-identical. They remain in `review/logo-attempts/`; none is served by the website.

## User-rendered sequence update — 2026-12-04
- **V02 rendered:** `review/user-rendered-videos/V02_portal_to_gallery.mp4` (8.04s, 640×360, H.264/AAC). The portal-to-gallery visuals match the prompt. Sampled frames show a lower-right star watermark, so this is preserved as a review render, not a clean approved master.
- **V03 rendered:** `review/user-rendered-videos/V03_brand_board_assembly.mp4` (8.04s, 640×360, H.264/AAC). Brand-board assembly and Alderwell palette are visible. Sampled frames show a lower-right star watermark, so this is preserved as a review render, not a clean approved master.
- **Remaining:** V04 (code to responsive website) and V05 (portfolio to Alderwell mark).
- The earlier V01 has two variants and remains review-only due to watermark and logo-fidelity concerns. Sequence count: 3/5 rendered for review; 2/5 unrendered.
