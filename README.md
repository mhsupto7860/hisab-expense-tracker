# হিসাব — আপনার টাকার গল্প

A Bengali-first, offline-first personal income and expense tracker. The app is a static website and stores its records in the browser.

## Run locally

Serve the folder from localhost or GitHub Pages (HTTPS) in a current browser. Cross-tab-safe writes use the Web Locks API; browsers without it will refuse data mutations rather than silently risk overwriting another tab. Opening the file directly with `file://` is not recommended.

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

Pull requests and pushes run the static smoke check plus Playwright end-to-end tests in Chromium, Firefox and WebKit through `.github/workflows/quality.yml`. Tests cover decimal totals, automatic-backup recovery, JSON export/import, Excel ZIP integrity, Chromium PDF generation, invalid backup rejection, multi-tab additions and stale edit/settings/restore conflicts, unsupported-lock behavior, responsive overflow and keyboard focus trapping. Run locally with `npm install`, `npx playwright install chromium firefox webkit`, then `npm test`. CI uploads the Playwright report on completion.

## Deployment

GitHub Pages deployment is configured in `.github/workflows/pages.yml`. The production deployment workflow is intended for the `main` branch and manual dispatch. Feature branches should be reviewed and tested before merging.

## Development principles

- Preserve existing LocalStorage keys and backup compatibility unless a migration is explicitly implemented.
- Never overwrite user data during a migration without a validated recovery path.
- Keep changes on feature branches and review the resulting pull request before merging.
