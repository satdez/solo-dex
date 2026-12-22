"use client";

import { useSyncExternalStore } from "react";

/** "Remind me when it opens", shared by the Upcoming card and the challenge page, so setting it in one shows in the
 *  other. Kept for the browser session (sessionStorage), so a reload doesn't drop it. */
const KEY = "solo-remind";
const on = new Set<string>();
let loaded = false;
const load = () => {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try { for (const id of JSON.parse(sessionStorage.getItem(KEY) ?? "[]")) on.add(id); } catch {}
  snap = new Set(on);
};
const subs = new Set<() => void>();
let snap = new Set<string>();
const EMPTY = new Set<string>();

export function toggleRemind(id: string) {
  load();
  if (on.has(id)) on.delete(id); else on.add(id);
  snap = new Set(on);
  try { sessionStorage.setItem(KEY, JSON.stringify([...on])); } catch {}
  subs.forEach((f) => f());
  return on.has(id);
}

export function useRemind(id: string) {
  const s = useSyncExternalStore((f) => { load(); subs.add(f); f(); return () => subs.delete(f); }, () => snap, () => EMPTY);
  return s.has(id);
}
