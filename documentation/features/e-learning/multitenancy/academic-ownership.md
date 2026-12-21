> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../../README.md) and dated audit evidence for current paths and verification.

# Academic ownership rollout

Updated: 13 December 2026.

This step adds ownership and a scoped database API for non-AI academic data.
**It does not open a second institution's existing dashboard workflows.** Those
workflows still use the original database client and remain behind the legacy
workspace containment gate until their call sites are migrated and verified.
Do not populate a second real institution in the shared academic database yet:
legacy readers remain unscoped and could see records created by maintenance
code. The CLI therefore permits only the reviewed existing workspace; multiple
tenants are exercised exclusively with synthetic test data in this phase.
The external AI changes are explicitly deferred by the user; see the
[rollout TODO](../todo/multi-institution-rollout.md#3-external-ai-service--deferred-by-user).

## Implemented

33 private academic models now have nullable `institutionId` ownership: calendar,
colleges, departments, programmes, four role profiles, courses/assignments,
registrations, results, timeframes, timetables, curricula/rules, adviser assignments,
offerings, materials and classroom interactions. Existing rows remain unassigned;
no name/domain inference or automatic production backfill occurred.

`AcademicWorkspace.institutionId` mirrors the stable Core Institution ID in the
academic database. There is no cross-database foreign key. A workspace starts
with `isReady=false`, and no public API can change readiness. Existing global
academic uniqueness remains in place during this additive phase; duplicate course
codes are not yet enabled. Do not remove those indexes before migrating the old
code-based lookups.

The reviewed SQL patch adds 54 tenant-qualified foreign keys, owner-workspace
foreign keys and ownership indexes. These supplement existing relationships:
scalar foreign-key writes cannot link two non-null, different institutional
owners. Mapped database names (`AcademicFaculty`, `Program`, `academicFacultyId`,
`programId`) and composite classroom primary keys are handled explicitly. The
patch is transactional and rerunnable. Nullable owners preserve existing data;
unassigned rows are invisible to the new scoped client.

`scopeAcademicDatabase(institutionId)` is an infrastructure factory for trusted
migration/testing code, not an authorization API for a request body.
`academicDatabaseForUser(userId, storedRole)` is the boundary for authenticated
callers. It independently checks current role, verified active membership,
institution approval/status, and academic workspace readiness. The caller ID must
come from the authenticated server session, never from submitted data. Resolve the
client afresh for each request/job; do not cache membership-bearing clients across
requests, since revocation/readiness are checked by that factory.

The scoped client enforces owner predicates on reads, searches, counts,
aggregates, updates/deletes and bulk operations. It binds ownership on creates,
scopes nested writes/connections/relation selections/counts and retains scope in
Prisma callback and batch transactions. It uses immutable per-client scope with
no shared mutable tenant state or result cache. Academic Core user references in
writes must have verified active membership in the same institution. Raw SQL,
unknown models, workspace administration and AI models/relations are rejected.
CCMAS remains globally shared and read-only; reverse links cannot expose private
academic programmes. Required to-one relationships rely on the SQL constraints;
optional/inverse relations also filter unassigned records.

The underlying `elearningDb` remains a trusted maintenance/legacy client. It is
not tenant-safe by itself. Do not return it from new tenant routes or accept
external Prisma queries/promises. New workflows must use only the authorized
scoped client, including every operation passed to its transactions. Existing
services must be migrated before any workspace is enabled.

## Migration and backfill

1. Review and apply `prisma/elearning/patches/20261213_academic_ownership.sql` in an
   isolated environment after the existing academic schema exists. Generate the
   academic Prisma client. Both local setup scripts now apply this patch after
   db push, since Prisma cannot encode its extra tenant-qualified foreign keys.
2. When schema relationships change, run `npm run db:elearning:generate` followed
   by `node dev/scripts/generate-academic-ownership.mjs`. The generator only updates
   the reviewed model allowlist/relationship metadata; it never touches databases.
   SQL changes still require a separately reviewed patch.
3. Prepare a private reviewed manifest, using complete logical primary keys:

   ```json
   {
     "institutionId": "<approved-core-institution-id>",
     "records": {
       "College": [{ "id": "<reviewed-college-id>" }],
       "Department": [{ "id": "<reviewed-department-id>" }],
       "ClassroomQuestionVote": [
         { "questionId": "<reviewed-question-id>", "studentUserId": "<reviewed-user-id>" }
       ]
     }
   }
   ```

   This example demonstrates selector shape, not a complete graph. Include all
   related private parents and dependants. Shared CCMAS and deferred AI models
   cannot be assigned through this manifest. A batch is bounded to 10,000 records.
4. Run dry-run first, with explicit disposable local database configuration:

   ```sh
   node --import tsx dev/scripts/backfill-academic-ownership.ts --manifest=/private/reviewed-academic-records.json
   node --import tsx dev/scripts/backfill-academic-ownership.ts --manifest=/private/reviewed-academic-records.json --apply --confirm-ownership-review
   ```

   Apply refuses non-local database URLs and ready workspaces. The CLI verifies
   institution approval, the controlled legacy-workspace key and existing verified
   membership of referenced Core users.
   Graph validation rejects missing parents/dependants, duplicate selectors,
   missing records and conflicting ownership. Apply locks academic tables for the
   reviewed transaction, validates again and changes only ownership columns. It
   does not change IDs, credentials, academic content or workspace readiness.
   Reapplying the same complete reviewed graph is idempotent. Output reports
   counts only; private record IDs and credentials are not printed.
5. Never apply a real backfill without reviewing the manifest and institution
   ownership. No deployed backfill or migration was executed during this work.
   Keep the existing admission gate in place through the call-site migration.

## Remaining before opening multiple academic workspaces

- Convert existing src/services/pages/actions/API handlers and signup academic
  queries to authenticated scoped clients. Remove unscoped result/cache paths.
- Change global session/catalogue/matric/staff uniqueness and corresponding
  lookups to tenant-qualified keys, retaining reviewed treatment of null owners.
- Complete all identity-reference and background-job paths and the existing
  resource/role permissions on top of institution scope.
- Verify two tenants across the actual student/faculty/HOD/DAPU/adviser UI flows,
  including identical course codes, cache boundaries and bulk operations.
- Provide a reviewed readiness/provisioning flow; no public enablement API is
  introduced in this step. Existing guards deliberately remain conservative.
- Keep AI unavailable to new tenants. Do not alter the external service until
  item 3 in the TODO is explicitly resumed.

## Verification

New tests exercise direct IDs, nested connections, scalar foreign keys, bulk
writes, callback/batch transactions, parallel tenant clients, unassigned records,
shared reference protection, AI rejection, current membership/readiness and
idempotent graph backfill. Tests use synthetic local data. See the follow-up
results in `implementation-report.md`; these tests validate the new database
layer and must not be described as completed UI/workflow tenant isolation.
