"use client";
/** Variation B's small kit: icon chips that hold their own contrast, a sliding segmented switch (replaces the folder
 *  tab cut), and a scroll reveal. Reasons: docs/variation-b-rationale.md */
import Link from "next/link";
import { iconSrc, useDarkMode } from "@/lib/neon-icon";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { LucideIcon } from "@/components/icons";
import { cx } from "@/components/ui";

/** A 40px round chip with its own fill and hairline, so an icon reads on any banner (WCAG 1.4.11: 3:1 for UI glyphs). */
export function IconChip({ href, label, children, dot, onClick }: { href?: string; label: string; children: ReactNode; dot?: boolean; onClick?: () => void }) {
  const inner = (
    <>
      {children}
      {dot && <span className="b-chip-dot" aria-hidden />}
    </>
  );
  return href ? (
    <Link href={href} aria-label={label} className="b-chip b-press">{inner}</Link>
  ) : (
    <button type="button" aria-label={label} onClick={onClick} className="b-chip b-press">{inner}</button>
  );
}

/** Segmented switch: one pill slides under the picked option. Counts sit inside each option, so "Upcoming" is never hidden.
 *  The pill is one element moved with a CSS transform, measured from the options, so the slide runs on the compositor and
 *  never waits on React or the list below re-rendering. In dark mode an option with a glow icon tints the pill to suit it. */
export function Segmented<T extends string>({ value, onChange, options, className }: { value: T; onChange: (v: T) => void; options: { id: T; label: string; count?: number; icon?: LucideIcon; obj?: string }[]; className?: string }) {
  const dark = useDarkMode();
  const wrap = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ x: number; w: number } | null>(null);
  const [ready, setReady] = useState(false);
  const i = Math.max(0, options.findIndex((o) => o.id === value));
  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const measure = () => {
      const b = el.querySelectorAll<HTMLElement>(".b-seg-opt")[i];
      if (b) setBox({ x: b.offsetLeft, w: b.offsetWidth });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [i, options.length]);
  // no slide on first paint: the pill appears in place, then later picks glide
  useEffect(() => { if (box && !ready) requestAnimationFrame(() => setReady(true)); }, [box, ready]);
  return (
    <div ref={wrap} role="tablist" className={cx("b-seg relative", className)}>
      {box && <span className="b-seg-thumb" data-obj={options[i]?.obj} data-ready={ready || undefined} aria-hidden
        style={{ width: box.w, transform: `translate3d(${box.x - 3}px,0,0)` }} />}
      {options.map((o) => {
        const on = o.id === value;
        return (
          <button key={o.id} role="tab" aria-selected={on} onClick={() => onChange(o.id)} className={cx("b-seg-opt", on && "b-seg-on")} data-tinted={on && o.obj ? "" : undefined}>
            {o.obj && (
              // one icon style throughout: the glow set in dark mode for both options (light mode keeps the studio set)
              <span className="b-seg-obj relative" data-on={on || undefined} aria-hidden>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={iconSrc(o.obj, dark)} alt="" width={26} height={26} draggable={false} />
              </span>
            )}
            {o.icon && (
              <span className="b-seg-icon relative" data-on={on || undefined} aria-hidden>
                <o.icon size={17} strokeWidth={2.2} weight={on ? "fill" : "regular"} />
              </span>
            )}
            <span className="relative">{o.label}</span>
            {o.count !== undefined && <span className="b-seg-count relative tnum">{o.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

/** Fades and lifts its children in the first time they scroll into view. Off with reduced motion. */
export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={cx("b-reveal", on && "b-reveal-on", className)} style={{ "--d": `${delay}ms` } as CSSProperties}>{children}</div>;
}

/** Section heading for B: one size, left aligned, optional control on the right. */
export function BTitle({ children, right, className }: { children: ReactNode; right?: ReactNode; className?: string }) {
  return (
    <div className={cx("flex items-center justify-between gap-3 px-5 pt-9 pb-3.5", className)}>
      <h2 className="b-h2">{children}</h2>
      {right}
    </div>
  );
}
