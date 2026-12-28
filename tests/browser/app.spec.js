import { test, expect } from "@playwright/test";

const STORAGE_KEY = "hisab-transactions-v1";

async function resetApp(page) {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
}

async function fillAmount(page, amount) {
  const field = page.locator("#amount");
  await field.fill(String(amount));
  await page.waitForTimeout(60);
  expect(Number(await field.inputValue())).toBe(Number(amount));
}

async function addTransaction(page, { title, amount, type = "expense", date = "2026-12-12" }) {
  await page.locator("#addButton").click();
  if (type === "income") await page.locator('.type-option[data-type="income"]').click();
  await page.locator("#title").fill(title);
  await fillAmount(page, amount);
  await page.locator("#date").fill(date);
  await page.locator("#saveButton").click();
  await expect.poll(async () => page.evaluate(({ key, expectedTitle }) => {
    const rows = JSON.parse(localStorage.getItem(key) || "[]");
    return rows.some((item) => item.title === expectedTitle);
  }, { key: STORAGE_KEY, expectedTitle: title }), { timeout: 15_000 }).toBe(true);
  await expect(page.locator("#modalBackdrop")).not.toHaveClass(/open/);
}

test.beforeEach(async ({ page }) => {
  await resetApp(page);
});

test("recovers missing or corrupt settings from a valid automatic backup", async ({ page }) => {
  const recoveredSettings = {
    language: "bn",
    currency: "BDT",
    monthlyBudget: 500,
    hideAmounts: true,
    pinHash: null,
    pinSalt: null
  };
  await page.evaluate((settings) => {
    localStorage.setItem("hisab-auto-backup-v1", JSON.stringify({
      app: "hisab-expense-tracker",
      version: 1,
      exportedAt: new Date().toISOString(),
      settings,
      transactions: []
    }));
    localStorage.setItem("hisab-settings-v1", "{broken-json");
  }, recoveredSettings);
  await page.reload();
  await page.locator("#settingsButton").click();
  await expect(page.locator("#monthlyBudgetInput")).toHaveValue("500");
  await expect(page.locator("#hideAmountsInput")).toBeChecked();
  await page.locator("#monthlyBudgetInput").fill("600");
  await page.locator('#settingsForm button[type="submit"]').click();
  await expect.poll(async () => page.evaluate(() => {
    try { return JSON.parse(localStorage.getItem("hisab-settings-v1") || "null")?.monthlyBudget ?? null; }
    catch { return null; }
  }), { timeout: 15_000 }).toBe(600);
});

test("refuses writes when fallback sources contain conflicting transaction IDs", async ({ page }) => {
  const autoRecord = {
    id: "duplicate-recovery-id",
    title: "backup version",
    amount: 10,
    date: "2026-12-12",
    category: "food",
    type: "expense"
  };
  const legacyRecord = { ...autoRecord, title: "legacy version", amount: 20 };
  await page.evaluate(({ backupRecord, oldRecord }) => {
    localStorage.setItem("hisab-auto-backup-v1", JSON.stringify({
      app: "hisab-expense-tracker",
      version: 1,
      exportedAt: new Date().toISOString(),
      settings: { language: "bn", currency: "BDT", monthlyBudget: 0, hideAmounts: false, pinHash: null, pinSalt: null },
      transactions: [backupRecord]
    }));
    localStorage.setItem("legacy-transactions", JSON.stringify([oldRecord]));
  }, { backupRecord: autoRecord, oldRecord: legacyRecord });
  await page.reload();
  await page.locator("#addButton").click();
  await page.locator("#title").fill("must not overwrite conflicting recovery");
  await fillAmount(page, "1.00");
  await page.locator("#date").fill("2026-12-12");
  await page.locator("#saveButton").click();
  await expect(page.locator("#toast")).toContainText("একই আইডির ভিন্ন লেনদেন");
  expect(await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY)).toBeNull();
});

test("does not resurrect deleted rows from a stale automatic backup", async ({ page }) => {
  const oldRecord = {
    id: "deleted-record-id",
    title: "must stay deleted",
    amount: 50,
    date: "2026-12-12",
    category: "food",
    type: "expense"
  };
  await page.evaluate((record) => {
    localStorage.setItem("hisab-auto-backup-v1", JSON.stringify({
      app: "hisab-expense-tracker",
      version: 1,
      exportedAt: new Date().toISOString(),
      settings: { language: "bn", currency: "BDT", monthlyBudget: 0, hideAmounts: false, pinHash: null, pinSalt: null },
      transactions: [record]
    }));
    localStorage.setItem("hisab-transactions-v1", "[]");
  }, oldRecord);
  await page.reload();
  await expect(page.locator("#transactionList")).not.toContainText("must stay deleted");
  expect(await page.evaluate((key) => JSON.parse(localStorage.getItem(key) || "null"), STORAGE_KEY)).toEqual([]);
});

test("preserves recoverable automatic-backup records when the primary key is absent", async ({ page }) => {
  const legacy = [{
    id: "legacy-auto-backup-record",
    title: "recovered legacy record",
    amount: 77.77,
    date: "2026-12-12",
    category: "food",
    type: "expense"
  }];
  await page.evaluate((items) => {
    localStorage.setItem("hisab-auto-backup-v1", JSON.stringify({
      app: "hisab-expense-tracker",
      version: 1,
      exportedAt: new Date().toISOString(),
      settings: { language: "bn", currency: "BDT", monthlyBudget: 0, hideAmounts: false, pinHash: null, pinSalt: null },
      transactions: items
    }));
  }, legacy);
  await page.reload();
  await expect(page.locator("#transactionList")).toContainText("recovered legacy record");
  await addTransaction(page, { title: "new after recovery", amount: "2.00" });
  const stored = await page.evaluate((key) => JSON.parse(localStorage.getItem(key) || "[]"), STORAGE_KEY);
  expect(stored.map((item) => item.id)).toContain("legacy-auto-backup-record");
  expect(stored.map((item) => item.title)).toContain("new after recovery");
  expect(stored).toHaveLength(2);
});

test("adds income and expenses with exact paisa totals", async ({ page }) => {
  await addTransaction(page, { title: "decimal expense", amount: "0.10" });
  await addTransaction(page, { title: "decimal income", amount: "0.20", type: "income" });
  const data = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), STORAGE_KEY);
  expect(data).toHaveLength(2);
  expect(data.map((item) => item.amount).sort()).toEqual([0.1, 0.2]);
  const totals = await page.evaluate(() => ({
    income: document.querySelector("#incomeTotal").textContent,
    expense: document.querySelector("#expenseTotal").textContent,
    balance: document.querySelector("#balance").textContent
  }));
  expect(totals.income).toContain("০.২");
  expect(totals.expense).toContain("০.১");
  expect(totals.balance).toContain("০.১");
});

test("restores the latest automatic backup over current primary records", async ({ page }) => {
  await addTransaction(page, { title: "automatic recovery record", amount: "42.42" });
  const expected = await page.evaluate((key) => JSON.parse(localStorage.getItem(key) || "[]"), STORAGE_KEY);
  await page.evaluate((key) => localStorage.setItem(key, JSON.stringify([{ id: "temporary-current", title: "temporary current record", amount: 1, date: "2026-12-12", category: "food", type: "expense" }])), STORAGE_KEY);
  await page.reload();
  await expect(page.locator("#transactionList")).not.toContainText("automatic recovery record");
  page.once("dialog", (dialog) => dialog.accept());
  await page.locator("#backupButton").click();
  await page.locator("#restoreAutomaticBackup").click();
  await expect.poll(async () => page.evaluate((key) => JSON.parse(localStorage.getItem(key) || "[]"), STORAGE_KEY), { timeout: 15_000 }).toEqual(expected);
  await expect(page.locator("#toast")).toContainText("ব্যাকআপ থেকে তথ্য ফিরিয়ে আনা হয়েছে");
});

test("exports a valid JSON backup and restores it without data loss", async ({ page }) => {
  await addTransaction(page, { title: "backup round trip", amount: "1234.56" });
  const expected = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), STORAGE_KEY);
  await page.locator("#backupButton").click();
  const downloadPromise = page.waitForEvent("download");
  await page.locator("#exportBackup").click();
  const download = await downloadPromise;
  const fs = await import("node:fs/promises");
  const backup = JSON.parse(await fs.readFile(await download.path(), "utf8"));
  expect(backup.app).toBe("hisab-expense-tracker");
  expect(backup.version).toBe(1);
  expect(backup.transactions).toEqual(expected);

  await page.evaluate(() => localStorage.clear());
  await page.reload();
  page.once("dialog", (dialog) => dialog.accept());
  await page.locator("#backupButton").click();
  await page.locator("#backupFile").setInputFiles({
    name: "round-trip.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(backup))
  });
  await expect.poll(async () => page.evaluate((key) => JSON.parse(localStorage.getItem(key) || "[]"), STORAGE_KEY)).toEqual(expected);
  await expect(page.locator("#toast")).toContainText("ব্যাকআপ থেকে তথ্য ফিরিয়ে আনা হয়েছে");
});

test("exports a valid Excel ZIP and renders print report data", async ({ page }, testInfo) => {
  await addTransaction(page, { title: "export check", amount: "45.67" });
  await page.locator("#reportPeriod").selectOption("custom");
  await page.locator("#reportStart").fill("2026-12-12");
  await page.locator("#reportEnd").fill("2026-12-12");
  const excelDownload = page.waitForEvent("download");
  await page.locator("#exportExcel").click();
  const excel = await excelDownload;
  const fs = await import("node:fs/promises");
  const { execFileSync } = await import("node:child_process");
  const excelPath = await excel.path();
  const bytes = await fs.readFile(excelPath);
  expect(bytes.subarray(0, 4).toString("hex")).toBe("504b0304");
  expect(execFileSync("unzip", ["-t", excelPath], { encoding: "utf8" })).toContain("No errors detected");
  expect(execFileSync("unzip", ["-p", excelPath, "xl/worksheets/sheet1.xml"], { encoding: "utf8" })).toContain("export check");

  await page.evaluate(() => { window.print = () => {}; });
  await page.locator("#exportPdf").click();
  await expect(page.locator("#printReportContent")).toContainText("export check");
  if (testInfo.project.name === "chromium") {
    const pdf = await page.pdf({ format: "A4" });
    expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
  }
});

test("two tabs preserve concurrent additions and reject stale edits", async ({ context, page }) => {
  const second = await context.newPage();
  await second.goto("/");
  await addTransaction(page, { title: "initial record", amount: "10.00" });
  await expect.poll(async () => second.locator("#transactionList").textContent()).toContain("initial record");

  await page.locator("#addButton").click();
  await page.locator("#title").fill("tab one addition");
  await fillAmount(page, "1.11");
  await page.locator("#date").fill("2026-12-12");

  await second.locator("#addButton").click();
  await second.locator("#title").fill("tab two addition");
  await fillAmount(second, "2.22");
  await second.locator("#date").fill("2026-12-12");

  await Promise.all([
    page.locator("#saveButton").click(),
    second.locator("#saveButton").click()
  ]);
  await expect.poll(async () => page.evaluate((key) => JSON.parse(localStorage.getItem(key) || "[]").length, STORAGE_KEY), { timeout: 15_000 }).toBe(3);
  await Promise.all([
    expect(page.locator("#modalBackdrop")).not.toHaveClass(/open/),
    expect(second.locator("#modalBackdrop")).not.toHaveClass(/open/)
  ]);

  await page.locator(".transaction-row").filter({ hasText: "initial record" }).locator('[data-action="edit"]').click();
  await fillAmount(page, "99.00");
  await second.locator(".transaction-row").filter({ hasText: "initial record" }).locator('[data-action="edit"]').click();
  await fillAmount(second, "88.00");
  await second.locator("#saveButton").click();
  await page.locator("#saveButton").click();
  await expect(page.locator("#toast")).toContainText("অন্য ট্যাব থেকে");
  const finalRows = await page.evaluate((key) => JSON.parse(localStorage.getItem(key) || "[]"), STORAGE_KEY);
  expect(finalRows.find((item) => item.title === "initial record").amount).toBe(88);
});

test("preserves edits to different records made concurrently in separate tabs", async ({ context, page }) => {
  const second = await context.newPage();
  await second.goto("/");
  await addTransaction(page, { title: "record A", amount: "10.00" });
  await addTransaction(page, { title: "record B", amount: "20.00" });
  await page.locator(".transaction-row").filter({ hasText: "record A" }).locator('[data-action="edit"]').click();
  await fillAmount(page, "11.00");
  await second.locator(".transaction-row").filter({ hasText: "record B" }).locator('[data-action="edit"]').click();
  await fillAmount(second, "22.00");
  await Promise.all([
    page.locator("#saveButton").click(),
    second.locator("#saveButton").click()
  ]);
  await Promise.all([
    expect(page.locator("#modalBackdrop")).not.toHaveClass(/open/),
    expect(second.locator("#modalBackdrop")).not.toHaveClass(/open/)
  ]);
  await expect.poll(async () => page.evaluate((key) => {
    const rows = JSON.parse(localStorage.getItem(key) || "[]");
    return [
      rows.find((item) => item.title === "record A")?.amount ?? null,
      rows.find((item) => item.title === "record B")?.amount ?? null
    ];
  }, STORAGE_KEY), { timeout: 15_000 }).toEqual([11, 22]);
});

test("stale settings and backup restores cannot overwrite another tab", async ({ context, page }) => {
  const second = await context.newPage();
  await second.goto("/");
  await page.locator("#settingsButton").click();
  await second.locator("#settingsButton").click();
  await page.locator("#monthlyBudgetInput").fill("300");
  await second.locator("#monthlyBudgetInput").fill("200");
  await second.locator('#settingsForm button[type="submit"]').click();
  await expect.poll(async () => page.evaluate(() => JSON.parse(localStorage.getItem("hisab-settings-v1") || "null")?.monthlyBudget)).toBe(200);
  await page.locator('#settingsForm button[type="submit"]').click();
  await expect(page.locator("#toast")).toContainText("অন্য ট্যাব থেকে সেটিংস");
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("hisab-settings-v1")).monthlyBudget)).toBe(200);
  await page.locator("#cancelSettings").click();

  await addTransaction(page, { title: "restore conflict record", amount: "12.00" });
  await page.locator("#backupButton").click();
  const downloadPromise = page.waitForEvent("download");
  await page.locator("#exportBackup").click();
  const download = await downloadPromise;
  const fs = await import("node:fs/promises");
  const backupText = await fs.readFile(await download.path(), "utf8");
  await page.locator("#closeBackup").click();

  await second.locator(".transaction-row").filter({ hasText: "restore conflict record" }).locator('[data-action="edit"]').click();
  await fillAmount(second, "13.00");
  await second.locator("#saveButton").click();
  await expect(second.locator("#modalBackdrop")).not.toHaveClass(/open/);
  await page.locator("#backupButton").click();
  await page.evaluate(() => {
    window.confirm = () => {
      const latest = JSON.parse(localStorage.getItem("hisab-transactions-v1") || "[]");
      latest.push({
        id: "newer-tab-record",
        title: "newer tab record",
        amount: 1,
        date: "2026-12-12",
        category: "food",
        type: "expense"
      });
      localStorage.setItem("hisab-transactions-v1", JSON.stringify(latest));
      return true;
    };
  });
  await page.locator("#backupFile").setInputFiles({
    name: "stale-restore.json",
    mimeType: "application/json",
    buffer: Buffer.from(backupText)
  });
  await expect(page.locator("#backupStatus")).toContainText("অন্য ট্যাব থেকে তথ্য পরিবর্তিত হয়েছে");
  const rows = await page.evaluate((key) => JSON.parse(localStorage.getItem(key) || "[]"), STORAGE_KEY);
  expect(rows.find((item) => item.title === "restore conflict record").amount).toBe(13);
  expect(rows.some((item) => item.title === "newer tab record")).toBe(true);
});

test("keeps the dashboard and transaction form inside narrow viewports", async ({ page }) => {
  await addTransaction(page, { title: "বাংলা বিবরণ ".repeat(5).trim().slice(0, 60), amount: "999999.99" });
  for (const width of [320, 360, 375, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const metrics = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth
    }));
    expect(metrics.document, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(metrics.viewport + 1);
    await page.locator("#addButton").click();
    const modalWidth = await page.locator("#modalBackdrop .modal").evaluate((node) => node.getBoundingClientRect().width);
    expect(modalWidth, `modal exceeds ${width}px viewport`).toBeLessThanOrEqual(width);
    await page.locator("#cancelModal").click();
  }
});

test("keeps keyboard focus inside transaction and backup dialogs", async ({ page }) => {
  await page.locator("#addButton").click();
  await expect(page.locator("#title")).toBeFocused();
  for (let i = 0; i < 12; i += 1) await page.keyboard.press("Tab");
  expect(await page.evaluate(() => document.querySelector("#modalBackdrop [role='dialog']").contains(document.activeElement))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(page.locator("#modalBackdrop")).not.toHaveClass(/open/);

  await page.locator("#backupButton").click();
  await expect(page.locator("#exportBackup")).toBeFocused();
  for (let i = 0; i < 12; i += 1) await page.keyboard.press("Tab");
  expect(await page.evaluate(() => document.querySelector("#backupBackdrop [role='dialog']").contains(document.activeElement))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(page.locator("#backupBackdrop")).not.toHaveClass(/open/);
});

test("refuses to write when cross-tab locking is unavailable", async ({ browser }) => {
  const context = await browser.newContext();
  await context.addInitScript(() => {
    Object.defineProperty(navigator, "locks", { configurable: true, value: undefined });
  });
  const page = await context.newPage();
  await resetApp(page);
  await page.locator("#addButton").click();
  await page.locator("#title").fill("must not be written");
  await fillAmount(page, "5.00");
  await page.locator("#date").fill("2026-12-12");
  await page.locator("#saveButton").click();
  await expect(page.locator("#toast")).toContainText("আধুনিক ব্রাউজার");
  expect(await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY)).toBeNull();
  await page.locator("#cancelModal").click();
  await page.locator("#backupButton").click();
  const downloadPromise = page.waitForEvent("download");
  await page.locator("#exportBackup").click();
  const download = await downloadPromise;
  const fs = await import("node:fs/promises");
  const backup = JSON.parse(await fs.readFile(await download.path(), "utf8"));
  expect(backup.transactions).toEqual([]);
  await context.close();
});

test("does not resurrect a record deleted in another tab", async ({ context, page }) => {
  const second = await context.newPage();
  await second.goto("/");
  await addTransaction(page, { title: "delete conflict", amount: "25.00" });
  await page.locator(".transaction-row").filter({ hasText: "delete conflict" }).locator('[data-action="edit"]').click();
  await fillAmount(page, "30.00");
  second.once("dialog", (dialog) => dialog.accept());
  await second.locator(".transaction-row").filter({ hasText: "delete conflict" }).locator('[data-action="delete"]').click();
  await page.locator("#saveButton").click();
  await expect(page.locator("#toast")).toContainText("অন্য ট্যাব থেকে পরিবর্তিত বা মুছে ফেলা হয়েছে");
  expect(await page.evaluate((key) => JSON.parse(localStorage.getItem(key) || "[]").some((item) => item.title === "delete conflict"), STORAGE_KEY)).toBe(false);
});

test("invalid backup is rejected without changing current data", async ({ page }) => {
  await addTransaction(page, { title: "keep this record", amount: "9.99" });
  const before = await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY);
  await page.locator("#backupButton").click();
  await page.locator("#backupFile").setInputFiles({
    name: "invalid.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ app: "not-hisab", version: 1 }))
  });
  await expect(page.locator("#backupStatus")).toContainText("সমর্থিত ব্যাকআপ নয়");
  expect(await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY)).toBe(before);
});

test("restores keyboard focus to the control that opened each dialog", async ({ page }) => {
  await page.locator("#addButton").click();
  await expect(page.locator("#title")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator("#addButton")).toBeFocused();

  await page.locator("#settingsButton").click();
  await expect(page.locator("#monthlyBudgetInput")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator("#settingsButton")).toBeFocused();

  await page.locator("#backupButton").click();
  await expect(page.locator("#exportBackup")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator("#backupButton")).toBeFocused();
});


test("publishes an installable manifest and an offline app shell", async ({ page, request }) => {
  const manifestResponse = await request.get("/manifest.webmanifest");
  expect(manifestResponse.ok()).toBeTruthy();
  const manifest = await manifestResponse.json();
  expect(manifest.name).toBe("হিসাব — আপনার টাকার গল্প");
  expect(manifest.short_name).toBe("হিসাব");
  expect(manifest.display).toBe("standalone");
  expect(manifest.scope).toBe("./");
  expect(manifest.icons.some((icon) => icon.src === "assets/app-icon.svg")).toBe(true);

  const workerResponse = await request.get("/service-worker.js");
  expect(workerResponse.ok()).toBeTruthy();
  const worker = await workerResponse.text();
  expect(worker).toContain('const CACHE_NAME = "hisab-shell-v2"');
  expect(worker).toContain('request.mode === "navigate"');
  expect(worker).toContain('cache.match(APP_ENTRY_URL)');
  expect(worker).toContain('if (!STATIC_DESTINATIONS.has(request.destination)) return;');
  expect(worker).toContain('Keep the manifest fresh when online');
  await expect(page.locator("#installAppButton")).toBeHidden();
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute("href", "manifest.webmanifest");
});
