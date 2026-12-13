"use client";

import { AnimatePresence, animate, motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/**
 * Solo's motion kit. The numbers match packages/vivid/vivid.css §9:
 * arrivals decelerate hard (no bounce), exits are quicker and smaller, sheets use the iOS curve.
 */
export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const EASE_SHEET = [0.32, 0.72, 0, 1] as const;
export const EASE_IN = [0.4, 0, 1, 1] as const;
export const SPRING = { type: "spring", bounce: 0, duration: 0.35 } as const;

/** A bottom sheet over a dimmed backdrop. Mount it inside <AnimatePresence> so it can leave. */
export function MotionSheet({ label, onClose, children, className }: { label: string; onClose: () => void; children: ReactNode; className?: string }) {
  return (
    <motion.div
      className="absolute inset-0 z-40 flex items-end bg-black/55"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.24, ease: EASE_OUT } }}
      exit={{ opacity: 0, transition: { duration: 0.2, ease: EASE_IN } }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        onClick={(e) => e.stopPropagation()}
        className={className}
        initial={{ y: "100%" }}
        animate={{ y: 0, transition: { duration: 0.42, ease: EASE_SHEET } }}
        exit={{ y: "100%", transition: { duration: 0.26, ease: EASE_IN } }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

/** Animates its own height to fit whatever it holds, so a sheet grows or shrinks between steps instead of jumping. */
export function AutoHeight({ children }: { children: ReactNode }) {
  const inner = useRef<HTMLDivElement>(null);
  const [h, setH] = useState<number | "auto">("auto");
  useLayoutEffect(() => {
    const el = inner.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setH(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <motion.div animate={{ height: h }} initial={false} transition={{ duration: 0.32, ease: EASE_OUT }} style={{ overflow: "hidden" }}>
      {/* flow-root: a child's top margin must count toward the measured height, not collapse through it */}
      <div ref={inner} style={{ display: "flow-root" }}>{children}</div>
    </motion.div>
  );
}

/** Swaps between keyed steps: the new one comes in from the side it belongs on, the old one steps back. */
export function Steps({ step, dir, children, className }: { step: string; dir: number; children: ReactNode; className?: string }) {
  return (
    <AnimatePresence mode="popLayout" initial={false} custom={dir}>
      <motion.div
        key={step}
        custom={dir}
        className={className}
        variants={{
          enter: (d: number) => ({ opacity: 0, x: d * 28, filter: "blur(4px)" }),
          center: { opacity: 1, x: 0, filter: "blur(0px)", transition: { duration: 0.3, ease: EASE_OUT } },
          exit: (d: number) => ({ opacity: 0, x: d * -16, filter: "blur(4px)", transition: { duration: 0.18, ease: EASE_IN } }),
        }}
        initial="enter"
        animate="center"
        exit="exit"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

const inr = (n: number) => Math.round(n).toLocaleString("en-IN");

/** A number that counts to its new value instead of snapping. Writes the DOM directly: no re-render per frame. */
export function CountUp({ value, from, format = inr, duration = 0.7 }: { value: number; from?: number; format?: (n: number) => string; duration?: number }) {
  const el = useRef<HTMLSpanElement>(null);
  const last = useRef(from ?? value);
  const reduce = useReducedMotion();
  useEffect(() => {
    const node = el.current;
    if (!node) return;
    if (reduce || last.current === value) {
      node.textContent = format(value);
      last.current = value;
      return;
    }
    const controls = animate(last.current, value, { duration, ease: EASE_OUT, onUpdate: (v) => (node.textContent = format(v)) });
    last.current = value;
    return () => controls.stop();
  }, [value, duration, format, reduce]);
  return <span ref={el} className="tnum">{format(from ?? value)}</span>;
}

/** Copy → check, with the new icon materialising. Resets after a moment so it can be used again. */
export function useCopied(ms = 1600) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), ms);
    return () => clearTimeout(t);
  }, [copied, ms]);
  const copy = (text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(true);
  };
  return { copied, copy };
}

export function SwapIcon({ on, a, b }: { on: boolean; a: ReactNode; b: ReactNode }) {
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={on ? "b" : "a"}
        className="grid place-items-center"
        initial={{ opacity: 0, scale: 0.6, filter: "blur(3px)" }}
        animate={{ opacity: 1, scale: 1, filter: "blur(0px)", transition: { duration: 0.22, ease: EASE_OUT } }}
        exit={{ opacity: 0, scale: 0.6, filter: "blur(3px)", transition: { duration: 0.14, ease: EASE_IN } }}
      >
        {on ? b : a}
      </motion.span>
    </AnimatePresence>
  );
}

/** Two-or-more option switch whose selected pill slides between options. */
export function Segmented<T extends string>({ value, onChange, options, height = 44 }: { value: T; onChange: (v: T) => void; options: [T, string][]; height?: number }) {
  const id = useId();
  return (
    <div className="seg v-card flex rounded-full p-1.5" role="tablist">
      {options.map(([v, label]) => {
        const on = v === value;
        return (
          <button
            key={v}
            role="tab"
            aria-selected={on}
            onClick={() => onChange(v)}
            className="v-press relative flex-1 rounded-full text-[14px] font-semibold"
            style={{ height }}
          >
            {on && <motion.span layoutId={`seg-${id}`} className="seg-on absolute inset-0 rounded-full" transition={SPRING} />}
            <span className={on ? "seg-ink-on label-in relative" : "relative text-muted"}>{label}</span>
          </button>
        );
      })}
    </div>
  );
}

/** A "Copy" pill that confirms itself. */
export function CopyButton({ text, className }: { text: string; className?: string }) {
  const { copied, copy } = useCopied();
  return (
    <button onClick={() => copy(text)} aria-label={copied ? "Copied" : "Copy"} className={className}>
      <SwapIcon on={copied} a={<CopyGlyph />} b={<CheckGlyph />} />
      <span className="tnum">{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}
const CopyGlyph = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
);
const CheckGlyph = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M20 6 9 17l-5-5" /></svg>
);

/** True only the first time this screen is shown in the session: lists stagger in once, not on every tab switch. */
const seen = new Set<string>();
export function useFirstVisit(key: string) {
  const [first] = useState(() => !seen.has(key));
  useEffect(() => {
    seen.add(key);
  }, [key]);
  return first;
}

/** Wraps a list item so it arrives in order with its siblings (only when `on`). */
export function Enter({ i, on, children, className }: { i: number; on: boolean; children: ReactNode; className?: string }) {
  return (
    <div className={[on ? "v-enter" : "", className ?? ""].join(" ").trim() || undefined} style={on ? ({ ["--i" as string]: i } as CSSProperties) : undefined}>
      {children}
    </div>
  );
}
