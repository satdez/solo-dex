import type { Brand, Mode } from "@/lib/theme-boot";

/** icon style across all three apps: Lucide line icons, the 3D "studio" objects, or the Gemini Neon glass set */
export type Icons = "line" | "studio" | "neon";
export const ICON_STYLES: [Icons, string][] = [["line", "Line icons"], ["studio", "3D objects"], ["neon", "Neon glass"]];
/** Solo's studio style already swaps to neon glass in dark mode (lib/neon-icon.ts) */
const soloIcons = (i: Icons): Icons => (i === "neon" ? "studio" : i);
interface Opts { mode: Mode; brand: Brand; icons: Icons }

export interface Product {
  id: string;
  name: string;
  blurb: string;
  screens: { label: string; path: string }[];
  /** builds the framed URL for a screen */
  url: (path: string, o: Opts) => string;
  ready: boolean;
  note?: string;
  /** "app": a native app, full screen under the island. "web": a mobile site, framed by browser chrome. */
  kind: "app" | "web";
  /** the address shown in the browser bar */
  domain?: string;
}

/** deployed, all three apps share this domain: each one's path prefix on it (Solo's next.config forwards them) */
const LIVE: Record<number, string> = { 3000: "", 3001: "/sck", 3002: "/hyperlocal" };
const host = (port: number) =>
  typeof window === "undefined"
    ? `http://localhost:${port}`
    : location.port
      ? `${location.protocol}//${location.hostname}:${port}`
      : `${location.origin}${LIVE[port]}`;
const join = (path: string, q: Record<string, string>) => `${path}${path.includes("?") ? "&" : "?"}${new URLSearchParams(q)}`;

/**
 * Each product runs its own dev server (root package.json: dev:solo 3000, dev:sck 3001, dev:hyperlocal 3002).
 * Every URL selects its mode through params only, so frames work with no saved state.
 */
export const PRODUCTS: Product[] = [
  {
    id: "solo",
    name: "Solo app",
    blurb: "Challenges, submissions, payouts",
    screens: [
      { label: "Home", path: "/" },
      { label: "Challenge", path: "/campaign/spotify-wrapped" },
      { label: "Leaderboard", path: "/campaign/spotify-wrapped?tab=leaderboard" },
      { label: "Submit draft", path: "/campaign/coke-zero-black/submit" },
      { label: "Submissions", path: "/submissions" },
      { label: "DM thread", path: "/submissions/philips" },
      { label: "Payout", path: "/payout" },
      { label: "Profile", path: "/profile" },
      { label: "Onboarding", path: "/onboarding" },
    ],
    url: (path, o) => host(3000) + join(path, { bare: "1", mode: o.mode, brand: o.brand, icons: soloIcons(o.icons) }),
    ready: true,
    kind: "app",
  },
  {
    id: "solo-b",
    name: "Solo · Variation B",
    blurb: "The redesign proposal, same flows",
    screens: [],
    url: (path, o) => host(3000) + join(path, { bare: "1", mode: o.mode, brand: o.brand, icons: soloIcons(o.icons), v: "b" }),
    ready: true,
    kind: "app",
  },
  {
    id: "sck",
    name: "SCK · creator kit",
    blurb: "Bio page, deals, payouts",
    screens: [
      { label: "Kit home", path: "/kit" },
      { label: "Payouts", path: "/kit/payouts" },
      { label: "Deals", path: "/kit/deals" },
      { label: "Inbox", path: "/inbox" },
      { label: "Profile", path: "/kit/profile" },
    ],
    // ?skin= gives each frame its own saved look (bio pages keep the creator's portfolio theme, so they're not here)
    // icons map onto SCK's own prefs: objIcons on/off and the object set (studio or neon PNGs)
    url: (path, o) =>
      host(3001) +
      join(path, { skin: "vivid", mode: o.mode, "ui.objIcons": o.icons === "line" ? "off" : "on", ...(o.icons === "line" ? {} : { "ui.objects": o.icons }) }),
    ready: true,
    kind: "web",
    domain: "sck.bio",
    note: "Run `npm run dev:sck` (port 3001).",
  },
  {
    id: "hyperlocal",
    name: "Hyperlocal",
    blurb: "Café & local brand collabs",
    screens: [
      { label: "Creator home", path: "/?role=creator&screen=home" },
      { label: "Tasks", path: "/?role=creator&screen=tasks" },
      { label: "Mine", path: "/?role=creator&screen=mine" },
      { label: "Wallet", path: "/?role=creator&screen=wallet" },
      { label: "Payout", path: "/?role=creator&screen=payout" },
      { label: "Brand home", path: "/?role=brand&screen=home" },
      { label: "Brand payouts", path: "/?role=brand&screen=payouts" },
    ],
    url: (path, o) => host(3002) + join(path, { bare: "1", browser: "1", theme: "vivid", mode: o.mode, icons: o.icons }),
    ready: true,
    kind: "web",
    domain: "local.solo.city",
    note: "Run `npm run dev:hyperlocal` (port 3002).",
  },
];
// Variation B shows the same screens as Solo; the board's Solo picker drives both phones
PRODUCTS[1].screens = PRODUCTS[0].screens;
