> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../README.md) and dated audit evidence for current paths and verification.

# Gitleaks incident investigation — 13 December 2026

Status: **open — safe current-tree cleanup completed; historical remediation and account review pending authorization.** No shared history, credentials, branch protections, deployment configuration, or production databases were changed.

## Evidence and root cause

The original upstream [failed run](https://github.com/DeltVolve/AkadVerse-Development/actions/runs/49131571366) scanned `85a4042dd727d92b85b204184fb9b06116f5eaf9..693ee81771718659b93ddef6eb0bd48bb1a63fa3`: 35 commits, 202 findings. Gitleaks 8.30.1 was downloaded from its official release and its archive checksum verified. A local scan of all fetched reachable refs scanned 62 commits and found the exact same 202 fingerprints. Default rules remain enabled, with 100% redaction and no baseline or allowlist.

The merge `693ee81771718659b93ddef6eb0bd48bb1a63fa3` exposed older browser-profile commits to the pushed-commit scan. Ignore rules cannot erase existing tracked files or historical commits. The previous guard recognized `browser-profile` but missed `browser-check-profile`; it also incorrectly accepted tracked files missing from the working directory.

The separate [latest origin run](https://github.com/elmarvelll/akadverse/actions/runs/49131847056) scanned five commits and found four synthetic test-password matches. Its narrower range does not establish that old browser history is safe.

## Classification of all 202 findings

Every fingerprint, path, line, rule and source commit is recorded without matches or secret values in [the finding inventory](gitleaks-findings-2026-12-13.json).

| Classification | Count | Evidence and disposition |
|---|---:|---|
| Confirmed exposed service credential | 0 | No finding established as an operational AkadVerse provider credential. This is not proof that the browser profiles contain no usable credentials. |
| Potentially sensitive browser data | 27 | 24 Secure Preferences and three Preferences matches, including browser key/state metadata. Treat profiles as sensitive; do not publish their contents. |
| Verified false positive | 7 | Four references to a deliberately synthetic test password; three matches in Finnish wallet translation strings, rather than Asana client secrets. |
| Unresolved | 168 | 148 matches in downloaded HubApps/sidebar manifests and 20 in wallet/shopping vendor assets/signatures. Origin and live credential status are unverified; no blanket false-positive designation or suppression. |

Rules: 199 `generic-api-key`, three `asana-client-secret`. Source commits: `766da6dc3ebf09c20665923809a19623e16bf69e` (111), `5df093c60fb21ad252c5a4a4816a84d66ab5c0d1` (87), `c87160f826ef9b9382ed38a4e1129a91f7f1c456` (four).

An additional exact-value comparison checked 19 eligible credential/connection variable values from the current local `.env` against 4,117 reachable historical blobs, in memory: **zero matches**. Values were never printed or saved. This does not cover unknown older credentials, other local environment files, encrypted data, transformed values, unreachable server objects, or scanner blind spots. It does not establish that Supabase, NextAuth, Google OAuth, GitHub, Vercel, Railway, Paystack, Cloudinary, Resend, AI-provider or Figma credentials have never been exposed.

## Browser exposure and response

Both historical profiles contain 15 saved-login rows (11 with nonempty encrypted password data), 17 cookies with nonempty encrypted values, and browsing history (85 and 69 rows respectively). These are per-profile counts and may overlap. SQLite databases were inspected using in-memory deserialization only; no passwords or cookie values were extracted, decrypted, printed or copied. Saved-login origins include Google and other services; a website mention alone does not prove possession of that service's API key. OS/browser encryption is not a reason to dismiss the exposure.

The owner should invalidate browser sessions associated with both profiles, review all saved accounts and change affected saved passwords as appropriate (including the Google account if its saved record is affected). Review Figma and any developer/service accounts used in those profiles. Revoke or rotate any operational tokens found by the owner/provider review, and inspect provider access logs. No automatic rotation, live-token validity probes or session revocation was performed. The 168 unresolved detections require owner/vendor review; do not copy them into issues, reports or replacement files.

## Safe cleanup performed

- Removed **820 files** under `checkpoints/habit-refinements-2026-11-07/browser-check-profile/` from the Git index using `git rm --cached`; local files are preserved and now ignored.
- The Figma `browser-profile/` directory was already absent from the current index. Its historical introducing tree contains 1,163 files; the habit profile introducing tree contains 820. Earlier cleanup documentation describes a narrower prior inventory; these new counts come from the actual introducing commit trees.
- Retained the **197 other tracked checkpoint files**, including source snapshots, rollback material, documentation and design-related files. Source/service/package dependency searches found no runtime dependence on either removed profile root; the guard only refers to their directory conventions.
- Added precise ignore/deployment-ignore rules for `browser-check-profile`, `browser-profiles`, `playwright/.auth` and `user-data-dir`; existing browser-profile rules remain. Environment files remain ignored and `.env.example` templates remain tracked.
- Expanded the index guard and tests to reject all these variants, including tracked entries whose working files are missing.
- Replaced the synthetic static password in the institution integration test with a per-run random fixture, without weakening password checks or suppressing Gitleaks.

## Repository CI investigation and fixes

The [failed Repository CI run](https://github.com/elmarvelll/akadverse/actions/runs/49131847030) stopped at lint with four errors: a variable named `module` in `dev/scripts/inspect-elearning.mjs`; a render-time external state mutation in `dev/tests/marketplace/browser/panel.tsx`; and two React ref-analysis errors in `dev/tests/platform/panel.browser.tsx`.

Renamed the inspection variable, moved the browser fixture's exported setter registration into an effect, and destructured the follow hook so rendering reads its state instead of treating its whole return object as a ref. No rules/tests were disabled. The workflow now also rejects browser artifacts and provisions a disposable pgvector/PostgreSQL service, both test databases, local-only test URLs, and the existing schema/constraint setup before the full test suite. Node 24 remains aligned with package.json. Both edited workflow YAML files parse successfully. A hosted rerun is still required after pushing these changes; no claim is made that remote CI is already green.

## Shared history cleanup proposal — NOT EXECUTED

Fetched remotes: `origin` (elmarvelll/akadverse) and `deltvolve` (DeltVolve/AkadVerse-Development). Both exposing profile commits are reachable from local `Multi_tenant`, `productivity-layer-integration`, and these fetched remote refs:

- `origin/main`, `origin/staging`, `origin/Multi_tenant`, `origin/productivity-layer-integration`, `origin/copilot/fix-detect-leaked-credentials-job`.
- `deltvolve/staging`, `deltvolve/Multi_tenant`.


Recorded remote tips at investigation time (leases must be refreshed before approved publication):

| Ref | Recorded original OID |
|---|---|
| `origin/main` | `e174e9cdfe6a8706e16953cb38d453e614e09c96` |
| `origin/staging` | `b60b7fc6feebb81e61966b4baa423dac09b48b14` |
| `origin/Multi_tenant` | `c321a354a0cc4c3d6256218a73db9a614af614d6` |
| `origin/productivity-layer-integration` | `f371d812bb3d2c64458dfbb5eb2261b7e23537b4` |
| `origin/copilot/fix-detect-leaked-credentials-job` | `afce118f40d4462047b2a72e9055bd186bfca629` |
| `deltvolve/staging` | `693ee81771718659b93ddef6eb0bd48bb1a63fa3` |
| `deltvolve/Multi_tenant` | `c321a354a0cc4c3d6256218a73db9a614af614d6` |

No fetched tags contain the exposing commits. The original merge `693ee81` itself is on `deltvolve/staging`. Ref inventories must be refreshed immediately before any approved rewrite; inaccessible refs, forks and PR refs may retain data.

Remove only these two profile roots throughout affected history, and replace the known synthetic password in old test revisions so a full historical scan can pass without suppressions. Other checkpoint assets stay.

**Coordination and backups:** freeze pushes across both repositories and coordinate with every collaborator/fork owner. Before rewriting, create restricted, encrypted offline backups of refs/repositories only with owner approval: these backups retain the leaked browser data and must have controlled retention/access. Preserve unrelated uncommitted work separately. Do not upload raw bundles or scanner matches to CI artifacts. Review branch/ruleset protections with repository administrators. The origin staging protection endpoint returned “Branch not protected”; upstream returned 404, which does not establish its protection state. No protections were changed. Obtain explicit authorization for affected protected branches and any necessary admin-approved update route; do not disable protection.

**Exact proposed commands, after authorization only:** use an isolated fresh mirror for each repository, never the active worktree. Install a reviewed git-filter-repo release supporting `--sensitive-data-removal` first.

```bash
# Repeat separately for the two repositories, with distinct empty directories:
git clone --mirror https://github.com/elmarvelll/akadverse.git akadverse-origin-clean.git
cd akadverse-origin-clean.git

# This is a known synthetic fixture, not an operational secret.
printf '%s\n' 'literal:Synthetic-pass-123==>test-only' > /private/tmp/akadverse-history-fixture-replacements.txt

git filter-repo --sensitive-data-removal --invert-paths \
  --path checkpoints/figma-integration-2026-11-10/browser-profile/ \
  --path checkpoints/habit-refinements-2026-11-07/browser-check-profile/ \
  --replace-text /private/tmp/akadverse-history-fixture-replacements.txt

gitleaks git . --redact --log-opts='--all'
# Inspect filter-repo's changed-refs and commit-map; verify application checks
# on cleaned branch checkouts. Ensure the reviewed cleanup fixes are included.
```

Repeat with `https://github.com/DeltVolve/AkadVerse-Development.git` into `akadverse-upstream-clean.git`. Filtering may remove the original remote; explicitly re-add only the reviewed repository URL afterward.

Capture original remote branch OIDs before rewriting. Publish only the reviewed affected branches with an explicit lease per branch, for example (placeholders must be replaced with the recorded original OID and reviewed clean ref):

```bash
git remote add publish https://github.com/elmarvelll/akadverse.git
git push --force-with-lease=refs/heads/staging:RECORDED_OLD_STAGING_OID \
  publish refs/heads/staging:refs/heads/staging
```

Repeat explicit leased updates for each approved affected branch in its correct repository. Do not use a blanket `push --mirror`; do not push PR/internal refs. Any newly discovered affected tags need separate approved updates and re-signing where applicable. Update both repositories in the coordinated window; commits and descendants acquire new IDs, signatures/check links can be invalidated, open PRs may need recreation, and old commit URLs/caches can remain accessible. Request GitHub sensitive-data removal assistance for retained PR refs/cached objects after the rewrite; coordinate fork cleanup.

**Developer synchronization:** after the owner announces completion, archive only reviewed non-sensitive uncommitted patches, discard old clones through the team's approved process, and freshly clone the cleaned repository. Reapply reviewed source patches only. Do not merge/rebase old branch ancestry or force-push an old clone, which can restore the profiles. Do not restore ignored browser archives into Git.

## Vercel configuration is an independent issue

The existing deployed signup endpoint returned HTTP 500 because `DATABASE_URL` was absent; auth logs also report `NO_SECRET`. A fresh Preview variable-name listing still shows only `ADMIN_EMAIL`. Cleanup does not provision deployment environment variables; removing secret files from uploads is expected behavior, not a reason to commit `.env`.

Configure Preview/staging through Vercel settings: `DATABASE_URL`, `DIRECT_URL`, `ELEARNING_DATABASE_URL`, `ELEARNING_DIRECT_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, and `RESEND_API_KEY`; add `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` for Google login and the application's other provider settings as needed. Use the intended staging databases and stable branch URL. Redeploy after configuration, then verify the public institution API, auth and OTP delivery. An empty approved-institution table is a separate possible state once connectivity works. No Vercel settings, infrastructure or production migrations were changed.

## Validation

- Core and e-learning Prisma schemas: valid. Both clients regenerated successfully, without production database changes.
- TypeScript: passed. Production build: passed.
- Whole-repository ESLint: zero errors, 15 warnings (existing unused-variable/image/export warnings).
- Artifact-guard regression tests: eight passed. Both workflow YAML files parsed; ignored-path checks cover every new browser convention and environment files; environment templates remain unignored/tracked.
- Full existing unit/integration suite, guarded local PostgreSQL only: **721 tests, 720 passed, one failed**. The failure was a truncated native Prisma engine load in the backfill subprocess while this investigation mistakenly ran client regeneration concurrently with tests. No application assertion failed in that test before the engine-load error. After generation completed, both migration/backfill tests passed on the reused local databases, and both passed on fresh local CI databases. The full suite was not rerun; do not describe its original run as entirely green.
- New CI database provisioning was reproduced on two fresh disposable local databases: core migrations, e-learning schema, extension and both constraint patches completed successfully.
- Complete cleaned tracked-source snapshot: Gitleaks zero findings. Default scanner still detects a synthetic GitHub-token canary. Redacted reports contain no match values.
- All fetched reachable history: **202 findings remain**. Original run and full-history fingerprint sets match exactly. Shared history remediation, hosted workflow verification and owner credential/session review remain outstanding.

Full shared history remains affected until the approved remediation and subsequent scans succeed.

The current-source scan used a temporary unreferenced root-commit object built from the index, allowing all tracked content to be scanned without copying private browser files or changing branch refs/history. The cleaned source snapshot passed with zero findings; a synthetic GitHub-token canary was correctly detected. Full history still reports all 202 findings.

References: [git-filter-repo manual](https://github.com/newren/git-filter-repo/blob/main/Documentation/git-filter-repo.txt), [pinned Gitleaks release](https://github.com/gitleaks/gitleaks/releases/tag/v8.30.1).

## Remaining authorization and ownership decisions

The safe cleanup is staged for review; no branch commit or remote push was made during this investigation. The local browser-check-profile directory is deliberately still present but ignored. Do not upload it as a diagnostic artifact.

Explicit approval is required before coordinated history rewriting and leased force-pushes to the listed shared refs; creating sensitive-data backups; revoking/rotating credentials or invalidating sessions; or changing Vercel/production infrastructure. Review the 168 unresolved findings with the relevant owner/vendor through a private channel. No production database migration is proposed for this incident. The incident is not resolved and historical security checks are not yet clean.
