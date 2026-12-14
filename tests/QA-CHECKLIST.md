# Manual QA checklist

Run these checks in a separate browser profile or with a disposable copy of the data. Never test restore against the only copy of real financial records.

## Transactions and calculations
- [ ] Add income and expense records with whole amounts and decimal amounts such as 0.10 and 0.20; confirm their sum is exactly 0.30.
- [ ] Add 100 transactions of 0.01 and confirm the total is 1.00.
- [ ] Reject amounts and budgets beyond the safe integer-in-paisa limit.
- [ ] Edit a transaction and confirm the original entry is replaced, not duplicated.
- [ ] Delete a transaction and verify reports and balances update.
- [ ] Test search, type/category filters and all sort orders.
- [ ] Test long Bengali descriptions and large amounts at 320px, 375px, tablet and desktop widths.

## Reports and exports
- [ ] Check monthly, yearly and custom date ranges, including empty ranges.
- [ ] Check month boundaries, leap day, invalid month values, invalid calendar dates and reversed custom ranges.
- [ ] Export an Excel report and open it in Excel or LibreOffice; verify Bengali text, numeric cells, dates, totals and filters.
- [ ] Print/save a PDF and verify Bengali text, page breaks, dates and totals.
- [ ] Check hidden-amount mode in dashboard, charts and reports.

## Backup and recovery
- [ ] Export a JSON backup and keep an untouched copy outside the browser.
- [ ] Restore that backup in a disposable browser profile and compare all records and settings.
- [ ] Import an invalid JSON file, wrong app/version, malformed transaction, duplicate IDs and oversized file; confirm current data remains unchanged.
- [ ] Restore the automatic backup after confirming the replacement warning.
- [ ] Corrupt only the settings value in a disposable profile and verify recovery from a valid automatic backup.
- [ ] Simulate a storage write failure using disposable data and verify rollback/error messaging.
- [ ] Verify exported JSON preserves IDs, amounts, categories, dates and settings.

## Multi-tab data integrity
- [ ] Open two tabs in the same browser profile; add different transactions at nearly the same time and confirm both remain.
- [ ] Edit the same transaction in both tabs; save one, then confirm the stale edit in the other tab is rejected without overwriting the newer value.
- [ ] Delete a transaction in one tab while editing it in another; confirm the stale edit is rejected.
- [ ] Open settings in both tabs; save settings in one and confirm the stale settings form in the other is rejected.
- [ ] Start a restore in one tab while changing data in another; confirm restore detects the changed snapshot and refuses to replace newer data.
- [ ] Confirm the other tab receives storage updates and renders the latest saved state.
- [ ] Verify unsupported browsers fail closed with a clear message instead of silently writing without cross-tab coordination.

## Installability and offline behavior
- [ ] On supported Android/desktop browsers, verify the install action appears only when the browser offers installation and opens the native install prompt.
- [ ] Verify the installed app launches in standalone display mode with the Hisab app name and icon.
- [ ] Load the hosted app online once, then use airplane mode and reload; verify the app shell opens and previously stored records remain visible.
- [ ] Confirm adding/editing records still uses LocalStorage and that service-worker caches contain only app-shell resources, never transaction JSON or backup files.
- [ ] Deploy a new app version and verify the service worker updates without deleting LocalStorage records.
- [ ] Verify offline startup is not promised before the first successful online load and that browser storage eviction remains a documented data-loss risk.

## Accessibility and browser compatibility
- [ ] Open each dialog and use Tab / Shift+Tab; focus should remain inside the active dialog.
- [ ] Verify Escape closes ordinary dialogs but does not dismiss the full-screen PIN lock.
- [ ] Test keyboard-only navigation, visible focus and a screen reader.
- [ ] Test current Chrome, Firefox and Safari.
- [ ] Test storage quota failure using disposable data only.

## Automated Chromium coverage

The Playwright suite in `tests/browser/app.spec.js` runs on every push and pull request in three desktop browser engines: Chromium, Firefox and WebKit. It covers decimal totals, automatic-backup recovery, JSON backup export/import, Excel ZIP integrity, Chromium PDF generation, invalid backup rejection, concurrent multi-tab additions, stale edit/settings/restore/delete conflicts, unsupported-lock behavior, responsive overflow and keyboard focus trapping. CI uploads the Playwright report for 14 days.

Automated browser tests do not replace manual verification of actual Excel rendering in spreadsheet software, physical/PDF printing, screen readers, real Android/iOS devices, or browser storage-quota failures. The PDF byte-generation assertion is Chromium-only; print-layout behavior still needs manual review.
