"use client";

import "@/app/campaign.css";
import { useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { cx } from "./ui";
import { useV } from "@/lib/variant";
import { Segmented } from "./b/b-ui";
import type { LucideIcon } from "@/components/icons";

export type FolderTab<T extends string> = { id: T; label: string; icon: string; glyph?: LucideIcon };

const H = 54; // tab height
const S = 6; // side slant: the tab is this much narrower at the top on each side
const R = 16; // top corner radius
const F = 13; // flare: how far the open tab's foot curves out into the panel

/** x on the left side at height y (side runs from (0,H) up to (S,0)) */
const lx = (y: number) => S * (1 - y / H);

/** The tab outline: slanted sides, round top, optionally flared feet. `open` = no bottom edge (for the stroke). */
function tabPath(w: number, flare: boolean, open = false) {
  const p: string[] = [];
  if (flare) {
    // the filled shape runs 2px past the foot, under the panel's top edge, so no hairline shows at the join
    p.push(open ? `M ${-F} ${H}` : `M ${-F} ${H + 2} L ${-F} ${H}`, `C ${-F * 0.45} ${H} ${lx(H - F * 0.45)} ${H - F * 0.45} ${lx(H - F)} ${H - F}`);
  } else p.push(`M 0 ${H}`);
  p.push(`L ${lx(R)} ${R}`, `Q ${S} 0 ${S + R} 0`, `L ${w - S - R} 0`, `Q ${w - S} 0 ${w - lx(R)} ${R}`);
  if (flare) {
    p.push(`L ${w - lx(H - F)} ${H - F}`, `C ${w - lx(H - F * 0.45)} ${H - F * 0.45} ${w + F * 0.45} ${H} ${w + F} ${H}`);
  } else p.push(`L ${w} ${H}`);
  if (!open) p.push(flare ? `L ${w + F} ${H + 2} Z` : "Z");
  return p.join(" ");
}

/** Folder tabs after the Swiggy / Safari pattern: glass cards with slanted sides; the open one is filled with a
 *  glossy brand tint and flares at the foot into the tinted panel under it (`.ft-panel`), so tab + content read
 *  as one piece. Each tab carries a 3D icon that lifts and glows when it opens. */
export function FolderTabs<T extends string>(p: { value: T; onChange: (v: T) => void; tabs: FolderTab<T>[]; classic?: boolean }) {
  // Variation B: a full-width segmented switch in place of the tab cut (docs/variation-b-rationale.md); `classic` keeps
  // the folder tabs in B too (the challenge page's About / Leaderboard, by the design lead's call)
  return useV() === "b" && !p.classic ? (
    <div className="px-5 pb-4"><Segmented value={p.value} onChange={p.onChange} options={p.tabs.map((t) => ({ id: t.id, label: t.label, obj: t.icon.split("/").pop()!.replace(".webp", "") }))} className="b-seg-full" /></div>
  ) : <FolderTabsA value={p.value} onChange={p.onChange} tabs={p.tabs} />;
}

function FolderTabsA<T extends string>({ value, onChange, tabs }: { value: T; onChange: (v: T) => void; tabs: FolderTab<T>[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  const uid = useId().replace(/:/g, "");
  useLayoutEffect(() => {
    const el = ref.current?.querySelector<HTMLElement>(".ft-tab");
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.offsetWidth));
    ro.observe(el);
    setW(el.offsetWidth);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} role="tablist" className="ft">
      <svg width="0" height="0" className="absolute" aria-hidden>
        <defs>
          <linearGradient id={`ft-fill-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="ft-stop-top" />
            <stop offset="1" className="ft-stop-foot" />
          </linearGradient>
          <linearGradient id={`ft-line-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="ft-line-top" />
            <stop offset=".75" className="ft-line-foot" />
          </linearGradient>
          <linearGradient id={`ft-glass-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="ft-glass-top" />
            <stop offset="1" className="ft-glass-foot" />
          </linearGradient>
        </defs>
      </svg>
      {tabs.map((t) => {
        const on = t.id === value;
        return (
          <button key={t.id} role="tab" aria-selected={on} onClick={() => onChange(t.id)} className={cx("ft-tab", on && "ft-on")}
            style={{ "--h": `${H}px` } as CSSProperties}>
            {w > 0 && (
              <svg className="ft-shape" width={w} height={H} viewBox={`0 0 ${w} ${H}`} aria-hidden>
                {/* glass card (closed) */}
                <g className="ft-idle">
                  <path d={tabPath(w, false)} fill={`url(#ft-glass-${uid})`} />
                  <path d={tabPath(w, false, true)} fill="none" stroke={`url(#ft-line-${uid})`} strokeWidth="1" />
                </g>
                {/* open: tinted fill flaring into the panel, glossy rim */}
                <g className="ft-live">
                  <path d={tabPath(w, true)} fill={`url(#ft-fill-${uid})`} />
                  <path d={tabPath(w, true, true)} fill="none" stroke={`url(#ft-line-${uid})`} strokeWidth="1.2" className="ft-rim" />
                </g>
              </svg>
            )}
            <span className="ft-glow" aria-hidden />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={t.icon} alt="" width={30} height={30} className="ft-icon" draggable={false} />
            <span className="ft-label">{t.label}</span>
          </button>
        );
      })}
    </div>
  );
}
