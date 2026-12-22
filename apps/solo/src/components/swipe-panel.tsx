"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";

/** The tab panel follows a sideways swipe: drag left for the second tab, right for the first. A clearly sideways drag past 56px
 *  (or a quick flick) switches and the new tab slides in from that side; anything shorter springs back. Vertical
 *  drags stay the page's scroll (touch-action: pan-y). */
export function SwipePanel<T extends string>({ tabs, tab, setTab, children }: { tabs: [T, T]; tab: T; setTab: (t: T) => void; children: ReactNode }) {
  const [first, second] = tabs;
  const inner = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; t: number; axis?: "x" | "y" } | null>(null);
  // the second tab always arrives from the right, the first from the left, whether you tapped or swiped; no slide on first paint
  const moved = useRef(false);
  const dir = tab === second ? 1 : -1;
  const set = (dx: number, anim: boolean) => {
    const el = inner.current; if (!el) return;
    el.style.transition = anim ? "transform .28s cubic-bezier(.32,.72,0,1)" : "none";
    el.style.transform = dx ? `translate3d(${dx}px,0,0)` : "";
  };
  return (
    <div className="ft-panel touch-pan-y overflow-hidden"
      onPointerDown={(e) => { if (e.pointerType === "mouse" && e.button !== 0) return; drag.current = { x: e.clientX, y: e.clientY, t: e.timeStamp }; }}
      onPointerMove={(e) => {
        const d = drag.current; if (!d) return;
        const dx = e.clientX - d.x, dy = e.clientY - d.y;
        if (!d.axis && Math.hypot(dx, dy) > 8) d.axis = Math.abs(dx) > Math.abs(dy) * 1.3 ? "x" : "y";
        if (d.axis !== "x") return;
        // past the last tab in that direction, give a little and resist
        const edge = (tab === first && dx > 0) || (tab === second && dx < 0);
        set(edge ? dx * 0.25 : dx * 0.9, false);
      }}
      onPointerUp={(e) => {
        const d = drag.current; drag.current = null; if (!d || d.axis !== "x") return;
        const dx = e.clientX - d.x, v = Math.abs(dx) / Math.max(1, e.timeStamp - d.t);
        const next = dx < 0 && tab === first ? second : dx > 0 && tab === second ? first : null;
        if (next && (Math.abs(dx) > 56 || v > 0.5)) { set(0, false); setTab(next); }
        else set(0, true);
      }}
      onPointerCancel={() => { drag.current = null; set(0, true); }}>
      <div ref={inner} className="will-change-transform">
        <div key={tab} className={moved.current ? "b-tab-in" : "v-fade"} ref={() => { if (!moved.current) queueMicrotask(() => { moved.current = true; }); }} style={{ "--dx": `${40 * dir}px` } as CSSProperties}>{children}</div>
      </div>
    </div>
  );
}
