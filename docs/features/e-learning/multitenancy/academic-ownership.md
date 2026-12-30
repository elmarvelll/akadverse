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

33 private academic models have a required `institutionId`: calendar,
colleges, departments, programmes, four role profiles, courses/assignments,
registrations, results, timeframes, timetables, curricula/rules, adviser assignments,
offerings, materials and classroom interactions. The column's default is a
function that raises an error (`prisma/elearning/patches/20261224_academic_owner_required.sql`),
so Prisma lets a create leave it out for the ownership guard to fill, and the
database refuses any row that still arrives without one. That patch refuses to
apply while any academic record has no school.

`AcademicWorkspace.institutionId` mirrors the stable Core Institution ID in the
academic database. There is no cross-database foreign key. A workspace starts
with `isReady=false`, and no public API can change readiness: the ownership
command's `--ready=<institutionId>` opens it only when every academic record has
its school (and `--not-ready` closes it). Session names, college
names and codes, department, programme and course codes, matric numbers and staff
IDs are unique within a school only (`patches/20261224_per_school_codes.sql`), so
two schools can use the same ones; every lookup by them includes the school.
Revision questions keep their global `[scopeKey, canonicalHash]` key until the
school becomes part of `scopeKey`.

The reviewed SQL patch adds 54 tenant-qualified foreign keys, owner-workspace
foreign keys and ownership indexes. These supplement existing relationships:
scalar foreign-key writes cannot link two non-null, different institutional
owners. Mapped database names (`AcademicFaculty`, `Program`, `academicFacultyId`,
`programId`) and composite classroom primary keys are handled explicitly. The
patch is transactional and rerunnable. Since owners became required, these keys
check every academic row.

Request code uses `requireAcademicContext()` (`src/services/e-learning/tenancy/context.ts`):
one Core query and one E-Learning query, cached for the request, returning
`{ userId, role, institutionId, db }` where `db` is the school's scoped client.
Cron jobs, webhooks and the replay routes use `systemAcademicDatabase(institutionId)`
with the school taken from the job or row; a job with no school is refused. ESLint
allows that function, and the unscoped client, only in the files listed in
`scripts/architecture/elearning-access.json`; its list of files not yet converted
can only shrink (`npm run check:architecture`).
`scopeAcademicDatabase(institutionId)` is an infrastructure factory for trusted
migration/testing code, not an authorization API for a request body.
`academicDatabaseForUser(userId, storedRole)` is the same boundary without the
request cache. It independently checks current role, verified active membership,
institution approval/status, and academic workspace readiness. The caller ID must
come from the authenticated server session, never from submitted data. Resolve the
client afresh for each request/job; do not cache membership-bearing clients across
requests, since revocation/readiness are checked by that factory.

The ownership guard batches primary-key parent lookups and reuses workspace and
membership reads within one Prisma write. Each created row keeps its own ownership
group, so one row cannot supply another row's missing or conflicting owner. These
read caches never survive into the next write or request and use the caller's
transaction client. Compound or filtered unique lookups retain `findUnique`
semantics. Parent-query connection failures propagate instead of being treated as
missing parents. Bulk imports remain one transaction across their insert batches.

The scoped client enforces owner predicates on reads, searches, counts,
aggregates, updates/deletes and bulk operations. It binds ownership on creates,
scopes nested writes/connections/relation selections/counts and retains scope in
Prisma callback and batch transactions. It uses immutable per-client scope with
no shared mutable tenant state or result cache. Academic Core user references in
writes must have verified active membership in the same institution. The 32 AI
models are scoped the same way. Another school's record, a failed connect, a
cross-school user reference or foreign key all give "not found" (404). Raw SQL,
unknown models and workspace administration are rejected.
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
   by `node scripts/backfills/generate-academic-ownership.mjs`. The generator only updates
   the reviewed model allowlist/relationship metadata; it never touches databases.
   SQL changes still require a separately reviewed patch.
3. Fill in the school of existing records with `npm run elearning:ownership`
   (preview, then `--apply`; `--workspace=<institutionId>` creates a school's
   workspace first). It works each record's owner out from its links and its
   users' memberships, never guesses, and saves an undo file. See
   [Filling in each record's school](../../../deployment.md#filling-in-each-records-school).
4. New records get their school when they are saved: the ownership guard on the
   E-Learning client (`src/services/e-learning/tenancy/ownership-guard.ts`) takes it
   from their parents or the verified membership of the users they name, and
   refuses a write whose evidence points at two schools or at none.

## Remaining before opening multiple academic workspaces

- Convert existing src/services/pages/actions/API handlers and signup academic
  queries to authenticated scoped clients. Remove unscoped result/cache paths.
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
shared reference protection, AI rejection, current membership/readiness, the
ownership command and the ownership guard. Tests use synthetic local data. See the follow-up
results in `implementation-report.md`; these tests validate the new database
layer and must not be described as completed UI/workflow tenant isolation.
