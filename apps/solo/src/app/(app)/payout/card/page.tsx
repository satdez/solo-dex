"use client";
/** Card garage (Variation B): styling your payout card as a game, not a form. The card turns slowly on a lit
 *  turntable; each category swings the camera to its own angle; options are big tiles you swipe through, each with
 *  a rarity, and every pick lands on the card with one sweep of light. Nothing is locked: every option is yours to use.
 *  The lower half is a rotary dial (components/b/dial.tsx): the inner ring picks a category, the outer ring its
 *  options; turn them so an item lines up under the pointer. The dome in the middle is Hold to equip: it fills, then bursts. Reasons: docs/variation-b-rationale.md §8. */
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Ring } from "@/components/b/dial";
import { play, primeSfx, playEquipped, startCharge, type Charge } from "@/lib/sfx";
import { ArrowLeft, Layers, LayoutTemplate, Palette, RotateCcw, Type, Repeat2 } from "@/components/icons";
import { toast } from "@/components/kit";
import { useDemo } from "@/lib/demo";
import { creatorTier } from "@/components/b/profile-b";
import { goBack } from "@/lib/nav";
import { haptic } from "@/lib/haptics";
import { DEFAULT_CARD, PAINT_GLOW, PRESETS, SoloCard, Wordmark, screenTint, presetSwatch, readCard, saveCard, type CardStyle, type NameFont, type PresetId } from "@/components/b/solo-card";
import "@/app/b-card.css";
import "@/app/garage.css";

type Cat = "paint" | "finish" | "layout" | "name";
type Rarity = "common" | "rare" | "epic" | "legendary";
type Opt = { id: string; label: string; rarity: Rarity; on: (s: CardStyle) => boolean; apply: (s: CardStyle) => CardStyle; tile: React.ReactNode };

const RARITY: Record<Rarity, string> = { common: "Common", rare: "Rare", epic: "Epic", legendary: "Legendary" };
const PAINT_RARITY: Record<PresetId, Rarity> = { steel: "common", titanium: "rare", ivory: "common", obsidian: "common", midnight: "common", racing: "rare", copper: "rare", carbon: "epic", rose: "rare", pinstripe: "rare", jungle: "rare", molten: "epic", spectrum: "epic", pop: "rare", lime: "rare", holo: "epic", aurora: "epic", night: "legendary", pearl: "legendary" };

const CATS: { id: Cat; label: string; Icon: typeof Palette }[] = [
  { id: "paint", label: "Paint", Icon: Palette },
  { id: "finish", label: "Finish", Icon: Layers },
  { id: "layout", label: "Layout", Icon: LayoutTemplate },
  { id: "name", label: "Name", Icon: Type },
];

function optionsFor(cat: Cat, name: string, preset: PresetId): Opt[] {
  if (cat === "paint") return PRESETS.map((p) => ({
    id: p.id, label: p.label, rarity: PAINT_RARITY[p.id],
    on: (s) => s.preset === p.id, apply: (s) => ({ ...s, preset: p.id }),
    tile: <span className="gs-sw" style={presetSwatch(p.id)} />,
  }));
  if (cat === "finish") return ([
    ["metal", "Brushed metal", "rare"], ["vertical", "Vertical brush", "rare"], ["spun", "Spun metal", "epic"],
    ["disc", "Disc", "legendary"], ["gloss", "Gloss", "common"], ["matte", "Soft matte", "common"],
    ["linen", "Linen", "common"], ["fluted", "Fluted", "rare"],
  ] as const).map(([id, label, rarity]) => ({
    id, label, rarity, on: (s) => s.finish === id, apply: (s) => ({ ...s, finish: id }),
    tile: <span className="gs-sw gs-fin" data-fin={id} style={presetSwatch(preset)} />,
  }));
  if (cat === "layout") {
    const ink = PRESETS.find((p) => p.id === preset)?.ink === "dark" ? "#121214" : "#f4f4f2";
    return ([
      ["classic", "Classic", "common"],
      ["base", "Big Solo", "rare"], ["base-line", "Big Solo outline", "rare"],
      ["side", "Side Solo", "rare"], ["side-line", "Side Solo outline", "rare"],
      ["coin", "Coin", "epic"], ["coin-line", "Coin outline", "epic"],
    ] as const).map(([id, label, rarity]) => ({
      id, label, rarity, on: (s) => s.layout === id, apply: (s) => ({ ...s, layout: id }),
      tile: <span className="gs-sw" style={presetSwatch(preset)}><span className="gs-lay" data-l={id.split("-")[0]} data-line={id.endsWith("-line") || undefined} style={{ color: ink }}><Wordmark height={20} coin={id.startsWith("coin")} /></span></span>,
    }));
  }
    const looks: [string, string, NameFont, CardStyle["name"], Rarity][] = [
      ["sans-l", "Clean", "sans", "l", "common"], ["sans-xl", "Clean XL", "sans", "xl", "common"], ["serif-xl", "Editorial", "serif", "xl", "rare"],
      ["mono-m", "Terminal", "mono", "m", "rare"], ["game-xl", "Machined", "game", "xl", "epic"],
    ];
    return looks.map(([id, label, font, size, rarity]) => ({
      id, label, rarity, on: (s) => s.font === font && s.name === size, apply: (s) => ({ ...s, font, name: size }),
      tile: <span className="gs-type" data-font={font}>{name}</span>,
    }));
}

const diff = (a: CardStyle, b: CardStyle) => (Object.keys(a) as (keyof CardStyle)[]).filter((k) => a[k] !== b[k]).length;

export default function CardGarage() {
  const d = useDemo();
  const router = useRouter();
  const [saved, setSaved] = useState<CardStyle>(DEFAULT_CARD);
  const [s, setS] = useState<CardStyle>(DEFAULT_CARD);
  const [cat, setCat] = useState<Cat>("paint");
  const [flipped, setFlipped] = useState(false);
  const [spray, setSpray] = useState(0);
  const [done, setDone] = useState(false);
  const [wave, setWave] = useState(0);
  const tint = useMemo(() => screenTint(PAINT_GLOW[s.preset]), [s.preset]);
  useEffect(() => { const r = readCard(); setSaved(r); setS(r); primeSfx(); }, []);
  const opts = useMemo(() => optionsFor(cat, d.name, s.preset), [cat, d.name, s.preset]);
  const current = opts.find((o) => o.on(s)) ?? opts[0];
  const optIndex = Math.max(0, opts.indexOf(current));
  const changes = diff(s, saved);

  const choose = (o: Opt, final: boolean) => {
    setFlipped(false);
    if (final) { setSpray((n) => n + 1); haptic(8); }
    setS((x) => o.apply(x));
  };
  const switchCat = (c: Cat) => {
    if (c === cat) return;
    setCat(c);
    setFlipped(false);
  };
  const equip = () => {
    saveCard(s);
    setSaved(s);
    // a thunk, a whoosh with the rising colour, and a chime struck on the same beat; the wave and the buzz wait out the
    // speaker's delay so all three land together
    const lat = playEquipped();
    const hit = () => { setWave((n) => n + 1); haptic([22, 50, 14, 90, 40]); };
    if (lat > 8) setTimeout(hit, lat); else hit();
    // the colour blasts out of the dial and rises up the background first; "Equipped" follows once it has filled
    setTimeout(() => setDone(true), 1300);
    setTimeout(() => goBack(router), 2700);
  };

  return (
    <div className="gs absolute inset-0 overflow-hidden" data-cat={flipped ? "back" : cat}>
      <div className="gs-bg" aria-hidden />
      {/* equipped: the card's colour, released from the dial, rises up the black behind everything */}
      {wave > 0 && <span key={wave} className="gs-blast" aria-hidden style={{ "--tint": tint.fill, "--tint-hot": tint.hot } as CSSProperties} />}
      {/* top */}
      <div className="relative z-10 flex items-center justify-between px-4" style={{ paddingTop: "calc(var(--safe-top) + 6px)" }}>
        <button type="button" onClick={() => goBack(router)} aria-label="Back" className="b-chip b-press"><ArrowLeft size={19} /></button>
        <h1 className="sr-only">Card garage</h1>
        <button type="button" onClick={() => { setS(saved); setSpray((n) => n + 1); toast("Back to your equipped card"); }} aria-label="Undo changes" className="b-chip b-press"><RotateCcw size={17} /></button>
      </div>

      {/* the stage: spotlight, turntable, floor grid, the card under a moving camera */}
      <div className="gs-stage">
        <div className="gs-cone" aria-hidden />
        <div className="gs-floor" aria-hidden />
        <div className="gs-table" aria-hidden />
        <div className="gs-dust" aria-hidden>{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ "--x": `${(i * 37) % 100}%`, "--t": `${6 + (i % 5)}s`, "--dl": `${-i * 0.7}s` } as CSSProperties} />)}</div>
        <div className="gs-cam">
          <div className="gs-sway">
            <SoloCard size="page" who={{ name: d.name, handle: d.handle, balance: d.balance, to: d.upi }} style={s} tier={creatorTier(d)} flipped={flipped} onFlip={() => setFlipped(!flipped)} />
            <span key={spray} className="gs-spray" aria-hidden />
          </div>
        </div>
      </div>

      {/* the dial: what's under the pointer, then two rings and the dome */}
      <div className="dl" style={{ "--tint": tint.fill, "--tint-hot": tint.hot, "--tint-deep": tint.deep, "--tint-ink": tint.ink } as CSSProperties}>
        {/* the readout: a curved screen set into the bezel above the pointer, showing what's lined up */}
        <svg className="dl-screen" aria-hidden viewBox={`0 0 ${SCREEN.box * 2} ${SCREEN.box}`}
          style={{ width: SCREEN.box * 2, height: SCREEN.box, left: `calc(50% - ${SCREEN.box}px)`, top: DIAL.cy - SCREEN.box, "--glow": PAINT_GLOW[s.preset] } as CSSProperties}>
          <defs>
            <linearGradient id="dl-screen-housing" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a2a2e" /><stop offset=".5" stopColor="#151517" /><stop offset="1" stopColor="#0d0d0f" /></linearGradient>
            <radialGradient id="dl-screen-glow" gradientUnits="userSpaceOnUse" cx={SCREEN.box} cy={SCREEN.box} r={SCREEN.ro}>
              <stop offset={(SCREEN.ri + 1) / SCREEN.ro} className="dl-glow-stop" stopOpacity=".55" />
              <stop offset={(SCREEN.ri + 6) / SCREEN.ro} className="dl-glow-stop" stopOpacity=".16" />
              <stop offset={(SCREEN.ri + 16) / SCREEN.ro} className="dl-glow-stop" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="dl-screen-glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#141417" /><stop offset=".45" stopColor="#050506" /><stop offset="1" stopColor="#020203" /></linearGradient>
          </defs>
          <path d={SCREEN.housing} fill="url(#dl-screen-housing)" stroke="url(#dl-screen-housing)" strokeWidth="16" strokeLinejoin="round" />
          <path d={SCREEN.glass} fill="url(#dl-screen-glass)" stroke="url(#dl-screen-glass)" strokeWidth="12" strokeLinejoin="round" />
          {/* the backlight: the card's paint colour rising from the screen's lower edge, along its curve */}
          <path d={SCREEN.glass} fill="url(#dl-screen-glow)" stroke="url(#dl-screen-glow)" strokeWidth="12" strokeLinejoin="round" />
          <path d={SCREEN.glare} fill="rgb(255 255 255 / .05)" />
          <path id="dl-name-arc" d={SCREEN.textArc} fill="none" />
          <text key={current.id + cat} className="dl-read-name"><textPath href="#dl-name-arc" startOffset="50%" textAnchor="middle">{current.label}</textPath></text>
        </svg>
        <span className="sr-only" aria-live="polite">{current.label}</span>
        <span className="dl-bezel" aria-hidden style={{ width: BEZEL * 2, height: BEZEL * 2, left: `calc(50% - ${BEZEL}px)`, top: DIAL.cy - BEZEL }}>
          <i style={{ "--a": "-48deg" } as CSSProperties} /><i style={{ "--a": "48deg" } as CSSProperties} />
        </span>
        <span className="dl-pointer" aria-hidden><i /></span>
        <Ring key={cat} label={`${cat} options`} className="dl-outer" r={DIAL.outer} w={DIAL.outer - DIAL.inner} cy={DIAL.cy} step={16} onTick={() => play("tick")}
          index={optIndex} onIndex={(i, final) => choose(opts[i], final)}
          items={opts.map((o) => ({ id: o.id, node: (
            <span className="dl-opt" data-r={o.rarity}>
              {o.tile}
              {o.on(saved) && <span className="dl-eq" aria-label="Equipped" />}
            </span>
          ) }))} />
        <Ring label="Categories" className="dl-inner" r={DIAL.inner} w={DIAL.inner - DIAL.hub} cy={DIAL.cy} step={30} onTick={() => play("tick")}
          index={CATS.findIndex((c) => c.id === cat)} onIndex={(i, final) => { if (final || i !== CATS.findIndex((c) => c.id === cat)) switchCat(CATS[i].id); }}
          items={CATS.map(({ id, label, Icon }) => ({ id, node: <span className="dl-cat"><Icon size={20} strokeWidth={2} weight={id === cat ? "fill" : "regular"} /><span>{label}</span></span> }))} />
                <span className="dl-slot" aria-hidden><i /></span>
        {/* mounted on the bezel: two toggles on the left, the flip button on the right */}
        <div className="dl-mount" style={onBezel(-38)}>
          <Toggle label="Shine" on={s.shine} onChange={() => { setS((x) => ({ ...x, shine: !x.shine })); setSpray((n) => n + 1); }} />
        </div>
        <div className="dl-mount" style={onBezel(-26.5)}>
          <Toggle label="Stealth" on={!s.amount} onChange={() => setS((x) => ({ ...x, amount: !x.amount }))} />
        </div>
        <div className="dl-mount" style={onBezel(31)}>
          <button type="button" className="mk-push" onClick={() => { play("toggle"); setFlipped(!flipped); }} aria-label={flipped ? "Show the front" : "Flip the card"}>
            <span className="mk-cap"><Repeat2 size={13} strokeWidth={2.4} /></span>
          </button>
        </div>
        {/* on equip: one ring of the card's colour runs out from the screen across both rings and the bezel */}
        {wave > 0 && <span key={`b${wave}`} className="dl-burst" aria-hidden style={{ left: "50%", top: DIAL.cy }} />}
        {wave > 0 && <span key={wave} className="dl-wave" aria-hidden
          style={{ width: BEZEL * 2, height: BEZEL * 2, left: `calc(50% - ${BEZEL}px)`, top: DIAL.cy - BEZEL, "--from": DIAL.hub / BEZEL } as CSSProperties} />}
        <span className="dl-hub-spill" aria-hidden style={{ width: DIAL.hub * 2.6, height: DIAL.hub * 1.4, left: `calc(50% - ${DIAL.hub * 1.3}px)`, top: DIAL.cy + DIAL.hub * .2 }} />
        <Hub disabled={changes === 0} label={changes === 0 ? "Equipped" : "Hold to equip"} onDone={equip} />
      </div>

      {done && (
        <div className="gs-done" role="status">
          <div className="gs-done-burst" aria-hidden>{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ "--a": `${i * 15}deg` } as CSSProperties} />)}</div>
          <div className="gs-done-title">Equipped</div>
          <div className="gs-sub mt-1">Your card is live on Payout</div>
        </div>
      )}
    </div>
  );
}

/** the dial's geometry, in px: the rings share one centre, below the bottom of the screen */
const DIAL = { cy: 384, outer: 250, inner: 178, hub: 108 };
/** the fixed metal bezel round the rings, and where things are mounted on it (deg from the top, along its middle) */
const BEZEL = 296;
/** a rounded annular sector (0deg = straight up) round a centre at (c, c), inset by k so a 2k round-joined stroke rounds it */
function arcPath(c: number, ro: number, ri: number, half: number, k: number) {
  const pt = (rad: number, a: number) => { const t = (a * Math.PI) / 180; return `${(c + rad * Math.sin(t)).toFixed(1)} ${(c - rad * Math.cos(t)).toFixed(1)}`; };
  const o = ro - k, i = ri + k, ao = half - (k / o) * (180 / Math.PI), ai = half - (k / i) * (180 / Math.PI);
  return `M${pt(o, -ao)}A${o} ${o} 0 0 1 ${pt(o, ao)}L${pt(i, ai)}A${i} ${i} 0 0 0 ${pt(i, -ai)}Z`;
}
/** the readout screen: a housing rising out of the bezel, ±19deg either side of the top, and the glass inside it */
const SCREEN = (() => {
  const box = 310, ro = 304, ri = 253, half = 17;
  const base = (ro + ri) / 2 - 4.5; // the text's baseline: glyphs sit centred in the glass
  const pt = (a: number) => { const t = (a * Math.PI) / 180; return `${(box + base * Math.sin(t)).toFixed(1)} ${(box - base * Math.cos(t)).toFixed(1)}`; };
  return { box,
    housing: arcPath(box, ro, ri, half, 7), glass: arcPath(box, ro - 2, ri + 2, half - .45, 6), ro, ri,
    glare: arcPath(box, ro - 3, ro - 12, half - 1.2, 0),
    textArc: `M${pt(-half - 10)}A${base} ${base} 0 0 1 ${pt(half + 10)}` };
})();
const onBezel = (deg: number): CSSProperties => {
  const r = (DIAL.outer + BEZEL) / 2, t = (deg * Math.PI) / 180;
  return { left: `calc(50% + ${(r * Math.sin(t)).toFixed(1)}px)`, top: DIAL.cy - r * Math.cos(t), transform: `translate(-50%, -50%) rotate(${deg}deg)` };
};

/** The dome in the middle of the dial. Press and hold: it fills from the bottom over 800ms; let go early and it drains.
 *  Enter or Space equips straight away. */
const HOLD = 800;
/**
 * The centre screen. Holding lights it from its rim inwards, closing on the finger, in the card's colour; at full it equips
 * and stays lit while the wave runs out. Letting go early drains the light back to the rim.
 */
function Hub({ label, sub, disabled, onDone }: { label: string; sub?: string; disabled: boolean; onDone: () => void }) {
  const el = useRef<HTMLButtonElement>(null);
  const raf = useRef(0);
  const p = useRef(0);
  const charge = useRef<Charge | null>(null); // the charge-up hum, while a finger is holding
  const finishing = useRef(false); // equipped: stay lit while the wave runs, even though the screen now reads "Equipped"
  const [holding, setHolding] = useState(false);
  const paint = (v: number) => {
    p.current = v;
    const b = el.current; if (!b) return;
    const ease = v < .5 ? 2 * v * v : 1 - (-2 * v + 2) ** 2 / 2;
    b.style.setProperty("--p", ease.toFixed(3));
    b.parentElement?.style.setProperty("--hub-p", ease.toFixed(3));
    charge.current?.set(ease);
  };
  const run = (to: number, ms: number, then?: () => void) => {
    cancelAnimationFrame(raf.current);
    const from = p.current, t0 = performance.now(), dur = ms * Math.abs(to - from);
    const step = (now: number) => {
      const k = dur ? Math.min(1, (now - t0) / dur) : 1;
      paint(from + (to - from) * k);
      if (k < 1) raf.current = requestAnimationFrame(step); else then?.();
    };
    raf.current = requestAnimationFrame(step);
  };
  useEffect(() => () => { cancelAnimationFrame(raf.current); charge.current?.stop("cancel"); }, []);
  useEffect(() => { if (disabled && !finishing.current) { cancelAnimationFrame(raf.current); paint(0); } }, [disabled]);
  const start = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (disabled) return;
    setHolding(true); haptic(5);
    charge.current?.stop("cancel"); charge.current = startCharge();
    run(1, HOLD, () => { finishing.current = true; setHolding(false); charge.current?.stop("done"); charge.current = null; onDone(); setTimeout(() => run(0, 900, () => { finishing.current = false; }), 1400); });
  };
  const stop = () => { if (!holding) return; setHolding(false); charge.current?.stop("cancel"); charge.current = null; run(0, 350); };
  return (
    <button ref={el} type="button" disabled={disabled} className="dl-hub" data-holding={holding || undefined} aria-label={sub ? `${label}. ${sub}` : label}
      style={{ width: DIAL.hub * 2, height: DIAL.hub * 2, left: `calc(50% - ${DIAL.hub}px)`, top: DIAL.cy - DIAL.hub }}
      onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}
      onKeyDown={(e) => { if (!disabled && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); onDone(); } }}
      onContextMenu={(e) => e.preventDefault()}>
      <span className="dl-hub-fill" aria-hidden><i /></span>
      <span className="dl-hub-spec" aria-hidden />
      <span className="dl-hub-text">
        <span className="dl-hub-label">{label}</span>
        {sub && <span className="dl-hub-sub">{sub}</span>}
      </span>
    </button>
  );
}

/** A small toggle switch: a metal knob that slides in a recessed track, a lamp beside the engraved label */
function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: () => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} className="mk-tog" data-on={on || undefined} onClick={() => { play("toggle"); haptic(4); onChange(); }}>
      <span className="flex items-center gap-1.5"><span className="mk-track"><span className="mk-knob" /></span><span className="mk-lamp" aria-hidden /></span>
      <span className="mk-label">{label}</span>
    </button>
  );
}
