"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

/** Classic = the app as it ships today (black, flat, lime). Vivid = the glossy jelly direction. */
import { DEFAULT_THEME, KEY, type Brand, type Mode, type ThemeId, type ThemeState } from "./theme-boot";
export { BRANDS, DEFAULT_THEME, type Brand, type Mode, type ThemeId, type ThemeState } from "./theme-boot";

const Ctx = createContext<{ state: ThemeState; set: (p: Partial<ThemeState>) => void } | null>(null);

function read(): ThemeState {
  const d = document.documentElement.dataset;
  return { theme: (d.theme as ThemeId) || DEFAULT_THEME.theme, mode: (d.mode as Mode) || DEFAULT_THEME.mode, brand: (d.brand as Brand) || DEFAULT_THEME.brand };
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ThemeState>(DEFAULT_THEME);
  useEffect(() => setState(read()), []);

  const set = useCallback((p: Partial<ThemeState>) => {
    setState((prev) => {
      const next = { ...prev, ...p };
      const h = document.documentElement;
      h.dataset.theme = next.theme;
      h.dataset.mode = next.mode;
      h.dataset.brand = next.brand;
      // framed screens follow the URL, not the saved choice
      if (!h.dataset.bare) localStorage.setItem(KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  return <Ctx.Provider value={{ state, set }}>{children}</Ctx.Provider>;
}

export function useTheme() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useTheme outside ThemeProvider");
  return c;
}
