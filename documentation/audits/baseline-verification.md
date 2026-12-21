# Baseline and final command evidence

Baseline commit: 0d8caaa09901409d9aebbf0ad98da0646fdebec2. Original developer changes are recorded in codebase-inventory.md. No dependency reinstall was necessary: npm ls --depth=0 succeeded and the existing lockfile/install were used.

| Command / check | Baseline | Final | Exit code / evidence |
|---|---|---|---|
| npm ls --depth=0 | Passed | Dependencies not changed | 0 |
| Prisma validate: public, academic, runtime schemas | All 3 passed | All 3 passed again; tracked schema files byte-preserved | 0 baseline and final |
| npm run typecheck | Two missing imports for developer-deleted faculty pages | Direct next typegen + tsc passed after extraction | 2 baseline; 0 final direct check |
| npm run lint | 2 errors, 15 warnings | 2 errors, 15 warnings | 1 baseline; see release-lint.log evidence |
| Selected local regression baseline | 283/427 passed, 144 failed; missing marketplace tables dominate | Superseded by isolated full comparison | 1 |
| Full original snapshot, fresh pgvector databases | 732/734 passed; 2 failed | Compared with final source below | 1 baseline |
| Full final suite, separate fresh pgvector databases | N/A | 750/750 passed; 0 failed; 0 skipped | See comparable-suites.json |
| Original vendor schedule retry | 6 passed | Resolves transient generated-client race in baseline full run | 0 |
| New routing/proxy regressions | N/A | 9 passed | 0 |
| Signup browser acceptance | N/A | 10 checks passed; intercepted APIs, no real email/database writes | 0 when summary exists |
| Student hub browser harness | N/A | 8 checks; fixture rendering | 0 when passed=true |
| Dependency/cycle/boundary checker | Baseline graph inventoried | 1207 files, 4204 literal references, 0 cycles, 0 prohibited dependencies | npm run check:architecture |
| Deployment packaging regression | N/A | Native Prisma filesystem patterns verified; built document route contains client, runtime, schema, package and engine | 0 |
| Runtime bundle exclusions | N/A | 298 manifests inspected; no local env, dev tooling or documentation files | 0 |
| Linux path casing | N/A | No case collisions or literal code import case mismatches | 0 static check |
| Browser state scan | Existing CI command inspected | No tracked browser profiles found | 0 |
| Gitleaks 8.30.1 working snapshot | Historical reports retained | No leaks found in non-ignored source snapshot | 0 |
| npm audit --json | Not measured | Network audit timed out after 60 seconds | 124; vulnerability status not established |
| npm run build | Bundle compiled in 25s; type-check failed on deleted-page imports | Passed in 53.5 seconds (exit 0) | 1 baseline; see final build evidence |
| git diff --check | Baseline inspected | Passed at last execution | 0 |

## Important limitations and failed intermediate runs

A full intermediate final run reached an eight-minute execution cap with no assertion failure reported; it was rerun alone with a longer limit. The completed release-final run is authoritative.

The initial selected run used the repository's default localhost test target. Subsequent full comparisons use newly created isolated databases in a disposable pgvector container. No deployed database target was used for fixtures or schema setup.

The first isolated full final run exposed migration mistakes in source-location/URL expectations, file-extension parsing, and fresh-process Prisma imports; these were corrected, not skipped. Subsequent full comparison is authoritative. Intermediate build runs caught stale stylesheet/feature import paths and test typing errors; final diff review also caught native Prisma tracing aliases, restored them to filesystem paths and verified the emitted runtime manifest; these were corrected. A redundant TypeScript process was stopped after being superseded by the successful final direct check.

The original full snapshot has a known missing-page test caused by the pre-existing developer deletions. Its vendor schedule file also failed while another command regenerated the shared Prisma client; the targeted retry passed all six tests after generation stopped. That generated-client race is a verification artifact, not an application regression.

Local npm vulnerability audit did not complete; no package vulnerability-free claim is made. Gitleaks scans the working snapshot, not all Git history. External Snyk/remote CI were not executed from this session. Live OAuth, payments, email delivery, deployed cron execution and paid AI requests are not established by mocked/local tests.
