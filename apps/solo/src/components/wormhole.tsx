"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Home's "finish your profile" banner: a starfield with a grid that funnels into a hole, and your photo (ProfileRing) sits
 * in the hole. The hole is wherever [data-hole] is inside the banner, measured, so it follows the ring at any width.
 * Rings are spaced by a constant ratio (each one RATIO times the last), so drifting them one step inward loops without a jump.
 * The funnel opens toward the top left, where the words are. Pauses when hidden or off screen; still for reduced motion.
 */
const R0 = 56; // the hole's edge, just outside the progress ring
const RATIO = 1.34;
const RINGS = 15;
const SPOKES = 30;
const SPEED = 0.16; // ring steps per second

/** a ring at depth u: radius, and its centre drawn back toward the top left as it widens (the funnel's tilt) */
const ring = (u: number, hx: number, hy: number) => {
  const r = R0 * Math.pow(RATIO, u);
  return { r, cx: hx - (r - R0) * 0.46, cy: hy - (r - R0) * 0.1 };
};
const point = (u: number, a: number, hx: number, hy: number) => {
  const { r, cx, cy } = ring(u, hx, hy);
  const t = a + u * 0.07; // a slight twist, so the spokes curve into the hole
  return [cx + r * Math.cos(t), cy + r * 0.88 * Math.sin(t)];
};

// a fixed sky: the same stars every time
const STARS = Array.from({ length: 90 }, (_, i) => {
  const h = (n: number) => { const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); };
  return { x: h(1), y: h(2), r: 0.4 + h(3) * 0.9, o: 0.25 + h(4) * 0.6 };
});

export function Wormhole({ on }: { on: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const rings = useRef<SVGGElement>(null);
  const [geo, setGeo] = useState<{ w: number; h: number; hx: number; hy: number } | null>(null);

  // where the hole is: the centre of [data-hole] in the banner
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const read = () => {
      const hole = el.closest(".stage-banner")?.querySelector("[data-hole]");
      const b = el.getBoundingClientRect();
      if (!hole || !b.width) return;
      const r = hole.getBoundingClientRect();
      setGeo({ w: b.width, h: b.height, hx: r.left + r.width / 2 - b.left, hy: r.top + r.height / 2 - b.top });
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // the drift: every ring slides one step toward the hole, then the loop starts again with each where its neighbour began
  useEffect(() => {
    const g = rings.current;
    if (!g || !geo || !on || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, seen = true, t0 = performance.now();
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { t0 = performance.now() - phase * 1000 / SPEED; tick(); } });
    let phase = 0;
    const els = [...g.children] as SVGEllipseElement[];
    const tick = () => {
      if (!seen) return;
      phase = (((performance.now() - t0) / 1000) * SPEED) % 1;
      els.forEach((e, k) => {
        const u = k + 1 - phase;
        const { r, cx, cy } = ring(u, geo.hx, geo.hy);
        e.setAttribute("cx", cx.toFixed(1)); e.setAttribute("cy", cy.toFixed(1));
        e.setAttribute("rx", r.toFixed(1)); e.setAttribute("ry", (r * 0.88).toFixed(1));
        e.style.opacity = String(Math.min(1, u) * 0.9); // fades in at the hole's lip, so nothing pops
      });
      raf = requestAnimationFrame(tick);
    };
    io.observe(g);
    tick();
    return () => { cancelAnimationFrame(raf); io.disconnect(); seen = false; };
  }, [geo, on]);

  const spokes = geo ? Array.from({ length: SPOKES }, (_, j) => {
    const a = (j / SPOKES) * Math.PI * 2;
    const pts = Array.from({ length: 49 }, (_, i) => point(i / 4, a, geo.hx, geo.hy));
    return "M" + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L");
  }) : [];

  return (
    <div ref={box} className="wh" aria-hidden>
      {geo && (
        <svg width={geo.w} height={geo.h} viewBox={`0 0 ${geo.w} ${geo.h}`}>
          <defs>
            {/* a quiet grid: faint white, a touch brighter near the hole, dimming toward the words */}
            <radialGradient id="wh-fade" gradientUnits="userSpaceOnUse" cx={geo.hx} cy={geo.hy} r={geo.w * 1.1}>
              <stop offset="0" stopColor="#fff" stopOpacity=".26" />
              <stop offset=".45" stopColor="#fff" stopOpacity=".16" />
              <stop offset="1" stopColor="#fff" stopOpacity=".07" />
            </radialGradient>
            <radialGradient id="wh-lip" gradientUnits="userSpaceOnUse" cx={geo.hx} cy={geo.hy} r={R0 + 26}>
              <stop offset=".62" stopColor="#000" />
              <stop offset=".8" stopColor="#000" stopOpacity=".7" />
              <stop offset="1" stopColor="#000" stopOpacity="0" />
            </radialGradient>
          </defs>
          {STARS.map((s, i) => <circle key={i} cx={s.x * geo.w} cy={s.y * geo.h} r={s.r} fill="#fff" opacity={s.o} />)}
          <g fill="none" stroke="url(#wh-fade)" strokeWidth=".75">
            {spokes.map((d, i) => <path key={i} d={d} />)}
            <g ref={rings}>
              {Array.from({ length: RINGS }, (_, k) => {
                const { r, cx, cy } = ring(k + 1, geo.hx, geo.hy);
                return <ellipse key={k} cx={cx} cy={cy} rx={r} ry={r * 0.88} />;
              })}
            </g>
          </g>
          {/* the hole: black, its edge fading into the grid, no glow */}
          <circle cx={geo.hx} cy={geo.hy} r={R0 + 26} fill="url(#wh-lip)" />
        </svg>
      )}
    </div>
  );
}
