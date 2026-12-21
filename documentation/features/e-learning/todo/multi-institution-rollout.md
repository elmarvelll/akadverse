> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../../README.md) and dated audit evidence for current paths and verification.

# Multi-institution rollout TODO

Updated: 13 December 2026.

Continue academic ownership, authorization and two-institution testing. The user
explicitly deferred item 3 (external AI tenant isolation); do not implement that
integration or enable new-tenant AI until separately authorized.

## 1. Academic ownership and migration

- [x] Add nullable ownership to 33 non-AI academic models and the local workspace registry.
- [ ] Replace global academic uniqueness with reviewed tenant-qualified constraints.
- [x] Provide dry-run-first, idempotent graph ownership backfill with parent/dependant and membership checks.
- [ ] Review the real existing data and private membership manifest before applying any deployed backfill.
- [x] Apply the two reviewed schema migrations to the explicitly authorized remote targets; verify tables, constraints and unchanged aggregate counts.
- [ ] Perform separately reviewed real-data membership/ownership backfills and the application rollout.

## 2. Academic authorization

- [x] Implement and test an immutable scoped database client for 33 academic models,
  with 54 tenant-qualified relationships, nested/bulk/transaction protection,
  read-only shared reference data and explicit rejection of AI access.
- [x] Validate current verified membership and explicit workspace readiness in the
  new authenticated database factory.
- [ ] Migrate existing service/page/action/API call sites to that factory. Existing
  workflows still use the legacy client and containment gate; do not enable another tenant yet.

- [ ] Scope calendar, catalogues, profiles, registrations, materials, classrooms,
  rosters, results and analytics to the authenticated institution.
- [ ] Enforce ownership on direct IDs, relational queries, nested writes and bulk operations.
- [ ] Isolate academic cache keys and background jobs.
- [ ] Preserve global Marketplace/productivity authentication and shared CCMAS reference data.
- [ ] Provide safe institutional onboarding without exposing the legacy workspace.

## 3. External AI service — DEFERRED BY USER

Do not implement yet. Keep new institutions blocked from AI functionality until
this work is explicitly resumed and verified.

- [ ] Obtain/access the separate E-Learning AI service repository and review its storage/query model.
- [ ] Carry backend-authorized institution IDs through ingestion and material identifiers.
- [ ] Add institution metadata and mandatory tenant filters to vector retrieval.
- [ ] Scope AI caches, background payloads and usage/metering context by institution.
- [ ] Bind callbacks/delegations to institution, resource and original authorized job.
- [ ] Keep AkadVerse authoritative for authorization; introduce no direct AI writes into its databases.
- [ ] Test cross-institution retrieval, forged callbacks and cached-result isolation.
- [ ] Verify existing Covenant AI workflows before opening AI access for another university.

## 4. Verification and release

- [x] Test two synthetic tenants at the new scoped database boundary (foreign IDs, nested/bulk operations, transactions and backfill).
- [ ] Exercise both institutions through existing academic workflows, including identical course codes.
- [ ] Cover student/faculty/HOD/DAPU/adviser access, foreign IDs, nested/bulk operations and caches.
- [x] Verify this ownership-layer step: 706 regression tests passed, with build, TypeScript, both schema validations, focused lint, fresh setup and migration/CLI checks.
- [ ] Repeat role/UI acceptance and regression checks after migrating the remaining existing workflows.
- [x] Document the current ownership-layer migration, tooling and rollout limitations.
- [ ] Update onboarding and acceptance documentation when the remaining workflows are actually tenant-scoped.
- [ ] Independently authorize real staff roles/profiles; add a staff approval UI when implemented.
- [ ] Verify live Google round-trip and real institutional email delivery in an authorized test environment.
- [ ] Resolve pre-existing repository lint errors without overwriting unrelated user work.

This checklist is a tracking document, not a statement that deployed data has
already been migrated. See [the foundation report](../multitenancy/implementation-report.md).

Implementation details: [academic ownership rollout](../multitenancy/academic-ownership.md).

Remote schema execution: [13 December 2026 migration record](../multitenancy/migration-execution-2026-12-13.md). No real-data backfill or workspace activation was performed.
