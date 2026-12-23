"use client";
/**
 * Other ways to present the scratch cards, next to the room (components/reward-room.tsx). Same cards, same rules: a swipe
 * only ever moves the cards, a tap holds the front one still, and only then does the foil take the finger.
 * Compare them at /rewards/looks or from the board; Home B shows the picked one (lib/card-style.ts).
 *  - spiral: the cards climb a spiral stair, the front one facing you
 *  - fan: cards held in a hand, the picked one up front and larger, the rest turned outward
 *  - roll: one strip of joined cards, torn-off style, flat and the largest
 * One number drives everything: `pos`, which card is in front, as a fraction while a finger drags. Each look turns a card's
 * distance from the front into a transform, so the cards follow the finger exactly. Only transform and opacity change.
 */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { ChevronRight } from "@/components/icons";
import { DealFace, FLECKS, NextFace, RewardRoom, nameOf } from "@/components/reward-room";
import { PrizeFace, StageFoil, prizeWords } from "@/components/scratch";
import type { CardStyle, Look } from "@/lib/card-style";
import { openCard, openDeal, useDemo } from "@/lib/demo";
import { choosesInstead, type Deal, type ScratchCard } from "@/lib/rewards";
import "@/app/card-show.css";

interface Place { t: string; z: number; /** how dark, 0 to 1 */ shade: number; o: number }
interface Spec { /** card's side, its corner, the stage's height, px of drag per card */ size: number; r: number; height: number; step: number; /** with at least this many cards it goes round without end, so there is always one on either side */ loop?: number; place: (o: number) => Place }
const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));

/** How far aside a card is, `d` cards from the front: out by nearly its full half width halfway, then level. So two cards
 *  trading places are side by side as they pass, and only then does one slide behind the other. Without this they swap
 *  front and back while overlapping, which looks like one going through the other. */
const aside = (d: number, out: number, on: number) => (d < 0.62 ? out * Math.sin((d / 0.62) * (Math.PI / 2)) : out + (d - 0.62) * on);

const LOOKS: Record<Look, Spec> = {
  spiral: {
    size: 176, r: 12, height: 420, step: 190, loop: 5,
    place: (o) => {
      // far enough back that a turned card's near edge stays behind the card in front of it
      const d = Math.abs(o), x = Math.sign(o) * aside(d, 92, 18), z = -90 * d ** 1.25;
      return { t: `perspective(900px) translate3d(${x.toFixed(2)}px, ${(o * 72).toFixed(2)}px, ${z.toFixed(2)}px) rotateY(${(o * 34).toFixed(2)}deg)`,
        z: 1000 - Math.round(d * 100), shade: clamp(d * 0.26, 0, 0.6), o: clamp(2.6 - d, 0, 1) };
    },
  },
  fan: {
    size: 200, r: 14, height: 280, step: 170, loop: 5,
    place: (o) => {
      // the picked card is nearest, so it's the largest; the others stand further back and turn their faces outward
      const d = Math.abs(o), side = Math.sign(o), past = Math.max(0, d - 1), up = Math.max(0, 1 - d);
      const x = side * aside(d, 108, 52), z = d < 1 ? -190 * d ** 1.2 : -190 - 105 * past;
      const lean = side * (d < 1 ? 12 * d * d : 12 + 7 * past), turn = side * (d < 1 ? 36 * d : 36 + 10 * past);
      const y = 400 - Math.sqrt(400 * 400 - x * x) - up * 30 + 12; // the hand's curve, 400px round
      return { t: `perspective(900px) translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotate(${lean.toFixed(2)}deg) rotateY(${turn.toFixed(2)}deg)`,
        z: 1000 - Math.round(d * 100), shade: clamp(d * 0.22, 0, 0.5), o: clamp(2.6 - d, 0, 1) };
    },
  },
  roll: {
    size: 236, r: 5, height: 268, step: 236, loop: 4,
    place: (o) => ({ t: `translate3d(${(o * 236).toFixed(2)}px, 0, 0)`, z: 100 - Math.round(Math.abs(o) * 10), shade: clamp(Math.abs(o) * 0.45, 0, 0.45), o: Math.abs(o) < 1.9 ? 1 : 0 }),
  },
};

type Item = { key: string } & ({ kind: "gold"; c: ScratchCard } | { kind: "silver"; x: Deal } | { kind: "next" });

export function CardShow({ look, onChoose, onHow, title, action }: { look: Look; onChoose: (id: string) => void; onHow: () => void; title?: ReactNode; action?: ReactNode }) {
  const spec = LOOKS[look];
  const d = useDemo();
  const router = useRouter();
  const picks = choosesInstead(d.place);
  const [won, setWon] = useState<string[]>([]); // a prize opened here stays in its place until you leave the screen
  const items: Item[] = [
    ...d.cards.filter((c) => !c.open || won.includes(c.id)).map((c) => ({ key: c.id, kind: "gold" as const, c })),
    ...d.deals.filter((x) => !x.used).map((x) => ({ key: x.id, kind: "silver" as const, x })),
    { key: "next", kind: "next" },
  ];
  const n = items.length;
  const loop = !!spec.loop && n >= spec.loop;
  /** how far card k is from the front when `pos` is there; going round, the shorter way */
  const off = (k: number, pos: number) => { const o = k - pos; return loop ? o - n * Math.round(o / n) : o; };
  const [at, setAt] = useState(0);
  const [armed, setArmed] = useState(false);
  const [burst, setBurst] = useState<{ key: string; tone: "gold" | "silver" } | null>(null);
  const i = Math.min(at, n - 1);
  const root = useRef<HTMLDivElement>(null);
  const m = useRef({ pos: 0, goal: 0, v: 0, raf: 0, last: 0 }); // going round, pos and goal run on past the last card
  const drag = useRef<{ id: number; x: number; y: number; from: number; moved: boolean } | null>(null);
  const settle = useRef(0); // a finger still rubbing as the card opens must not swipe it away or tap through it

  const paint = () => {
    root.current?.querySelectorAll<HTMLElement>(".cs-card").forEach((el, k) => {
      const p = spec.place(off(k, m.current.pos));
      el.style.transform = p.t;
      el.style.zIndex = String(p.z);
      el.style.opacity = String(p.o);
      el.style.visibility = p.o ? "" : "hidden";
      el.style.setProperty("--shade", p.shade.toFixed(3));
    });
  };
  // after every render: a new look, a card used up, or the first paint
  useLayoutEffect(paint);
  const run = (to: number) => {
    const s = m.current;
    cancelAnimationFrame(s.raf);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { s.pos = to; s.v = 0; paint(); return; }
    s.last = performance.now();
    const frame = (now: number) => {
      // a spring with almost no overshoot, stepped finely so a slow frame can't upset it
      let dt = Math.min(0.05, (now - s.last) / 1000);
      s.last = now;
      while (dt > 0) { const h = Math.min(dt, 0.004); s.v += (-210 * (s.pos - to) - 27 * s.v) * h; s.pos += s.v * h; dt -= h; }
      if (Math.abs(s.pos - to) < 0.0008 && Math.abs(s.v) < 0.01) { s.pos = to; s.v = 0; paint(); return; }
      paint();
      s.raf = requestAnimationFrame(frame);
    };
    s.raf = requestAnimationFrame(frame);
  };
  useEffect(() => { const s = m.current; return () => cancelAnimationFrame(s.raf); }, []);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => el.toggleAttribute("data-off", !e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const go = (k: number) => { const to = loop ? k : clamp(k, 0, n - 1); m.current.goal = to; setArmed(false); setAt(((to % n) + n) % n); run(to); };

  const down = (e: PointerEvent) => {
    if (e.timeStamp < settle.current) { drag.current = null; return; }
    if (armed) { if (!(e.target as Element).closest?.(".cs-card[data-on]")) setArmed(false); drag.current = null; return; }
    if (!e.isPrimary) return;
    cancelAnimationFrame(m.current.raf); // catch the cards where they are
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, from: m.current.pos, moved: false };
  };
  const move = (e: PointerEvent) => {
    const g = drag.current, s = m.current;
    if (!g || g.id !== e.pointerId || !e.buttons) return;
    const dx = e.clientX - g.x;
    if (!g.moved) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - g.y)) return;
      g.moved = true;
      g.x = e.clientX; // start from here, so the cards don't jump the first 8px
      root.current?.setPointerCapture(e.pointerId);
      return;
    }
    let p = g.from - dx / spec.step;
    if (loop) { /* no ends */ } else if (p < 0) p *= 0.3; else if (p > n - 1) p = n - 1 + (p - n + 1) * 0.3; // a soft stop at either end
    const was = Math.round(s.pos);
    s.v = 0; s.pos = p;
    if (Math.round(p) !== was) navigator.vibrate?.(4); // a tick as each card comes to the front
    paint();
  };
  const up = (e: PointerEvent) => {
    const g = drag.current, s = m.current;
    if (!g || g.id !== e.pointerId) return;
    if (!g.moved) { if (s.pos !== s.goal) run(s.goal); return; }
    const dx = e.clientX - g.x, near = Math.round(s.pos), from = s.goal; // from where it was heading, so quick swipes add up
    // a short flick is one card; a long drag lands on whichever card is nearest
    go(Math.abs(dx) < 28 ? from : dx < 0 ? Math.max(from + 1, near) : Math.min(from - 1, near));
  };
  const cancel = () => { if (drag.current) { drag.current = null; run(m.current.goal); } };

  const sealed = (it: Item) => (it.kind === "gold" ? !it.c.open : it.kind === "silver" && !it.x.open && !picks);
  const reveal = (it: Item) => {
    if (it.kind === "next" || !sealed(it)) return;
    settle.current = performance.now() + 1000;
    setArmed(false);
    setBurst({ key: it.key, tone: it.kind });
    if (it.kind === "gold") { setWon((w) => [...w, it.c.id]); openCard(it.c.id); } else openDeal(it.x.id);
  };
  const tap = (e: MouseEvent, k: number, it: Item) => {
    if (e.detail && (drag.current?.moved || e.timeStamp < settle.current)) return; // the end of a swipe, not a tap
    if (k !== i) return go(m.current.goal + off(k, m.current.goal));
    if (armed) return;
    if (it.kind === "next") return onHow();
    if (sealed(it)) return it.kind === "gold" && picks ? onChoose(it.c.id) : setArmed(true);
    const to = it.kind === "silver" ? `/rewards/${it.x.offer}` : prizeWords(it.c.prize).cta?.[1];
    if (to) router.push(to);
  };
  const key = (e: KeyboardEvent) => { if (e.key === "ArrowRight") go(m.current.goal + 1); if (e.key === "ArrowLeft") go(m.current.goal - 1); if (e.key === "Escape") setArmed(false); };

  const on = items[i], shut = sealed(on);
  const cta = on.kind === "gold" ? prizeWords(on.c.prize).cta : undefined;
  return (
    <div className="cs" data-look={look} data-armed={armed || undefined} ref={root} style={{ "--cs": `${spec.size}px`, "--cr": `${spec.r}px` } as React.CSSProperties}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel} onKeyDown={key} role="group" aria-roledescription="carousel" aria-label="Your scratch cards">
      {title && <div className="flex items-center justify-between gap-3 px-5"><h2>{title}</h2>{action}</div>}
      <div className="cs-stage" style={{ height: spec.height }}>
        {items.map((it, k) => {
          const s = sealed(it), front = k === i;
          return (
            <button key={it.key} className="cs-card" data-on={front || undefined} data-sealed={s || undefined} data-new={burst?.key === it.key || undefined}
              tabIndex={front ? 0 : -1} aria-hidden={Math.abs(off(k, i)) > 1 || undefined} aria-label={nameOf(it, s, d.views, d.deals, d.place)} onClick={(e) => tap(e, k, it)}>
              <span className="rr-inside">{it.kind === "gold" ? <PrizeFace p={it.c.prize} /> : it.kind === "silver" ? <DealFace x={it.x} /> : <NextFace views={d.views} />}</span>
              {it.kind !== "next" && (s || burst?.key === it.key) && <StageFoil size={spec.size} r={spec.r} tone={it.kind} armed={armed && front} gone={!s} onEnough={() => reveal(it)} />}
              {s && front && !armed && <span className="rr-shine" />}
              {look === "roll" && <span className="cs-perf" data-l={loop || k > 0 || undefined} data-r={loop || k < n - 1 || undefined} aria-hidden />}
            </button>
          );
        })}
        {burst && <span key={burst.key} className="rr-burst" data-tone={burst.tone} aria-hidden>{FLECKS.map((f, k) => <i key={k} style={f} />)}</span>}
      </div>
      <div className="cs-foot">
        <div key={`${on.key}${shut}${armed}`} className="v-fade flex min-w-0 flex-1 items-center text-[14px] font-semibold whitespace-nowrap" aria-live="polite">
          {armed ? <span>Scratch it</span>
            : shut ? <><span className="truncate">{on.kind === "gold" ? on.c.why : on.kind === "silver" ? on.x.why : ""}</span><span className="shrink-0 whitespace-pre text-muted"> · tap to {picks ? "choose" : "scratch"}</span></>
            : on.kind === "silver" ? <Link href={`/rewards/${on.x.offer}`} className="btn v-jelly btn-sm">Buy it</Link>
            : cta ? <Link href={cta[1]} className="btn v-jelly btn-sm">{cta[0]}</Link>
            : on.kind === "gold" ? <span>It&apos;s in your wallet</span>
            : <button onClick={onHow} className="flex h-9 items-center gap-0.5">How to get it <ChevronRight size={16} className="text-muted" /></button>}
        </div>
        {armed ? <button onClick={() => reveal(on)} className="h-9 shrink-0 text-[14px] font-semibold text-muted underline underline-offset-4">Open it for me</button>
          : <span className="flex shrink-0 items-center gap-1.5" aria-hidden>{n > 1 && items.map((it, k) => <i key={it.key} className="rr-dot" data-on={k === i || undefined} data-tone={sealed(it) ? it.kind : undefined} />)}</span>}
      </div>
    </div>
  );
}

/** The scratch card section in a given style, with the air above and below that each needs. */
export function CardSection({ style, ...p }: { style: CardStyle; onChoose: (id: string) => void; onHow: () => void; title?: ReactNode; action?: ReactNode }) {
  // the room's ceiling and floor reach 28px past its box, so it needs 28 more on each side than the others
  if (style === "room") return <div className="pt-[52px] pb-7"><RewardRoom {...p} /></div>;
  return <div className="pt-9"><CardShow key={style} look={style} {...p} /></div>;
}
