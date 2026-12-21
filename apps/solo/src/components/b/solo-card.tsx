"use client";
/** Variation B's payout card: bigger, the Solo wordmark large, your name large, and yours to style (card studio,
 *  /payout/card). The back carries a QR of your Solo creator profile: a brand at a meetup scans it to see your work
 *  and invite you to a challenge. The style is saved on the phone (localStorage "solo-card") and shared live between
 *  Payout and the studio. */
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { playFlip } from "@/lib/sfx";
import qrcode from "qrcode-generator";
import { num } from "@/lib/data";
import { useTilt } from "@/lib/use-tilt";
import { CountUp } from "@/components/motion";
import { UpiMark } from "@/components/upi-mark";
import { WM_L, WM_O, WM_S } from "@/components/solo-logo";
import "@/app/b-card.css";

export type PresetId = "steel" | "obsidian" | "holo" | "lime" | "aurora" | "night" | "pearl" | "titanium" | "racing" | "copper" | "midnight" | "ivory" | "carbon" | "rose" | "pinstripe" | "jungle" | "molten" | "spectrum" | "pop";
export type NameFont = "sans" | "serif" | "mono" | "game";
export type Edge = "none" | "lime" | "pink" | "violet" | "gold";
export const FINISHES = ["metal", "vertical", "spun", "disc", "gloss", "matte", "linen", "fluted"] as const;
export type Finish = (typeof FINISHES)[number];
/** where the big engraved mark sits; "-line" engraves only its outline */
export type Layout = "classic" | "base" | "side" | "coin" | "base-line" | "side-line" | "coin-line";
export type CardStyle = { preset: PresetId; finish: Finish; layout: Layout; name: "m" | "l" | "xl"; font: NameFont; edge: Edge; amount: boolean; shine: boolean };
export const PRESETS: { id: PresetId; label: string; ink: "light" | "dark" }[] = [
  { id: "steel", label: "Brushed steel", ink: "dark" },
  { id: "titanium", label: "Champagne titanium", ink: "dark" },
  { id: "ivory", label: "Ivory ceramic", ink: "dark" },
  { id: "obsidian", label: "Obsidian", ink: "light" },
  { id: "midnight", label: "Midnight blue", ink: "light" },
  { id: "racing", label: "Racing green", ink: "light" },
  { id: "copper", label: "Copper", ink: "light" },
  { id: "carbon", label: "Carbon fibre", ink: "light" },
  { id: "rose", label: "Rose metal", ink: "dark" },
  { id: "pinstripe", label: "Navy pinstripe", ink: "light" },
  { id: "jungle", label: "Jungle", ink: "light" },
  { id: "molten", label: "Molten amber", ink: "light" },
  { id: "spectrum", label: "Prism", ink: "dark" },
  { id: "pop", label: "Pop blocks", ink: "dark" },
  { id: "holo", label: "Holo", ink: "dark" },
  { id: "lime", label: "Solo lime", ink: "dark" },
  { id: "aurora", label: "Aurora", ink: "light" },
  { id: "night", label: "Night Watch", ink: "light" },
  { id: "pearl", label: "Pearl", ink: "light" },
];
export const DEFAULT_CARD: CardStyle = { layout: "classic", preset: "obsidian", finish: "metal", name: "l", font: "sans", edge: "none", amount: true, shine: true };

const KEY = "solo-card";
const EVT = "solo-card";
export function readCard(): CardStyle {
  try {
    const s: CardStyle = { ...DEFAULT_CARD, ...JSON.parse(localStorage.getItem(KEY) || "{}"), edge: "none" };
    if (!FINISHES.includes(s.finish)) s.finish = "metal"; // a finish since retired (wood, leather, hammered, pressed paper) goes back to brushed metal
    if (!PRESETS.some((p) => p.id === s.preset)) s.preset = DEFAULT_CARD.preset; // a paint since retired (Etched gold)
    return s;
  } catch { return DEFAULT_CARD; }
}
export function saveCard(s: CardStyle) {
  localStorage.setItem(KEY, JSON.stringify(s));
  window.dispatchEvent(new Event(EVT));
}
export function useCardStyle(): CardStyle {
  const [s, setS] = useState<CardStyle>(DEFAULT_CARD);
  useEffect(() => {
    const read = () => setS(readCard());
    read();
    window.addEventListener(EVT, read);
    return () => window.removeEventListener(EVT, read);
  }, []);
  return s;
}

const COIN = "M60.0011 13C69.942 13.0004 77.9999 21.0599 78 31.0007C77.9996 40.9413 69.9418 48.9995 60.0011 49C50.0599 49 42.0004 40.9415 42 31.0007C42.0001 21.0595 50.0597 13 60.0011 13ZM66.2782 20.6373C66.6134 20.0646 65.9242 19.5089 65.4442 19.8921L52.4058 30.3053C51.9865 30.6185 52.1476 31.2051 52.5843 31.3221L58.339 32.864L53.7238 41.3556C53.3868 41.9288 54.0776 42.4849 54.5579 42.1002L67.6259 31.6638C67.983 31.3774 67.8683 30.7967 67.4178 30.6744L61.6699 29.122L66.2782 20.6373Z";

/** the Solo wordmark, its first o the bolt coin, in the card's ink */
export function Wordmark({ height, coin }: { height: number; coin?: boolean }) {
  if (coin) return <svg viewBox="42 13 36 36" height={height} width={height} fill="currentColor" aria-label="Solo" className="block overflow-visible"><path fillRule="evenodd" d={COIN} /></svg>;
  return (
    <svg viewBox="0 0 162 69" height={height} width={(height * 162) / 69} fill="currentColor" aria-label="Solo" className="block overflow-visible">
      <path d={WM_L} /><path d={WM_S} /><path fillRule="evenodd" d={WM_O} />
      <g transform={`translate(43 19) scale(${51 / 36} ${50 / 36}) translate(-42 -13)`}><path fillRule="evenodd" d={COIN} /></g>
    </svg>
  );
}

function Qr({ text, plate, dot }: { text: string; plate: string; dot: string }) {
  const cells = useMemo(() => {
    const q = qrcode(0, "M");
    q.addData(text);
    q.make();
    const n = q.getModuleCount();
    const r: string[] = [];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) r.push(`M${x} ${y}h1v1h-1z`);
    return { n, d: r.join("") };
  }, [text]);
  return (
    <svg viewBox={`-2 -2 ${cells.n + 4} ${cells.n + 4}`} className="block size-full" shapeRendering="crispEdges" aria-label={`QR code for ${text}`}>
      <rect x="-2" y="-2" width={cells.n + 4} height={cells.n + 4} fill={plate} />
      <path d={cells.d} fill={dot} />
    </svg>
  );
}

export type Tier = { name: string; level: number; of: number };
type Who = { name: string; handle: string; balance: number; to?: string | null; bank?: boolean };

/** The card. flipped: show the back. size "studio" is the bigger showroom version. */
export function SoloCard({ who, style, flipped = false, onFlip, size = "page", label, tier }: { who: Who; style: CardStyle; flipped?: boolean; onFlip?: () => void; size?: "page" | "studio"; label?: string; tier?: Tier }) {
  const ref = useTilt<HTMLDivElement>();
  const p = PRESETS.find((x) => x.id === style.preset) ?? PRESETS[0];
  const url = `solo.app/@${who.handle}`;
  // a quiet turn-over sound whenever the card flips, from any control (not on first show)
  const was = useRef(flipped);
  useEffect(() => { if (was.current !== flipped) { was.current = flipped; playFlip(); } }, [flipped]);
  return (
    <div ref={ref} className="bc" data-size={size} data-preset={p.id} data-ink={p.ink} data-finish={style.finish} data-layout={style.layout} data-font={style.font} data-edge={style.edge} data-shine={style.shine || undefined} data-flipped={flipped || undefined}
      onClick={onFlip} role={onFlip ? "button" : undefined} aria-label={onFlip ? (flipped ? "Show the front" : "Flip the card") : undefined} tabIndex={onFlip ? 0 : undefined}
      onKeyDown={onFlip ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onFlip(); } } : undefined}>
      <div className="bc-shadow" aria-hidden />
      <div className="bc-turn">
        {/* front */}
        <div className="bc-face bc-front">
          <span className="bc-base" aria-hidden />
          <span className="bc-tex" aria-hidden />
          <Engrave layout={style.layout} />
          <span className="bc-sheen" aria-hidden><i /></span>
          <span className="bc-edge" aria-hidden />
          <span className="bc-glow" aria-hidden />
          <div className="bc-ink">
            <div className="flex items-start justify-between">
              <span className="bc-mark"><Wordmark height={size === "studio" ? 30 : 28} /></span>
              {tier ? (
                <span className="bc-tier" aria-label={`${tier.name} creator, ${tier.level} of ${tier.of} milestones`}>
                  <span className="bc-tier-name">{tier.name}</span>
                  <span className="bc-pips" aria-hidden>{Array.from({ length: tier.of }, (_, i) => <i key={i} data-on={i < tier.level || undefined} />)}</span>
                </span>
              ) : label && <span className="bc-label">{label}</span>}
            </div>
            {style.amount ? (
              <div className="bc-amount tnum" aria-label={`₹${num(who.balance)}`}><span className="bc-cur" aria-hidden>₹</span><CountUp value={who.balance} /></div>
            ) : (
              <div className="bc-amount bc-hidden" aria-label="Amount hidden">₹ • • • •</div>
            )}
            <div className="mt-auto flex items-end justify-between gap-3">
              <div className="min-w-0">
                <div className="bc-name" data-s={style.name}>{who.name}</div>
                {who.to && <div className="bc-to tnum">{who.to}</div>}
              </div>
              {who.to && <span className="bc-rail">{who.bank ? "BANK" : <><UpiMark size={20} /> UPI</>}</span>}
            </div>
          </div>
        </div>
        {/* back */}
        <div className="bc-face bc-back">
          <span className="bc-base" aria-hidden />
          <span className="bc-tex" aria-hidden />
          <span className="bc-edge" aria-hidden />
          <div className="bc-ink bc-ink-back">
            <div className="bc-qr"><Qr text={`https://${url}`} {...qrColors(style.preset)} /></div>
            {/* least said: who it is and what scanning gives you. The link itself lives in the QR, so it isn't spelled out */}
            <div className="min-w-0">
              <div className="bc-label">Scan to see my work</div>
              <div className="bc-handle">@{who.handle}</div>
            </div>
            <span className="bc-back-mark"><Wordmark height={20} /></span>
          </div>
        </div>
      </div>
    </div>
  );
}

export const presetSwatch = (id: PresetId): CSSProperties => ({ ["--sw" as string]: `var(--bc-sw-${id})` });

/** the card's colour as the centre screen shows it: a dark paint is lifted towards white until it can light a black screen,
    and the ink on it flips to dark when the colour is bright */
export function screenTint(hex: string) {
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const lum = (c: number[]) => { const [r, g, b] = c.map((v) => { const x = v / 255; return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  let c = rgb;
  for (let t = .08; lum(c) < .2 && t <= 1; t += .08) c = rgb.map((v) => Math.round(v + (255 - v) * t));
  const mix = (k: number, to: number) => c.map((v) => Math.round(v + (to - v) * k)).join(" ");
  return { fill: `rgb(${c.join(" ")})`, hot: `rgb(${mix(.72, 255)})`, deep: `rgb(${mix(.58, 0)})`, ink: lum(c) > .42 ? "#0a0a0b" : "#fbfbfa" };
}
/** the colour each paint lights the readout screen with (the paintings: their strongest colour) */
export const PAINT_GLOW: Record<PresetId, string> = {
  steel: "#b9c6c9", titanium: "#d9c39a", ivory: "#efe8d8", obsidian: "#7a7a84", midnight: "#4a6cc0", racing: "#38a26c", copper: "#e08a5c",
  carbon: "#9a9ca3", rose: "#e8a99c", pinstripe: "#8fa7d6", jungle: "#2fbf73", molten: "#ff8a2a", spectrum: "#c9b6ff", pop: "#ff4fa0", lime: "#9dff3a", holo: "#d6c4ff", aurora: "#9466ff", night: "#d6a85c", pearl: "#5b8fd6",
};

/** The QR's two colours, taken from the card instead of a white sticker. A dark card gets a deep plate of its own colour with
 *  pale dots (a light-on-dark code, which phone cameras read); a light card a pastel plate of its colour with deep dots.
 *  Either way the pair is pushed apart until the contrast is at least 9:1, well past what a scanner needs. */
export function qrColors(preset: PresetId) {
  const g = [1, 3, 5].map((i) => parseInt(PAINT_GLOW[preset].slice(i, i + 2), 16));
  const mix = (c: number[], to: number, k: number) => c.map((v) => Math.round(v + (to - v) * k));
  const lum = (c: number[]) => { const [r, gg, b] = c.map((v) => { const x = v / 255; return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * gg + .0722 * b; };
  const ratio = (a: number[], b: number[]) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  const darkCard = (PRESETS.find((p) => p.id === preset)?.ink ?? "light") === "light";
  let kp = darkCard ? .8 : .4, kd = darkCard ? .84 : .8; // plate toward black (dark card) or white; dots the other way
  const at = () => darkCard ? [mix(g, 8, kp), mix(g, 255, kd)] : [mix(g, 255, kp), mix(g, 8, kd)];
  let [plate, dot] = at();
  while (ratio(plate, dot) < 9 && kp < 1) { kp = Math.min(1, kp + .04); kd = Math.min(1, kd + .03); [plate, dot] = at(); }
  const css = (c: number[]) => `rgb(${c.join(" ")})`;
  return { plate: css(plate), dot: css(dot) };
}

/** the Solo mark as paths: the wordmark (its o the bolt coin), or the coin alone */
function MarkPaths({ coin }: { coin?: boolean }) {
  if (coin) return <path fillRule="evenodd" d={COIN} />;
  return (<><path d={WM_L} /><path d={WM_S} /><path fillRule="evenodd" d={WM_O} /><g transform={`translate(43 19) scale(${51 / 36} ${50 / 36}) translate(-42 -13)`}><path fillRule="evenodd" d={COIN} /></g></>);
}
/** a big Solo mark engraved into the card: a shadowed edge, a lit edge, then the cut face. Offsets are in the mark's
 *  own units, turned so the light always comes from the top of the card */
function Engrave({ layout }: { layout: Layout }) {
  if (layout === "classic") return null;
  const [pos, line] = layout.split("-");
  const coin = pos === "coin";
  const k = coin ? 0.16 : 0.6;
  const [dx, dy] = pos === "side" ? [-k, 0] : [0, k];
  return (
    <span className="bc-engrave" data-l={pos} data-line={line ? "" : undefined} aria-hidden>
      <svg viewBox={coin ? "42 13 36 36" : "0 0 162 69"}>
        <g className="eng-shade" transform={`translate(${-dx} ${-dy})`}><MarkPaths coin={coin} /></g>
        <g className="eng-lit" transform={`translate(${dx} ${dy})`}><MarkPaths coin={coin} /></g>
        <g className="eng-face"><MarkPaths coin={coin} /></g>
      </svg>
    </span>
  );
}
