# Manual QA checklist

Run these checks in a separate browser profile or with a disposable copy of the data. Do not test restore against the only copy of real financial records.

## Transactions and calculations
- [ ] Add income and expense records with whole amounts and two-decimal amounts.
- [ ] Verify values such as 0.1, 0.2 and 1234.56 display and total as expected.
- [ ] Edit a transaction and confirm the original entry is replaced, not duplicated.
- [ ] Delete a transaction and verify reports and balances update.
- [ ] Test search, type/category filters and sort order.

## Reports and exports
- [ ] Check monthly, yearly and custom date ranges, including an empty range.
- [ ] Export an Excel report and open it in a spreadsheet application.
- [ ] Print/save a PDF and verify Bengali text, dates and totals.
- [ ] Check hidden-amount mode in the dashboard.

## Backup and recovery
- [ ] Export a JSON backup and keep an untouched copy.
- [ ] Restore that backup in a disposable browser profile.
- [ ] Try an invalid JSON file and confirm the app rejects it without overwriting current records.
- [ ] Corrupt only the settings value in a disposable profile and verify recovery from a valid automatic backup.
- [ ] Verify that clearing browser data removes both primary data and the same-origin automatic backup; an external backup should still restore.

## PIN and accessibility
- [ ] Set a PIN, lock the app, and unlock with the correct PIN.
- [ ] Enter five incorrect PINs and verify a temporary cooldown; reload the page to confirm the documented limitation that this is session-only.
- [ ] Open each dialog and use Tab / Shift+Tab; focus should remain inside the active dialog.
- [ ] Verify Escape closes ordinary dialogs but does not dismiss the full-screen PIN lock.
- [ ] Test keyboard-only navigation and a screen reader if available.

## Responsive and browser checks
- [ ] Test narrow mobile, tablet and desktop widths.
- [ ] Test current Chrome, Firefox and Safari where available.
- [ ] Test storage quota failure using disposable data only.
- [ ] Open the app in two tabs and check whether simultaneous edits can overwrite one another. This remains a known limitation until conflict-safe writes are implemented.
\n## Automated Chromium coverage\n\nThe Playwright suite in `tests/browser/app.spec.js` runs on every push and pull request. It verifies transaction totals, JSON backup export/import, Excel ZIP signature, print report content, invalid backup rejection, concurrent multi-tab additions and stale-edit conflict handling. CI uploads the Playwright report for 14 days. Manual testing is still required for Safari/Firefox, screen readers, real printer/PDF output and storage-quota failures.\n