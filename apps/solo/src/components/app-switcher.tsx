"use client";
import { useEffect, useRef } from "react";
import { mountAppSwitcher } from "@/vivid/app-switcher.js";
import { DEFAULT_DISPLAY, DISPLAY_FONTS } from "@/lib/display-fonts";
import { useTheme, type Mode, type ThemeId } from "@/lib/theme";

// Shake (HTTPS), three-finger tap or the ` key opens a sheet to jump between the lab apps
// and to pick Solo's look (Classic / Vivid), mode, and whether big numbers use the display serif.
export function AppSwitcher() {
  const { set } = useTheme();
  const setRef = useRef(set);
  setRef.current = set;
  useEffect(
    () =>
      mountAppSwitcher({
        current: "solo",
        extra: () => [
          {
            title: "Tab bar",
            fit: false,
            items: [
              { id: "wide", label: "Wide" },
              { id: "dock", label: "Dock" },
            ].map((t) => ({
              label: t.label,
              on: (document.documentElement.dataset.tabbar ?? "wide") === t.id,
              onPick: () => {
                document.documentElement.dataset.tabbar = t.id;
                localStorage.setItem("solo-tabbar", t.id);
              },
            })),
          },
          {
            title: "Display font",
            fit: false,
            items: DISPLAY_FONTS.map((f) => ({
              label: f.label,
              on: (document.documentElement.dataset.display ?? DEFAULT_DISPLAY) === f.id,
              onPick: () => {
                document.documentElement.dataset.display = f.id;
                localStorage.setItem("solo-display", f.id);
              },
            })),
          },
        ],
        theme: {
          looks: [
            { id: "classic", label: "Classic" },
            { id: "vivid", label: "Vivid" },
          ],
          get: () => ({ look: document.documentElement.dataset.theme ?? "vivid", mode: document.documentElement.dataset.mode ?? "dark" }),
          set: ({ look, mode }) => setRef.current({ ...(look ? { theme: look as ThemeId } : {}), ...(mode ? { mode: mode as Mode } : {}) }),
        },
      }),
    [],
  );
  return null;
}
