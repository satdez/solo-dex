"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject, type PointerEvent as ReactPointerEvent } from "react";
import { HomeIcon, PayoutIcon, SubmissionsIcon } from "./tab-icons";
import { ArrowLeft } from "@/components/icons";
import { motion } from "motion/react";
import { SPRING } from "./motion";
import { cx } from "./ui";
import { goBack, saveScroll, savedScroll } from "@/lib/nav";
import "@/app/tabbar.css";

/** The top bar inside a Scroll tells it what to keep pinned once it has scrolled away. */
interface Pin { title?: string; back: () => void }
const PinContext = createContext<((p: Pin | null) => void) | null>(null);
/** Keeps Back (and the title) in reach on a long screen. Used by TopBar; a screen with its own header calls it too. */
export function usePinnedBack(title: string | undefined, back: (() => void) | null) {
  const set = useContext(PinContext);
  const latest = useRef(back);
  useEffect(() => { latest.current = back; });
  const has = !!back;
  useEffect(() => {
    if (!set || !has) return;
    set({ title, back: () => latest.current?.() });
    return () => set(null);
  }, [set, title, has]);
}

/** The scrolling body of a screen. Bars (top, bottom, tab) sit outside it, pinned to the phone. It opens where you left it when you come back. */
export function Scroll({ children, bottom = 0, className }: { children: ReactNode; bottom?: number; className?: string }) {
  const path = usePathname();
  const box = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [pin, setPin] = useState<Pin | null>(null);
  // straight on the element: no render while scrolling
  const show = (y: number) => bar.current?.toggleAttribute("data-on", y > 60);
  useLayoutEffect(() => { if (box.current) box.current.scrollTop = savedScroll(path); }, [path]);
  useEffect(() => { if (pin && box.current) show(box.current.scrollTop); }, [pin]);
  return (
    <PinContext.Provider value={setPin}>
      <div ref={box} onScroll={(e) => { if (e.target !== e.currentTarget) return; saveScroll(path, e.currentTarget.scrollTop); show(e.currentTarget.scrollTop); }} className={cx("no-scrollbar absolute inset-0 overflow-y-auto", className)} style={{ paddingBottom: bottom }}>
        {children}
      </div>
      {pin && (
        <div ref={bar} className="pinbar">
          <button onClick={pin.back} aria-label="Back" className="grid size-11 shrink-0 place-items-center rounded-full"><ArrowLeft size={22} /></button>
          <div className="min-w-0 flex-1 truncate text-center text-[16px] font-semibold">{pin.title}</div>
          <span className="size-11 shrink-0" />
        </div>
      )}
    </PinContext.Provider>
  );
}

/** Back arrow, centred title, optional right action. Sits under the status bar. */
export function TopBar({ title, pinTitle, right, back = true, overlay, onBack }: { title?: string; /** shown once pinned, when the bar itself has no title */ pinTitle?: string; right?: ReactNode; back?: boolean; overlay?: boolean; onBack?: () => void }) {
  const router = useRouter();
  const go = onBack ?? (() => goBack(router));
  usePinnedBack(title ?? pinTitle, back ? go : null);
  return (
    <div className={cx("z-20 flex h-[52px] items-center justify-between px-4", overlay ? "absolute inset-x-0" : "relative")} style={{ marginTop: "var(--safe-top)", top: overlay ? 0 : undefined }}>
      {back ? (
        <button onClick={go} aria-label="Back" className={cx("grid size-10 place-items-center rounded-full", overlay && "bg-black/35 text-white backdrop-blur-md")}>
          <ArrowLeft size={22} />
        </button>
      ) : (
        <span className="size-10" />
      )}
      {title && <div className="absolute left-1/2 -translate-x-1/2 text-[16px] font-semibold">{title}</div>}
      <div className="flex items-center gap-2">{right}</div>
    </div>
  );
}

const TABS = [
  { href: "/", label: "Home", Icon: HomeIcon },
  { href: "/submissions", label: "Submissions", Icon: SubmissionsIcon },
  { href: "/payout", label: "Payout", Icon: PayoutIcon },
];
export const TAB_ROUTES = TABS.map((t) => t.href);

// like SCK's dock: the bar hugs its tabs and sits centred. Closed tabs are a fixed icon slot;
// the open one is padding + icon + gap + its label. The bar's width follows the open label.
const PAD = 14;
const ICON = 22;
const GAP = 8;
const SLOT = 52;
const INSET = 6;

/**
 * Floating pill tab bar. Rendered once by the (app) layout, so it persists across tabs.
 * Only the open tab carries its label; the others are icon-only slots. The bar hugs them, centred.
 * Every slot is computed from the measured label widths, so the pill, the slots and the label
 * all ride one spring with plain numbers: no layout animation, no measuring mid-flight.
 * Hidden on screens that aren't tabs (challenge, thread, profile, onboarding).
 */
/** Which tab bar to show (<html data-tabbar>, set by theme-boot; switchable from the shake menu). */
function useTabBarStyle(): "wide" | "dock" {
  const [v, setV] = useState<"wide" | "dock">("wide");
  useEffect(() => {
    const read = () => setV(document.documentElement.dataset.tabbar === "dock" ? "dock" : "wide");
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-tabbar"] });
    return () => mo.disconnect();
  }, []);
  return v;
}

export function TabBar() {
  return useTabBarStyle() === "dock" ? <DockTabBar /> : <WideTabBar />;
}

/**
 * Wide tab bar (after District): one long floating pill, inset from the screen edges, equal slots with the icon over
 * a small label. The open tab sits on a soft lighter pill that slides between slots.
 */
/** Shrinks the bar while the user scrolls down (labels go, the pill narrows) and opens it again on
 *  scroll up or back at the top. Listens in the capture phase, so it hears any scrolling screen.
 *  It flips a data attribute straight on the bar: no React render mid-scroll, so the scroll never drops a frame. */
function useScrollCompact(bar: RefObject<HTMLDivElement | null>, path: string) {
  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    let compact = false;
    const set = (v: boolean) => {
      if (v === compact) return;
      compact = v;
      if (v) el.setAttribute("data-compact", "");
      else el.removeAttribute("data-compact");
    };
    el.removeAttribute("data-compact"); // every screen opens with the full bar
    const last = new WeakMap<EventTarget, number>();
    const onScroll = (e: Event) => {
      const sc = e.target;
      if (!(sc instanceof HTMLElement) || sc.scrollHeight - sc.clientHeight < 120) return;
      const y = sc.scrollTop;
      const prev = last.get(sc) ?? 0; // screens open at the top
      if (y < 24) { set(false); last.set(sc, y); return; }
      if (y - prev > 6) { set(true); last.set(sc, y); }
      else if (prev - y > 6) { set(false); last.set(sc, y); }
    };
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    return () => document.removeEventListener("scroll", onScroll, { capture: true });
  }, [bar, path]);
}

function WideTabBar() {
  const path = usePathname();
  const [tap, setTap] = useState<{ i: number; from: string } | null>(null);
  // once the screen has changed the tap has done its job; forget it, or coming Back to the screen it was tapped on
  // would light the old tab again
  if (tap && tap.from !== path) setTap(null);
  const active = tap && tap.from === path ? tap.i : TAB_ROUTES.indexOf(path);
  const barRef = useRef<HTMLDivElement>(null);
  useScrollCompact(barRef, path);
  // Press and slide, as on iOS: the pill follows the finger across the tabs and the tab under it opens on lift-off;
  // a cancelled touch puts the pill back. The bar owns the gesture (pointer capture), so a slide off the tab it
  // started on can no longer leave the pill on one tab while the screen stays on another.
  const router = useRouter();
  const row = useRef<HTMLDivElement>(null);
  const scrub = useRef<{ id: number; i: number } | null>(null);
  const skipClick = useRef(false);
  const slotAt = (x: number) => {
    const tabs = Array.from(row.current?.querySelectorAll<HTMLElement>(".wide-tab") ?? []);
    // the nearest tab's middle: in the small bar the tabs keep their full width and overlap, so their edges don't tell
    const far = tabs.map((el) => { const r = el.getBoundingClientRect(); return Math.abs(x - (r.left + r.right) / 2); });
    return far.indexOf(Math.min(...far));
  };
  const endScrub = (e: ReactPointerEvent, commit: boolean) => {
    const s = scrub.current;
    if (!s || s.id !== e.pointerId) return;
    scrub.current = null;
    // the click that follows a lift-off is already handled here
    skipClick.current = true;
    setTimeout(() => { skipClick.current = false; }, 0);
    if (commit && TABS[s.i].href !== path) router.push(TABS[s.i].href);
    else setTap(null);
  };
  if (active < 0) return null;
  return (
    <nav className="pointer-events-none absolute inset-x-0 bottom-[var(--tab-bottom,24px)] z-30 px-4">
      {/* Compact on scroll is all compositor work: nothing here changes size. The glass is two halves that
          slide in and are clipped at the midline, the tabs and the pill slide, and the whole bar scales a
          touch (icons counter-scale so they keep their size). */}
      <div ref={barRef} className="wide-bar relative h-[66px]">
        <div className="wide-scale absolute inset-0">
          <div className="wide-half wide-half-l"><div className="bar v-glass wide-skin" /></div>
          <div className="wide-half wide-half-r"><div className="bar v-glass wide-skin" /></div>
          <div aria-hidden className="wide-track" style={{ "--i": active } as CSSProperties}>
            <span className="wide-on" />
          </div>
          <div ref={row} className="relative flex h-full touch-none p-[5px]"
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* a synthetic pointer can't be captured */ }
              const i = slotAt(e.clientX);
              scrub.current = { id: e.pointerId, i };
              setTap({ i, from: path });
            }}
            onPointerMove={(e) => {
              const s = scrub.current;
              if (!s || s.id !== e.pointerId) return;
              const i = slotAt(e.clientX);
              if (i !== s.i) { s.i = i; setTap({ i, from: path }); }
            }}
            onPointerUp={(e) => endScrub(e, true)}
            onPointerCancel={(e) => endScrub(e, false)}
            onLostPointerCapture={(e) => endScrub(e, false)}>
            {TABS.map((t, i) => {
              const on = i === active;
              return (
                <Link
                  key={t.href}
                  href={t.href}
                  onClick={(e) => {
                    if (skipClick.current) { e.preventDefault(); return; }
                    setTap({ i, from: path }); // keyboard and assistive taps
                  }}
                  draggable={false}
                  aria-current={on ? "page" : undefined}
                  aria-label={t.label}
                  style={{ "--i": i } as CSSProperties}
                  className={cx("wide-tab flex flex-1 flex-col items-center justify-center rounded-full", on ? "wide-on-ink" : "text-muted")}
                >
                  <span className="wide-icon relative">
                    <t.Icon on={on} />
                  </span>
                  <span className="wide-label text-[11px] leading-none font-semibold">{t.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}

function DockTabBar() {
  const path = usePathname();
  const labels = useRef<(HTMLSpanElement | null)[]>([]);
  const [geo, setGeo] = useState<{ l: number[] } | null>(null);
  // the pill leaves on tap, not when the next route has finished loading (on a phone that can be
  // a second later, by which time the new screen covers the slide). Tied to the path it was tapped on,
  // so it falls back to the real route as soon as navigation lands or is abandoned.
  const [tap, setTap] = useState<{ i: number; from: string } | null>(null);
  // once the screen has changed the tap has done its job; forget it, or coming Back to the screen it was tapped on
  // would light the old tab again
  if (tap && tap.from !== path) setTap(null);
  const active = tap && tap.from === path ? tap.i : TAB_ROUTES.indexOf(path);
  const shown = active >= 0;
  useLayoutEffect(() => {
    const measure = () => setGeo({ l: labels.current.map((s) => s?.offsetWidth ?? 0) });
    measure();
    document.fonts?.ready.then(measure);
  }, [shown]);
  // first paint lands in place; after that everything springs
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (geo && !ready) requestAnimationFrame(() => setReady(true));
  }, [geo, ready]);
  if (!shown) return null;

  const openW = geo ? PAD * 2 + ICON + GAP + geo.l[active] : 0;
  let cursor = 0;
  const slots = TABS.map((_, i) => {
    const w = i === active ? openW : SLOT;
    const s = { x: cursor, w };
    cursor += w;
    return s;
  });
  const spring = ready ? SPRING : { duration: 0 };

  return (
    <nav className="pointer-events-none absolute inset-x-0 bottom-[var(--tab-bottom,26px)] z-30 flex justify-center">
      <motion.div
        className="bar v-glass pointer-events-auto relative h-[60px] rounded-full"
        style={{ padding: INSET, opacity: geo ? 1 : 0 }}
        initial={false}
        animate={{ width: cursor + INSET * 2 }}
        transition={spring}
      >
        <div className="relative h-full">
          {geo && (
            <motion.span
              aria-hidden
              className="tab-on absolute inset-y-0 left-0 rounded-full"
              initial={false}
              animate={{ x: slots[active].x, width: openW }}
              transition={spring}
              style={{ willChange: "transform, width" }}
            />
          )}
          {TABS.map((t, i) => {
            const on = i === active;
            return (
              <motion.div
                key={t.href}
                className="absolute inset-y-0 left-0"
                initial={false}
                animate={{ x: slots[i].x, width: slots[i].w }}
                transition={spring}
              >
                <Link
                  href={t.href}
                  onClick={() => setTap({ i, from: path })}
                  aria-current={on ? "page" : undefined}
                  aria-label={t.label}
                  className={cx("v-press tab-ico flex h-full w-full items-center justify-center rounded-full", on ? "is-on tab-ink-on" : "text-muted")}
                >
                  <t.Icon on={on} />
                  <motion.span
                    aria-hidden
                    className="overflow-hidden"
                    initial={false}
                    animate={{ width: on && geo ? geo.l[i] : 0, marginLeft: on ? GAP : 0, opacity: on ? 1 : 0 }}
                    transition={on ? { ...spring, opacity: { duration: 0.2, delay: ready ? 0.12 : 0 } } : { ...spring, opacity: { duration: 0.08 } }}
                  >
                    <span
                      ref={(el) => {
                        labels.current[i] = el;
                      }}
                      className="inline-block text-[15px] font-semibold whitespace-nowrap"
                    >
                      {t.label}
                    </span>
                  </motion.span>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </nav>
  );
}

/** Space a screen leaves at the bottom so the tab bar never covers content */
export const TAB_SPACE = 112;
