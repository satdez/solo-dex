"use client";
import { useEffect, useRef } from "react";
import { mountAppSwitcher } from "@/vivid/app-switcher.js";
import { DEFAULT_DISPLAY, DISPLAY_FONTS } from "@/lib/display-fonts";
import { useTheme, type Mode } from "@/lib/theme";
import { skipWait } from "@/lib/demo";
import { setVariant } from "@/lib/variant";
import { CARD_STYLES, getCardStyle, setCardStyle } from "@/lib/card-style";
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
          // A = the current design, B = the redesign proposal (lib/variant.ts)
          {
            title: "Design",
            before: true,
            fit: true,
            items: (["a", "b"] as const).map((v) => ({
              label: v === "a" ? "A · current" : "B · proposal",
              on: (document.documentElement.dataset.v ?? "a") === v,
              close: true,
              onPick: () => setVariant(v),
            })),
          },
          {
            title: "B · type",
            fit: false,
            items: [["geist", "Geist"], ["inter", "Inter Tight"]].map(([id, label]) => ({
              label,
              on: (document.documentElement.dataset.bfont ?? "geist") === id,
              onPick: () => { document.documentElement.dataset.bfont = id; localStorage.setItem("solo-bfont", id); },
            })),
          },
          {
            title: "B · banner",
            fit: false,
            items: [["full", "Full bleed"], ["cards", "Cards"]].map(([id, label]) => ({
              label,
              on: (document.documentElement.dataset.bbanner ?? "full") === id,
              onPick: () => { document.documentElement.dataset.bbanner = id; localStorage.setItem("solo-bbanner", id); },
            })),
          },
          // how Home B presents the scratch cards; all of them side by side at /rewards/looks
          {
            title: "B · scratch cards",
            fit: false,
            items: [
              ...CARD_STYLES.map((s) => ({ label: s.label, on: getCardStyle() === s.id, onPick: () => setCardStyle(s.id) })),
              { label: "Compare all", close: true, onPick: () => window.location.assign("/rewards/looks") },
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
