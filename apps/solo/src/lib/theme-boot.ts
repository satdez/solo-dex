/** Theme ids and the pre-paint boot script. Plain module (no "use client") so the server layout can inline the script. */

import { DEFAULT_DISPLAY } from "./display-fonts";

export type ThemeId = "classic" | "vivid";
export type Mode = "dark" | "light";
export type Brand = "lime" | "pink" | "violet" | "cyan" | "orange" | "sun";

export interface ThemeState {
  theme: ThemeId;
  mode: Mode;
  brand: Brand;
}

export const DEFAULT_THEME: ThemeState = { theme: "vivid", mode: "dark", brand: "lime" };
export const BRANDS: { id: Brand; hex: string }[] = [
  { id: "lime", hex: "#9dff3a" },
  { id: "pink", hex: "#ff3d9a" },
  { id: "violet", hex: "#8b5cff" },
  { id: "cyan", hex: "#22e3d0" },
  { id: "orange", hex: "#ff7a1a" },
  { id: "sun", hex: "#ffd23a" },
];

export const KEY = "solo-theme";

/**
 * Runs in <head> before paint, so the first frame is already in the right theme.
 * Query params win (the /vivid board frames screens with ?theme=…&mode=…), then the saved choice.
 */
export const themeBootScript = `(function(){try{
var d=${JSON.stringify(DEFAULT_THEME)},s={};
try{s=JSON.parse(localStorage.getItem("${KEY}")||"{}")}catch(e){}
var q=new URLSearchParams(location.search),h=document.documentElement;
["theme","mode","brand"].forEach(function(k){h.dataset[k]=q.get(k)||s[k]||d[k]});
var ic=q.get("icons")||s.icons||"studio";h.dataset.icons=ic==="line"?"line":"studio";
h.dataset.display=q.get("display")||localStorage.getItem("solo-display")||"${DEFAULT_DISPLAY}";h.dataset.tabbar=q.get("tabbar")||localStorage.getItem("solo-tabbar")||"wide";
if(q.get("bare"))h.dataset.bare="1";
if(q.get("w"))h.style.setProperty("--frame-w",q.get("w")+"px");
}catch(e){}})();`;

