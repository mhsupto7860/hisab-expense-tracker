# Release checklist

Use this checklist before publishing a release or changing the production deployment.

## Scope and compatibility

- [ ] Review the full diff and confirm the change is within the intended scope.
- [ ] Confirm existing features and LocalStorage keys remain compatible.
- [ ] Review backup export and restore behavior with synthetic fixtures.
- [ ] If a migration is required, verify recovery and rollback behavior.

## Quality

- [ ] Static smoke check passes.
- [ ] Playwright suite passes in Chromium, Firefox, and WebKit.
- [ ] Review CI logs; do not rely only on a green summary badge.
- [ ] Manually check responsive layout and keyboard navigation.
- [ ] Test on a physical mobile device when the change affects mobile behavior.
- [ ] Verify export files and print output when those flows change.

## Security and privacy

- [ ] No secrets, real financial data, or personal information are committed.
- [ ] Review new dependencies and GitHub Actions permissions.
- [ ] Update SECURITY.md for any changed security or privacy behavior.
- [ ] Avoid overstating PIN protection, encryption, sync, or device support.

## Deployment

- [ ] Merge only after review and required checks.
- [ ] Confirm the Pages deployment workflow succeeds.
- [ ] Open the production URL and perform a smoke test.
- [ ] Keep a record of the release commit and known limitations.
