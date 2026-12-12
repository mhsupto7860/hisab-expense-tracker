# Security and data handling

## Current security model

This is a client-side, offline-first application. Transaction and settings records are stored in browser LocalStorage. Anyone who can access the browser profile or developer tools can inspect or modify those records.

The optional PIN screen lock is a convenience barrier, not an authentication boundary or encryption mechanism. PIN hash and salt are stored locally and included in the backup settings. A copied backup can be inspected offline.

The PIN retry cooldown added in the professional-upgrade branch is an in-memory browser-session deterrent only. It can be bypassed by reloading the page or modifying browser storage/code. It must not be represented as strong brute-force protection.

## Data-integrity safeguards (not security controls)

- Transaction, settings and restore writes are serialized across tabs of the same origin using the browser Web Locks API.
- Edits/deletes made from stale forms are rejected when the target record has changed or disappeared in another tab. Stale settings saves and stale backup restores are also rejected.
- A present primary transaction key, including an intentionally empty list, is authoritative. Automatic-backup recovery is used when the primary key is absent; stale backups do not silently resurrect intentionally deleted records.
- Browsers without Web Locks fail closed for data mutations instead of silently risking concurrent overwrites. Read-only JSON backup export uses a consistency check in that case.
- Playwright browser regression tests run in Chromium, Firefox and WebKit in GitHub Actions. These tests improve functional confidence but do not make the app secure.

## Backup guidance

- Export a JSON backup regularly.
- Keep at least one copy outside the browser/device that contains the working data.
- Treat backup files as sensitive, unencrypted financial records.
- Test restore using a copy of a backup before relying on it.
- Do not clear browser site data until an external backup has been verified.

## Reporting a vulnerability

Please report security concerns privately to the repository owner before publishing exploit details. Do not include real financial records, PINs, or backup files in a report.

## Separate security workstream still required

- Authenticated encryption for stored data and exported backups, with a carefully designed key recovery flow.
- Stronger authentication and PIN brute-force protections.
- Security-focused storage abstraction and safe schema migrations.
- Dependency/action pinning, protected-branch review requirements and release hardening.

Until those controls exist, do not treat the app as suitable for storing highly sensitive financial information on a shared or untrusted device.
