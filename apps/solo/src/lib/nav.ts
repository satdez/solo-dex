"use client";

/**
 * Where you've been in the app, so Back always goes to the screen before this one and never out of the app.
 * The browser's own history can't tell us that: in a framed phone it's shared with the board around it.
 */
interface Router { back: () => void; push: (p: string) => void; replace: (p: string) => void }
let trail: string[] = [];
let swap: "one" | "all" | null = null; // the next screen replaces this one / starts the trail over
let popped: string | null = null; // the screen a browser back or forward landed on
let back = false;
let tapped = false; // the app's own Back, not the browser's
const scrolls = new Map<string, number>();

if (typeof window !== "undefined") window.addEventListener("popstate", () => { popped = location.pathname; });

/** A new screen is showing. Called once per path by app/(app)/template.tsx, before the screen renders. */
export function visit(path: string) {
  const top = trail[trail.length - 1];
  if (top === path) return;
  const seen = trail.lastIndexOf(path);
  back = popped === path;
  popped = null;
  byApp = tapped;
  tapped = false;
  if (back && seen >= 0) trail = trail.slice(0, seen + 1);
  else if (swap === "all") trail = [path];
  else if (swap === "one") trail = [...trail.slice(0, -1), path];
  else trail = [...trail, path];
  swap = null;
  // a list you come back to is where you left it; one you open again starts at the top
  if (!back) scrolls.delete(path);
}
/** Back by a swipe or the browser's button: it may already have animated, so the screen shouldn't slide again. */
export const swiped = () => back && !byApp;
let byApp = false;
/** the screen Back goes to, if you came from one */
export const previous = () => trail[trail.length - 2] as string | undefined;

const up = (path: string) => {
  const p = path.split("/").slice(0, -1).join("/");
  return !p || p === "/campaign" ? "/" : p; // /campaign has no page of its own
};
export function goBack(router: Router) {
  if (trail.length > 1) { tapped = true; return router.back(); }
  // the first screen opened (a shared link, a framed state): go up a level
  swapTo(router, up(location.pathname));
}
/** Finished here: return to `path`, dropping the screens in between so Back can't walk into a done form. */
export function backTo(router: Router, path: string) {
  const i = trail.lastIndexOf(path);
  if (i >= 0 && i < trail.length - 1) { tapped = true; return window.history.go(i - trail.length + 1); }
  swapTo(router, path);
}
/** This screen is used up: the next one takes its place. */
export function swapTo(router: Router, path: string) { if (path !== location.pathname) swap = "one"; router.replace(path); }
/** Signed in, signed out: nothing behind you. */
export function startAt(router: Router, path: string) { if (path !== location.pathname) swap = "all"; else trail = [path]; router.replace(path); }

export const saveScroll = (path: string, y: number) => { scrolls.set(path, y); };
export const savedScroll = (path: string) => (back ? (scrolls.get(path) ?? 0) : 0);
