"use client";

import { useEffect, useRef, type CSSProperties } from "react";

/**
 * Payout stage: a perspective grid tunnel with the payout card at its far end. Drawn in the card's own units
 * (164 × 100, its 1.64 ratio) and allowed to spill past it, so the vanishing point is always the card's centre at any
 * width. About 70 lines. The rings drift slowly away from you, each one taking the place of the next, so the loop never jumps;
 * the rails stay put, as they would in a real tunnel. Lines fade toward the card, so it reads as depth. Pauses when
 * scrolled out of view, and holds still for reduced motion.
 */
const W = 164, H = 100, CX = W / 2, CY = H / 2, R = 12;
// rings at even steps of depth: scale = 1 / z, so they crowd near the card and open up toward you
const DZ = 0.055;
const RINGS = Array.from({ length: 17 }, (_, i) => 1 / (1 - (i + 1) * DZ));
/** one step of the drift: ring k recedes to where ring k-1 was. Five exact points on the way, so it keeps true perspective */
const steps = (i: number) => Object.fromEntries([0, 1, 2, 3, 4].map((j) => [`--s${j}`, 1 / (1 - (i + 1) * DZ + (j / 4) * DZ)]));
// rails: from points around the card's edge straight out past the screen
const RAILS = [
  ...Array.from({ length: 17 }, (_, i) => [i * (W / 16), 0]),
  ...Array.from({ length: 17 }, (_, i) => [i * (W / 16), H]),
  ...Array.from({ length: 9 }, (_, i) => [0, (i + 1) * (H / 10)]),
  ...Array.from({ length: 9 }, (_, i) => [W, (i + 1) * (H / 10)]),
];
const FAR = 14;

export function CardTunnel() {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => el.toggleAttribute("data-off", !e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <svg ref={ref} className="pc-tunnel" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden>
      <defs>
        <radialGradient id="pc-tunnel-fade" gradientUnits="userSpaceOnUse" cx={CX} cy={CY} r={260} gradientTransform={`translate(${CX} ${CY}) scale(1 ${H / W}) translate(${-CX} ${-CY})`}>
          <stop offset=".3" stopColor="#fff" stopOpacity=".12" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".6" />
          <stop offset="1" stopColor="#fff" stopOpacity="1" />
        </radialGradient>
        <mask id="pc-tunnel-mask" maskUnits="userSpaceOnUse" x={-1200} y={-1200} width={2600} height={2500}>
          <rect x={-1200} y={-1200} width={2600} height={2500} fill="url(#pc-tunnel-fade)" />
        </mask>
      </defs>
      <g mask="url(#pc-tunnel-mask)" fill="none" stroke="#fff" strokeWidth="1" vectorEffect="non-scaling-stroke">
        {RINGS.map((s, i) => (
          <rect key={s} className="pc-ring" style={steps(i) as CSSProperties} x={0} y={0} width={W} height={H} rx={R} vectorEffect="non-scaling-stroke" />
        ))}
        {RAILS.map(([x, y]) => (
          <line key={`${x},${y}`} x1={x} y1={y} x2={CX + (x - CX) * FAR} y2={CY + (y - CY) * FAR} vectorEffect="non-scaling-stroke" />
        ))}
      </g>
    </svg>
  );
}
