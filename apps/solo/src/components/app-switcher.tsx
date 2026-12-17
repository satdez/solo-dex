"use client";
import { useEffect, useRef } from "react";
import { mountAppSwitcher } from "@/vivid/app-switcher.js";
import { DEFAULT_DISPLAY, DISPLAY_FONTS } from "@/lib/display-fonts";
import { useTheme, type Mode } from "@/lib/theme";
import { skipWait } from "@/lib/demo";
import { BANNERS, getBanner, mountBannerMenu, setBanner } from "@/lib/banner";
import "@/app/banners.css";

// Shake (HTTPS), three-finger tap or the ` key opens a sheet to jump between the lab apps
// to open any flow or state (/flows), skip a wait (reviews, transfers), and pick mode, tab bar and display font.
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
            title: "Flows",
            before: true,
            fit: true,
            items: [
              { label: "All flows and states", close: true, onPick: () => window.location.assign("/flows") },
              { label: "Skip the wait", close: true, onPick: skipWait },
            ],
          },
          // experiment: the gradient behind the top banners (lib/banner.ts); right-click does the same on a laptop
          {
            title: "Banner",
            fit: false,
            items: BANNERS.filter((b) => !b.dark).map((b) => ({ label: b.label, on: getBanner() === b.id, onPick: () => setBanner(b.id) })),
          },
          {
            title: "Banner · dark",
            fit: false,
            items: BANNERS.filter((b) => b.dark).map((b) => ({ label: b.label, on: getBanner() === b.id, onPick: () => setBanner(b.id) })),
          },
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
          looks: [],
          get: () => ({ look: "vivid", mode: document.documentElement.dataset.mode ?? "dark" }),
          set: ({ mode }) => mode && setRef.current({ mode: mode as Mode }),
        },
      }),
    [],
  );
  useEffect(() => mountBannerMenu(), []);
  return null;
}
