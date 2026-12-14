import type { Brand, Mode } from "@/lib/theme-boot";

export type Look = "current" | "vivid";
/** icon style across all three apps: Lucide line icons, the 3D "studio" objects, the code-drawn glass orbs, or the
 *  Gemini Neon glass set (SCK only so far; Solo and Hyperlocal show their gloss orbs for it, see `own`) */
export type Icons = "line" | "studio" | "orb" | "neon";
export const ICON_STYLES: [Icons, string][] = [["line", "Line icons"], ["studio", "3D objects"], ["orb", "Gloss orbs"], ["neon", "Neon glass"]];
/** for apps without the Neon set yet */
const own = (i: Icons): Icons => (i === "neon" ? "orb" : i);
interface Opts { look: Look; mode: Mode; brand: Brand; icons: Icons }

export interface Product {
  id: string;
  name: string;
  blurb: string;
  screens: { label: string; path: string }[];
  /** builds the framed URL for a screen in a look */
  url: (path: string, o: Opts) => string;
  ready: boolean;
  note?: string;
  /** "app": a native app, full screen under the island. "web": a mobile site, framed by browser chrome. */
  kind: "app" | "web";
  /** the address shown in the browser bar */
  domain?: string;
}

const host = (port: number) => (typeof window === "undefined" ? `http://localhost:${port}` : `${location.protocol}//${location.hostname}:${port}`);
const join = (path: string, q: Record<string, string>) => `${path}${path.includes("?") ? "&" : "?"}${new URLSearchParams(q)}`;

/**
 * Each product runs its own dev server (root package.json: dev:solo 3000, dev:sck 3001, dev:hyperlocal 3002).
 * Every URL selects its look and mode through params only, so frames work with no saved state.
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
      { label: "DM thread", path: "/submissions/boat" },
      { label: "Payout", path: "/payout" },
      { label: "Profile", path: "/profile" },
      { label: "Onboarding", path: "/onboarding" },
    ],
    url: (path, o) => host(3000) + join(path, { bare: "1", theme: o.look === "vivid" ? "vivid" : "classic", mode: o.mode, brand: o.brand, icons: own(o.icons) }),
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
    // icons map onto SCK's own prefs: objIcons on/off and the object set (studio or neon PNGs, or "orb" drawn in code)
    url: (path, o) =>
      host(3001) +
      join(path, { skin: o.look === "vivid" ? "vivid" : "debit", mode: o.mode, "ui.objIcons": o.icons === "line" ? "off" : "on", ...(o.icons === "line" ? {} : { "ui.objects": o.icons }) }),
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
    // the original look is a plain light/dark theme; Vivid is ?theme=vivid&mode=…
    url: (path, o) => host(3002) + join(path, { ...(o.look === "vivid" ? { bare: "1", browser: "1", theme: "vivid", mode: o.mode } : { bare: "1", browser: "1", theme: o.mode }), icons: own(o.icons) }),
    ready: true,
    kind: "web",
    domain: "local.solo.city",
    note: "Run `npm run dev:hyperlocal` (port 3002).",
  },
];
