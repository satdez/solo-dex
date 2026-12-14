"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown, Eye, EyeOff } from "lucide-react";
import { BRANDS, type Brand, type Mode } from "@/lib/theme-boot";
import { ICON_STYLES, PRODUCTS, type Icons, type Look } from "./products";

/**
 * The Vivid board: Solo, SCK and Hyperlocal as live phones (each its own dev server, framed at real size).
 * The screen belongs to the prototypes: one slim bar of dropdowns, phones scaled to fill the height.
 */
type View = Look | "compare";
const BAR_H = 52;
const LABEL_H = 34;

export default function Board() {
  const [view, setView] = useState<View>("vivid");
  const [mode, setMode] = useState<Mode>("dark");
  const [brand, setBrand] = useState<Brand>("lime");
  const [icons, setIcons] = useState<Icons>("neon");
  const [screens, setScreens] = useState<Record<string, number>>({});
  const [vh, setVh] = useState(900);
  // which of the three phones are on the board (remembered; ?apps=solo,sck to share a view)
  const [hidden, setHidden] = useState<string[]>([]);
  const toggleApp = (id: string) => {
    setHidden((h) => {
      const next = h.includes(id) ? h.filter((x) => x !== id) : [...h, id];
      if (next.length >= PRODUCTS.length) return h; // always keep one phone
      localStorage.setItem("board-hidden", JSON.stringify(next));
      return next;
    });
  };

  useEffect(() => {
    const h = document.documentElement;
    h.dataset.theme = "board";
    h.dataset.mode = "dark";
    // shareable board views: /board?compare=1&mode=light&look=current&brand=pink&icons=studio
    const q = new URLSearchParams(location.search);
    if (q.get("compare")) setView("compare");
    else if (q.get("look") === "current") setView("current");
    if (q.get("mode") === "light") setMode("light");
    const b = q.get("brand");
    if (b && BRANDS.some((x) => x.id === b)) setBrand(b as Brand);
    const ic = q.get("icons");
    if (ic && ICON_STYLES.some(([id]) => id === ic)) setIcons(ic as Icons);
    const only = q.get("apps")?.split(",");
    if (only?.length) setHidden(PRODUCTS.map((p) => p.id).filter((id) => !only.includes(id)));
    else {
      try {
        const saved = JSON.parse(localStorage.getItem("board-hidden") || "[]");
        if (Array.isArray(saved) && saved.length < PRODUCTS.length) setHidden(saved);
      } catch {}
    }
    const fit = () => setVh(window.innerHeight);
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  // phones fill the height left under the bar
  const scale = Math.max(0.45, Math.min(1, (vh - BAR_H - LABEL_H - 28) / 920));
  const looks: Look[] = view === "compare" ? ["current", "vivid"] : [view];
  const hex = BRANDS.find((b) => b.id === brand)?.hex;

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[#08080d] text-[#eceaf5]" style={{ fontFamily: "var(--font-gilroy), system-ui" }}>
      <header className="flex shrink-0 items-center gap-2 px-5" style={{ height: BAR_H }}>
        <span className="mr-auto text-[15px] font-semibold tracking-[-0.01em]">Vivid</span>
        <Dropdown
          value={view}
          onChange={(v) => setView(v as View)}
          options={[
            ["vivid", "Vivid"],
            ["current", "Current"],
            ["compare", "Current vs Vivid"],
          ]}
        />
        <Dropdown value={mode} onChange={(v) => setMode(v as Mode)} options={[["dark", "Dark"], ["light", "Light"]]} />
        <Dropdown
          value={brand}
          onChange={(v) => setBrand(v as Brand)}
          options={BRANDS.map((b) => [b.id, b.id[0].toUpperCase() + b.id.slice(1)] as [string, string])}
          swatch={(id) => BRANDS.find((b) => b.id === id)?.hex}
          trigger={<span className="size-3.5 rounded-full" style={{ background: hex }} />}
        />
        <Dropdown value={icons} onChange={(v) => setIcons(v as Icons)} options={ICON_STYLES} />
        <AppsMenu hidden={hidden} onToggle={toggleApp} />
      </header>

      <main className="flex min-h-0 flex-1 items-start justify-center gap-8 overflow-x-auto px-5">
        {PRODUCTS.filter((p) => !hidden.includes(p.id)).map((p) => {
          const si = screens[p.id] ?? 0;
          const screen = p.screens[si];
          return (
            <div key={p.id} className="flex shrink-0 flex-col items-center">
              <div className="flex items-center" style={{ height: LABEL_H }}>
                <Dropdown
                  value={String(si)}
                  onChange={(v) => setScreens((s) => ({ ...s, [p.id]: +v }))}
                  options={p.screens.map((s, i) => [String(i), s.label] as [string, string])}
                  prefix={p.name}
                  quiet
                />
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
              <div className="flex gap-4">
                {looks.map((l) => (
                  <div key={l} className="relative">
                    <FramedPhone src={p.url(screen.path, { look: l, mode, brand, icons })} web={p.kind === "web" ? p.domain : undefined} mode={mode} scale={scale} />
                    {view === "compare" && <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 text-[11px] font-medium text-white/40 capitalize">{l}</span>}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </main>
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
function FramedPhone({ src, web, mode, scale }: { src: string; web?: string; mode: Mode; scale: number }) {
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
            mounted && <iframe key={src} src={src} title={src} width={402} height={874} className="block border-0" loading="lazy" allow="accelerometer; gyroscope" />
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
