"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowRight, X } from "@/components/icons";
import { motion } from "motion/react";
import { num } from "@/lib/data";
import { openCard, useDemo } from "@/lib/demo";
import { choosesInstead, isPerk, isPlan, nextPick, offerById, type Coupon, type Prize, type ScratchCard } from "@/lib/rewards";
import { Obj } from "./flow";
import { AnimatePresence, InfoSheet } from "./kit";
import { GiftSheet, Mark } from "./rewards";
import { Button, Hero, SoftButton } from "./ui";
import "@/app/scratch.css";

export const BOLT = "M66.2782 20.6373C66.6134 20.0646 65.9242 19.5089 65.4442 19.8921L52.4058 30.3053C51.9865 30.6185 52.1476 31.2051 52.5843 31.3221L58.339 32.864L53.7238 41.3556C53.3868 41.9288 54.0776 42.4849 54.5579 42.1002L67.6259 31.6638C67.983 31.3774 67.8683 30.7967 67.4178 30.6744L61.6699 29.122L66.2782 20.6373Z";

/* ───────────── the foil ───────────── */

let grain: Promise<HTMLImageElement | null> | null = null;
const loadGrain = () => (grain ??= new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = "/brushed.webp"; }));

/**
 * Brushed gold foil with banknote lines and the Solo bolt struck into it. Every sealed card wears the same one, so it gives nothing away.
 * The rounded corners are painted in (r, in CSS px), with one clear device pixel round the edge: nothing has to clip the
 * canvas, so it stays smooth and steady when a card turns or floats in 3D (a CSS clip there flickers on iOS).
 */
export type FoilTone = "gold" | "silver";
/** gold: a prize, free. silver: a price of your own. line: the banknote waves; lip and cut: the struck bolt */
const FOILS = {
  gold: { base: ["#c7a75c", "#e9d59c", "#b8954a", "#dcc27e", "#9f7e3a"], line: "255 250 225", lip: "rgb(255 248 220 / .75)", cut: "rgb(94 68 20 / .78)", edge: ["#fffae4", "#cdb273", "#a07c38", "#eeddaa"] },
  silver: { base: ["#a3abb5", "#e6eaef", "#8d96a1", "#c9d0d8", "#78818c"], line: "255 255 255", lip: "rgb(255 255 255 / .8)", cut: "rgb(48 56 68 / .78)", edge: ["#ffffff", "#b4bcc6", "#7d8692", "#dfe4ea"] },
} as const;
interface Look { tone?: FoilTone; /** paint a slim glossy border in, for a foil that can be scratched away whole */ edge?: boolean }
function paintFoil(cv: HTMLCanvasElement, size: number, tex: HTMLImageElement | null, r: number, { tone = "gold", edge }: Look = {}) {
  const f = FOILS[tone];
  // small tiles at the screen's full density (3x on iPhone) so the fine lines stay sharp; the big scratch card at 2x
  const px = Math.min(size <= 200 ? 3 : 2, window.devicePixelRatio || 1);
  cv.width = cv.height = Math.round(size * px);
  const c = cv.getContext("2d")!;
  const k = (size * px) / 300, dev = 1 / k; // drawn in a 300 box at any size; dev = one device pixel in that box
  c.scale(k, k);
  c.beginPath();
  c.roundRect(dev, dev, 300 - 2 * dev, 300 - 2 * dev, Math.max(0, (r * 300) / size - dev));
  c.clip();
  const g = c.createLinearGradient(0, 0, 300, 260);
  [0, 0.3, 0.52, 0.74, 1].forEach((at, i) => g.addColorStop(at, f.base[i]));
  c.fillStyle = g;
  c.fillRect(0, 0, 300, 300);
  if (tex) { c.globalCompositeOperation = "overlay"; c.globalAlpha = 0.55; c.drawImage(tex, 0, 0, 660, 660, 0, 0, 300, 300); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; }
  // never thinner than a device pixel (thinner lines shimmer as the card moves); a wider line is fainter, so it weighs the same
  c.lineWidth = Math.max(0.6, dev);
  c.strokeStyle = `rgb(${f.line} / ${((0.34 * 0.6) / c.lineWidth).toFixed(3)})`;
  for (let i = -2; i < 24; i++) for (const ph of [0, Math.PI]) {
    c.beginPath();
    for (let x = 0; x <= 300; x += 5) { const y = i * 14 + 9 * Math.sin((x / 300) * Math.PI * 3 + i * 0.3 + ph); if (x) c.lineTo(x, y); else c.moveTo(x, y); }
    c.stroke();
  }
  // the bolt: a lit lower lip, then the cut
  const bolt = new Path2D(BOLT);
  for (const [dy, col] of [[0.35, f.lip], [0, f.cut]] as const) { c.save(); c.translate(150, 150); c.scale(4.4, 4.4); c.translate(-60, -31 + dy); c.fillStyle = col; c.fill(bolt); c.restore(); }
  if (edge) {
    const w = Math.max(dev, 300 / size), e = c.createLinearGradient(0, 0, 110, 300);
    [0, 0.35, 0.7, 1].forEach((at, i) => e.addColorStop(at, f.edge[i]));
    c.beginPath();
    c.roundRect(dev + w / 2, dev + w / 2, 300 - 2 * dev - w, 300 - 2 * dev - w, (r * 300) / size - dev - w / 2);
    c.lineWidth = w; c.strokeStyle = e; c.stroke();
  }
}
/** Painted once per size and texture, then copied: a row of tiles costs one paint, not one each. */
const painted = new Map<string, HTMLCanvasElement>();
function foilOf(size: number, tex: HTMLImageElement | null, r: number, look: Look = {}) {
  const key = `${size}/${r}/${look.tone ?? "gold"}${look.edge ? "e" : ""}${tex ? "t" : ""}`;
  let cv = painted.get(key);
  if (!cv) { cv = document.createElement("canvas"); paintFoil(cv, size, tex, r, look); painted.set(key, cv); }
  return cv;
}
function copyFoil(to: HTMLCanvasElement, size: number, tex: HTMLImageElement | null, r: number, look?: Look) {
  const from = foilOf(size, tex, r, look);
  to.width = from.width; to.height = from.height;
  const c = to.getContext("2d")!;
  c.globalCompositeOperation = "copy";
  c.drawImage(from, 0, 0);
  c.globalCompositeOperation = "source-over";
  c.setTransform(from.width / size, 0, 0, from.height / size, 0, 0); // scratches are in card units
}
export function Foil({ size, r = 22, tone, edge, className }: { size: number; r?: number; className?: string } & Look) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { let on = true; copyFoil(ref.current!, size, null, r, { tone, edge }); loadGrain().then((t) => on && ref.current && copyFoil(ref.current, size, t, r, { tone, edge })); return () => { on = false; }; }, [size, r, tone, edge]);
  return <canvas ref={ref} className={className} style={{ width: size, height: size }} aria-hidden />;
}

/* ───────────── what's inside ───────────── */

/** hue: what kind of good news it is (DESIGN.md: lime money, violet next step, sun offers) */
export const toneOf = (p: Prize) => (p.kind === "cash" ? "good" : isPerk(offerById(p.offer)) ? "next" : "warn");
export function prizeWords(p: Prize): { title: string; short: string; body: string; cta?: [string, string] } {
  if (p.kind === "cash") return { title: `₹${num(p.amount)} is in your wallet`, short: `₹${num(p.amount)}`, body: "Added to your wallet" };
  const o = offerById(p.offer);
  if (isPerk(o)) return { title: o.title, short: o.title, body: o.what, cta: o.id === "perk-boost" ? ["Use it", "/profile/boosts"] : o.id === "perk-early" ? ["See what's open early", "/challenges"] : ["See when it's ready", "/rewards/mine"] };
  if (isPlan(o)) return { title: `${o.title}, free for ${o.term}`, short: `${o.title}, free`, body: `Worth ₹${num(o.mrp)} · doesn't renew`, cta: ["Turn it on", "/rewards/mine"] };
  const c = o as Coupon;
  return { title: `${c.off}% off ${c.on}`, short: `${c.off}% off ${c.on}`, body: `${c.brand} · ${c.days} days`, cta: ["See the code", "/rewards/mine"] };
}
/** The same prize at a stage card's size. */
export function PrizeFace({ p }: { p: Prize }) {
  const o = p.kind === "offer" ? offerById(p.offer) : null;
  return (
    <span className="rr-prize" data-tone={toneOf(p)}>
      {p.kind === "cash" ? <><span className="v-display text-[50px] leading-none tracking-[-0.04em] tnum">₹{num(p.amount)}</span><span className="mt-2.5 text-[13px] font-semibold text-white/70">cashback</span></>
        : o && isPerk(o) ? <><Obj obj={o.obj} size={76} /><span className="mt-1.5 text-[15px] font-semibold">{o.title}</span></>
        : o && isPlan(o) ? <><Mark o={o} size={60} /><span className="mt-3 text-[15px] font-semibold">{o.title}</span><span className="mt-0.5 text-[13px] text-white/70">Free for {o.term}</span></>
        : <><span className="v-display text-[50px] leading-none tracking-[-0.04em] tnum">{(o as Coupon).off}%</span><span className="mt-2.5 text-[13px] font-semibold text-white/70">off {(o as Coupon).on}</span></>}
    </span>
  );
}
function Inside({ p }: { p: Prize }) {
  const o = p.kind === "offer" ? offerById(p.offer) : null;
  if (p.kind === "cash") return <><span className="v-display text-[76px] leading-none tracking-[-0.04em] tnum"><span className="mr-[.04em]">₹</span>{num(p.amount)}</span><span className="mt-4 text-[15px] font-semibold text-muted">cashback</span></>;
  if (o && isPerk(o)) return <><Obj obj={o.obj} size={124} /><span className="mt-3 text-[20px] font-semibold">{o.title}</span></>;
  if (o && isPlan(o)) return <><Mark o={o} size={96} /><span className="mt-5 text-[20px] font-semibold">{o.title}</span><span className="mt-1 text-[15px] text-muted">Free for {o.term}</span></>;
  const c = o as Coupon;
  return <><span className="v-display text-[76px] leading-none tracking-[-0.04em] tnum">{c.off}%</span><span className="mt-4 text-[15px] font-semibold text-muted">off {c.on}</span></>;
}

/* ───────────── scratching ───────────── */

// BRUSH 26 (was 23) and ENOUGH 0.45 (was 0.52): a card gives up a little sooner, so it feels responsive on a first try
const SIZE = 300, BRUSH = 26, CELLS = 20, ENOUGH = 0.45, RADIUS = 20; // 20 on 300: the same squarer corner as the 12px room cards
/** Tears the foil along one stroke, and ticks off the cells it uncovers in `hit`. */
function tear(c: CanvasRenderingContext2D, [px, py]: [number, number], [x, y]: [number, number], size: number, brush: number, hit: Set<number>) {
  const steps = Math.max(1, Math.ceil(Math.hypot(x - px, y - py) / 5)), cell = size / CELLS, n = Math.ceil(brush / cell);
  c.globalCompositeOperation = "destination-out";
  for (let i = 1; i <= steps; i++) {
    const qx = px + ((x - px) * i) / steps, qy = py + ((y - py) * i) / steps;
    c.beginPath();
    c.arc(qx, qy, brush - 3, 0, 7);
    // a torn edge, not a clean line
    for (let k = 0; k < 4; k++) { const a = Math.random() * 6.3, d = brush - 4 + Math.random() * 5; c.moveTo(qx, qy); c.arc(qx + Math.cos(a) * d, qy + Math.sin(a) * d, 1 + Math.random() * 3.4, 0, 7); }
    c.fill();
    const cx = Math.floor(qx / cell), cy = Math.floor(qy / cell);
    for (let gx = cx - n; gx <= cx + n; gx++) for (let gy = cy - n; gy <= cy + n; gy++)
      if (gx >= 0 && gy >= 0 && gx < CELLS && gy < CELLS && Math.hypot((gx + 0.5) * cell - qx, (gy + 0.5) * cell - qy) < brush) hit.add(gy * CELLS + gx);
  }
}

/**
 * The foil over a card in the reward room. Once `armed` it scratches under your finger, right there on the stage; when
 * half is gone it calls onEnough, and `gone` lifts the rest away. Sealed and unarmed it's only a picture, so swipes pass through.
 */
export function StageFoil({ size, r = 22, tone, armed, gone, onEnough }: { size: number; r?: number; tone: FoilTone; armed: boolean; gone: boolean; onEnough: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const s = useRef({ last: null as [number, number] | null, box: null as DOMRect | null, queue: [] as [number, number][], hit: new Set<number>(), raf: 0, buzz: 0, done: false });
  useEffect(() => {
    const st = s.current;
    let on = true;
    copyFoil(ref.current!, size, null, r, { tone, edge: true });
    loadGrain().then((t) => { if (on && ref.current && !st.hit.size) copyFoil(ref.current, size, t, r, { tone, edge: true }); });
    return () => { on = false; cancelAnimationFrame(st.raf); st.raf = 0; };
  }, [size, r, tone]);
  // one canvas update a frame, however fast the finger
  const flush = () => {
    const st = s.current, c = ref.current?.getContext("2d");
    st.raf = 0;
    const q = st.queue;
    st.queue = [];
    if (!c || st.done) return;
    for (const p of q) { tear(c, st.last ?? p, p, size, 17, st.hit); st.last = p; }
    const now = performance.now();
    if (q.length && now - st.buzz > 70) { st.buzz = now; navigator.vibrate?.(4); }
    if (st.hit.size / (CELLS * CELLS) >= ENOUGH) { st.done = true; navigator.vibrate?.([12, 50, 22]); onEnough(); }
  };
  const add = (e: { clientX: number; clientY: number }, el: Element) => { const b = (s.current.box ??= el.getBoundingClientRect()); s.current.queue.push([((e.clientX - b.left) / b.width) * size, ((e.clientY - b.top) / b.height) * size]); };
  const end = () => { cancelAnimationFrame(s.current.raf); flush(); s.current.last = null; };
  return (
    <canvas ref={ref} className="rr-foil" data-armed={armed || undefined} data-gone={gone || undefined} style={{ width: size, height: size }} aria-hidden
      onPointerDown={armed ? (e) => { e.stopPropagation(); try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* no live pointer to hold */ } const st = s.current; st.last = null; st.box = null; add(e, e.currentTarget); st.raf ||= requestAnimationFrame(flush); } : undefined}
      onPointerMove={armed ? (e) => {
        e.stopPropagation();
        if (!e.buttons) return;
        s.current.box = null; // the card may still be growing as the finger starts: measure it fresh
        const all = e.nativeEvent.getCoalescedEvents?.();
        for (const p of all?.length ? all : [e.nativeEvent]) add(p, e.currentTarget);
        s.current.raf ||= requestAnimationFrame(flush);
      } : undefined}
      onPointerUp={armed ? (e) => { e.stopPropagation(); end(); } : undefined} onPointerCancel={armed ? end : undefined} />
  );
}
type Start = "sealed" | "half" | "done";

/**
 * One card, full screen. You see only what you uncover; the light behind it grows as you go, and takes the prize's colour
 * once half the foil is gone and the rest lets go. The prize is yours at that moment, not when you tap a button.
 */
function ScratchScreen({ card, start = "sealed", next, nextLabel, onNext, onClose }: { card: ScratchCard; start?: Start; next: boolean; nextLabel: string; onNext: () => void; onClose: () => void }) {
  const foil = useRef<HTMLCanvasElement>(null), dust = useRef<HTMLCanvasElement>(null), stage = useRef<HTMLDivElement>(null), box = useRef<DOMRect | null>(null);
  const still = useRef(false);
  const [done, setDone] = useState(start === "done");
  const [begun, setBegun] = useState(start !== "sealed");
  const s = useRef({ last: null as [number, number] | null, hit: new Set<number>(), done: start === "done", buzz: 0, raf: 0, bits: [] as { x: number; y: number; vx: number; vy: number; r: number; a: number; c: string }[] });
  const words = prizeWords(card.prize);

  const reveal = useCallback(() => {
    if (s.current.done) return;
    s.current.done = true;
    navigator.vibrate?.([12, 50, 22]);
    stage.current?.querySelector<HTMLElement>(".sc-light")?.style.setProperty("--lit", "1");
    openCard(card.id);
    setBegun(true);
    setDone(true);
  }, [card.id]);

  // flecks of foil falling away from the finger
  const fly = useCallback(() => {
    const st = s.current, cv = dust.current, c = cv?.getContext("2d");
    if (!cv || !c) return;
    c.clearRect(0, 0, cv.width, cv.height);
    st.bits = st.bits.filter((b) => b.a > 0);
    for (const b of st.bits) { b.vy += 0.22; b.x += b.vx; b.y += b.vy; b.a -= 0.022; c.globalAlpha = Math.max(0, b.a); c.fillStyle = b.c; c.fillRect(b.x, b.y, b.r, b.r * 0.7); }
    c.globalAlpha = 1;
    st.raf = st.bits.length ? requestAnimationFrame(fly) : 0;
  }, []);

  const rub = useCallback((x: number, y: number, quiet?: boolean) => {
    const st = s.current, c = foil.current?.getContext("2d");
    if (!c || st.done) return;
    tear(c, st.last ?? [x, y], [x, y], SIZE, BRUSH, st.hit);
    st.last = [x, y];
    const part = st.hit.size / (CELLS * CELLS);
    if (quiet) return;
    const now = performance.now();
    if (now - st.buzz > 70) { st.buzz = now; navigator.vibrate?.(4); }
    if (!still.current && st.bits.length < 70) {
      for (let i = 0; i < 3; i++) st.bits.push({ x: x + 50 + (Math.random() - 0.5) * 30, y: y + 50 + (Math.random() - 0.5) * 30, vx: (Math.random() - 0.5) * 3, vy: -Math.random() * 2.4, r: 1.5 + Math.random() * 3, a: 1, c: ["#e9d59c", "#c7a75c", "#9f7e3a"][i] });
      if (!st.raf) st.raf = requestAnimationFrame(fly);
    }
    if (part >= ENOUGH) reveal();
  }, [fly, reveal]);

  /** the light behind follows how much is uncovered: written once a frame, not on every finger move */
  const light = useCallback(() => {
    if (s.current.done) return;
    stage.current?.querySelector<HTMLElement>(".sc-light")?.style.setProperty("--lit", Math.min(1, s.current.hit.size / (CELLS * CELLS) / ENOUGH).toFixed(3));
  }, []);
  /** finger moves queue up and are scratched together on the next frame: one canvas update a frame, however fast the touch */
  const queue = useRef<[number, number][]>([]), frame = useRef(0);
  const flush = useCallback(() => {
    frame.current = 0;
    const q = queue.current;
    queue.current = [];
    for (const [x, y] of q) rub(x, y);
    light();
  }, [rub, light]);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  useEffect(() => {
    const st = s.current;
    if (start === "done") { stage.current?.querySelector<HTMLElement>(".sc-light")?.style.setProperty("--lit", "1"); return; }
    still.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let on = true;
    const half = () => { if (start === "half") { st.last = null; for (let i = 0; i <= 40; i++) rub(40 + (i / 40) * 190, 120 + Math.sin(i * 0.9) * 42, true); st.last = null; light(); } };
    copyFoil(foil.current!, SIZE, null, RADIUS);
    half();
    // the texture arrives a moment later; don't repaint over a scratch that's already begun
    loadGrain().then((t) => { if (on && foil.current && (start === "half" || !st.hit.size)) { copyFoil(foil.current, SIZE, t, RADIUS); half(); } });
    return () => { on = false; cancelAnimationFrame(st.raf); st.raf = 0; };
  }, [start, rub, light]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);

  const at = (e: { clientX: number; clientY: number }, el: Element) => { const r = (box.current ??= el.getBoundingClientRect()); return [((e.clientX - r.left) / r.width) * SIZE, ((e.clientY - r.top) / r.height) * SIZE] as [number, number]; };
  return (
    <motion.div ref={stage} role="dialog" aria-modal="true" aria-label="Scratch card" className="sc-screen onb absolute inset-0 z-40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
      <Hero className={`v-aura-bleed absolute inset-0 flex flex-col ${done ? `fl-${toneOf(card.prize)}` : "fl-warn"}`} style={{ "--aura-k": 0, "--bleed-fade": "0px" } as CSSProperties}>
        <div className="sc-light" aria-hidden />
        <div className="flex h-[52px] shrink-0 items-center justify-end px-4" style={{ marginTop: "var(--safe-top)" }}>
          <button onClick={onClose} aria-label="Close" className="grid size-11 place-items-center rounded-full"><X size={22} /></button>
        </div>
        <div className="flex flex-1 flex-col items-center justify-center">
          <p className="pb-7 text-center text-[15px] font-semibold text-muted">{card.why}</p>
          <motion.div className="relative" style={{ width: SIZE, height: SIZE }} initial={{ scale: 0.8, rotate: -5, y: 40 }} animate={{ scale: done ? 1.04 : 1, rotate: 0, y: 0 }} transition={{ type: "spring", stiffness: 260, damping: 20 }}>
            <div className="sc-prize" aria-hidden={!done} data-tone={toneOf(card.prize)}><Inside p={card.prize} /></div>
            <canvas ref={foil} data-gone={done || undefined} data-fresh={!begun || undefined} className="sc-foil" aria-hidden
              onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setBegun(true); s.current.last = null; box.current = null; rub(...at(e, e.currentTarget)); light(); }}
              onPointerMove={(e) => {
                if (!e.buttons) return;
                const all = e.nativeEvent.getCoalescedEvents?.();
                for (const p of all?.length ? all : [e.nativeEvent]) queue.current.push(at(p, e.currentTarget));
                frame.current ||= requestAnimationFrame(flush);
              }}
              onPointerUp={() => { cancelAnimationFrame(frame.current); flush(); s.current.last = null; }}
              onPointerCancel={() => { cancelAnimationFrame(frame.current); flush(); s.current.last = null; }} />
            <canvas ref={dust} width={SIZE + 100} height={SIZE + 260} className="pointer-events-none absolute -top-[50px] -left-[50px]" aria-hidden />
          </motion.div>
        </div>
        {/* a fixed height, so the card doesn't jump when the words arrive */}
        <div className="flex h-[200px] shrink-0 flex-col px-5 pb-10 text-center" aria-live="polite">
          {done ? (
            <motion.div className="flex flex-1 flex-col" initial={start === "done" ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28, duration: 0.32 }}>
              <h2 className="sr-only">{words.title}</h2>
              <p className="text-[15px] leading-[1.4] text-muted">{words.body}</p>
              <div className="mt-auto flex flex-col gap-3">
                {words.cta ? <Link href={words.cta[1]} className="btn v-jelly w-full">{words.cta[0]}</Link> : <Button block onClick={next ? onNext : onClose}>{next ? nextLabel : "Done"}</Button>}
                {words.cta ? <SoftButton block onClick={next ? onNext : onClose}>{next ? nextLabel : "Done"}</SoftButton> : next && <SoftButton block onClick={onClose}>Done</SoftButton>}
              </div>
            </motion.div>
          ) : (
            <>
              <p className="text-[17px] font-semibold text-muted">{begun ? "Keep going" : "Scratch it"}</p>
              <button onClick={reveal} className="mx-auto mt-auto flex h-11 items-center px-4 text-[14px] font-semibold text-muted underline underline-offset-4">Open it for me</button>
            </>
          )}
        </div>
      </Hero>
    </motion.div>
  );
}

/** Gives a screen the full-screen card and the "how to get one" sheet, to put outside the scroll. `open` a card from anywhere on it. */
export function useScratch(first?: { card?: string; start?: Start }): { overlay: ReactNode; open: (id?: string) => void; how: () => void } {
  const d = useDemo();
  const [id, setId] = useState<string | null>(first?.card ?? null);
  const [start, setStart] = useState<Start | undefined>(first?.start);
  const [how, setHow] = useState(false);
  const pick = choosesInstead(d.place);
  const sealed = d.cards.filter((c) => !c.open);
  const card = d.cards.find((c) => c.id === id);
  const close = () => { setId(null); setStart(undefined); };
  const open = (x?: string) => { setStart(undefined); setId(x ?? sealed[0]?.id ?? null); };
  const sealedNow = useRef<string[]>([]);
  useEffect(() => { sealedNow.current = sealed.map((c) => c.id); });
  // a notification or a receipt can link straight to a card: /rewards?scratch=<id>
  useEffect(() => { const q = new URLSearchParams(window.location.search).get("scratch"); if (!q) return; window.history.replaceState(window.history.state, "", window.location.pathname); /* so Back doesn't open it again */ if (!first?.card && sealedNow.current.includes(q)) setId(q); }, [first?.card]);
  const next = nextPick(d.views);
  const rest = sealed.filter((c) => c.id !== id);
  return {
    open, how: () => setHow(true),
    overlay: (
      <AnimatePresence>
        {card && (!card.open || start === "done" || !pick) && (pick && !card.open
          ? <GiftSheet key={card.id} why={card.why} onClose={close} onPick={(offer) => { openCard(card.id, offer); setStart("done"); }} />
          : <ScratchScreen key={card.id} card={card} start={start} next={rest.length > 0} nextLabel={pick ? "Choose the next one" : "Scratch the next one"} onNext={() => open(rest[0].id)} onClose={close} />)}
        {how && (
          <InfoSheet key="how" title="Get a scratch card when" onClose={() => setHow(false)}>
            <ul className="flex flex-col gap-3">
              {[["challenge", "A challenge pays you"], ["post-live", `You reach ${next.label} views`], ["barter-deal", "You buy an app plan or gear"]].map(([o, t]) => <li key={t} className="flex items-center gap-3 text-[16px] font-semibold"><Obj obj={o} size={40} />{t}</li>)}
            </ul>
            <p className="mt-5 text-[14px] text-muted">{pick ? "In Tamil Nadu you choose instead of scratching." : "No card is empty."}</p>
            <Link href="/challenges" className="btn v-jelly mt-6 w-full">Find a challenge</Link>
          </InfoSheet>
        )}
      </AnimatePresence>
    ),
  };
}

/** On a receipt: the card this order earned. */
export function EarnedCard({ from }: { from: string }) {
  const card = useDemo().cards.find((c) => c.from === from && !c.open);
  if (!card) return null;
  return (
    <Link href={`/rewards?scratch=${card.id}`} className="mt-4 flex items-center gap-3.5 rounded-[18px] border border-line p-3">
      <span className="sc-tile !size-12 !rounded-[12px]"><Foil size={48} r={12} /></span>
      <span className="min-w-0 flex-1 text-[15px] font-semibold">You got a scratch card</span>
      <ArrowRight size={19} className="mr-1" />
    </Link>
  );
}
