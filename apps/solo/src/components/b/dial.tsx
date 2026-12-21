"use client";
/** A rotary ring for the card garage, like the dial of an old telephone: items sit around a big ring whose centre is
 *  below the screen; you turn it with a finger (or tap an item) and whatever lines up with the window at the top is
 *  picked. It ticks (sound and buzz) as each item passes the window and settles onto the nearest one. Rings stack
 *  around one centre: the inner one picks a category, the outer one its options.
 *  Built like a machined part: the disc (lathe marks, knurled rim, items) turns; the light on it (bevel, the
 *  bright streaks brushed metal throws) stays put, as it would under a real lamp. */
import { haptic } from "@/lib/haptics";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

export type RingItem = { id: string; node: ReactNode };

/** r: outer radius of the ring; w: its width; cy: the centre's distance from the top of the dial; step: degrees between items */
export function Ring({ items, index, onIndex, r, w, cy, step, className, label, onTick }: {
  items: RingItem[]; index: number; onIndex: (i: number, final: boolean) => void;
  r: number; w: number; cy: number; step: number; className?: string; label: string; onTick?: () => void;
}) {
  const el = useRef<HTMLDivElement>(null);
  const drag = useRef<{ a0: number; rot0: number; last: number; moved: boolean; id: number } | null>(null);
  const rot = useRef(-index * step);
  const set = (deg: number, animate: boolean) => {
    rot.current = deg;
    const n = el.current;
    if (!n) return;
    n.dataset.settle = animate ? "1" : "";
    n.style.setProperty("--rot", `${deg}deg`);
  };
  // follow the picked index, unless a finger is turning the ring
  useEffect(() => { if (!drag.current) set(-index * step, true); }, [index, step, items.length]);

  const angle = (e: { clientX: number; clientY: number }) => {
    const b = el.current!.getBoundingClientRect();
    const cx = b.left + b.width / 2, cyy = b.top + b.height / 2;
    return (Math.atan2(e.clientX - cx, cyy - e.clientY) * 180) / Math.PI;
  };
  const nearest = (deg: number) => Math.max(0, Math.min(items.length - 1, Math.round(-deg / step)));
  const tick = () => { haptic(3); onTick?.(); };

  return (
    <div ref={el} className={`dl-ring ${className ?? ""}`} role="listbox" aria-label={label} tabIndex={0}
      style={{ width: r * 2, height: r * 2, left: `calc(50% - ${r}px)`, top: cy - r, "--rm": `${r - w / 2}px`, "--w": `${w}px`, "--rot": `${-index * step}deg`, "--step": `${step}deg` } as CSSProperties}
      onPointerDown={(e) => {
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
        drag.current = { a0: angle(e), rot0: rot.current, last: index, moved: false, id: e.pointerId };
        el.current!.dataset.settle = "";
      }}
      onPointerMove={(e) => {
        const g = drag.current;
        if (!g || g.id !== e.pointerId) return;
        const d = angle(e) - g.a0;
        if (Math.abs(d) > 1.5) g.moved = true;
        if (!g.moved) return;
        // past the ends it gives, then springs back
        const min = -(items.length - 1) * step, max = 0;
        let deg = g.rot0 + d;
        if (deg > max) deg = max + (deg - max) * 0.3;
        if (deg < min) deg = min + (deg - min) * 0.3;
        set(deg, false);
        const n = nearest(deg);
        if (n !== g.last) { g.last = n; tick(); onIndex(n, false); }
      }}
      onPointerUp={(e) => {
        const g = drag.current;
        drag.current = null;
        if (!g) return;
        if (g.moved) { set(-g.last * step, true); onIndex(g.last, true); return; }
        // a tap: bring the tapped item to the window
        const hit = (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest<HTMLElement>("[data-i]");
        const i = hit && el.current!.contains(hit) ? Number(hit.dataset.i) : index;
        set(-i * step, true);
        if (i !== index) tick();
        onIndex(i, true);
      }}
      onPointerCancel={() => { const g = drag.current; drag.current = null; if (g) { set(-g.last * step, true); onIndex(g.last, true); } }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" && index < items.length - 1) { tick(); onIndex(index + 1, true); }
        if (e.key === "ArrowLeft" && index > 0) { tick(); onIndex(index - 1, true); }
      }}>
      {/* turns with the finger */}
      <div className="dl-disc">
        <span className="dl-knurl" aria-hidden />
        <span className="dl-marks" aria-hidden />
        {items.map((it, i) => (
          <div key={it.id} data-i={i} role="option" aria-selected={i === index} className="dl-item" data-on={i === index || undefined}
            style={{ "--a": `${i * step}deg` } as CSSProperties}>
            {it.node}
          </div>
        ))}
      </div>
      {/* stays put: the lamp's light on the metal */}
      <span className="dl-light" aria-hidden />
    </div>
  );
}
