# হিসাব (Hisab) — Personal Finance Tracker

A Bengali-first, offline-first personal income and expense tracker built as a lightweight static web app. Track everyday money, review spending patterns, and keep portable backups — without creating an account.

**Live app:** https://mhsupto7860.github.io/hisab-expense-tracker/

> **Important:** Hisab currently stores data in the browser's LocalStorage. It does not provide accounts, cloud sync, cross-device synchronization, or encryption. Read [Security & Privacy](SECURITY.md) before storing sensitive financial information.

## Highlights

- Record income and expenses with categories.
- Review dashboard summaries and monthly, yearly, and custom-period reports.
- Export spreadsheet-compatible data and use the browser's print-to-PDF workflow.
- Export and restore validated JSON backups.
- Recover from supported automatic-backup scenarios and monitor browser storage usage.
- Optional PIN screen lock and amount-hiding privacy display.
- Bengali-first interface with Bangladeshi taka (BDT) formatting.
- Offline-friendly after the app has loaded, subject to browser storage and cache behavior.

## Quick start

### Use the hosted app

Open the [live app](https://mhsupto7860.github.io/hisab-expense-tracker/) in a modern browser.

### Run locally

This is a static app; no backend or build step is required.

1. Clone the repository:
   ```bash
   git clone https://github.com/mhsupto7860/hisab-expense-tracker.git
   cd hisab-expense-tracker
   ```
2. Serve the project directory over localhost using any static file server.
3. Open the local URL in a current browser.

Using localhost or HTTPS is recommended. Opening `index.html` directly with `file://` is not supported as a reliable development setup.

## Development and tests

Requirements: Node.js and npm. Browser tests use Playwright.

```bash
npm install
npx playwright install chromium firefox webkit
npm test
```

Run only the Chromium project:

```bash
npm run test:browser
```

The GitHub Actions quality workflow runs the static smoke check and browser regression suite. CI results are evidence of automated checks, not a substitute for testing on physical devices and real user data.

## Data storage and privacy

- Transaction and settings records are stored in the current browser profile's LocalStorage.
- Data is not uploaded to a Hisab server because this project currently has no application backend.
- Browser profiles are isolated: data does not automatically move between phones, browsers, or computers.
- The optional PIN is a convenience screen lock, not account authentication and not encryption.
- JSON exports and automatic backups are not encrypted. Treat them as sensitive financial documents.
- Browser data clearing, profile loss, device failure, or private-browsing behavior can result in data loss.

**Recommended:** Export JSON backups regularly, keep at least one copy outside the device/browser, and verify a backup before deleting browser data. See [SECURITY.md](SECURITY.md).

## Data integrity

The app includes safeguards for concurrent browser tabs and backup recovery. Writes are coordinated with the Web Locks API where available. Browsers without the required locking support fail closed for data mutations rather than silently risking conflicting writes. These safeguards improve data integrity; they are not security or encryption controls.

## Project documentation

- [Security policy and data handling](SECURITY.md)
- [Architecture and design notes](docs/ARCHITECTURE.md)
- [Contributing guide](CONTRIBUTING.md)
- [Release checklist](docs/RELEASE_CHECKLIST.md)
- [Manual QA checklist](tests/QA-CHECKLIST.md)

## Contributing

Bug reports, documentation improvements, and carefully scoped fixes are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) and use the repository issue and pull-request templates.

Changes must preserve existing LocalStorage keys, backup compatibility, and user data unless a reviewed migration with a tested recovery path is included.

## Project status

Hisab is a personal-use project with automated browser regression coverage. It is not presented as a regulated financial service, accounting system, or secure vault. See the security documentation for known limitations.

## License

No license file is currently included. Unless and until a license is added by the copyright holder, the repository should not be assumed to grant permission to reuse, modify, or redistribute its code.
