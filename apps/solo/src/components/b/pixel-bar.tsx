"use client";

import { useEffect, useRef } from "react";

/**
 * A progress bar whose fill IS pixels, like an LED meter, in a green scale. Unlit cells sit faintly in the track; on mount the cells light
 * up column by column from the left until the value is reached, then the cells at the leading edge keep flickering on
 * and off, so the bar reads as live and still filling. Drawn on a canvas (crisp at any pixel density), paused when off
 * screen, and still with reduced motion.
 */
const CELL = 3, GAP = 1, PITCH = CELL + GAP, ROWS = 4;

export function PixelBar({ value, label }: { value: number; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const light = document.documentElement.dataset.mode === "light";
    let w = 0, cols = 0, raf = 0, visible = true, start = 0;
    let seed: number[] = []; // a fixed brightness and pulse phase per cell, so the fill has a little grain

    const size = () => {
      const dpr = window.devicePixelRatio || 1;
      w = cv.clientWidth;
      cols = Math.floor((w + GAP) / PITCH);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round((ROWS * PITCH - GAP) * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed = Array.from({ length: cols * ROWS }, () => Math.random());
    };

    // one green, shaded from deep to light (the app's lime at the top): t = 0 is the darker shade, t = 1 the lighter
    const gold = (t: number) => `rgb(${Math.round(34 + 150 * t)},${Math.round(112 + 143 * t)},${Math.round(36 + 70 * t)})`;

    const draw = (now: number) => {
      const target = Math.max(0, Math.min(1, value)) * cols;
      const k = still ? 1 : Math.min(1, (now - start) / 1300);
      const eased = 1 - Math.pow(1 - k, 3);
      const edge = target * eased;
      ctx.clearRect(0, 0, w, ROWS * PITCH);
      // the travelling hash: the same pattern shifts one column right every ~110ms, so the soft edge moves forward
      const hash = (r: number, k: number) => { const v = Math.sin(r * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
      const step = Math.floor(now / 110);
      const FEATHER = 3; // columns either side of the edge that come and go
      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < ROWS; r++) {
          const x = c * PITCH, y = r * PITCH;
          const sd = seed[c * ROWS + r] ?? 0.5;
          let on = c < edge;
          if (!still && Math.abs(c - edge) <= FEATHER) {
            const p = Math.max(0, Math.min(1, (edge + FEATHER - c) / (FEATHER * 2))); // 1 inside, 0 beyond
            on = hash(r, c - step) < p;
          }
          if (on) {
            // first 70% of the fill: a steady darker green. The last 30% wakes up gradually toward the edge,
            // shimmering between the darker and lighter shade, quickest at the front
            const pos = edge > 0 ? Math.min(1, c / edge) : 1;
            const f = still ? 0 : Math.max(0, Math.min(1, (pos - 0.7) / 0.3));
            let t = 0.12 + 0.08 * sd;
            if (f > 0) {
              const wave = 0.5 + 0.5 * Math.sin(now / (650 - 300 * f) + sd * Math.PI * 2);
              t += f * (0.3 + 0.55 * wave);
            }
            ctx.fillStyle = gold(Math.min(1, t));
          } else ctx.fillStyle = light ? "rgba(0,0,0,.1)" : "rgba(255,255,255,.1)";
          ctx.fillRect(x, y, CELL, CELL);
        }
      }
      if (!still && visible) raf = requestAnimationFrame(draw);
    };

    size();
    const ro = new ResizeObserver(() => { size(); if (still) draw(performance.now()); });
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      visible = !!e?.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(draw);
    });
    io.observe(cv);
    start = performance.now();
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, [value]);

  return (
    <canvas ref={ref} className="b-pixel-bar" role="progressbar" aria-label={label}
      aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value * 100)} />
  );
}
