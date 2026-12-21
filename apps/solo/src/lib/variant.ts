"use client";
/** Variation A (the current design) and B (the redesign proposal), side by side in one app.
 *  The boot script (theme-boot.ts) sets <html data-v>: ?v=b wins, then the frame's own memory (window.name, so a
 *  board phone stays on B as you tap around), then the phone's saved choice (shake sheet, localStorage "solo-v").
 *  A real phone with nothing saved opens on B, the proposal; the board's own frames stay A unless asked (?v=b).
 *  Server render is always A; B screens swap in on mount while the page is hidden (html[data-v=b]:not([data-vready])). */
import { useEffect, useState } from "react";

export type Variant = "a" | "b";

export function useV(): Variant {
  const [v, setV] = useState<Variant>("a");
  useEffect(() => {
    const h = document.documentElement;
    const read = () => setV(h.dataset.v === "b" ? "b" : "a");
    read();
    // reveal once the B screens have had a frame to mount
    requestAnimationFrame(() => requestAnimationFrame(() => { h.dataset.vready = "1"; }));
    const mo = new MutationObserver(read);
    mo.observe(h, { attributes: true, attributeFilter: ["data-v"] });
    return () => mo.disconnect();
  }, []);
  return v;
}

export function setVariant(v: Variant) {
  const h = document.documentElement;
  h.dataset.v = v;
  window.name = window.name.replace(/solo-v:\w;?/g, "") + `solo-v:${v};`;
  if (!h.dataset.bare) localStorage.setItem("solo-v", v);
}
