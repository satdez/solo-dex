"use client";
/**
 * Banner experiment: which light gradient sits behind the top banners (app/banners.css). Kept in localStorage and set as
 * html[data-banner]; "" is the dark stage Solo has now. Pick from the shake sheet (components/app-switcher.tsx) or, on a
 * laptop, by right-clicking anywhere (Shift + right-click still gives the browser's menu). Temporary.
 */
export const BANNERS = [
  { id: "", label: "Dark stage" },
  // an engraved arcade over a garden, as a picture (public/banner-arches.webp): light, so the type turns ink
  { id: "arches", label: "Arches" },
  { id: "lavender", label: "Lavender" },
  { id: "halftone", label: "Halftone" },
  { id: "peach", label: "Peach" },
  { id: "mint", label: "Mint" },
  { id: "butter", label: "Butter" },
  { id: "tangerine", label: "Tangerine" },
  // dark: white type, metal balance and coin stay as on the dark stage
  { id: "midnight", label: "Midnight", dark: true },
  { id: "ember", label: "Ember", dark: true },
  { id: "moss", label: "Moss", dark: true },
  { id: "abyss", label: "Abyss", dark: true },
  { id: "plum", label: "Plum", dark: true },
  { id: "dusk", label: "Dusk", dark: true },
  { id: "graphite", label: "Graphite", dark: true },
] as { id: string; label: string; dark?: boolean }[];
const KEY = "solo-banner-2"; // -2: earlier picks (mostly Abyss) start over on the new default
/** what Home and Payout show until someone picks another (also set on <html> in app/layout.tsx, so there's no flash) */
export const DEFAULT_BANNER = "arches";

export function getBanner(): string {
  try { const v = localStorage.getItem(KEY) ?? DEFAULT_BANNER; return BANNERS.some((b) => b.id === v) ? v : DEFAULT_BANNER; } catch { return DEFAULT_BANNER; }
}
export function setBanner(id: string) {
  const h = document.documentElement;
  if (id) h.dataset.banner = id; else delete h.dataset.banner;
  if (id) h.dataset.bannerTone = BANNERS.find((b) => b.id === id)?.dark ? "dark" : "light"; else delete h.dataset.bannerTone;
  try { localStorage.setItem(KEY, id); } catch {}
}

/** Right-click menu on a laptop. Returns a cleanup. */
export function mountBannerMenu() {
  setBanner(getBanner());
  // the board and the Solo phone inside it share storage: a pick in either shows in both
  const sync = (e: StorageEvent) => { if (e.key === KEY) setBanner(e.newValue ?? DEFAULT_BANNER); };
  window.addEventListener("storage", sync);
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return () => window.removeEventListener("storage", sync);
  let menu: HTMLDivElement | null = null;
  const close = () => { menu?.remove(); menu = null; };
  const open = (e: MouseEvent) => {
    if (e.shiftKey) return;
    e.preventDefault();
    close();
    menu = document.createElement("div");
    menu.className = "bn-menu";
    menu.setAttribute("role", "menu");
    const now = getBanner();
    const p = document.createElement("p");
    p.textContent = "Banner";
    menu.append(p);
    for (const b of BANNERS) {
      if (b.id === "midnight") { const d = document.createElement("p"); d.textContent = "Dark"; menu.append(d); }
      const btn = document.createElement("button");
      btn.setAttribute("role", "menuitemradio");
      btn.setAttribute("aria-checked", String(b.id === now));
      const sw = document.createElement("i");
      sw.style.background = b.id ? `var(--bn-sw-${b.id})` : "#0b0b0d";
      btn.append(sw, b.label);
      if (b.id === now) { const t = document.createElement("b"); t.textContent = "✓"; btn.append(t); }
      btn.onclick = () => { setBanner(b.id); close(); };
      menu.append(btn);
    }
    document.body.append(menu);
    const r = menu.getBoundingClientRect();
    menu.style.left = `${Math.min(e.clientX, innerWidth - r.width - 8)}px`;
    menu.style.top = `${Math.min(e.clientY, innerHeight - r.height - 8)}px`;
    (menu.querySelector("[aria-checked=true]") as HTMLElement | null)?.focus();
  };
  const away = (e: Event) => { if (menu && !menu.contains(e.target as Node)) close(); };
  const esc = (e: KeyboardEvent) => e.key === "Escape" && close();
  window.addEventListener("contextmenu", open);
  window.addEventListener("pointerdown", away, true);
  window.addEventListener("keydown", esc);
  window.addEventListener("blur", close);
  return () => { close(); window.removeEventListener("storage", sync); window.removeEventListener("contextmenu", open); window.removeEventListener("pointerdown", away, true); window.removeEventListener("keydown", esc); window.removeEventListener("blur", close); };
}
