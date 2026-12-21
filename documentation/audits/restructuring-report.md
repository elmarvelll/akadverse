# AkadVerse restructuring report

## Executive summary

Structural migration implemented in the working tree on marvelous/refactor_elearning, from baseline 0d8caaa09901409d9aebbf0ad98da0646fdebec2. 1230 original paths have recorded destinations; 110 existing page routes have a canonical migration entry. The code remains a Next.js modular monolith. No commit, push, merge, deployment or live external configuration change was performed.

Verification status: final direct TypeScript check passed; dependency graph has no unresolved code imports, prohibited recorded boundaries or cycles; signup browser acceptance passed 10 checks; hub harness passed 8 checks. Full final suite: 750/750 passed; 0 failed; 0 skipped. Final build: Passed in 53.5 seconds (exit 0). Full lint: 2 errors, 15 warnings.

This is not a declaration that every feature is error-free or that all original documentation has been semantically revalidated. Remaining limitations are explicit below.

## Original assessment and file inspection

The initial inventory covers 1907 tracked/non-ignored working files, exports, resolved dependencies, environment-name references, database use markers, consumers, hashes and coarse ownership. Generated/dependency/binary/sensitive artifacts were classified rather than manually reading irrelevant content. High-risk auth, proxy, tenancy, Prisma generation/tracing, storage, transaction, routing/layout and testing implementations were read in detail. Automated inventory is not represented as line-by-line manual review of every file.

Original developer work: four deleted dean/VC/faculty placeholder routes and whitespace edits in src/lib/otp.ts. Their deletions are preserved and OTP edits travel with the relocated delivery policy. The baseline archive and developer patch remain outside the repository under /private/tmp/akadverse-restructure-baseline.

## Final architecture and migrations

- Route adapters stay in src/app; role-first frontend implementations live in src/features.
- Production business services live in src/services. Academic services are grouped by courses, registration, grading, structure, materials, student/faculty management, classroom, tenancy and AI responsibility.
- Auth.js v4 configuration relocated to src/auth.ts without changing library/version/provider semantics.
- Prisma clients and availability helpers live in src/lib/database; HTTP, payment and media clients have explicit infrastructure owners.
- Application UI moved out of app/components. Authentication UI is auth-owned; shared academic rendering is module-owned; reusable UI remains in src/components.
- Tests, tools, seeds and scripts live in dev. Academic ownership backfill is a maintenance-only dev service; production has no import of it.
- Existing repository functions retain transaction client and validation semantics. No trivial repository wrappers were introduced.
- Documentation is centralized under documentation; original detailed references remain labelled as historical where appropriate.
- Independent AI/schedule-manager runtime and package files and all tracked Prisma schema/migration files are byte-preserved; two AI README links follow relocated documentation.

[Actual tree](../architecture/directory-tree.txt), [file migration map](file-migration-map.md), [route map](route-migration-map.md), [architectural decisions](../decisions/README.md).

## Routing and compatibility

Canonical student/faculty hubs are /student/dashboard and /faculty/dashboard. Academic roots are /student/e-learning, /faculty/e-learning, /hod/e-learning and /dapu/e-learning. Customer Marketplace is /student/marketplace, with vendor/business/deliverer operational routes inside /marketplace. Old bookmarks receive 307 redirects retaining IDs and queries. Existing API, webhook, OAuth callback and cron URLs are unchanged.

The admin-role placeholder at /admin/dashboard is distinct from independent isAdmin management at /admin/overview. Canonical workspace role checks are enforced in Proxy; the legacy super-admin student hub is retained without granting academic access. Unauthenticated callbacks now retain query strings, an intentional routing correctness change.

The common academic shell/boundaries are retained for every canonical role subtree. Student overview loading stays in a route group to avoid changing unrelated academic loading states. Marketplace provider remounts when switching between the newly separated customer and operational route subtrees; it is not duplicated within one active subtree.

## Security, data and integration preservation

Existing role/profile/membership/resource checks, tenant query scoping, transactions, financial calculations, OTP policies, AI prompts/contracts and idempotency behavior were not redesigned. Literal data comparison checked 1054 comparable production source files and found 0 unexpected data-literal changes after corrections. This complements tests; it is not a formal semantic proof.

All three Prisma schema inputs validated at baseline, clients were generated by the existing hooks, and tracked schemas/migrations are unchanged. Initial selected tests used the repository's default local target; comprehensive verification subsequently used fresh separate databases in a disposable pgvector container. No deployed/shared-production database migration, reset, fixture write or paid provider operation was performed.

The final document-access bundle trace includes all five native Prisma prerequisites. Across 298 runtime manifests, no local environment, dev tooling or documentation files were found.

Gitleaks 8.30.1 found no leaks in the scanned non-ignored working-source snapshot. This is not a full Git-history scan or proof that ignored local credentials are safe. npm's dependency vulnerability audit timed out; vulnerability-free status is not established. Live OAuth/external integrations and remote Snyk/CI remain unverified.

## Tests, build and performance

See [baseline/final evidence](baseline-verification.md), [regression matrix](../testing/regression-testing.md) and [measured performance](../performance/benchmark-results.md). No unexecuted test is counted as passed. Intermediate migration failures were corrected rather than skipped. A source snapshot baseline vendor test encountered concurrent generated-client replacement; its isolated retry passed all six tests.

No runtime speed improvement is claimed. No controlled deployed latency, AI latency, query-count or initial-bundle baseline was available. Current fixture screenshots were visually inspected; a full per-role before/after screenshot comparison was not performed.

## Documentation and cleanup

Current architecture, ownership, routing, auth, tenancy, backend/frontend boundaries, development setup, environment names, database lifecycle, regression results, performance limits and four ADRs are documented. The API inventory enumerates 184 route handlers. The OpenAPI file is a manually inspected subset covering document access and institution discovery; complete request/response schema coverage remains outstanding and is not implied by the route inventory.

No speculative feature directories or duplicate replacement interfaces were added. No questionable historical files, backup migrations or standalone app were deleted. See [cleanup report](cleanup-report.md) for retained candidates. No production-facing credential or external configuration change was applied. Destructive cleanup candidates remain recommendations, not executed changes.

## Outstanding issues and release constraints

- Pre-existing native select controls in InstitutionsPanel cause two lint errors. Preserve their UI during this structural change; do not suppress lint or claim CI is green.
- Dean/VC roles remain in the model but their developer-removed portals are unsupported; no placeholder was recreated.
- Old documents include historical claims; current implementation pages take precedence. Exhaustive semantic review of every historical document and full OpenAPI schema coverage are not complete.
- The relocated Windows portable PostgreSQL script root was corrected and resolved statically; native Windows execution was not available.
- Two scratch databases created during the initial local setup attempt remain on the existing localhost server: akadverse_refactor_test and akadverse_refactor_academic_test. No unapproved drop/reset was executed there. The disposable verification container was stopped after testing; its synthetic databases were removed with the container.
- Live Google/Microsoft login, real email delivery, storage credentials, paid AI/speech, payment settlement, deployed jobs and every authenticated role dashboard need environment-specific acceptance before release.
- No package vulnerability result was obtained from the timed-out npm audit. Historical security incidents still require independent owner review.
- Retained large/duplicate files and migration backups require explicit cleanup review.
- Changes are uncommitted and unpushed. Review the migration manifest and current branch diff before merging. No production deployment or migration is authorized by a passing local build alone.

## Recommended next steps

Review the actual diff and migration maps, resolve the pre-existing institution control lint errors as a separate UI-preserving change, complete an isolated preview acceptance across all roles/integrations, and expand API schema documentation. Use the existing staging-to-main release policy; do not merge this branch directly into production.
