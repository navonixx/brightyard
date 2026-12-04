# Design system
Original Orbit-A: use supplied brand references, never redraw. Exact transparent symbol still pending.
Tokens: pink #F479F8; magenta #E52BFF; purple #7400EF; blue #1645FF; cyan #00D9FF; background #080619; text #F8F7FF; muted #B9B5CC.
Typography: proposed Space Grotesk headings, Inter body, system fallback; self-host only licensed files. H1 clamp(2.5rem,7vw,6rem); body 1rem–1.125rem.
Spacing 4/8/16/24/32/48/64/96px; radius 12/20px; max width 1440px; gutters 20px mobile / 64px desktop.
Buttons: solid high-contrast purple or white, 44px minimum target; focus ring cyan; avoid gradients behind small text.
Motion: GSAP scoped cleanup, transform/opacity only by default; no scroll hijack. Reduced motion disables parallax, pinning, autoplay.
Performance targets: LCP <=2.5s, CLS <=0.1, INP <=200ms measured on deployed site; initial JS target <200KB compressed, no eager video.
