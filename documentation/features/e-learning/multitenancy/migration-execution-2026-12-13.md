> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../../README.md) and dated audit evidence for current paths and verification.

# Authorized remote schema migration — 13 December 2026

The user explicitly authorized the reviewed schema changes to the configured
remote targets, including potential production use. Database credentials and
identifying connection URLs are intentionally omitted.

## Applied

1. Core: `prisma/migrations/20261213120000_institution_foundation/migration.sql`
   through `prisma migrate deploy`.
2. E-Learning: `prisma/elearning/patches/20261213_academic_ownership.sql` through
   `prisma db execute`. The academic patch ran transactionally with a 5-second
   lock timeout and a 120-second per-statement timeout.

Immediately before execution, the migration file checksums and database target
fingerprints matched the previously inspected plan. Core history contained only
this one pending migration and no unfinished migrations. The academic schema
contained every existing column required by the 33-model/54-relation patch.
Both databases reported PostgreSQL 17.

No db push, reset, destructive seed, data backfill, staff-role assignment,
application deployment, workspace activation or external AI change was run.
Existing academic uniqueness constraints remain in place.

## Post-migration verification

Read-only verification completed at `2026-12-13T12:40:43.715Z`:

| Check | Result |
|---|---|
| Core institution migration history | Applied successfully |
| Pending Core migrations | None |
| New Core institution tables | 3 present |
| New institution records / memberships | 0 / 0; no backfill executed |
| Nullable academic ownership columns | All 33 present |
| Tenant-qualified academic relationships | All 54 present and validated |
| Academic workspace owner foreign keys | All 33 present and validated |
| Invalid new constraints | None |
| Academic workspace records / enabled workspaces | 0 / 0 |
| Assigned academic ownership rows | 0 |
| Existing Core record counts | Unchanged in both checked tables |
| Existing academic record counts | Unchanged across all 33 affected models |
| Core and E-Learning Prisma clients | Regenerated successfully |

Counts provide a preservation check, not a field-by-field data audit. The applied
SQL adds schema objects only and contains no existing-record backfill.

## Snapshot and recovery record

Automatic approval review rejected a proposed full-data export because schema
migration authorization did not cover exporting potentially sensitive records to
local storage. No full-data dump was created. A safer schema-only snapshot was
then authorized and completed for each affected public schema.

The custom archives were checked with `pg_restore --list` and verified to contain
no TABLE DATA entries. They are private local files under:

`/tmp/akadverse-institution-schema-LnLEWj/`

These are definition snapshots, **not full-data recovery backups or a verified
full restore**. Prefer retaining the additive schema when reverting application
code. Do not run a blanket restore/drop operation against a live database; any
future schema removal needs a new review for records created since this migration.

Sanitized execution logs and aggregate verification are available locally:

- `/tmp/akadverse-authorized-core-migration.log`
- `/tmp/akadverse-authorized-academic-migration.log`
- `/tmp/akadverse-authorized-migration-verification.json`
- `/tmp/akadverse-authorized-schema-snapshots.json`

## Still required

Existing academic users still need reviewed institutional membership and academic
ownership backfills. The local-only backfill tools deliberately refuse remote
writes. A real-data backfill requires a separately reviewed record manifest and
execution procedure; it was not included in this authorization.

Existing workflow call sites and global uniqueness remain to be migrated before
another real academic tenant is populated or enabled. External AI work remains
explicitly deferred. See the [current rollout TODO](../todo/multi-institution-rollout.md).
