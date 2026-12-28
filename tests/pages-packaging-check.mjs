import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
execFileSync(process.execPath, [resolve(root, "scripts/prepare-pages.mjs")], {
  cwd: root,
  stdio: "inherit"
});

const output = resolve(root, "dist");
for (const file of [
  "index.html",
  "manifest.webmanifest",
  "service-worker.js",
  "assets/favicon.svg",
  "assets/app-icon.svg",
  ".nojekyll"
]) {
  const path = resolve(output, file);
  assert.ok(existsSync(path), "Missing public site file: " + file);
  assert.ok(statSync(path).isFile(), "Expected a file in public site bundle: " + file);
}

for (const excluded of ["README.md", "SECURITY.md", "CONTRIBUTING.md", "tests", "docs", ".github"]) {
  assert.equal(existsSync(resolve(output, excluded)), false, "Repository-only content must not be published: " + excluded);
}

const manifest = JSON.parse(readFileSync(resolve(output, "manifest.webmanifest"), "utf8"));
assert.equal(manifest.name, "হিসাব — আপনার টাকার গল্প");
console.log("GitHub Pages bundle check passed.");
