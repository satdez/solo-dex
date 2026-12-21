import type { NextConfig } from "next";
import { networkInterfaces } from "node:os";

// every IPv4 this PC has right now (Wi-Fi, Ethernet, Tailscale), so a phone can load the dev server on
// whatever network you're on without editing this list. Hostnames only: no scheme, no port.
const lanHosts = Object.values(networkInterfaces()).flat()
  .filter((a) => a && a.family === "IPv4" && !a.internal).map((a) => a!.address);

/**
 * One domain for all three apps (solo-dex.vercel.app): /sck/* and /hyperlocal/* are forwarded to the SCK and
 * Hyperlocal Vercel projects, which build with those prefixes (their next.config basePath) and request every
 * image with it too, so each address belongs to exactly one app. Nobody visits the backends directly.
 */
const ZONES = [
  { prefix: "/sck", origin: "https://sck-bio.vercel.app" },
  { prefix: "/hyperlocal", origin: "https://hyp-loc.vercel.app" },
];

/**
 * On a desktop, the plain URL opens the board; phones get the Solo app there. Only a page opened in the tab itself
 * counts: the board's own Solo frame (?bare=1) and in-app navigation back to Home (rsc) still reach the app.
 * /?app=1 opens Solo on its own on a desktop.
 */
const BOARD_AT_ROOT = {
  source: "/",
  destination: "/board",
  missing: [
    { type: "header" as const, key: "user-agent", value: ".*(?:Mobi|Android|iPhone|iPad).*" },
    { type: "header" as const, key: "sec-fetch-dest", value: "iframe|empty" },
    { type: "header" as const, key: "rsc" },
    { type: "query" as const, key: "bare" },
    { type: "query" as const, key: "app" },
  ],
};

const nextConfig: NextConfig = {
  // Phosphor ships one barrel of 1,500 icons; only load the ones Solo imports
  experimental: { optimizePackageImports: ["@phosphor-icons/react"] },
  async rewrites() {
    const own = ZONES.flatMap(({ prefix, origin }) => [
      { source: prefix, destination: `${origin}${prefix}` },
      { source: `${prefix}/:path*`, destination: `${origin}${prefix}/:path*` },
    ]);
    return { beforeFiles: [...own, BOARD_AT_ROOT], afterFiles: [], fallback: [] };
  },
  devIndicators: false,
  // phones on the LAN / Tailscale (HTTPS via `tailscale serve`, for shake): hostnames only, no scheme or port
  allowedDevOrigins: [...lanHosts, "192.168.1.189", "satish.tail6004d5.ts.net"],
  // the /vivid board frames the SCK (3001) and Hyperlocal (3002) dev servers next to this one
};

export default nextConfig;
