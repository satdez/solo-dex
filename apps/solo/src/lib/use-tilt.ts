"use client";

import { useEffect, useRef } from "react";

type Ask = { requestPermission?: () => Promise<"granted" | "denied"> };
/** settled once the person has actually answered; a refused *request* (not a tap, e.g. the end of a scroll) doesn't count */
let answer: boolean | null = null;
const waiting = new Set<() => void>();
let armed = false;
/**
 * iPhones send no orientation events until the page asks, and Safari only lets it ask from a real tap. That's a separate
 * ask from the shake menu's motion one, so make it here. The first touch is often a scroll, which Safari refuses to treat
 * as a tap, so keep listening until a tap gets an answer. Android and desktop don't need any of this.
 */
function askOnTap(then: () => void) {
  const Ev = (typeof window !== "undefined" ? window.DeviceOrientationEvent : undefined) as unknown as Ask | undefined;
  if (!Ev?.requestPermission || answer === false) return () => {};
  if (answer) { then(); return () => {}; }
  waiting.add(then);
  if (!armed) {
    armed = true;
    let busy = false;
    const ask = () => {
      if (busy || answer !== null) return;
      busy = true;
      Ev.requestPermission!().then((r) => {
        answer = r === "granted";
        window.removeEventListener("touchend", ask, true);
        window.removeEventListener("click", ask, true);
        if (answer) waiting.forEach((f) => f());
        waiting.clear();
      }).catch(() => {}).finally(() => { busy = false; }); // not a tap: try again on the next one
    };
    window.addEventListener("touchend", ask, true);
    window.addEventListener("click", ask, true);
  }
  return () => waiting.delete(then);
}

const MAX_SENSOR = 20; // degrees of phone tilt that count as a full lean

/**
 * Leans an element with the phone's motion sensor, or with a finger or mouse on it. Writes --tx and --ty (-1..1) straight
 * on the element, on a soft spring, and stops working when it's at rest, off screen, or motion is reduced.
 * The sensor needs HTTPS. iPhones also need a yes, asked on the first tap (askOnTap).
 */
export function useTilt<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const at = { x: -1, y: 0.4 }, v = { x: 0, y: 0 }, to = { x: 0, y: 0 }; // starts leaning, so light crosses it once as it settles
    let raf = 0, held = false, seen = true;
    let rest: { b: number; g: number } | null = null; // how the phone is being held: whatever is normal for this hand
    const frame = () => {
      raf = 0;
      for (const k of ["x", "y"] as const) { v[k] = (v[k] + (to[k] - at[k]) * 0.045) * 0.82; at[k] += v[k]; }
      el.style.setProperty("--tx", at.x.toFixed(4));
      el.style.setProperty("--ty", at.y.toFixed(4));
      if (Math.abs(to.x - at.x) + Math.abs(to.y - at.y) + Math.abs(v.x) + Math.abs(v.y) > 0.002) wake();
    };
    const wake = () => { if (!raf && seen) raf = requestAnimationFrame(frame); };
    const clamp = (n: number) => Math.max(-1, Math.min(1, n));

    const onTurn = (e: DeviceOrientationEvent) => {
      if (e.beta == null || e.gamma == null || !seen) return; // laptops report an empty event
      rest ??= { b: e.beta, g: e.gamma };
      // the resting pose follows slowly, so the card comes back to flat however you end up holding it
      rest.b += (e.beta - rest.b) * 0.012;
      rest.g += (e.gamma - rest.g) * 0.012;
      if (held) return;
      const x = clamp((e.gamma - rest.g) / MAX_SENSOR), y = clamp((e.beta - rest.b) / MAX_SENSOR);
      // a hand is never still: ignore the tremor, so the card rests (and stops drawing) when the phone does
      if (Math.abs(x - to.x) + Math.abs(y - to.y) < 0.02) return;
      to.x = x; to.y = y;
      wake();
    };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      held = true;
      to.x = clamp(((e.clientX - r.left) / r.width) * 2 - 1);
      to.y = clamp(((e.clientY - r.top) / r.height) * 2 - 1);
      wake();
    };
    const onLeave = () => { held = false; to.x = to.y = 0; wake(); };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); });
    io.observe(el);
    window.addEventListener("deviceorientation", onTurn);
    const stopAsking = askOnTap(() => window.addEventListener("deviceorientation", onTurn));
    el.addEventListener("pointerdown", onMove);
    el.addEventListener("pointermove", onMove);
    for (const t of ["pointerleave", "pointercancel"] as const) el.addEventListener(t, onLeave);
    const onUp = (e: PointerEvent) => { if (e.pointerType !== "mouse") onLeave(); };
    el.addEventListener("pointerup", onUp);
    wake();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      stopAsking();
      window.removeEventListener("deviceorientation", onTurn);
      el.removeEventListener("pointerdown", onMove);
      el.removeEventListener("pointermove", onMove);
      for (const t of ["pointerleave", "pointercancel"] as const) el.removeEventListener(t, onLeave);
      el.removeEventListener("pointerup", onUp);
    };
  }, []);
  return ref;
}
