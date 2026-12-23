"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Check, ChevronDown, Eye, EyeOff, Moon, PanelLeft, RotateCcw, Sun } from "@/components/icons";
import { BRANDS, type Brand, type Mode } from "@/lib/theme-boot";
import { CARD_STYLES, DEFAULT_CARD_STYLE, setCardStyle, type CardStyle } from "@/lib/card-style";
import { FLOWS, SCENES, sceneUrl, type Scene } from "@/lib/scenes";
import { screenName } from "./screen-name";
import { FlowsPanel } from "./flows-panel";
import { ICON_STYLES, PRODUCTS, type Icons } from "./products";

/**
 * The Vivid board: Solo, SCK and Hyperlocal as live phones (each its own dev server, framed at real size).
 * The screen belongs to the prototypes: one slim bar of dropdowns, phones scaled to fill the height.
 * On the left, every flow and state of Solo (lib/scenes.ts): pick one to put it on the Solo phone, or show a whole
 * flow side by side. Left and right arrows step through the states.
 */
const BAR_H = 52;
const LABEL_H = 34;

export default function Board() {
  const [panel, setPanel] = useState(true);
  const [scene, setScene] = useState<Scene | null>(null);
  const [flow, setFlow] = useState<string | null>(null);
  const [run, setRun] = useState(0); // picking the same state again restarts it
  const [at, setAt] = useState<string | null>(null); // the screen the Solo phone is on now, once you've tapped around
  const soloFrame = useRef<HTMLIFrameElement>(null);
  const twinFrame = useRef<HTMLIFrameElement>(null); // the Variation B phone, which may be the only Solo phone showing
  const [mode, setMode] = useState<Mode>("dark");
  const [brand, setBrand] = useState<Brand>("lime");
  const [icons, setIcons] = useState<Icons>("neon");
  const [cards, setCards] = useState<CardStyle>(DEFAULT_CARD_STYLE);
  const [screens, setScreens] = useState<Record<string, number>>({});
  const [vh, setVh] = useState(900);
  // which of the three phones are on the board (remembered; ?apps=solo,sck to share a view)
  const [hidden, setHidden] = useState<string[]>([]);
  const toggleApp = (id: string) => {
    setHidden((h) => {
      const next = h.includes(id) ? h.filter((x) => x !== id) : [...h, id];
      if (next.length >= PRODUCTS.length) return h; // always keep one phone
      localStorage.setItem("board-hidden-v2", JSON.stringify(next));
      return next;
    });
  };

  useEffect(() => {
    const h = document.documentElement;
    h.dataset.theme = "board";
    h.dataset.mode = "dark";
    // shareable board views (the board is also the plain URL on a desktop): /?state=home-new&mode=light&brand=pink&icons=studio, /?flow=payout
    const q = new URLSearchParams(location.search);
    setScene(SCENES.find((s) => s.id === (q.get("state") ?? q.get("s"))) ?? null);
    setFlow(FLOWS.find((f) => f.id === q.get("flow"))?.id ?? null);
    setPanel(localStorage.getItem("board-panel") !== "0");
    const saved = localStorage.getItem("solo-bcards");
    setCards(CARD_STYLES.find((s) => s.id === saved)?.id ?? DEFAULT_CARD_STYLE);
    if (q.get("mode") === "light") setMode("light");
    const b = q.get("brand");
    if (b && BRANDS.some((x) => x.id === b)) setBrand(b as Brand);
    const ic = q.get("icons");
    if (ic && ICON_STYLES.some(([id]) => id === ic)) setIcons(ic as Icons);
    const only = q.get("apps")?.split(",");
    if (only?.length) setHidden(PRODUCTS.map((p) => p.id).filter((id) => !only.includes(id)));
    else {
      try {
        const saved = JSON.parse(localStorage.getItem("board-hidden-v2") || '["sck","hyperlocal"]');
        if (Array.isArray(saved) && saved.length < PRODUCTS.length) setHidden(saved);
      } catch {}
    }
    const fit = () => setVh(window.innerHeight);
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  // what's on the board is in the address, so a state can be shared or reloaded
  const mark = (k: "state" | "flow", v: string | null) => {
    const u = new URL(location.href);
    u.searchParams.delete("s");
    u.searchParams.delete("state"); // not "s": that one would also set the app's own saved state
    u.searchParams.delete("flow");
    if (v) u.searchParams.set(k, v);
    history.replaceState(null, "", u);
  };
  const pickScene = (s: Scene | null) => {
    setScene(s);
    setAt(null);
    setFlow(null);
    setRun((n) => n + 1);
    if (s) setHidden((h) => h.filter((id) => id !== "solo" && id !== "solo-b"));
    mark("state", s?.id ?? null);
  };
  const pickFlow = (id: string | null) => { setFlow(id); mark("flow", id); };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!step || !scene || flow) return;
      const next = SCENES[SCENES.indexOf(scene) + step];
      if (next) { e.preventDefault(); pickScene(next); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  useEffect(() => {
    const on = (e: MessageEvent) => { if (e.origin === location.origin && (e.source === soloFrame.current?.contentWindow || e.source === twinFrame.current?.contentWindow) && e.data?.soloAt) setAt(e.data.soloAt); };
    window.addEventListener("message", on);
    return () => window.removeEventListener("message", on);
  }, []);
  // the scratch cards on the Variation B phone: changed in place, then brought into view if you're looking elsewhere on Home
  const pickCards = (id: CardStyle) => {
    setCards(id);
    const doc = twinFrame.current?.contentDocument;
    setCardStyle(id, doc ? [doc] : []);
    if (doc) setTimeout(() => {
      const el = doc.querySelector<HTMLElement>(".b-ground :is(.cs, .rr)"), r = el?.getBoundingClientRect();
      if (el && r && (r.top < 40 || r.bottom > 800)) el.scrollIntoView({ block: "center", behavior: "smooth" });
    }, 80);
  };
  // phones fill the height left under the bar
  const scale = Math.max(0.45, Math.min(1, (vh - BAR_H - LABEL_H - 28) / 920));
  const opts = { mode, brand, icons };
  const shownFlow = FLOWS.find((f) => f.id === flow);

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[#08080d] text-[#eceaf5]" style={{ fontFamily: "var(--font-gilroy), system-ui" }}>
      <header className="flex shrink-0 items-center gap-2 px-5" style={{ height: BAR_H }}>
        <button onClick={() => { setPanel(!panel); localStorage.setItem("board-panel", panel ? "0" : "1"); }} aria-pressed={panel} title={panel ? "Hide flows" : "Show flows"} aria-label={panel ? "Hide flows" : "Show flows"} className="-ml-2 grid size-8 place-items-center rounded-full text-white/60 hover:bg-white/8 hover:text-white"><PanelLeft size={16} /></button>
        <span className="mr-auto text-[15px] font-semibold tracking-[-0.01em]">Vivid</span>
        {!hidden.includes("solo-b") && !flow && <CardSwitch value={cards} onChange={pickCards} />}
        {/* one switch for the phones' theme; brand colour and icon style stay on their defaults (URL params still set them) */}
        <button type="button" role="switch" aria-checked={mode === "dark"} aria-label="Dark mode" title={mode === "dark" ? "Switch to light" : "Switch to dark"}
          onClick={() => setMode(mode === "dark" ? "light" : "dark")}
          className="relative flex h-9 w-[76px] items-center rounded-full bg-white/8 px-1 text-white/55 ring-1 ring-white/10 hover:bg-white/12">
          <span className="absolute top-1 left-1 size-7 rounded-full bg-white transition-transform duration-300 ease-[cubic-bezier(.23,1,.32,1)]"
            style={{ transform: mode === "dark" ? "translateX(0)" : "translateX(40px)" }} aria-hidden />
          <span className={`relative grid size-7 place-items-center transition-colors ${mode === "dark" ? "text-[#08080d]" : ""}`}><Moon size={15} /></span>
          <span className={`relative ml-auto grid size-7 place-items-center transition-colors ${mode === "light" ? "text-[#08080d]" : ""}`}><Sun size={15} /></span>
        </button>
        <AppsMenu hidden={hidden} onToggle={toggleApp} />
      </header>

      <div className="flex min-h-0 flex-1">
      {panel && <FlowsPanel away={!!at && !!scene && at !== scene.path.split("?")[0]} scene={flow ? null : (scene?.id ?? null)} flow={flow} onScene={pickScene} onFlow={pickFlow} onSkip={() => [soloFrame, twinFrame].forEach((f) => f.current?.contentWindow?.postMessage("solo-skip", location.origin))} />}
      {shownFlow ? (
        <main key={shownFlow.id} className="board-scroll min-w-0 flex-1 overflow-y-auto px-8 pb-16">
          <h1 className="pt-2 text-[22px] font-semibold tracking-[-0.02em]">{shownFlow.label}</h1>
          {shownFlow.groups.map((g) => (
            <section key={g.label} className="pt-7">
              <h2 className="pb-3 text-[14px] text-white/50">{g.label}</h2>
              <div className="flex flex-wrap gap-x-6 gap-y-7">
                {g.scenes.map((s) => (
                  <figure key={s.id}>
                    <WhenSeen width={450 * FLOW_SCALE} height={920 * FLOW_SCALE}>
                      <FramedPhone src={PRODUCTS[0].url(sceneUrl(s), opts)} mode={mode} scale={FLOW_SCALE} />
                    </WhenSeen>
                    <figcaption className="pt-2 text-center"><button onClick={() => pickScene(s)} title="Open on its own" className="rounded-full px-3 py-1 text-[13px] text-white/75 hover:bg-white/8 hover:text-white">{s.label}</button></figcaption>
                  </figure>
                ))}
              </div>
            </section>
          ))}
        </main>
      ) : (
      <main className="flex min-w-0 flex-1 items-start gap-8 overflow-x-auto px-5 [justify-content:safe_center]">
        {PRODUCTS.filter((p) => !hidden.includes(p.id)).map((p) => {
          const solo = p.id === "solo";
          const twin = p.id === "solo-b"; // Variation B mirrors whatever the Solo phone shows
          const si = screens[twin ? "solo" : p.id] ?? 0;
          const picked = solo || twin ? scene : null;
          const start = (picked?.path ?? p.screens[si].path).split("?")[0];
          const away = solo && at && at !== start ? screenName(at) : null;
          return (
            <div key={p.id} className="flex shrink-0 flex-col items-center">
              <div className="flex items-center" style={{ height: LABEL_H }}>
                <Dropdown
                  value={picked ? "scene" : String(si)}
                  onChange={(v) => { if (v === "scene") return; if (solo || twin) pickScene(null); setScreens((s) => ({ ...s, [twin ? "solo" : p.id]: +v })); }}
                  options={[...(picked ? [["scene", picked.label] as [string, string]] : []), ...p.screens.map((s, i) => [String(i), s.label] as [string, string])]}
                  prefix={p.name}
                  quiet
                />
                {away && <span className="-ml-1 max-w-[190px] truncate text-[13px] text-white/55"><span className="pr-2 text-white/30">→</span>{away}</span>}
                {solo && <button onClick={() => { setAt(null); setRun((n) => n + 1); }} title="Start this state again" aria-label="Start this state again" className="ml-1 grid size-7 place-items-center rounded-full text-white/45 transition-colors hover:bg-white/8 hover:text-white"><RotateCcw size={14} /></button>}
                <button
                  onClick={() => toggleApp(p.id)}
                  disabled={hidden.length >= PRODUCTS.length - 1}
                  title={`Hide ${p.name}`}
                  aria-label={`Hide ${p.name}`}
                  className="ml-0.5 grid size-7 place-items-center rounded-full text-white/35 transition-colors hover:bg-white/8 hover:text-white/80 disabled:pointer-events-none disabled:opacity-0"
                >
                  <EyeOff size={14} />
                </button>
              </div>
              <FramedPhone key={solo || twin ? run : 0} frame={solo ? soloFrame : twin ? twinFrame : undefined} src={p.url(picked ? sceneUrl(picked) : p.screens[si].path, opts)} web={p.kind === "web" ? p.domain : undefined} mode={mode} scale={scale} />
            </div>
          );
        })}
      </main>
      )}
      </div>
    </div>
  );
}

/** Phones in a whole flow run only while they're near the screen: 40 live apps at once is too much for a browser. */
const FLOW_SCALE = 0.56;
function WhenSeen({ width, height, children }: { width: number; height: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { rootMargin: "500px 0px" });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} style={{ width, height }}>{seen && children}</div>;
}

/** Variation B's scratch card style, one tap each: the same white thumb as the theme switch. */
const CARD_W = 58;
function CardSwitch({ value, onChange }: { value: CardStyle; onChange: (v: CardStyle) => void }) {
  const at = CARD_STYLES.findIndex((s) => s.id === value);
  return (
    <div role="radiogroup" aria-label="Scratch card style, Variation B" className="relative flex h-9 shrink-0 items-center rounded-full bg-white/8 px-1 ring-1 ring-white/10">
      <span className="absolute top-1 left-1 h-7 rounded-full bg-white transition-transform duration-300 ease-[cubic-bezier(.23,1,.32,1)]" style={{ width: CARD_W, transform: `translateX(${at * CARD_W}px)` }} aria-hidden />
      {CARD_STYLES.map((s) => (
        <button key={s.id} role="radio" aria-checked={s.id === value} onClick={() => onChange(s.id)} style={{ width: CARD_W }}
          className={`relative h-7 rounded-full text-[13px] font-medium transition-colors ${s.id === value ? "text-[#08080d]" : "text-white/60 hover:text-white"}`}>{s.label}</button>
      ))}
    </div>
  );
}

/** Show / hide the three phones: a multi-select with a tick per app; the last visible one can't be hidden. */
function AppsMenu({ hidden, onToggle }: { hidden: string[]; onToggle: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", off);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", off); document.removeEventListener("keydown", esc); };
  }, [open]);
  const shown = PRODUCTS.length - hidden.length;
  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={`flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium transition-colors duration-150 ${open ? "bg-white/12" : "bg-white/6 hover:bg-white/10"}`}
      >
        <Eye size={14} className="text-white/60" />
        <span className="text-white/85">Screens {shown}/{PRODUCTS.length}</span>
        <ChevronDown size={13} className={`text-white/40 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <ul role="menu" className="board-menu absolute top-[calc(100%+6px)] right-0 z-30 min-w-[200px] rounded-[14px] border border-white/8 bg-[#141419] p-1 shadow-[0_12px_32px_rgb(0_0_0/.5)]">
          {PRODUCTS.map((p) => {
            const on = !hidden.includes(p.id);
            const last = on && shown === 1;
            return (
              <li key={p.id}>
                <button
                  role="menuitemcheckbox"
                  aria-checked={on}
                  disabled={last}
                  onClick={() => onToggle(p.id)}
                  className="flex w-full items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-left text-[13px] whitespace-nowrap text-white/80 hover:bg-white/6 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span className={`grid size-4 place-items-center rounded-[5px] border transition-colors ${on ? "border-white bg-white text-black" : "border-white/25"}`}>
                    {on && <Check size={11} strokeWidth={3} />}
                  </span>
                  <span className="flex-1">{p.name}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/** A compact custom dropdown: a ghost trigger, a small floating menu; closes on pick, outside click or Esc. */
function Dropdown({ value, onChange, options, prefix, quiet, swatch, trigger }: {
  value: string; onChange: (v: string) => void; options: [string, string][];
  prefix?: string; quiet?: boolean; swatch?: (id: string) => string | undefined; trigger?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", off);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", off); document.removeEventListener("keydown", esc); };
  }, [open]);
  const label = options.find(([v]) => v === value)?.[1];
  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium transition-colors duration-150 ${open ? "bg-white/12" : quiet ? "hover:bg-white/6" : "bg-white/6 hover:bg-white/10"}`}
      >
        {trigger}
        {prefix && <span className="text-white">{prefix}</span>}
        {prefix && <span className="text-white/30">/</span>}
        <span className={prefix ? "text-white/55" : "text-white/85"}>{label}</span>
        <ChevronDown size={13} className={`text-white/40 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <ul
          role="listbox"
          className="board-menu absolute top-[calc(100%+6px)] left-1/2 z-30 min-w-[168px] -translate-x-1/2 rounded-[14px] border border-white/8 bg-[#141419] p-1 shadow-[0_12px_32px_rgb(0_0_0/.5)]"
        >
          {options.map(([v, l]) => (
            <li key={v}>
              <button
                role="option"
                aria-selected={v === value}
                onClick={() => { onChange(v); setOpen(false); }}
                className="flex w-full items-center gap-2 rounded-[10px] px-2.5 py-2 text-left text-[13px] whitespace-nowrap text-white/80 hover:bg-white/6"
              >
                {swatch && <span className="size-3 rounded-full" style={{ background: swatch(v) }} />}
                <span className="flex-1">{l}</span>
                {v === value && <Check size={13} className="text-white/60" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ───────── a framed live phone: the bezel art over an iframe at real size, scaled down ─────────
   An app fills the screen under the island and draws its own status bar.
   A website sits below a plain status bar, so its header never runs under the island; no browser bars. */
const STATUS_H = 54;
function FramedPhone({ src, web, mode, scale, frame }: { src: string; web?: string; mode: Mode; scale: number; frame?: RefObject<HTMLIFrameElement | null> }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const dark = mode === "dark";
  const chrome = dark ? { bg: "#0a0a0b", ink: "#f5f5f3", pill: "rgb(255 255 255 / .1)", muted: "rgb(255 255 255 / .55)" } : { bg: "#f4f4f2", ink: "#0c0c0d", pill: "rgb(0 0 0 / .06)", muted: "rgb(0 0 0 / .5)" };
  return (
    <div style={{ width: 450 * scale, height: 920 * scale }} className="relative">
      <div className="absolute top-0 left-0 origin-top-left" style={{ width: 450, height: 920, transform: `scale(${scale})` }}>
        <div className="absolute overflow-hidden" style={{ left: 24, top: 23, width: 402, height: 874, borderRadius: 62, background: web ? chrome.bg : "#000" }}>
          {web ? (
            <div className="flex h-full flex-col">
              <BrowserStatus ink={chrome.ink} />
              <div className="relative min-h-0 flex-1 overflow-hidden">
                {mounted && <iframe key={src} src={src} title={src} width={402} height={874 - STATUS_H} className="block border-0" loading="lazy" allow="accelerometer; gyroscope" />}
              </div>
            </div>
          ) : (
            mounted && <iframe ref={frame} key={src} src={src} title={src} width={402} height={874} className="block border-0" loading="lazy" allow="accelerometer; gyroscope" />
          )}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/iphone-17.png" alt="" width={450} height={920} className="pointer-events-none absolute inset-0" />
      </div>
    </div>
  );
}

/** iOS status bar, drawn by the "phone" because a web page can't draw it */
function BrowserStatus({ ink }: { ink: string }) {
  return (
    <div className="flex shrink-0 items-center justify-between px-[38px] pt-1" style={{ height: STATUS_H, color: ink }}>
      <span className="text-[16px] font-semibold">9:41</span>
      <span className="flex items-center gap-[6px]">
        <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor" aria-hidden><rect x="0" y="7" width="3" height="4" rx="1" /><rect x="4.5" y="5" width="3" height="6" rx="1" /><rect x="9" y="2.5" width="3" height="8.5" rx="1" /><rect x="13.5" y="0" width="3" height="11" rx="1" /></svg>
        <svg width="15" height="11" viewBox="0 0 15 11" fill="currentColor" aria-hidden><path d="M7.5 2.3c2.1 0 4 .8 5.5 2.1l1.1-1.1A9.3 9.3 0 0 0 7.5.7 9.3 9.3 0 0 0 .9 3.3L2 4.4a7.8 7.8 0 0 1 5.5-2.1Zm0 3.2c1.2 0 2.3.4 3.2 1.2l1.1-1.1a6.2 6.2 0 0 0-8.6 0l1.1 1.1c.9-.8 2-1.2 3.2-1.2Zm0 3.2c-.4 0-.8.1-1.1.4l1.1 1.2 1.1-1.2c-.3-.3-.7-.4-1.1-.4Z" /></svg>
        <svg width="27" height="12" viewBox="0 0 27 12" fill="none" aria-hidden><rect x=".5" y=".5" width="23" height="11" rx="3.5" stroke="currentColor" opacity=".4" /><rect x="2" y="2" width="20" height="8" rx="2" fill="currentColor" /><path d="M25 4v4c.8-.3 1.3-1.1 1.3-2S25.8 4.3 25 4Z" fill="currentColor" opacity=".45" /></svg>
      </span>
    </div>
  );
}
