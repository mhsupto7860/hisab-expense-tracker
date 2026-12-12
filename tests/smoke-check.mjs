import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Script } from "node:vm";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const scripts = [...html.matchAll(/<script(?:\\s[^>]*)?>([\\s\\S]*?)<\\/script>/gi)];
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
  "Recovered settings from the latest automatic backup"
]) {
  assert.ok(html.includes(marker), `Expected app safeguard or feature: ${marker}`);
}

console.log("Static smoke check passed.");
