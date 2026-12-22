"use client";

import { useEffect, useState } from "react";

/**
 * Neon glass icons (public/icons/neon, the set shared with SCK and Hyperlocal; cut in icon-assets/sck-neon) stand in
 * for the studio 3D objects in dark mode. They glow on black, so light mode keeps the studio set. Names are Solo's
 * studio names. challenge (Hyperlocal's fire) and views (SCK's analytics) are stand-ins until their own neon art is
 * generated (docs/gemini-asset-prompts.md).
 */
export const NEON = new Set([
  "paid-collab", "open-collab", "rank", "in-review", "wallet", "withdraw", "cash-coin", "boost",
  "submission", "invoice-upload", "post-live", "verify-ig", "refer", "barter-deal", "calendar", "challenge", "views",
]);

/** Dark mode from <html data-mode>, live. False on the server and first render, so hydration matches. */
export function useDarkMode() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const read = () => setDark(document.documentElement.dataset.mode !== "light");
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] });
    return () => mo.disconnect();
  }, []);
  return dark;
}

/** The icon for a studio object: neon in dark mode when it exists, else the studio art (small or full webp). */
export function iconSrc(name: string, dark: boolean, studio: "sm" | "full" = "sm") {
  if (name.startsWith("step-") || (dark && NEON.has(name))) return `/icons/neon/${name}.webp`; // step icons exist only as neon
  return studio === "sm" ? `/icons/studio/sm/${name}.webp` : `/icons/studio/${name}.webp`;
}

export function useIconSrc() {
  const dark = useDarkMode();
  return (name: string, studio: "sm" | "full" = "sm") => iconSrc(name, dark, studio);
}
