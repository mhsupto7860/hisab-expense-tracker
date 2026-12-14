import { cp, mkdir, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const webDir = resolve(root, "www");

await rm(webDir, { recursive: true, force: true });
await mkdir(webDir, { recursive: true });
await cp(resolve(root, "index.html"), resolve(webDir, "index.html"));
await cp(resolve(root, "manifest.webmanifest"), resolve(webDir, "manifest.webmanifest"));
await cp(resolve(root, "service-worker.js"), resolve(webDir, "service-worker.js"));

const assetsDir = resolve(root, "assets");
if (existsSync(assetsDir)) {
  await cp(assetsDir, resolve(webDir, "assets"), { recursive: true });
}

console.log("Prepared Hisab web assets for Capacitor in www/.");
