# Contributing to Hisab

Thank you for considering a contribution.

## Before you start

- Check existing issues and pull requests to avoid duplicated work.
- For substantial changes, open an issue first to discuss the approach.
- Keep changes focused. Avoid unrelated refactors and unnecessary dependencies.
- Never include real financial records, personal data, PINs, or backup files in issues, commits, screenshots, or tests.

## Development setup

Requirements: Node.js 24 or later and npm.

```bash
git clone https://github.com/mhsupto7860/hisab-expense-tracker.git
cd hisab-expense-tracker
nvm use
npm install
npx playwright install chromium firefox webkit
```

Run the checks:

```bash
npm test
npm run test:browser
node tests/smoke-check.mjs
node tests/pages-packaging-check.mjs
node tests/android-packaging-check.mjs
```

## Change guidelines

1. Preserve existing LocalStorage keys and backup compatibility.
2. Treat financial calculations and restore flows as high-risk areas; add regression tests.
3. Validate imported data before writing it.
4. Do not introduce network calls, analytics, trackers, or external services without an explicit design discussion.
5. Keep accessibility, keyboard behavior, responsive layouts, and Bengali text support in mind.
6. Keep the Node.js version aligned with `.nvmrc` and CI workflows.
7. Update README, SECURITY, QA, or architecture documentation when behavior or limitations change.
8. Do not claim encryption, authentication, cloud sync, or device compatibility unless implemented and tested.

## Pull request process

- Use a descriptive title and the pull-request template.
- Explain the problem, solution, and user-visible impact.
- List tests actually run and their results.
- Include screenshots only when they help explain a UI change; use synthetic data.
- Call out data migrations, storage changes, dependency changes, and security implications.
- Keep the PR focused and ready for review.

A maintainer may request changes or additional tests before merging.
