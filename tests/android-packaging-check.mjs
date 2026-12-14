
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { execFileSync } from "node:child_process";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
execFileSync(process.execPath, [resolve(root, "scripts/prepare-capacitor.mjs")], { cwd: root, stdio: "inherit" });
const source = readFileSync(resolve(root, "index.html"));
const bundled = readFileSync(resolve(root, "www/index.html"));
assert.deepEqual(bundled, source, "Capacitor bundle must contain the current app entry point");
assert.ok(statSync(resolve(root, "www/index.html")).size > 0);
assert.ok(statSync(resolve(root, "www/assets/favicon.svg")).size > 0, "App icon asset must be bundled");
assert.ok(statSync(resolve(root, "www/assets/app-icon.svg")).size > 0, "PWA app icon must be bundled");
assert.ok(statSync(resolve(root, "www/manifest.webmanifest")).size > 0, "PWA manifest must be bundled");
assert.ok(statSync(resolve(root, "www/service-worker.js")).size > 0, "Offline service worker must be bundled");
console.log("Android web bundle check passed.");
