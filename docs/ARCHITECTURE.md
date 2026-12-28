# Architecture and design notes

## Overview

Hisab is a static, browser-based application. The main application is delivered from `index.html`; there is no application server, user-account system, or remote database in the current design.

## Runtime model

- The browser renders the interface and executes application logic.
- Transaction and settings persistence uses browser LocalStorage.
- A service worker caches the application shell and uses a network-first navigation strategy with an offline cached entry-point fallback.
- Static same-origin shell resources use cache-first behavior. Third-party requests and non-GET requests are not cached.
- Transaction data remains in LocalStorage and is never placed in the service-worker cache. Browser storage eviction can still remove both app cache and local records; JSON backups remain essential.
- The PWA install prompt is shown only when the browser exposes the install event. iOS users may need to use the browser share/menu action to add the app to their home screen.
- Excel export, JSON backup/restore, and print-to-PDF are client-side workflows.

## Persistence and concurrency

LocalStorage is scoped to a browser origin and browser profile. It is not a synchronization service and does not provide cross-device replication.

The app coordinates supported writes across same-origin tabs with the Web Locks API. Stale edits and conflicting restore/settings operations are guarded to reduce accidental overwrites. Where the locking primitive is unavailable, data mutations fail closed. These mechanisms address consistency, not confidentiality or access control.

## Compatibility constraints

The LocalStorage key names and JSON backup format are user-data interfaces. Changes to either must be treated as migrations:

1. Define and document the old and new formats.
2. Validate all source data before mutation.
3. Preserve a recoverable copy.
4. Make migration failure non-destructive.
5. Add regression tests for valid, invalid, partial, and interrupted migration scenarios.

## Security boundaries

LocalStorage is readable and modifiable by anyone with access to the browser profile or developer tools. The optional PIN is only a client-side screen lock. Neither the PIN nor backup files provide encryption. See [SECURITY.md](../SECURITY.md).

## Testing strategy

- Static smoke checks catch basic source/configuration regressions.
- Playwright tests exercise key user flows across Chromium, Firefox, and WebKit in CI.
- Manual testing remains necessary for physical devices, browser-specific storage behavior, assistive technology, and real-world print/export workflows.

## Deployment

GitHub Pages is deployed from a generated `dist/` directory, not the repository root. `scripts/prepare-pages.mjs` copies only `index.html`, the PWA manifest, the service worker, and static assets into the publishable bundle. Repository documentation, tests, and CI configuration remain available in GitHub but are not included in the public site. The generated directory is ignored by Git and verified by `tests/pages-packaging-check.mjs`.

## Android packaging

The optional Android wrapper uses Capacitor 9.2.0 and packages the same `index.html` plus static assets into `www/`. The `www/` and `android/` directories are generated and intentionally ignored by Git; run `npm run android:add` once to scaffold the native project, then `npm run android:build` to sync and build a debug APK. The PWA manifest and service-worker files are also copied into the Android web bundle; service-worker registration is restricted to the hosted HTTPS web app, not the Capacitor localhost origin. GitHub Actions also creates the native project from a clean checkout and uploads the debug APK as a workflow artifact.

Android WebView storage is separate from Chrome/browser LocalStorage. Users must export a JSON backup from the browser and import it into the Android app to migrate existing records. The debug artifact is for testing; production distribution requires a protected release-signing key and a signed release build.
