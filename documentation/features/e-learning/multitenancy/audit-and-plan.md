> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../../README.md) and dated audit evidence for current paths and verification.

# Multi-institution audit and implementation plan

Branch at audit: `productivity-layer-integration`. Existing modifications to
`documentation/features/e-learning/README.md`, `docs/elearning/inspection/`, and
`dev/scripts/inspect-elearning.mjs` belong to the user and are preserved.

## Findings before implementation

- Next 16.3.3 / React 19 / NextAuth 4.24 / Prisma 6.19 / PostgreSQL.
  Read installed Next route-handler and proxy guides before editing.
- Core identity, Role, PendingSignup, marketplace and productivity share the Core
  database; academic profiles reference Core user IDs across a separate database.
  No institution, organization or tenant model exists. No cross-database FKs or
  distributed transaction can be introduced safely.
- Academic College (mapped to AcademicFaculty), Department, Programme, Course,
  AcademicSession and role profiles are global. Course codes, session names,
  college codes, programme codes, matric numbers and staff IDs have global unique
  constraints. Child tables include course registrations, materials, classrooms,
  assignments, revision learning and AI jobs. CCMAS is shared reference data.
- Six academic roles exist: student, faculty, hod, dapu, dean, vc. Level adviser
  is a FacultyProfile responsibility, not another role. Only student, faculty,
  hod and dapu have signup workflows. Staff selections normally create a student
  account; a development-only email exception grants actual staff roles.
- Credentials accept full email; keep this compatibility policy for existing
  users after domain changes. Google existing accounts sign in; new users use
  signed signup context plus OTP. PendingSignup JSON can carry institutional
  context without adding a competing verification mechanism.
- Admin shell exists; its E-Learning page is a placeholder. Marketplace isAdmin
  grants broad marketplace administration and is not sufficient to authorize
  institution management. Use a fresh Core role=super_admin check.
- Existing authorization uses shared E-Learning session and profile guards.
  Proxy spelling api/elearning differs from real api/e-learning. Service-level
  guards must remain authoritative, including Server Actions and AI retrieval.
- AI E-Learning service is external; local productivity AI is a different
  application. Ingestion/retrieval use global material IDs and cannot yet certify
  two academic tenants. Existing academic caches likewise lack tenant context.
- Core uses migrations; E-Learning uses db push plus reviewed SQL patches.
  Seeds and reset scripts can mutate data and must not be run for this task.
- Node test runner with tsx and module mocks exists. CI currently largely runs
  path-filtered security scans, not a complete application regression suite.

## Implementation decision

Use Core Institution, InstitutionRoleDomain (existing Role enum), and an optional
E-Learning InstitutionMembership rather than binding all global users to a school.
Approval gives discovery/auth visibility, never privileged roles or academic
access. Nullable unique legacyWorkspaceKey identifies the single existing academic
workspace by institution ID. It is not editable through administration APIs.

New institutions can verify accounts and memberships, but cannot read academic
options or enter existing academic services. Existing academic users must be
explicitly reviewed/backfilled into that workspace before enabling the guards.
Do not infer membership from email alone or silently grandfather missing
memberships. Backfill is dry-run by default, local-only for writes, idempotent,
and never changes passwords or marketplace/productivity records.

Reuse controllers, OTP, bcrypt, Google signed context, dashboard shell, auth
selects, and error styles. Implement HTTPS Hipo dataset discovery with bounded
cache/timeouts; external directory is never called during signup/login.

## Verification and rollout

Capture baseline typecheck, lint, tests, both Prisma validations and build before
editing. Read only database catalogs/counts, never credentials or user records.
Add negative tests for domain parsing, tenant gates, admin, directory, and signup.
Validate and generate Prisma; run checks after changes. Do not migrate the
configured databases without identifying them as isolated development targets.

Full academic multi-tenancy remains a separate migration: add tenant ownership to
catalog/calendar/profile roots, backfill reviewed academic data, propagate owner
predicates through nested/bulk queries and caches/jobs, replace global uniqueness
with compound keys, and update/test the external AI contract before opening access.
