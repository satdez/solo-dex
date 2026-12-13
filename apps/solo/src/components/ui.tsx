"use client";

import { useEffect, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

/**
 * Themed primitives. Each one writes the Solo class (Classic) and the Vivid class next to it,
 * so screens never branch on the theme.
 *
 * Vivid is quiet by default: no `hue` means neutral. Pass a hue only when the colour carries meaning.
 * Hue roles: brand/lime = money, pink = social, violet = rewards, cyan = local, sun = passes, orange = urgency.
 */
export type Hue = "brand" | "spark" | "lime" | "pink" | "violet" | "cyan" | "orange" | "sun";
const j = (hue?: Hue) => (hue ? `j-${hue}` : "");
const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { hue?: Hue; size?: "md" | "sm"; block?: boolean };

/** The one primary action in a region. */
export function Button({ hue, size = "md", block, className, ...rest }: BtnProps) {
  return <button {...rest} className={cx("btn v-jelly", size === "sm" && "btn-sm", block && "w-full", j(hue), className)} />;
}

/** Secondary / tonal action. */
export function SoftButton({ hue, size = "md", block, className, ...rest }: BtnProps) {
  return <button {...rest} className={cx("btn-soft v-soft", size === "sm" && "btn-sm", block && "w-full", j(hue), className)} />;
}

type DivProps = HTMLAttributes<HTMLDivElement> & { hue?: Hue };

/** Neutral surface. (`hue` is kept for Classic call sites; Vivid cards stay neutral.) */
export function Card({ hue, className, ...rest }: DivProps) {
  return <div {...rest} className={cx(hue ? "card-tint v-card v-tinted" : "card v-card", j(hue), className)} />;
}

/** The screen's one moment: in Vivid a dark field lit by blurred colour (aura). `live` lets the light drift. */
export function Hero({ hue = "brand", live, soft, className, ...rest }: DivProps & { live?: boolean; soft?: boolean }) {
  // a loop nobody can see shouldn't run: pause the drift while the card is off screen
  const ref = useRef<HTMLDivElement>(null);
  const [away, setAway] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!live || !el) return;
    const io = new IntersectionObserver(([e]) => setAway(!e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [live]);
  return <div {...rest} ref={ref} className={cx("hero v-hero", live && "v-aura-live", live && away && "v-paused", soft && "v-aura-soft", j(hue), className)} />;
}

/** Squircle behind an icon: neutral, or an aura tile when given a hue. `ring` marks an achieved milestone; `solid` fills it flat in its hue (something earned). */
export function Tile({ hue, size = 44, ring, solid, className, style, children, ...rest }: DivProps & { size?: number; ring?: boolean; solid?: boolean }) {
  return (
    <div {...rest} className={cx("tile v-tile", ring && "v-ring", solid && "v-solid", j(hue), className)} style={{ width: size, height: size, ...style }}>
      {children}
    </div>
  );
}

/** Icon on a tile. (`obj` was a 3D emoji in v1; Vivid v2 uses the line icon until the Gemini set lands.) */
export function IconTile({ icon: Icon, hue, size = 44 }: { icon: LucideIcon; obj?: string; hue?: Hue; size?: number }) {
  return (
    <Tile hue={hue} size={size}>
      <Icon size={size * 0.46} strokeWidth={2} />
    </Tile>
  );
}

export function Chip({ on, hue, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { on?: boolean; hue?: Hue }) {
  return <button {...rest} aria-pressed={!!on} className={cx("chip v-chip", j(hue), className)} />;
}

/** Coin disc. */
export function Coin({ size = 20, className, style }: { size?: number; className?: string; style?: CSSProperties }) {
  return (
    <span className={cx("coin v-coin", className)} style={{ width: size, height: size, fontSize: size * 0.55, ...style }} aria-hidden>
      ₹
    </span>
  );
}

/** `lit`: in Vivid the fill builds from a faint wash to full colour and ends in a bright tip (vivid.css .v-fill-lit). */
export function Progress({ value, hue, className, height = 8, lit }: { value: number; hue?: Hue; className?: string; height?: number; lit?: boolean }) {
  return (
    <div className={cx("track v-track overflow-hidden", j(hue), className)} style={{ height }}>
      <div className={cx("fill v-fill v-grow h-full", lit && "v-fill-lit")} style={{ width: `${Math.max(4, Math.min(100, value))}%` }} />
    </div>
  );
}

/** A display number / word: brand-coloured in Classic; solid ink in Vivid (solid hue if `hue` is set). */
export function Candy({ hue, className, children }: { hue?: Hue; className?: string; children: ReactNode }) {
  return <span className={cx("candy v-candy-text", j(hue), className)}>{children}</span>;
}

export function SectionTitle({ children, action, onAction }: { children: ReactNode; action?: string; onAction?: () => void }) {
  return (
    <div className="flex items-baseline justify-between px-5 pt-8 pb-3">
      <h2 className="text-[18px] font-semibold tracking-[-0.01em]">{children}</h2>
      {action && (
        <button onClick={onAction} className="-my-3 py-3 text-[14px] font-semibold text-muted">
          {action}
        </button>
      )}
    </div>
  );
}

export function Avatar({ src, size = 36, ring, className }: { src: string; size?: number; ring?: boolean; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      className={cx("rounded-full object-cover", ring && "avatar-ring", className)}
      style={{ width: size, height: size }}
    />
  );
}

export { cx };

/** Instagram glyph (lucide dropped brand icons). */
export function Instagram({ size = 20, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className={className} aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r=".6" fill="currentColor" />
    </svg>
  );
}
