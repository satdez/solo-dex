"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode, type RefObject } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, ChevronRight } from "@/components/icons";
import { num } from "@/lib/data";
import { openCard, openDeal, useDemo } from "@/lib/demo";
import { PLANS, choosesInstead, dealPrice, isPerk, isPlan, nextPick, offerById, type Coupon, type Deal, type Gear, type Offer, type Plan, type ScratchCard } from "@/lib/rewards";
import { Obj } from "./flow";
import { Mark } from "./rewards";
import { BOLT, Foil, PrizeFace, StageFoil, prizeWords, toneOf } from "./scratch";
import "@/app/reward-room.css";

/**
 * The reward room: a dark endless room with a prism floor, and one card floating in the middle. Every card is a scratch card, and every
 * scratch is a win. Gold foil: a prize, free. Silver foil: a price of your own, under the store's. Last comes your next
 * card, locked, with how close you are. Swipe (or tap a wall card) to bring the next one to the middle.
 * Tap the middle card to bring it close, then scratch it right there: the foil lifts off, what's inside rises, and the
 * card settles back with the one thing to do next. Scrolling and swiping move transforms only.
 */
type Item = { key: string } & ({ kind: "gold"; c: ScratchCard } | { kind: "silver"; x: Deal } | { kind: "next" });

/* The room is a window cut into the page: the sheet above and below overlap it by 28px (their round corners show the
   room behind). Its walls are real CSS 3D planes, painted once. Scrolling moves only two transforms: the scene lags the
   page (parallax) and the eye point moves, so the room's vanishing point shifts as you would see it through a window.
   Browsers with scroll-driven animations do that on the compositor (reward-room.css); others get it from here. */
const LOOK = 70; // px the eye point travels above or below the room's middle across a pass of the screen
function useScrollFallback(root: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el || CSS.supports("animation-timeline: view()") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, seen = false;
    const frame = () => {
      raf = 0;
      const r = el.getBoundingClientRect(), vh = innerHeight;
      // -1 when the room has just left the top of the screen, 1 when it has just come in at the bottom (as view() cover)
      const f = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2)));
      el.style.setProperty("--rr-f", f.toFixed(4));
      el.style.setProperty("--rr-o", `${(-f * LOOK).toFixed(2)}px`);
    };
    const on = () => { if (seen && !raf) raf = requestAnimationFrame(frame); };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) on(); });
    io.observe(el);
    addEventListener("scroll", on, { capture: true, passive: true });
    addEventListener("resize", on);
    return () => { io.disconnect(); removeEventListener("scroll", on, { capture: true }); removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, [root]);
}

/** how many cards are waiting in the room: for the heading over it */
export function useSealed() {
  const d = useDemo();
  return d.cards.filter((c) => !c.open).length + (choosesInstead(d.place) ? 0 : d.deals.filter((x) => !x.open && !x.used).length);
}

/** title/action: the room's own heading, on its ceiling, so it reads as this section's and not the one above the cut.
 *  top: the room opens the screen: it runs up behind the status bar, with the page's top bar on its ceiling.
 *  onChoose: where prizes by chance aren't allowed, a gold card opens a choice instead. onHow: how to get the next card */
export function RewardRoom({ onChoose, onHow, title, action, top }: { onChoose: (id: string) => void; onHow: () => void; title?: ReactNode; action?: ReactNode; top?: boolean }) {
  const d = useDemo();
  const router = useRouter();
  const picks = choosesInstead(d.place);
  // a prize opened here stays on its stage until you leave the screen; a deal stays until you use it
  const [won, setWon] = useState<string[]>([]);
  const items: Item[] = [
    ...d.cards.filter((c) => !c.open || won.includes(c.id)).map((c) => ({ key: c.id, kind: "gold" as const, c })),
    ...d.deals.filter((x) => !x.used).map((x) => ({ key: x.id, kind: "silver" as const, x })),
    { key: "next", kind: "next" },
  ];
  const [at, setAt] = useState(0);
  const [armed, setArmed] = useState(false); // the card on stage is held still and can be scratched
  const [burst, setBurst] = useState<{ key: string; tone: "gold" | "silver" } | null>(null);
  const i = Math.min(at, items.length - 1);
  const drag = useRef<{ x: number; moved: boolean } | null>(null);
  const settle = useRef(0); // a finger still rubbing as the card opens must not swipe it away or tap through it
  const root = useRef<HTMLDivElement>(null);
  useScrollFallback(root);
  // the floor and the dust rest while the room is off screen
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => el.toggleAttribute("data-off", !e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const go = (n: number) => { setArmed(false); setAt(Math.max(0, Math.min(items.length - 1, n))); };

  // Two modes, so a swipe never scratches and a scratch never swipes. Browsing: a finger anywhere, the card included, only
  // swipes the room; the cards move as a swipe lands, as they always have. A tap on the sealed card holds it still in its
  // place; only then does the foil take the finger. A tap anywhere else lets it go again.
  const down = (e: PointerEvent) => {
    if (e.timeStamp < settle.current) { drag.current = { x: e.clientX, moved: true }; return; }
    // the held card's foil keeps its own finger (StageFoil); a touch anywhere else lets it go
    if (armed && !(e.target as Element).closest?.('.rr-card[data-pos="on"]')) setArmed(false);
    drag.current = { x: e.clientX, moved: armed };
  };
  const move = (e: PointerEvent) => { const g = drag.current; if (g && e.buttons && !armed && Math.abs(e.clientX - g.x) > 8) g.moved = true; };
  const up = (e: PointerEvent) => {
    const g = drag.current;
    if (!g || armed || e.timeStamp < settle.current) return;
    const dx = e.clientX - g.x;
    if (g.moved && Math.abs(dx) > 36) go(i + (dx < 0 ? 1 : -1));
  };
  const sealed = (it: Item) => (it.kind === "gold" ? !it.c.open : it.kind === "silver" && !it.x.open && !picks);
  const reveal = (it: Item) => {
    if (it.kind === "next" || !sealed(it)) return;
    settle.current = performance.now() + 1000;
    setArmed(false);
    setBurst({ key: it.key, tone: it.kind });
    if (it.kind === "gold") { setWon((w) => [...w, it.c.id]); openCard(it.c.id); } else openDeal(it.x.id);
  };
  const tap = (e: MouseEvent, k: number, it: Item) => {
    if (e.detail && (drag.current?.moved || e.timeStamp < settle.current)) return; // the end of a swipe, not a tap (a key press has no detail)
    if (k !== i) return go(k);
    if (armed) return;
    if (it.kind === "next") return onHow();
    if (sealed(it)) return it.kind === "gold" && picks ? onChoose(it.c.id) : setArmed(true);
    const to = it.kind === "silver" ? `/rewards/${it.x.offer}` : prizeWords(it.c.prize).cta?.[1];
    if (to) router.push(to);
  };
  const key = (e: KeyboardEvent) => { if (e.key === "ArrowRight") go(i + 1); if (e.key === "ArrowLeft") go(i - 1); if (e.key === "Escape") setArmed(false); };

  const on = items[i];
  const shut = sealed(on);
  const cta = on.kind === "gold" ? prizeWords(on.c.prize).cta : undefined;
  return (
    <div>
      <div ref={root} className="rr" data-head={title ? "" : undefined} data-top={top || undefined} data-rising={shut || undefined} data-armed={armed || undefined} onPointerDown={down} onPointerMove={move} onPointerUp={up} onKeyDown={key}
        role="group" aria-roledescription="carousel" aria-label="Your scratch cards">
        <div className="rr-clip">
        <div className="rr-scene">
        <div className="rr-view">
        <Room />
        <div className="rr-cards">
          {items.map((it, k) => {
            const o = k - i, s = sealed(it), tone = it.kind === "silver" ? "silver" : "gold";
            return (
              <button key={it.key} className="rr-card" data-pos={o === 0 ? "on" : o < 0 ? (o === -1 ? "l" : "ll") : o === 1 ? "r" : "rr"}
                data-sealed={s || undefined} data-armed={(armed && o === 0) || undefined} data-new={burst?.key === it.key || undefined}
                tabIndex={o === 0 ? 0 : -1} aria-hidden={Math.abs(o) > 1 || undefined} aria-label={nameOf(it, s, d.views, d.deals, d.place)} onClick={(e) => tap(e, k, it)}>
                <span className="rr-float">
                  <span className="rr-face">
                    <span className="rr-inside">{it.kind === "gold" ? <PrizeFace p={it.c.prize} /> : it.kind === "silver" ? <DealFace x={it.x} /> : <NextFace views={d.views} />}</span>
                    {/* the foil stays mounted for the moment it lifts away */}
                    {it.kind !== "next" && (s || burst?.key === it.key) && <StageFoil size={176} r={12} tone={tone} armed={armed && o === 0} gone={!s} onEnough={() => reveal(it)} />}
                    {s && o === 0 && !armed && <span className="rr-shine" />}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        {burst && <span key={burst.key} className="rr-burst" data-tone={burst.tone} aria-hidden>{FLECKS.map((f, k) => <i key={k} style={f} />)}</span>}
        </div>
        </div>
        </div>
        {title && <div className="rr-head"><h2 className="text-[18px] font-semibold tracking-[-0.01em]">{title}</h2>{action}</div>}
        {/* on the front of the floor, at left: why you have this card, or once it's open, the one thing to do with it */}
        <div key={`${on.key}${shut}${armed}`} className="rr-bar v-fade text-[14px] font-semibold" aria-live="polite">
          {armed ? <span>Scratch it</span>
            : shut ? <><span className="truncate">{on.kind === "gold" ? on.c.why : on.kind === "silver" ? on.x.why : ""}</span><span className="shrink-0 whitespace-pre text-muted"> · tap to {picks ? "choose" : "scratch"}</span></>
            : on.kind === "silver" ? <Link href={`/rewards/${on.x.offer}`} className="btn v-jelly btn-sm">Buy it</Link>
            : cta ? <Link href={cta[1]} className="btn v-jelly btn-sm">{cta[0]}</Link>
            : on.kind === "gold" ? <span>It&apos;s in your wallet</span>
            : <button onClick={onHow} className="flex h-9 items-center gap-0.5">How to get it <ChevronRight size={16} className="text-muted" /></button>}
        </div>
        {armed ? <button onClick={() => reveal(on)} className="rr-dots text-[14px] font-semibold text-muted underline underline-offset-4">Open it for me</button> : (
          <span className="rr-dots" aria-hidden>
            {items.length > 1 && items.map((it, k) => <i key={it.key} className="rr-dot" data-on={k === i || undefined} data-tone={sealed(it) ? it.kind : undefined} />)}
          </span>
        )}
      </div>
    </div>
  );
}

/**
 * The way into the room from other screens: your cards held in a fan, one to scratch in front and two tucked behind it.
 * A card you've scratched stays in the fan and shows what it gave you. Only a picture, the whole of it one link; nothing is
 * scratched here. With nothing to scratch, the locked card is in front.
 */
type Held = { kind: "gold"; c: ScratchCard } | { kind: "silver"; x: Deal };
export function RewardFan() {
  const d = useDemo(), n = useSealed();
  const gold = d.cards.map((c) => ({ kind: "gold" as const, c })), silver = choosesInstead(d.place) ? [] : d.deals.filter((x) => !x.used).map((x) => ({ kind: "silver" as const, x }));
  const shut = (h: Held) => (h.kind === "gold" ? !h.c.open : !h.x.open);
  const front: Held | undefined = gold.find(shut) ?? silver.find(shut);
  // behind it: at right the last one you scratched, so it's there when you come back; at left the next one to scratch.
  // Either side falls back to the other kind
  const when = (h: Held) => (h.kind === "gold" ? h.c.openedAt : h.x.openedAt) ?? 0;
  const sealed = ([...silver, ...gold] as Held[]).filter((h) => shut(h) && h !== front);
  const won = ([...silver, ...gold] as Held[]).filter((h) => !shut(h)).sort((a, b) => when(b) - when(a));
  const right = won[0] && (when(won[0]) || sealed.length < 2) ? won.shift() : sealed[1];
  const left = sealed[0] ?? won[0];
  const ref = useRef<HTMLAnchorElement>(null);
  // they open out once, as they come into view; the eye rests off screen
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { el.toggleAttribute("data-off", !e.isIntersecting); if (e.intersectionRatio >= 0.5) el.setAttribute("data-open", ""); }, { threshold: [0, 0.5] });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Link ref={ref} href="/rewards" className="rf" aria-label={n ? `Explore rewards, ${n} card${n > 1 ? "s" : ""} to scratch` : "Explore rewards"}>
      <span className="rf-cards" aria-hidden>
        {([["l", left], ["r", right], ["on", front]] as const).map(([pos, h]) => (
          <span key={pos} className="rf-card" data-pos={pos} data-won={(h && !shut(h)) || undefined}>
            {h && shut(h) ? <Foil size={176} r={12} tone={h.kind} edge /> : <span className="rr-inside">{pos === "on" ? <NextFace views={d.views} /> : h ? <PeekFace h={h} /> : <span className="rr-next rf-none"><svg viewBox="50 19 20 24" width={44} height={53}><path d={BOLT} /></svg></span>}</span>}
          </span>
        ))}
      </span>
      {/* the apps say the money buys more than scratch cards: one way in to Rewards, not two */}
      <span className="btn-soft v-soft rf-go">{d.balance > 0 && <span className="rf-apps" aria-hidden>{PLANS.slice(0, 3).map((o) => <Mark key={o.id} o={o} size={26} />)}</span>}Explore <ArrowUpRight size={18} /></span>
    </Link>
  );
}

/** What a scratched card gave you, laid out in the strip of it that shows from behind the front card (its outer edge). */
function PeekFace({ h }: { h: Held }) {
  if (h.kind === "silver") {
    const o = offerById(h.x.offer) as Offer & (Gear | Plan);
    return (
      <span className="rf-peek" data-photo>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={o.cover} alt="" draggable={false} />
        <span className="rf-strip">{isPlan(o) && o.logo && <Mark o={o} size={38} />}<b className="tnum">₹{num(h.x.price)}</b></span>
      </span>
    );
  }
  const p = h.c.prize, o = p.kind === "offer" ? offerById(p.offer) : null;
  return (
    <span className="rr-prize rf-peek" data-tone={toneOf(p)}>
      <span className="rf-strip">
        {p.kind === "cash" ? <><b className="tnum">₹{num(p.amount)}</b><small>cashback</small></>
          : o && isPerk(o) ? <Obj obj={o.obj} size={52} />
          : o && isPlan(o) ? <><Mark o={o} size={42} /><small>Free</small></>
          : <><b className="tnum">{(o as Coupon).off}%</b><small>off</small></>}
      </span>
    </span>
  );
}

export function nameOf(it: Item, sealed: boolean, views: string, deals: Deal[], place: string) {
  if (it.kind === "next") return `Next scratch card, locked: ${nextPick(views).left} more views, at ${nextPick(views).label}`;
  if (sealed) return it.kind === "gold" ? `Scratch card, a prize: ${it.c.why}` : `Scratch card, a price of your own: ${it.x.why}`;
  if (it.kind === "gold") return prizeWords(it.c.prize).title;
  const o = dealPrice(offerById(it.x.offer), deals, place);
  return `${o.title}, your price ₹${num(o.price)}`;
}

/** under silver: the thing, at your price, with the store's struck through */
export function DealFace({ x }: { x: Deal }) {
  const o = offerById(x.offer) as Offer & (Gear | Plan);
  return (
    <span className="rr-deal">
      <span className="relative block min-h-0 flex-1 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={o.cover} alt="" className="size-full object-cover" draggable={false} />
        {isPlan(o) && o.logo && <span className="absolute bottom-2 left-3"><Mark o={o} size={30} /></span>}
      </span>
      <span className="block px-3 pt-2 pb-2.5 text-left">
        <span className="block truncate text-[14px] leading-[18px] font-semibold">{o.title}</span>
        <span className="mt-0.5 flex items-baseline gap-1.5"><span className="text-[18px] leading-[24px] font-semibold tnum">₹{num(x.price)}</span><span className="text-[12px] text-muted line-through tnum">₹{num(o.price)}</span></span>
        <span className="block truncate text-[12px] leading-[16px] font-semibold text-good tnum">₹{num(o.price - x.price)} off for you{isPlan(o) ? `, ${o.term}` : ""}</span>
      </span>
    </span>
  );
}
/** The card that isn't yours yet: an eye, waiting on your views, and how many are left. */
export function NextFace({ views }: { views: string }) {
  const next = nextPick(views);
  return (
    <span className="rr-next">
      <Eye />
      <span className="v-display mt-2.5 text-[38px] leading-none tracking-[-0.04em] tnum">{next.left}</span>
      <span className="mt-2 text-[13px] font-semibold text-white/70">views to your next card</span>
    </span>
  );
}

/** One eye, for the views you're waiting on: it looks left, looks right, and blinks (rr-look-around, rr-blink). */
function Eye() {
  return (
    <svg className="rr-eye" viewBox="0 0 88 56" width={84} height={53} aria-hidden>
      <defs>
        <clipPath id="rr-eye-lids"><path d={LIDS} /></clipPath>
        <radialGradient id="rr-iris"><stop offset=".35" stopColor="#2f6bff" /><stop offset="1" stopColor="#35d9f2" /></radialGradient>
      </defs>
      <g className="rr-eye-ball">
        <path d={LIDS} fill="#fff" />
        <g clipPath="url(#rr-eye-lids)"><g className="rr-eye-iris">
          <circle cx="44" cy="28" r="16" fill="url(#rr-iris)" />
          <circle cx="44" cy="28" r="7.5" fill="#0d0d1c" />
          <circle cx="49.5" cy="22" r="3.4" fill="#fff" />
        </g></g>
      </g>
    </svg>
  );
}
const LIDS = "M3 28C14 11 28 4 44 4S74 11 85 28C74 45 60 52 44 52S14 45 3 28Z";

/** Dust hanging in the room, from deep inside to just behind the card on stage. Placed by the golden ratio: scattered, but the
 *  same on server and client. x/y: where; z: how deep; s: size; o: brightness; t: one slow drift, started partway through. */
const DUST = Array.from({ length: 22 }, (_, k) => {
  const at = (n: number) => ((k + 1) * n) % 1;
  const z = Math.round(-420 + at(0.7549) * 400), t = 11 + at(0.4142) * 9;
  return {
    "--mx": `${(at(0.618) * 100).toFixed(1)}%`, "--my": `${Math.round(-10 + at(0.5698) * 250)}px`, "--mz": `${z}px`,
    "--ms": `${(2 + at(0.3247) * 2).toFixed(1)}px`, "--mo": (0.3 + at(0.8191) * 0.45).toFixed(2),
    "--mdx": `${Math.round((at(0.2361) - 0.5) * 60)}px`, "--mdy": `${-Math.round(24 + at(0.4656) * 44)}px`,
    "--mt": `${t.toFixed(1)}s`, "--md": `${(-t * at(0.5321)).toFixed(1)}s`,
  } as CSSProperties;
});

/** flecks of foil thrown out as the card opens: an even fan, every other one further */
export const FLECKS = Array.from({ length: 18 }, (_, k) => {
  const a = (k / 18) * Math.PI * 2 + 0.2, r = k % 2 ? 150 : 112;
  return { "--fx": `${Math.round(Math.cos(a) * r)}px`, "--fy": `${Math.round(Math.sin(a) * r * 0.8)}px`, "--fs": `${3 + (k % 3)}px`, "--fr": `${k * 47}deg` } as CSSProperties;
});

/** The floor's light: a spectrum cut into columns, each a step behind its inner neighbour, so together they point into the
 *  distance. Painted once on a tiny canvas and stretched about 6 times, so it comes out softly blurred with no blur filter to
 *  run every frame. It slides one spectrum toward the far end and starts over (rr-prism). */
const COLS = 16, PERIOD = 440, SHEET = 1630; // px on the floor; SHEET = the floor's 1190 + one spectrum to slide
/** far to near: the cool leading edge, the white-hot middle, the warm tail breaking up into blocks */
const SPECTRUM: [number, string][] = [[0, "#0b2a9a00"], [0.09, "#0b2a9a"], [0.2, "#1580ea"], [0.29, "#56cfd6"], [0.39, "#fdf1cd"], [0.49, "#ffc93f"], [0.6, "#ff7f1f"], [0.69, "#e8382d"],
  [0.69, "#b02a52"], [0.75, "#b02a52"], [0.75, "#5b2a8c"], [0.81, "#5b2a8c"], [0.81, "#14246e"], [0.87, "#14246e"], [0.87, "#14246e00"], [1, "#14246e00"]];
function Prism() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current, c = cv?.getContext("2d");
    if (!cv || !c) return;
    const w = cv.width / COLS, k = cv.height / SHEET;
    c.clearRect(0, 0, cv.width, cv.height);
    for (let col = 0; col < COLS; col++) {
      const step = (Math.abs(col - (COLS - 1) / 2) - 0.5) * 30;
      for (let y = step - PERIOD; y < SHEET; y += PERIOD) {
        const g = c.createLinearGradient(0, y * k, 0, (y + PERIOD) * k);
        SPECTRUM.forEach(([at, color]) => g.addColorStop(at, color));
        c.fillStyle = g;
        c.fillRect(col * w, y * k, w, PERIOD * k);
      }
      // shaded along one edge, like a blade of glass
      c.globalCompositeOperation = "source-atop";
      c.fillStyle = "rgb(0 0 0 / .26)";
      c.fillRect(col * w, 0, w / 4, cv.height);
      c.globalCompositeOperation = "source-over";
    }
  }, []);
  return <canvas ref={ref} className="rr-prism" width={COLS * 4} height={272} />;
}

/** the room as planes in 3D (sizes in reward-room.css): the dark at the end, floor, ceiling, two side walls, the card's shadow, dust in the air */
function Room() {
  return (
    <>
      {["back", "wall-l", "wall-r"].map((k) => <i key={k} className={`rr-p rr-${k}`} aria-hidden />)}
      {/* the same light runs overhead: the ceiling mirrors the floor, so the room glows above and below the card */}
      <i className="rr-p rr-ceil" aria-hidden><Prism /></i>
      <i className="rr-p rr-floor" aria-hidden><Prism /></i>
      <i className="rr-p rr-shade" aria-hidden />
      {DUST.map((m, k) => <i key={k} className="rr-mote" style={m} aria-hidden />)}
    </>
  );
}
