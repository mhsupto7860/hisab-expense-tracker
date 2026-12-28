<div align="center">

<img src="assets/hisab-banner.svg" alt="Hisab — Your money, clearly understood" width="100%"/>

# হিসাব · Hisab

### A calm, simple way to understand your money.

**A Bengali-first · offline-friendly · privacy-conscious personal finance tracker**

[![Live App](https://img.shields.io/badge/🌐_Open-Live_App-0F766E?style=for-the-badge)](https://mhsupto7860.github.io/hisab-expense-tracker/)
[![Quality Checks](https://github.com/mhsupto7860/hisab-expense-tracker/actions/workflows/quality.yml/badge.svg?branch=main)](https://github.com/mhsupto7860/hisab-expense-tracker/actions/workflows/quality.yml)
[![Pages Deployment](https://github.com/mhsupto7860/hisab-expense-tracker/actions/workflows/pages.yml/badge.svg?branch=main)](https://github.com/mhsupto7860/hisab-expense-tracker/actions/workflows/pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-2563EB.svg?style=flat-square)](LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/mhsupto7860/hisab-expense-tracker?style=flat-square&logo=github)](https://github.com/mhsupto7860/hisab-expense-tracker/stargazers)
[![Made for Bangladesh](https://img.shields.io/badge/Made_for-Bangladesh-006A4E?style=flat-square)](#)

[**Open the app**](https://mhsupto7860.github.io/hisab-expense-tracker/) · [Report a bug](https://github.com/mhsupto7860/hisab-expense-tracker/issues/new?template=bug_report.yml) · [Request a feature](https://github.com/mhsupto7860/hisab-expense-tracker/issues/new?template=feature_request.yml)

</div>

---

## Contents

- [Overview](#overview)
- [Features](#what-you-can-do)
- [Get started](#get-started)
- [Development](#development)
- [Privacy and backups](#your-data-your-responsibility)
- [Project principles](#project-principles)
- [Documentation](#documentation)
- [Contributing](#contributing)
- [License](#license)

## Overview

Hisab is a lightweight personal income and expense tracker designed with Bengali-speaking users in mind. It helps you record everyday transactions, understand spending patterns, and keep your own backups — without signing up for an account.

It is a static web app. Your records stay in the browser profile where you use it; there is no Hisab cloud account or remote database.

## What you can do

| Capability | What it offers |
| --- | --- |
| Income & expenses | Record transactions with categories |
| Dashboard & reports | Review monthly, yearly, and custom-period summaries |
| Data export | Export spreadsheet-compatible data and print reports to PDF |
| Backup & restore | Export and restore validated JSON backups |
| Recovery support | Use supported automatic-backup recovery and storage warnings |
| Privacy display | Optional PIN screen lock and hidden-amount view |
| Installable PWA | Install Hisab from supported browsers and launch it in a standalone window |
| Offline app shell | Cache the app shell for repeat launches without a network connection |
| Local-first use | Keep transactions in browser LocalStorage; no account or remote database |
| Bengali & BDT | Bengali-first experience with Bangladeshi taka formatting |

## Get started

### Use Hisab

<div align="center">

[![Launch Hisab](https://img.shields.io/badge/Launch_Hisab-Open_the_app-0F766E?style=for-the-badge&logo=googlechrome&logoColor=white)](https://mhsupto7860.github.io/hisab-expense-tracker/)

</div>

Open the app in a modern browser: **[mhsupto7860.github.io/hisab-expense-tracker](https://mhsupto7860.github.io/hisab-expense-tracker/)**. On supported browsers, choose **অ্যাপ ইনস্টল** when it appears, or use the browser menu to install/add the app to your home screen.

The web app caches its application shell after the first successful online load. Your transaction data remains in LocalStorage and is not part of the service-worker cache. Offline availability depends on the browser retaining its site storage; it is not a substitute for JSON backups.

### Run from source

No build system or backend is required. Serve the project directory with any static file server.

```bash
git clone https://github.com/mhsupto7860/hisab-expense-tracker.git
cd hisab-expense-tracker
```

Then serve the folder over localhost and open the provided local URL. Use localhost or HTTPS; opening the page directly with `file://` is not a reliable setup.

## Development

**Requirements:** Node.js 24 or later and npm. Browser regression tests use Playwright.

```bash
npm install
npx playwright install chromium firefox webkit
npm test
```

To run the Chromium browser project only:

```bash
npm run test:browser
```

The GitHub Actions quality workflow runs static safeguards, Pages/Android packaging checks, and real-browser tests on Node.js 24. Automated checks do not replace physical-device, assistive-technology, or real-world export/print testing.

GitHub Pages publishes a clean `dist/` bundle containing only the app entry point, manifest, service worker, and static assets. Repository documentation, tests, and workflow files are not copied to the public site. Preview the deployment package locally with `npm run pages:prepare`.

## Your data, your responsibility

> **Please read this before entering sensitive financial information.**

- Transactions and settings are stored in the current browser profile's **LocalStorage**.
- Hisab does not upload records to a project server and does not currently offer accounts, cloud sync, or cross-device synchronization.
- The optional PIN is a convenience screen lock — **not authentication and not encryption**.
- JSON exports and automatic backups are **not encrypted**. Protect them like financial documents.
- Clearing browser data, losing a browser profile, device failure, or private-browsing behavior may result in data loss.

**Good practice:** Export a JSON backup regularly, keep a copy outside the browser/device, and verify that the backup can be restored before deleting local browser data.

Read the full [Security & Privacy policy](SECURITY.md).

## Project principles

1. **Protect user data:** preserve existing storage keys and backup compatibility.
2. **Be honest:** never claim encryption, cloud sync, or security guarantees that are not implemented.
3. **Keep it lightweight:** avoid unnecessary dependencies, trackers, and remote services.
4. **Test risky paths:** financial calculations, imports, restores, and concurrent edits need regression coverage.
5. **Design for people:** respect Bengali text, accessibility, keyboard use, and small screens.

## Documentation

| Document | Purpose |
| --- | --- |
| [Security policy](SECURITY.md) | Data handling, limitations, and security reporting |
| [Architecture](docs/ARCHITECTURE.md) | Runtime model, persistence, and compatibility |
| [Contributing](CONTRIBUTING.md) | Development setup and contribution workflow |
| [Code of Conduct](CODE_OF_CONDUCT.md) | Community expectations |
| [Release checklist](docs/RELEASE_CHECKLIST.md) | Pre-release quality and deployment checks |
| [Manual QA checklist](tests/QA-CHECKLIST.md) | Human verification steps |

## Contributing

Bug reports, focused fixes, and documentation improvements are welcome.

- Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.
- Use the issue templates for reproducible bug reports and focused feature proposals.
- Use synthetic data only. Never publish real financial records, PINs, or backup files.
- Explain tests actually run and call out any storage, backup, privacy, or security impact.

## Project status

Hisab is a personal-use project with automated browser regression coverage. It is not a regulated financial service, accounting system, or secure vault. Device-specific behavior and manual workflows should be independently verified.

## License

Distributed under the [MIT License](LICENSE).

---

<div align="center">

**Built for everyday clarity. Made with care.**

If Hisab is useful to you, consider giving the repository a ⭐ on GitHub.

[Back to top](#হিসাব--hisab)

</div>

## Android app (APK)

Hisab can also be packaged as an installable Android app with Capacitor. The Android wrapper loads the same local-first app bundle; it does not add accounts, cloud sync, or server-side storage. App data is stored separately from the browser version, so export a JSON backup in the browser and restore it inside the Android app when moving existing records.

**Requirements:** Node.js 24, Java 21, Android SDK (API 26+ device support; the build workflow uses Android SDK 36).

```bash
npm install
npm run android:add
npm run android:build
```

The debug APK is created at `android/app/build/outputs/apk/debug/app-debug.apk`. To build a fresh APK in GitHub Actions, open **Actions → Android APK → Run workflow**. Successful builds upload an artifact named `hisab-android-debug-apk` for 30 days.

The CI artifact is a **debug-signed APK for testing and direct installation**, not a Play Store release. A production release needs a separately managed signing key and a signed release build. Do not commit keystore files or passwords.
