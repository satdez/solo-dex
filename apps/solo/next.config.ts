import type { NextConfig } from "next";
import { networkInterfaces } from "node:os";

// every IPv4 this PC has right now (Wi-Fi, Ethernet, Tailscale), so a phone can load the dev server on
// whatever network you're on without editing this list. Hostnames only: no scheme, no port.
const lanHosts = Object.values(networkInterfaces()).flat()
  .filter((a) => a && a.family === "IPv4" && !a.internal).map((a) => a!.address);

const nextConfig: NextConfig = {
  devIndicators: false,
  // phones on the LAN / Tailscale (HTTPS via `tailscale serve`, for shake): hostnames only, no scheme or port
  allowedDevOrigins: [...lanHosts, "192.168.1.189", "satish.tail6004d5.ts.net"],
  // the /vivid board frames the SCK (3001) and Hyperlocal (3002) dev servers next to this one
};

export default nextConfig;
