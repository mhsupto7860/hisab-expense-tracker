import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Script } from "node:vm";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)];
assert.ok(scripts.length > 0, "index.html must contain an application script");
for (const [, source] of scripts) new Script(source, { filename: "index.html:inline-script" });

for (const marker of [
  'id="transactionForm"',
  'id="unlockForm"',
  'id="exportBackup"',
  'id="restoreAutomaticBackup"',
  "PBKDF2",
  "AUTO_BACKUP_KEY",
  "Math.round((rawAmount + Number.EPSILON) * 100) / 100",
  "Recovered settings from the latest automatic backup",
  "Math.round(item.amount * 100)",
  "Number.isSafeInteger(Math.round(amount * 100))",
  "Number.isSafeInteger(Math.round(item.amount * 100))",
  "Number.isSafeInteger(Math.round(value.monthlyBudget * 100))",
  "Number.isSafeInteger(Math.round(budget * 100))",
  "function isValidISODate(value)",
  "(0[1-9]|1[0-2])",
  "কাস্টম রিপোর্টের সঠিক শুরুর ও শেষের তারিখ দিন।",
  "navigator.locks.request(DATA_LOCK_NAME",
  "async function withConsistentSnapshot(task)",
  "A present primary key, including an intentionally empty array, is authoritative.",
  "if (merged.conflicts)",
  "async function persistTransactions(mutator)",
  "async function persistSettings(nextSettings, expectedSettings)",
  "async function restoreBackup(backup, expectedState)",
  "editingOriginal",
  "অন্য ট্যাব থেকে পরিবর্তিত বা মুছে ফেলা হয়েছে"
]) {
  assert.ok(html.includes(marker), "Expected app safeguard or feature: " + marker);
}

const amountAccumulators = (html.match(/sum \+ Math\.round\(item\.amount \* 100\)/g) || []).length;
assert.equal(amountAccumulators, 12, "All monetary totals must accumulate integer minor units");
assert.equal((html.match(/sum \+ item\.amount/g) || []).length, 0, "No floating-point amount accumulator should remain");
assert.ok(html.includes("if (localStorage.getItem(STORAGE_KEY) !== expectedState.transactions"), "Restore must detect concurrent transaction changes");

console.log("Static smoke check passed.");

const packageJson = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const capacitorConfig = JSON.parse(readFileSync(new URL("../capacitor.config.json", import.meta.url), "utf8"));
assert.equal(packageJson.engines.node, ">=24");
assert.equal(packageJson.dependencies["@capacitor/core"], "9.2.0");
assert.equal(packageJson.dependencies["@capacitor/android"], packageJson.dependencies["@capacitor/core"]);
assert.equal(packageJson.devDependencies["@capacitor/cli"], packageJson.dependencies["@capacitor/core"]);
assert.equal(capacitorConfig.appId, "com.mhsupto7860.hisab");
assert.equal(capacitorConfig.appName, "হিসাব");
assert.equal(capacitorConfig.webDir, "www");
assert.ok(packageJson.scripts["android:build"], "Android debug build script must be documented");
assert.ok(packageJson.scripts["pages:prepare"], "Pages bundle preparation must be available");

const manifest = JSON.parse(readFileSync(new URL("../manifest.webmanifest", import.meta.url), "utf8"));
const serviceWorker = readFileSync(new URL("../service-worker.js", import.meta.url), "utf8");
assert.equal(manifest.name, "হিসাব — আপনার টাকার গল্প");
assert.equal(manifest.display, "standalone");
assert.ok(manifest.icons.some((icon) => icon.src === "assets/app-icon.svg"));
assert.ok(serviceWorker.includes('const CACHE_NAME = "hisab-shell-v2"'));
assert.ok(serviceWorker.includes('request.mode === "navigate"'));
assert.ok(serviceWorker.includes("request.destination"));
assert.ok(serviceWorker.includes("if (!STATIC_DESTINATIONS.has(request.destination)) return;"));
assert.ok(serviceWorker.includes("Keep the manifest fresh when online"));
assert.ok(serviceWorker.includes("cache.match(request)"));
assert.ok(html.includes('<link rel="manifest" href="manifest.webmanifest" />'));
assert.ok(html.includes('id="installAppButton"'));
console.log("PWA manifest, install prompt and offline shell checks passed.");
