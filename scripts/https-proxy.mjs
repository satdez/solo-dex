// HTTPS in front of the three dev servers, for phones on the same Wi-Fi.
// Phones only send motion events (shake) to secure pages, and a plain http LAN URL isn't one.
//
//   npm run https          https://<this PC's LAN IP>:4000 -> :3000 (Solo), :4001 -> :3001 (SCK), :4002 -> :3002 (Hyperlocal)
//
// The cert is self-signed (scripts/https/cert.pem, made for the LAN IP), so the phone shows a warning
// once per port: tap "Show details" / "Advanced" and continue. HMR websockets are proxied too.
import https from "node:https";
import http from "node:http";
import net from "node:net";
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { networkInterfaces } from "node:os";
import { X509Certificate } from "node:crypto";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const dir = join(dirname(fileURLToPath(import.meta.url)), "https");
const keyPath = join(dir, "key.pem"), certPath = join(dir, "cert.pem");

// this PC's IPv4s right now; skip link-local 169.254.* (unused adapters)
const ips = Object.values(networkInterfaces()).flat()
  .filter((a) => a && a.family === "IPv4" && !a.internal && !a.address.startsWith("169.254."))
  .map((a) => a.address);

// a new network means a new IP: remake the cert so it covers every IP we have now (plus the ones it already had)
function certIps() {
  if (!existsSync(certPath) || !existsSync(keyPath)) return [];
  const san = new X509Certificate(readFileSync(certPath)).subjectAltName ?? "";
  return [...san.matchAll(/IP Address:([\d.]+)/g)].map((m) => m[1]);
}
const have = certIps();
if (ips.some((ip) => !have.includes(ip))) {
  const all = [...new Set([...have, ...ips, "127.0.0.1"])];
  const openssl = ["openssl", "C:/Program Files/Git/usr/bin/openssl.exe", "C:/Program Files/Git/mingw64/bin/openssl.exe"]
    .find((bin) => { try { execFileSync(bin, ["version"], { stdio: "ignore" }); return true; } catch { return false; } });
  if (!openssl) throw new Error("openssl not found: install Git for Windows (it ships openssl) to make the HTTPS cert");
  mkdirSync(dir, { recursive: true });
  const cfg = join(dir, "openssl.cnf");
  writeFileSync(cfg, `[req]\ndistinguished_name=dn\nx509_extensions=ext\nprompt=no\n[dn]\nCN=solo-dex dev\n[ext]\nsubjectAltName=${[...all.map((ip) => `IP:${ip}`), "DNS:localhost"].join(",")}\n`);
  execFileSync(openssl, ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-sha256", "-days", "825",
    "-keyout", keyPath, "-out", certPath, "-config", cfg], { stdio: "ignore" });
  console.log(`made a new HTTPS cert for ${all.join(", ")} (phones will show the warning once more per port)`);
}
const tls = { key: readFileSync(keyPath), cert: readFileSync(certPath) };
const ROUTES = { 4000: 3000, 4001: 3001, 4002: 3002 };

for (const [from, to] of Object.entries(ROUTES)) {
  const server = https.createServer(tls, (req, res) => {
    const up = http.request(
      { host: "127.0.0.1", port: to, path: req.url, method: req.method, headers: { ...req.headers, "x-forwarded-proto": "https" } },
      (r) => { res.writeHead(r.statusCode ?? 502, r.headers); r.pipe(res); },
    );
    up.on("error", () => { if (!res.headersSent) res.writeHead(502); res.end(`dev server on :${to} is not running`); });
    req.pipe(up);
  });
  // websockets (HMR): replay the upgrade request on a raw socket and splice the two together
  server.on("upgrade", (req, socket, head) => {
    const up = net.connect(to, "127.0.0.1", () => {
      const lines = [`${req.method} ${req.url} HTTP/${req.httpVersion}`];
      for (let i = 0; i < req.rawHeaders.length; i += 2) lines.push(`${req.rawHeaders[i]}: ${req.rawHeaders[i + 1]}`);
      up.write(lines.join("\r\n") + "\r\n\r\n");
      if (head?.length) up.write(head);
      up.pipe(socket); socket.pipe(up);
    });
    const end = () => { up.destroy(); socket.destroy(); };
    up.on("error", end); socket.on("error", end);
  });
  // one port, both schemes: a TLS handshake (first byte 0x16) goes to the HTTPS server; plain http
  // (a URL typed without https://) gets a redirect to https instead of a "connection reset"
  const redirect = http.createServer((req, res) => {
    res.writeHead(301, { Location: `https://${(req.headers.host ?? "").split(":")[0]}:${from}${req.url}` });
    res.end();
  });
  net.createServer((sock) => {
    sock.once("data", (buf) => {
      sock.pause();
      sock.unshift(buf);
      (buf[0] === 0x16 ? server : redirect).emit("connection", sock);
      process.nextTick(() => sock.resume());
    });
    sock.on("error", () => sock.destroy());
  }).listen(Number(from), "0.0.0.0", () => console.log(`https :${from} -> http :${to}`));
}

const names = { 4000: "Solo", 4001: "SCK", 4002: "Hyperlocal" };
// 100.64.0.0/10 is Tailscale: reachable only from a phone that is on the tailnet too, so list it last
const isTailscale = (ip) => { const [a, b] = ip.split(".").map(Number); return a === 100 && b >= 64 && b < 128; };
console.log("\nOn your phone, open (first visit per port: tap Advanced -> continue; on iPhone tap once, allow motion, then shake):");
for (const ip of [...ips].sort((x, y) => isTailscale(x) - isTailscale(y))) {
  console.log(isTailscale(ip) ? `  via Tailscale (phone must be on it too):` : `  same Wi-Fi:`);
  for (const p of Object.keys(ROUTES)) console.log(`    ${names[p].padEnd(11)} https://${ip}:${p}`);
}
