"use client";
/** How Home B presents the scratch cards (components/b/card-show.tsx). Kept in localStorage and set as html[data-bcards] by
 *  the boot script. Switch it from the board's top bar, the shake sheet ("B · scratch cards") or /rewards/looks. */
import { useSyncExternalStore } from "react";

export type Look = "spiral" | "fan" | "roll";
export type CardStyle = "room" | Look;
/** Spiral is the pick (23 Dec 2026); the others stay so they can be shown side by side */
export const DEFAULT_CARD_STYLE: CardStyle = "spiral";
export const CARD_STYLES: { id: CardStyle; label: string }[] = [
  { id: "room", label: "Room" }, { id: "spiral", label: "Spiral" }, { id: "fan", label: "Fan" }, { id: "roll", label: "Roll" },
];
const KEY = "solo-bcards";
const known = (id?: string | null) => CARD_STYLES.find((s) => s.id === id)?.id ?? DEFAULT_CARD_STYLE;

const sub = (cb: () => void) => { const mo = new MutationObserver(cb); mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-bcards"] }); return () => mo.disconnect(); };
export const getCardStyle = () => known(document.documentElement.dataset.bcards);
export const useCardStyle = () => useSyncExternalStore<CardStyle>(sub, getCardStyle, () => DEFAULT_CARD_STYLE);
/** doc: the board passes its phones' documents too, so they change without a reload */
export const setCardStyle = (id: CardStyle, docs: Document[] = []) => {
  localStorage.setItem(KEY, id);
  for (const d of [document, ...docs]) d.documentElement.dataset.bcards = id;
};
