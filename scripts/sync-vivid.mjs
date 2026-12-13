// Copies the Vivid source (packages/vivid) into each app, so every app builds on its own
// without reaching outside its folder. Edit packages/vivid, then run: node scripts/sync-vivid.mjs
// Name apps to sync only those, e.g. `npm run sync:vivid -- solo` (no names = all three).
import { cpSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "packages", "vivid");
const targets = {
  solo: "apps/solo/src/vivid",
  sck: "apps/sck/src/vivid",
  hyperlocal: "apps/hyperlocal/app/vivid",
};
const only = process.argv.slice(2);
for (const [app, rel] of Object.entries(targets)) {
  if (only.length && !only.includes(app)) continue;
  const dest = join(root, rel);
  if (!existsSync(join(root, "apps", app))) continue;
  mkdirSync(dest, { recursive: true });
  cpSync(src, dest, { recursive: true, filter: (p) => !p.endsWith(".md") });
  console.log(`vivid -> ${rel}`);
}
