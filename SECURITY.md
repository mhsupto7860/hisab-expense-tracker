# Security and data handling

## Current security model

This is a client-side, offline-first application. Transaction and settings records are stored in browser LocalStorage. Anyone who can access the browser profile or developer tools can inspect or modify those records.

The optional PIN screen lock is a convenience barrier, not an authentication boundary or encryption mechanism. PIN hash and salt are stored locally and included in the backup settings. A copied backup can be inspected offline.

The PIN retry cooldown added in the professional-upgrade branch is an in-memory browser-session deterrent only. It can be bypassed by reloading the page or modifying browser storage/code. It must not be represented as strong brute-force protection.

## Backup guidance

- Export a JSON backup regularly.
- Keep at least one copy outside the browser/device that contains the working data.
- Treat backup files as sensitive, unencrypted financial records.
- Test restore using a copy of a backup before relying on it.
- Do not clear browser site data until an external backup has been verified.

## Reporting a vulnerability

Please report security concerns privately to the repository owner before publishing exploit details. Do not include real financial records, PINs, or backup files in a report.

## Planned hardening

- Authenticated encryption for stored data and exported backups, with a carefully designed key recovery flow.
- Stronger storage abstraction and safe schema migrations.
- Cross-tab write conflict detection.
- Automated browser-level regression tests.
- Dependency/action pinning and protected-branch review requirements.

Until these controls exist, do not treat the app as suitable for storing highly sensitive financial information on a shared or untrusted device.
