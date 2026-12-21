> Current availability control: see [Institution E-Learning availability](feature-availability.md). `Institution.elearningEnabled` now controls access; the legacy key has been removed. Maintenance scripts require an explicit institution ID. Admin controls are deferred. The original rollout notes below remain historical.

> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../../README.md) and dated audit evidence for current paths and verification.

# Institution management and safe multi-tenant foundation

This release implements institution management and verified institutional identity.
**Academic multi-tenancy is not complete.** New institutions can register verified
accounts, but cannot use the existing academic workspace, its materials or AI.
Do not enable additional academic tenants by setting `legacyWorkspaceKey`.

## Architecture and relationships

Core PostgreSQL owns:

- `Institution`: stable ID, normalized discovery identity, display name/slug,
  country, original default domain, discovered domains, official website,
  approval administrator/time and active/approved status.
- `InstitutionRoleDomain`: one override per institution and existing Core `Role`.
  Removing an override restores the default. An override replaces the default;
  both are never accepted concurrently for registration.
- `InstitutionMembership`: at most one E-Learning institution per global user,
  requested role, active status and verified-email timestamp. Global users do not
  require memberships for login, Marketplace or productivity.

The academic database stays separate. Its profiles still reference Core IDs by
application convention. Existing academic records are preserved without guessed
ownership fields or cross-database foreign keys. There are no academic uniqueness
changes in this release: identical course codes in separate academic tenants are
not yet supported. CCMAS remains shared reference data.

`legacyWorkspaceKey=existing-academic-workspace` can identify only one institution
because it has a unique constraint. It refers to the reviewed existing academic
workspace, never to a name or domain. No admin API can change that key. All newly
approved institutions have a null key and are blocked from academic entry.

## Directory and institution management

The Institutions tab is `/studashboard/admin/e-learning`. It reuses the admin
shell, form styles and API/controller error convention. A **fresh database `User.isAdmin=true` flag** is required for every
administrative page/API, independently of the student/faculty portal role. Student
admins can manage institutions without changing roles; revoked admin flags are
rejected even when an older session still claims admin access.

Discovery downloads the published [Hipo dataset](https://github.com/Hipo/university-domains-list)
over HTTPS on the server, coalesces requests and caches public data for 24 hours
per process. The hosted HTTP API is not used. Search defaults to Nigeria (`NG`);
the service supports other two-letter country codes without schema changes.
Search is debounced by 350 ms, cancels previous requests, times out, validates
inputs and returns at most 25 results. Invalid entries/domains/websites are filtered,
duplicate entries merge domains, and missing-domain entries cannot be approved.
Hipo is a discovery directory, **not an accreditation registry**.

Approval revalidates against server directory data and requires a chosen
published domain. A unique normalized directory identity and a transaction prevent
concurrent duplicate approval. Approval creates no privileged users and grants no
academic access. Default-domain/name/website editing, role-domain save/reset and
suspension/reactivation are supported. Suspension uses confirmation; hard-delete
is not exposed. Statistics use aggregate counts and lists use pages of 25 with
membership counts, rather than loading users.

Administrative endpoints:

| Method | Route | Purpose |
|---|---|---|
| GET/POST | `/api/admin/institutions` | Paginated listing / approve directory entry |
| GET | `/api/admin/institutions/search?q=...&country=NG` | Directory discovery |
| GET/PATCH | `/api/admin/institutions/[id]` | Details, metadata, status or role domain |
| GET | `/api/signup/institutions?q=...` | Active approved public choices (50 per page) |
| GET | `/api/signup/institutions?id=...&role=student` | Effective domain / onboarding availability |

PATCH accepts `action=details`, `action=status`, or `action=domain`. Domain reset
uses `customDomain=null`. Mutation requests require a matching browser Origin.
Public and admin responses use `Cache-Control: no-store`; domain/status changes
are visible on the next request without shared auth caches. The directory cache
contains no academic or personal information.

## Authentication and authorization

Signup selects an approved active institution and the existing student/faculty/
hod/dapu workflow. Domain resolution is authoritative on the server at both OTP
issuance and verification. UI institution/role changes unmount the previous form,
clear its configuration and cancel stale requests. New tenants receive no existing
college/department/programme choices and create no academic profiles. Verified new
tenant student accounts store only Core identity and membership, pending onboarding.

Domain validation trims and lowercases ASCII hostnames, checks hostname/label
lengths, and rejects emails, protocols, paths, wildcards and special characters.
Email parsing compares the whole normalized domain exactly. Shared domains across
roles or institutions are permitted: the chosen stable institution ID is required
and domain matching never infers tenancy.

Staff signup stores the requested role but creates an ordinary Core student account
and no staff profile. Role mismatch prevents academic entry until an operator
independently authorizes the role and affiliation. The old development email-based
staff promotion is no longer used by signup. Existing stored staff roles remain
unchanged. There is no staff approval UI in this release; manual role/profile
approval remains an onboarding task.

Credentials login retains full email + password, so verified existing emails remain
usable after domain changes. Login has no split email selector to replace. Global
accounts continue to authenticate without institutional membership. Google must
explicitly assert `email_verified=true`; existing accounts sign in normally. New
Google identities receive a signed, expiring signup token, choose an institution,
and must match its current student domain and complete OTP before account creation.
Google never infers an institution or grants a staff role.

JWT/session carry the database-derived institution ID when available. Old sessions
may have a null ID; academic guards independently re-read current Core user role,
active verified membership, active approved institution and the legacy workspace
key. A stale token cannot preserve revoked/suspended academic access. Profile
helpers also apply this guard when called directly. The proxy recognizes the
actual `/api/e-learning` spelling as well as the historical `/api/elearning` spelling;
server guards remain authoritative for routes and Server Actions.

Existing per-course/per-department/resource authorization remains in force within
the reviewed workspace. This is a containment boundary, not proof of complete
relational multi-tenant isolation. No new tenant may enter academic services,
including Stuwart, revision practice, material access and classrooms. Previously
issued storage URLs retain their existing short expiry.

## Migration and deployment

Migration: `prisma/migrations/20261213120000_institution_foundation/migration.sql`.
It adds three tables, indexes and foreign keys; it does not rewrite any users,
passwords, academic data, Marketplace records or productivity records.

1. Review backups, the migration and institutional ownership of the existing
   academic workspace in staging. Identify the target environment independently;
   never apply to an unidentified database.
2. Apply Core migrations using the project's deployment process and regenerate
   the composed Core client with `node dev/scripts/generate-core-prisma.mjs`.
3. Prepare a private JSON array of explicitly reviewed existing Core user IDs.
   Review email ownership, role, academic profile and institutional affiliation.
   Do not commit that manifest. No real IDs or credentials belong in reports.
4. In an isolated local environment, run:

   ```sh
   node --import tsx dev/scripts/backfill-institutions.ts --manifest=/private/path/reviewed.json
   node --import tsx dev/scripts/backfill-institutions.ts --manifest=/private/path/reviewed.json --apply --confirm-legacy-workspace
   ```

   Dry-run is the default. Apply requires **all four** configured database URLs
   to be local. The script checks the existing role-specific legacy domain and
   academic profile, refuses ambiguous manifests, transactionally reuses/creates
   Covenant University, preserves existing domain overrides, configures the four
   previously implemented domains and idempotently links reviewed memberships.
   It preserves existing credentials and profiles. This is a controlled legacy
   migration, not automatic inference of membership from email domains.
5. Production backfill requires a separately reviewed deployment operation; this
   script deliberately refuses production writes. No production migration or
   backfill was executed during implementation.
6. Verify known test users and all institutional affiliations before releasing
   the guarded application. Missing/unreviewed memberships fail closed. Unmigrated
   accounts can still log in globally but cannot open academic pages. Old pending
   OTP registrations without an institution ID must be restarted.
7. Ensure the intended institution manager has the trusted stored `isAdmin=true`
   flag. Their student/faculty portal role remains unchanged.

The additive database change can remain when rolling application code back. Do not
roll back to an unguarded application after onboarding new tenants: first suspend
new institutions and prevent their academic access at the deployment boundary.
Do not drop tables containing memberships. Institutional records are not hard-deleted.

## Onboard a new university

1. Sign in as a platform admin (`isAdmin=true`), open Institutions → Discover Institutions,
   search and approve a directory result after reviewing its country/website/domain.
2. Choose its default domain and configure independent role-specific overrides
   using Edit. Review them with the institution; a website domain is not proof of
   its email policy. Existing verified accounts keep their stored login email.
3. Verify signup shows the institution and correct effective domains. Account
   registration is available; academic onboarding remains explicitly unavailable.
4. Obtain independent authorization for staff roles. Provisioning a real academic
   tenant requires the isolation work below. Do not assign it the legacy key.

## Required work before opening multiple academic tenants

- Add institution ownership to academic roots/calendar/profiles; explicitly review
  and backfill all existing academic rows, including orphaned and ambiguous rows.
- Replace global catalogue/session/matric/staff uniqueness only after reviewing
  dependencies; support tenant-qualified course-code lookups and duplicate codes.
- Scope every nested query, bulk mutation, resource lookup, roster, analytics,
  search, background job and private cache by authorized institution ID.
- Update external AI ingestion, retrieval filters/vector metadata, callbacks,
  delegation, cache keys, background payloads and metering; have the backend
  validate tenant ownership. The external AI repository was not available here.
- Introduce synthetic two-tenant academic fixtures and negative tests for every
  role and direct/nested/bulk/cache/AI access path; only then replace the legacy
  workspace containment gate with fully scoped authorization.
- Provide institutional catalogue configuration and a staff approval UI. Dean/VC
  role-domain overrides are configurable, but existing signup workflows still
  do not register those roles. Level adviser remains a FacultyProfile assignment.

## Verification

The repository uses Node's test runner and tsx. See `implementation-report.md` for
actual executed results, baseline failures and limits. New tests use synthetic
local data and replace OTP delivery; live OAuth and real email delivery were not
performed. Existing `dev/scripts/verify-student-signup.ts` and its browser companion
encode the former single-institution/dev-promotion contract; use the institution
suite and `dev/scripts/verify-institutions-browser.mjs` for this architecture.

```sh
node --import tsx --experimental-test-module-mocks --test --test-concurrency=1 dev/tests/institutions/*.test.ts
# Browser script requires a built local server, explicit TEST_DATABASE_URL,
# BROWSER_MODULE_DIR containing playwright-core, and BASE_URL if not :3107.
node dev/scripts/verify-institutions-browser.mjs
```

Always set TEST_DATABASE_URL and TEST_ELEARNING_DATABASE_URL to disposable local
PostgreSQL databases with pgvector; `dev/tests/helpers/env.ts` refuses remote targets.
Set up both schemas with `npm run test:db:setup`. Marketplace regression additionally
needs its separate migrations and documented test role. Do not run reset scripts
against existing developer or deployed databases.

## Follow-up: academic ownership rollout

The next additive phase now provides ownership columns, tenant-qualified relationship
constraints, a scoped database factory and reviewed graph backfill tooling. Existing
workflows remain behind the legacy gate while call sites are migrated. See
[academic ownership details](academic-ownership.md) and the
[current TODO, including deferred external AI work](../todo/multi-institution-rollout.md).

## Remote schema migration status

The two schema migrations were applied to the explicitly authorized remote targets
on 13 December 2026. Record counts were unchanged; no memberships or academic
ownership were backfilled and no workspaces were enabled. See the
[execution and verification record](migration-execution-2026-12-13.md).
