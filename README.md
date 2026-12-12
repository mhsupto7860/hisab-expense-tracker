# হিসাব — আপনার টাকার গল্প

A Bengali-first, offline-first personal income and expense tracker. The app is a static website and stores its records in the browser.

## Run locally

Open `index.html` in a modern browser. For best compatibility with browser cryptography and file APIs, serve the folder from localhost or GitHub Pages rather than opening the file directly.

## Current features

- Income and expense entries with categories
- Dashboard, monthly/yearly/custom reports and category summaries
- Excel export and printable PDF workflow
- JSON backup export and validated restore
- Local automatic backup and storage usage warning
- Optional PIN screen lock and hidden amounts
- Bengali interface and BDT formatting

## Data, privacy and backup

- Transaction and settings data are stored in the current browser's LocalStorage.
- The app does not currently sync data to a server or across devices.
- The PIN is a screen lock only. It does **not** encrypt LocalStorage data.
- JSON backup files are not encrypted. Store exported backups somewhere private.
- The automatic backup is stored in the same browser storage area as the primary data. It is not a substitute for an external backup.
- Export a JSON backup regularly and keep a copy on a separate trusted device or storage location.

## Quality checks

Pull requests and pushes run the static smoke check in `.github/workflows/quality.yml`. It verifies that the inline JavaScript parses and that key app safeguards remain present. This is not a substitute for browser-based end-to-end testing.

## Deployment

GitHub Pages deployment is configured in `.github/workflows/pages.yml`. The production deployment workflow is intended for the `main` branch and manual dispatch. Feature branches should be reviewed and tested before merging.

## Development principles

- Preserve existing LocalStorage keys and backup compatibility unless a migration is explicitly implemented.
- Never overwrite user data during a migration without a validated recovery path.
- Keep changes on feature branches and review the resulting pull request before merging.
