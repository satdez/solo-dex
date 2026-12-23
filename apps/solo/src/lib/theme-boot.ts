/** Theme ids and the pre-paint boot script. Plain module (no "use client") so the server layout can inline the script.
 *  Solo has one look, Vivid. <html data-theme="vivid"> is fixed (the shared Vivid CSS is scoped to it). */

import { DEFAULT_DISPLAY } from "./display-fonts";

export type Mode = "dark" | "light";
export type Brand = "lime" | "pink" | "violet" | "cyan" | "orange" | "sun";

export interface ThemeState {
  mode: Mode;
  brand: Brand;
}

export const DEFAULT_THEME: ThemeState = { mode: "dark", brand: "lime" };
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
 * Runs in <head> before paint, so the first frame is already in the right mode.
 * "bare" also when framed at all: moving around inside the board's phone drops ?bare=1, and a reload there would
 * otherwise pass for a real phone and lose the drawn status bar.
 * Query params win (the board frames screens with ?mode=…), then the saved choice.
 */
export const themeBootScript = `(function(){try{
var d=${JSON.stringify(DEFAULT_THEME)},s={};
try{s=JSON.parse(localStorage.getItem("${KEY}")||"{}")}catch(e){}
var q=new URLSearchParams(location.search),h=document.documentElement;
["mode","brand"].forEach(function(k){h.dataset[k]=q.get(k)||s[k]||d[k]});
var ic=q.get("icons")||s.icons||"studio";h.dataset.icons=ic==="line"?"line":"studio";
h.dataset.display=q.get("display")||localStorage.getItem("solo-display")||"${DEFAULT_DISPLAY}";h.dataset.tabbar=q.get("tabbar")||localStorage.getItem("solo-tabbar")||"wide";
if(q.get("bare")||window.parent!==window)h.dataset.bare="1";
var v=q.get("v");if(v){window.name=window.name.replace(/solo-v:\\w;?/g,"")+"solo-v:"+v+";"}else{var m=/solo-v:(\\w)/.exec(window.name);v=m?m[1]:(h.dataset.bare?"a":(localStorage.getItem("solo-v")||"b"))}
h.dataset.v=v==="b"?"b":"a";h.dataset.bfont=q.get("bfont")||localStorage.getItem("solo-bfont")||"geist";h.dataset.bbanner=q.get("bbanner")||localStorage.getItem("solo-bbanner")||"full";h.dataset.bcards=q.get("bcards")||localStorage.getItem("solo-bcards")||"spiral";
if(h.dataset.v==="b")setTimeout(function(){h.dataset.vready="1"},1200);
if(q.get("w"))h.style.setProperty("--frame-w",q.get("w")+"px");
}catch(e){}})();`;
