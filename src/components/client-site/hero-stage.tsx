"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { pictureSvg, VIEW, worldSvg, type SceneOptions } from "./scene";

export type Effect = "dusk" | "shatter" | "torch" | "ripple" | "calm";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** Loads an SVG picture so it can be drawn on a canvas. */
function loadSvg(svg: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

/** Same framing rules as the CSS that places the scene, so canvas and SVG line up exactly. */
function sceneBox(stage: HTMLElement) {
  const el = stage.querySelector<HTMLElement>(".cs-world");
  const s = stage.getBoundingClientRect();
  const r = (el ?? stage).getBoundingClientRect();
  return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height };
}

/** Where the 1600×900 drawing lands inside a box when it covers it, anchored bottom centre. */
function cover(box: { x: number; y: number; w: number; h: number }) {
  const k = Math.max(box.w / VIEW.w, box.h / VIEW.h);
  return { x: box.x + (box.w - VIEW.w * k) / 2, y: box.y + box.h - VIEW.h * k, w: VIEW.w * k, h: VIEW.h * k };
}

type Painter = { draw: (p: number, t: number) => void; resize: () => void; point?: (x: number, y: number) => void; busy?: () => boolean };

// ── shatter: the old place breaks like glass and the new one is behind it ──

async function makeShatter(canvas: HTMLCanvasElement, stage: HTMLElement, scene: SceneOptions): Promise<Painter> {
  const img = await loadSvg(worldSvg({ ...scene, worn: true }));
  const ctx = canvas.getContext("2d")!;
  let W = 0;
  let H = 0;
  let shot: HTMLCanvasElement | null = null;
  type Tri = { pts: [number, number][]; cx: number; cy: number; delay: number; vx: number; vy: number; spin: number };
  let tris: Tri[] = [];

  const resize = () => {
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    W = stage.clientWidth;
    H = stage.clientHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // The old picture, once: a full sky, then the drawing exactly where the new one stands.
    shot = document.createElement("canvas");
    shot.width = canvas.width;
    shot.height = canvas.height;
    const c = shot.getContext("2d")!;
    c.scale(dpr, dpr);
    const sky = c.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#aeb6ba");
    sky.addColorStop(0.75, "#d2d3cc");
    c.fillStyle = sky;
    c.fillRect(0, 0, W, H);
    const d = cover(sceneBox(stage));
    c.drawImage(img, d.x, d.y, d.w, d.h);

    // Jittered grid, each cell cut into two triangles. Bigger shards on small screens.
    const cols = W < 700 ? 6 : 11;
    const rows = W < 700 ? 9 : 7;
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const grid: [number, number][][] = [];
    for (let j = 0; j <= rows; j++) {
      grid.push([]);
      for (let i = 0; i <= cols; i++) {
        const edgeX = i === 0 || i === cols;
        const edgeY = j === 0 || j === rows;
        grid[j].push([(i / cols) * W + (edgeX ? 0 : (rnd() - 0.5) * (W / cols) * 0.8), (j / rows) * H + (edgeY ? 0 : (rnd() - 0.5) * (H / rows) * 0.8)]);
      }
    }
    const ox = W * (W < 700 ? 0.5 : 0.68);
    const oy = H * 0.62;
    const far = Math.hypot(Math.max(ox, W - ox), Math.max(oy, H - oy));
    tris = [];
    const push = (pts: [number, number][]) => {
      const cx = (pts[0][0] + pts[1][0] + pts[2][0]) / 3;
      const cy = (pts[0][1] + pts[1][1] + pts[2][1]) / 3;
      const dist = Math.hypot(cx - ox, cy - oy) / far;
      const ang = Math.atan2(cy - oy, cx - ox);
      tris.push({ pts, cx, cy, delay: dist * 0.5 + rnd() * 0.07, vx: Math.cos(ang) * (0.25 + rnd() * 0.5), vy: Math.sin(ang) * 0.3, spin: (rnd() - 0.5) * 3.4 });
    };
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const [a, b, c2, d2] = [grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]];
        if (rnd() > 0.5) {
          push([a, b, c2]);
          push([a, c2, d2]);
        } else {
          push([a, b, d2]);
          push([b, c2, d2]);
        }
      }
  };

  const draw = (p: number) => {
    ctx.clearRect(0, 0, W, H);
    const q = clamp((p - 0.06) / 0.62);
    if (!shot || q >= 1) return;
    if (p < 0.012) {
      ctx.drawImage(shot, 0, 0, W, H);
      return;
    }
    const crack = clamp(p / 0.06);
    for (const t of tris) {
      const k = clamp((q - t.delay) / 0.43);
      if (k >= 1) continue;
      const e = k * k;
      ctx.save();
      ctx.globalAlpha = 1 - clamp((k - 0.72) / 0.28);
      ctx.translate(t.cx + t.vx * e * W * 0.55, t.cy + (t.vy * k * 0.4 + e * 1.05) * H * 0.8);
      ctx.rotate(t.spin * e);
      ctx.scale(1 - 0.35 * e, (1 - 0.35 * e) * Math.max(0.25, Math.cos(t.spin * e * 0.9)));
      ctx.translate(-t.cx, -t.cy);
      ctx.beginPath();
      ctx.moveTo(...t.pts[0]);
      ctx.lineTo(...t.pts[1]);
      ctx.lineTo(...t.pts[2]);
      ctx.closePath();
      ctx.save();
      ctx.clip();
      ctx.drawImage(shot, 0, 0, W, H);
      if (k > 0) {
        ctx.fillStyle = `rgba(255,255,255,${0.28 * Math.sin(k * Math.PI)})`;
        ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = `rgba(255,255,255,${0.75 * crack})`;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }
  };
  resize();
  return { draw, resize };
}

// ── ripple: the scene reflected in water that moves when you touch it ──

async function makeRipple(canvas: HTMLCanvasElement, stage: HTMLElement, scene: SceneOptions): Promise<Painter> {
  const img = await loadSvg(pictureSvg(scene));
  const ctx = canvas.getContext("2d")!;
  let W = 0;
  let H = 0;
  let mirror: HTMLCanvasElement | null = null;
  let drops: { x: number; y: number; t: number }[] = [];

  const resize = () => {
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    const r = canvas.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width));
    H = Math.max(1, Math.round(r.height));
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    mirror = document.createElement("canvas");
    mirror.width = W;
    mirror.height = H;
    const c = mirror.getContext("2d")!;
    const d = cover(sceneBox(stage));
    // Flip the picture around the water line, squeezed a little like a real reflection.
    c.save();
    c.scale(1, -1);
    const k = 0.62;
    const groundY = d.h * 0.955 * k;
    c.drawImage(img, d.x, -groundY, d.w, d.h * k);
    c.restore();
    const tint = c.createLinearGradient(0, 0, 0, H);
    tint.addColorStop(0, "rgba(26,94,128,.34)");
    tint.addColorStop(1, "rgba(8,48,78,.86)");
    c.fillStyle = tint;
    c.fillRect(0, 0, W, H);
  };

  const draw = (_: number, t: number) => {
    if (!mirror) return;
    ctx.clearRect(0, 0, W, H);
    drops = drops.filter((d) => t - d.t < 2.4);
    const row = 2;
    for (let y = 0; y < H; y += row) {
      const depth = y / H;
      let dx = Math.sin(y * 0.16 + t * 1.7) * (1.2 + depth * 7) + Math.sin(y * 0.047 - t * 1.1) * (1 + depth * 5);
      for (const d of drops) {
        const age = t - d.t;
        const ring = Math.abs(Math.abs(y - d.y) - age * 70);
        if (ring < 26) dx += Math.sin(ring * 0.5) * 9 * (1 - age / 2.4) * (1 - ring / 26);
      }
      ctx.drawImage(mirror, 0, y, W, row, dx, y, W, row + 0.6);
    }
    // Light on the water.
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 16; i++) {
      const y = H * (0.08 + (i / 16) * 0.9);
      const x = ((i * 0.618 + t * 0.012 * (i % 2 ? 1 : -1)) % 1 + 1) % 1;
      ctx.strokeStyle = `rgba(255,255,255,${0.1 + 0.12 * Math.abs(Math.sin(t + i))})`;
      ctx.beginPath();
      ctx.moveTo(x * W, y);
      ctx.lineTo(x * W + 26 + i * 4, y);
      ctx.stroke();
    }
    for (const d of drops) {
      const age = t - d.t;
      for (const [k, w] of [[1, 2], [0.62, 1.4], [0.3, 1]] as const) {
        const r = age * 130 * k;
        ctx.strokeStyle = `rgba(255,255,255,${0.55 * (1 - age / 2.4)})`;
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.ellipse(d.x, d.y, r, r * 0.34, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  };

  let last = 0;
  const point = (clientX: number, clientY: number) => {
    const r = canvas.getBoundingClientRect();
    const x = clientX - r.left;
    const y = clientY - r.top;
    const now = performance.now() / 1000;
    if (x < 0 || x > W || y < 0 || y > H || now - last < 0.16) return;
    last = now;
    drops.push({ x, y, t: now });
    if (drops.length > 10) drops.shift();
  };
  resize();
  return { draw, resize, point, busy: () => true };
}

/**
 * The opening of a client's site: a tall section whose inside stays pinned while you scroll, with
 * `--p` running 0 → 1. With reduced motion, or before scripts load, it is a still daytime picture.
 */
export function HeroStage({ effect, scene, world, lights, children }: { effect: Effect; scene: SceneOptions; world: string; lights: string; children: ReactNode }) {
  const tall = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [lit, setLit] = useState(false);
  const touched = useRef(false);

  useEffect(() => {
    const el = tall.current;
    const box = stage.current;
    if (!el || !box || effect === "calm") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.dataset.still = "";
      return;
    }
    let alive = true;
    let painter: Painter | null = null;
    let raf = 0;
    let visible = true;
    let p = -1;

    const progress = () => {
      const run = el.offsetHeight - box.offsetHeight;
      return run > 0 ? clamp((box.getBoundingClientRect().top - el.getBoundingClientRect().top) / run) : 0;
    };
    const frame = () => {
      raf = 0;
      if (!alive || !visible) return;
      const now = progress();
      if (now !== p) {
        p = now;
        box.style.setProperty("--p", p.toFixed(4));
        if (effect === "torch") setLit((was) => (touched.current ? was : p > 0.3));
        if (effect === "shatter") box.dataset.after = p > 0.3 ? "yes" : "no";
        painter?.draw(p, performance.now() / 1000);
      } else if (painter?.busy?.()) painter.draw(p, performance.now() / 1000);
      if (painter?.busy?.()) raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const resized = () => {
      painter?.resize();
      p = -1;
      wake();
    };
    const pointer = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      if (effect === "torch") {
        box.dataset.led = "";
        box.style.setProperty("--mx", `${e.clientX - r.left}px`);
        box.style.setProperty("--my", `${e.clientY - r.top}px`);
      }
      painter?.point?.(e.clientX, e.clientY);
    };

    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) wake();
    });
    seen.observe(el);
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", resized);
    box.addEventListener("pointermove", pointer);
    box.addEventListener("pointerdown", pointer);
    wake();

    const c = canvas.current;
    if (c && (effect === "shatter" || effect === "ripple")) {
      (effect === "shatter" ? makeShatter(c, box, scene) : makeRipple(c, box, scene))
        .then((made) => {
          if (!alive) return;
          painter = made;
          p = -1;
          box.dataset.ready = "";
          wake();
        })
        .catch(() => {});
    }
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      seen.disconnect();
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", resized);
      box.removeEventListener("pointermove", pointer);
      box.removeEventListener("pointerdown", pointer);
    };
    // The scene is fixed for the life of the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effect]);

  return (
    <section ref={tall} className={`cs-hero cs-hero-${effect} cs-scene-${scene.kind}`}>
      <div ref={stage} className="cs-stage" data-lit={lit ? "yes" : "no"} style={{ "--p": 0 } as CSSProperties}>
        <div className="cs-sky" aria-hidden="true">
          <i className="cs-sky-day" />
          <i className="cs-sky-dusk" />
          <i className="cs-sky-night" />
          <i className="cs-sun" />
          <i className="cs-cloud cs-cloud-a" />
          <i className="cs-cloud cs-cloud-b" />
        </div>
        {/* Built from escaped text on our side: see scene.ts */}
        <div className="cs-world" aria-hidden="true" dangerouslySetInnerHTML={{ __html: world }} />
        <div className="cs-shade" aria-hidden="true" />
        <div className="cs-sky cs-sky-late" aria-hidden="true">
          <i className="cs-stars" />
          <i className="cs-moon" />
        </div>
        <div className="cs-world cs-lights" aria-hidden="true" dangerouslySetInnerHTML={{ __html: lights }} />
        {effect === "ripple" ? <div className="cs-pool" aria-hidden="true"><canvas ref={canvas} /></div> : null}
        {effect === "shatter" ? <canvas ref={canvas} className="cs-glass" aria-hidden="true" /> : null}
        {effect === "torch" ? <div className="cs-torch" aria-hidden="true" /> : null}
        <div className="cs-hero-copy">{children}</div>
        {effect === "torch" ? (
          <button
            type="button"
            className="cs-switch"
            aria-pressed={lit}
            onClick={() => {
              touched.current = true;
              setLit((v) => !v);
            }}
          >
            <span className="cs-switch-knob" aria-hidden="true" />
            {lit ? "Lights on" : "Turn on the lights"}
          </button>
        ) : null}
        {effect === "shatter" ? (
          <p className="cs-before-after" aria-hidden="true">
            <span>Before</span>
            <span>After</span>
          </p>
        ) : null}
      </div>
    </section>
  );
}
