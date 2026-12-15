import type { NextConfig } from "next";
import { networkInterfaces } from "node:os";

// every IPv4 this PC has right now (Wi-Fi, Ethernet, Tailscale), so a phone can load the dev server on
// whatever network you're on without editing this list. Hostnames only: no scheme, no port.
const lanHosts = Object.values(networkInterfaces()).flat()
  .filter((a) => a && a.family === "IPv4" && !a.internal).map((a) => a!.address);

/**
 * One domain for all three apps (solo-dex.vercel.app): /sck/* and /hyperlocal/* are forwarded to the SCK and
 * Hyperlocal Vercel projects, which build with those prefixes (their next.config basePath). Nobody visits the
 * backends directly. Images those apps request without the prefix (a raw "/icons/…" src, a CSS url(/hero/…))
 * are told apart by the page that asked (Referer), so they reach the right app even where Solo has a file of
 * the same name.
 */
const ZONES = [
  { prefix: "/sck", origin: "https://sck-bio.vercel.app" },
  { prefix: "/hyperlocal", origin: process.env.HYPERLOCAL_ORIGIN || "https://hyperlocal-dablueldhidhi.vercel.app" },
];

const nextConfig: NextConfig = {
  async rewrites() {
    const own = ZONES.flatMap(({ prefix, origin }) => [
      { source: prefix, destination: `${origin}${prefix}` },
      { source: `${prefix}/:path*`, destination: `${origin}${prefix}/:path*` },
    ]);
    const others = ZONES.map((z) => z.prefix.slice(1)).join("|");
    const byReferer = ZONES.map(({ prefix, origin }) => ({
      source: `/:path((?!${others}|_next/).*)`,
      has: [{ type: "header" as const, key: "referer", value: `https?://[^/]+${prefix}(?:[/?#].*)?` }],
      destination: `${origin}${prefix}/:path`,
    }));
    return { beforeFiles: [...own, ...byReferer], afterFiles: [], fallback: [] };
  },
  devIndicators: false,
  // phones on the LAN / Tailscale (HTTPS via `tailscale serve`, for shake): hostnames only, no scheme or port
  allowedDevOrigins: [...lanHosts, "192.168.1.189", "satish.tail6004d5.ts.net"],
  // the /vivid board frames the SCK (3001) and Hyperlocal (3002) dev servers next to this one
};

export default nextConfig;
