# Architecture and design notes

## Overview

Hisab is a static, browser-based application. The main application is delivered from `index.html`; there is no application server, user-account system, or remote database in the current design.

## Runtime model

- The browser renders the interface and executes application logic.
- Transaction and settings persistence uses browser LocalStorage.
- The app is designed to work offline after it has loaded, within the limits of browser caching and storage behavior.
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
