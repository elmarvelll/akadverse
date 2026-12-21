> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../../README.md) and dated audit evidence for current paths and verification.

# Institution foundation implementation report

Date: 13 December 2026. Branch: `productivity-layer-integration`.

> Authorization update: at the user’s explicit request, institution administration
> now checks fresh `User.isAdmin=true`, independently of portal role. Earlier
> references below to a `super_admin` requirement describe the original behavior.
> E-Learning is marked available in both admin navigation views.

> Latest deployment status: the user subsequently authorized the two remote
> schema migrations, which are now applied and verified. No real-data backfill
> or workspace activation was performed. See the
> [migration execution record](migration-execution-2026-12-13.md). Statements below
> about local-only execution describe the earlier implementation/test stages.

> Follow-up: the [academic ownership layer](academic-ownership.md) and
> [current rollout TODO](../todo/multi-institution-rollout.md) now extend this
> foundation. External AI work is explicitly deferred. See the follow-up results
> at the end of this report; the original foundation results below are historical.

**Delivered scope: safe institution management and institutional authentication
foundation. Full academic multi-tenancy is not delivered.** Newly approved tenants
are prevented from entering the existing academic workspace. No production
migration, backfill, reset, deployment, push or real verification email occurred.

## A. Architecture audit

Next 16.3.3, NextAuth 4.24, Prisma 6.19 and PostgreSQL back an application with
separate Core and E-Learning databases. Global Core accounts and roles serve
Marketplace, productivity and E-Learning; academic profiles use application-level
Core user IDs across the database boundary. No equivalent institution or tenant
models existed. The admin E-Learning route was a placeholder.

Reused the existing Role enum, Core user identity, OTP PendingSignup machinery,
bcrypt credentials, signed Google signup context, NextAuth callbacks, shared
academic authorization guards, controller/error helpers, admin shell and auth
form components. No new dependency or role enum was introduced. Level adviser
remains an assignment on a faculty profile.

The existing academic catalogue, calendar, programme and course constraints are
global. There are 95 E-Learning service files. A second institution cannot safely
share the existing academic queries or AI namespace. The external E-Learning AI
repository was unavailable; the local productivity AI application is separate.

Initial aggregate-only read inspection observed 26 Core users, 21 student profiles
and 23 courses. Catalogs confirmed there were no institution tables. No user
records, credentials, hashes or identifying database targets were printed.
Configured databases were not established as disposable and received no writes.
Existing uncommitted inspection documentation/script changes were preserved.

Baseline checks: both schemas validated and TypeScript passed. Lint had four
errors and 15 warnings in existing inspection/browser-fixture code. Initial
sandboxed test/build attempts stalled; retries outside the sandbox completed.
A clean HEAD archive tested against separate disposable databases produced
**672 tests: 670 passed, two failed**. Both failures asserted row security on
LearningEvaluation/AiCallLog: fresh db-push setup omitted statements already in
the versioned AI patches. This release aligns fresh-install constraints with those
patches. Existing deployed patches are not rewritten.

## B. Implementation summary

- Added Institution, InstitutionRoleDomain and InstitutionMembership in Core.
  User remains a global account with optional E-Learning membership.
- Implemented HTTPS Hipo dataset discovery, coalesced public cache, input/result
  bounds, timeout, deduplication and Nigerian name search. Verified against live
  published data. Discovery is not used during login/signup academic operation.
- Added Institutions admin tab: overview counts, debounced search, approval,
  approved list pagination, membership counts, metadata editing, role-domain
  override/reset and confirmed suspension/reactivation. Every operation requires
  a fresh database super_admin role. Browser mutation Origin is checked.
- Signup dynamically selects approved/active institutions and resolves exact
  role-specific domains at OTP issuance and verification. Stale UI requests are
  cancelled; old forms reset on institution/role changes. Unknown/unapproved/
  suspended selections fail server-side. New tenants receive an onboarding state
  and no existing academic options/profiles.
- Staff email verification retains the requested role without granting that role;
  no privileged profile or account is created automatically. Removed the runtime
  signup path to the old development email promotion exception.
- Kept complete-email credentials login for old verified accounts after domain
  changes. Google requires explicitly verified email; new users choose an
  institution and undergo domain/OTP validation. Database-derived institutional
  identity is exposed in JWT/session types.
- Academic session/profile guards re-read current account role, verified active
  membership and active approved institution. Only the reviewed singleton legacy
  workspace can pass. Revocation and suspension do not rely on stale JWTs.
- Corrected proxy matching for `/api/e-learning` while retaining historical spelling.
- AI containment uses academic authorization and no new-tenant academic profiles.
  No multi-tenant vector filters or external AI deployment are claimed.

## C. Database migration report

Created `prisma/migrations/20261213120000_institution_foundation/migration.sql`.
It adds three tables, identity/slug/singleton-workspace unique constraints,
per-role uniqueness, per-user membership uniqueness, lookup indexes and three
foreign keys. Existing credentials, provider behavior, global records and all
academic tables are preserved. The migration executed on disposable local test
PostgreSQL only, including a transactional rehearsal preserving a pre-existing
synthetic credential.

Created `dev/scripts/backfill-institutions.ts`: dry-run by default, explicit private
reviewed-ID manifest, local-only apply, explicit existing-workspace ownership
confirmation, known prior role-domain/profile checks, aggregate-only reporting,
transactional and idempotent membership/legacy-institution writes. Ambiguity
prevents all writes. Two executions preserved the synthetic user's hash/profile
and created one institution/membership. No actual existing users were backfilled.

`prisma/elearning/constraints.sql` now includes the existing learning-AI patch
row-security statements so fresh db-push test installations match the intended
privacy contract. Only isolated local databases received those settings here.

Production must apply the additive Core migration, review the existing academic
workspace and manifest, perform a separately authorized production backfill,
then release the guarded application. Missing memberships fail closed for
academic access. Old pending OTPs without institution context must restart.

## D. Important changed files

| File/group | Purpose |
|---|---|
| `prisma/schema.prisma`, new Core migration | Institutional records and optional global-user membership |
| `prisma/elearning/constraints.sql` | Fresh-install alignment with existing AI privacy constraints |
| `src/services/institutions/policy.ts` | Strict domains, exact email matching, effective domain, tenant containment policy |
| `src/services/institutions/directory.ts` | Trusted HTTPS directory ingestion, validation, cache and search |
| `src/services/institutions/access.ts` | Registration resolution and current authorized academic membership |
| `src/services/institutions/admin.ts` | Fresh super-admin authorization, transactional approval and configuration |
| `src/app/api/admin/institutions/**` | Protected institution list/search/approve/details/update APIs |
| `src/app/api/signup/institutions/route.ts` | Minimal active approved choices and domain resolution |
| `src/services/auth/{student-signup,staff-signup}/**` | Institution-bound OTP signup/verification and safe onboarding |
| `src/services/e-learning/shared/auth.ts` | Fresh membership gates for sessions and profile helpers |
| `src/auth.ts`, `src/types/next-auth.d.ts`, `src/proxy.ts` | Authorized session identity, Google verification and route protection |
| `src/app/(auth)/signup/**`, `src/components/email-domain-input.tsx` | Searchable institution selection and dynamic domain UI |
| `src/app/studashboard/admin/e-learning/**` | Functional Institutions tab and native admin interface |
| `dev/scripts/backfill-institutions.ts` | Reviewed, dry-run-first legacy membership migration |
| `dev/scripts/verify-institutions-browser.mjs` | Local-only browser acceptance without real verification email |
| `dev/tests/institutions/**` | Domain, directory, admin, signup, auth, membership, concurrency and migration tests |
| Academic test helper and affected route/revision tests | Synthetic identities and memberships exercising the real new guards |
| `docs/elearning/multitenancy/**`, auth guide and README | Actual architecture, audit, migration, onboarding, limitations and results |

The earlier uncommitted `docs/elearning/inspection/` and inspection script remain
user-owned. No unrelated page redesign or package/dependency changes were made.

## E. Verification results

Final results are recorded below after execution. Tests use disposable local
PostgreSQL/pgvector and synthetic identities. OTP senders and AI/payment providers
are mocked. The first two local PostgreSQL containers lacked pgvector, so a
separate test container on localhost:5435 was used, preserving those containers.
Marketplace regression setup also required its documented role and separate
schema migrations; both were installed only in the disposable test container.

| Check | Status | Details |
|---|---|---|
| Prisma validation | Passed | Core and E-Learning schemas both validated. |
| Prisma generation | Passed | Build generated composed Core and separate E-Learning clients. Prisma format also executed; unrelated formatting was preserved. |
| TypeScript | Passed | `npm run typecheck`; production build typecheck also passed. |
| Lint | Pre-existing failure | Repository: same 4 errors / 15 warnings as baseline. All changed implementation/tests/browser-script files pass targeted ESLint. |
| Unit tests | Passed | 10 new domain/directory/admin/access unit and mocked-service tests. |
| Integration tests | Passed | 9 new database-backed membership/signup/authentication/concurrency cases, plus existing suite. |
| End-to-end tests | Passed | Real built app + Chrome: live HTTPS discovery, approval, domain editing, institution/role changes, onboarding containment, 390/768/1280px layouts and unauthenticated admin rejection. No OTP email was sent from the browser. |
| Authentication tests | Passed | OTP wrong/correct/reuse, requested staff role protection, credentials compatibility after domain change, Google verified-email callbacks, JWT/session institutional identity. Live Google browser round-trip not run. |
| Tenant isolation tests | Passed | Containment for two synthetic tenants, role changes, revoked/unverified memberships, suspension and no foreign academic options/profiles. Complete dual academic-workspace isolation remains **not implemented / not run**. |
| Migration tests | Passed | 2 tests: additive schema/credential/FK preservation; dry-run and repeated reviewed backfill preserving password and profile. |
| Production build | Passed | Final `npm run build` completed successfully. No deployment occurred. |
| Regression tests | Passed | Final `npm test`: **693 tests, 693 passed, 0 failed, 0 skipped**, about 221 seconds. Includes 21 new institution tests. |

Baseline comparison: clean original HEAD had 672 tests, 670 passed, 2 failed due
to omitted fresh-install AI row-security settings. The new constraints alignment
resolved those configuration failures in the isolated environment. Baseline lint
failures remain in `dev/scripts/inspect-elearning.mjs`,
`dev/tests/marketplace/browser/panel.tsx`, and `dev/tests/platform/panel.browser.tsx`.
No failing tests were removed, assertions disabled, or TypeScript errors suppressed.

Execution logs remain in `/tmp/akadverse-acceptance-tests.log`,
`/tmp/akadverse-original-branch-tests.log`, `/tmp/akadverse-verified-build.log`,
`/tmp/akadverse-verified-type.log`, `/tmp/akadverse-verified-prisma.log`,
`/tmp/akadverse-verified-lint.log`, `/tmp/akadverse-final-changed-lint.log`, and
`/tmp/akadverse-verified-browser-tests.log` for local review.

Initial implementation regressions caused by older fixtures without authorized
Core membership were corrected by explicitly adding real synthetic memberships to
those fixtures. No production authorization checks were mocked away to obtain
passing academic route tests. The old dev-promotion verification scripts encode
the retired contract; the new institution dev/tests/browser script replace that path.

## F. Security report

- **Institution approval:** fresh stored super_admin authorization, trusted
  server directory revalidation, transaction and unique identity constraint.
  Marketplace admin flags do not grant platform institution control.
- **Domain spoofing:** hostname validation and exact parsed domain comparison;
  no suffix-based institutional authorization and no tenant inference by domain.
- **Role escalation:** requested registration role is descriptive. Staff signup
  grants no faculty/HOD/DAPU privilege; current database role is checked again at
  academic access, alongside matching membership role.
- **Cross-institution access:** new tenants have neither the singleton reviewed
  workspace key nor academic profiles. Session and direct profile guards fail
  closed before existing academic resource logic. Missing/revoked/unverified or
  suspended memberships cannot pass. Existing resource/department checks remain.
- **Admin mutation/authentication bypass:** matching Origin on admin mutations,
  fresh authorization on each API, OTP before account/membership creation,
  strictly verified Google identity, signed signup context, bcrypt credentials,
  and database-derived institutional session values.
- **Concurrent writes:** identity/role-domain/user-membership uniqueness arbitrates
  races; membership linking rechecks the persisted winning row before academic
  profile creation. Domain and suspension changes are revalidated on OTP verify.
- **Cache leakage:** only public directory entries are cached; institution auth
  configuration/public/admin API responses are no-store. Existing private
  academic caches remain behind the containment gate.
- **AI retrieval leakage:** new tenant academic entry is blocked. External AI
  namespace/metadata/filter isolation remains unimplemented and must precede any
  second academic tenant. Backend authorization remains authoritative.

## G. Remaining work and release conditions

This is not a production-ready multi-tenant academic release. Outstanding:

1. Institution ownership/backfill on academic roots and all dependent records,
   tenant-qualified constraints and query/cache/job filtering across every role.
2. Real two-tenant academic course-code, direct-ID, nested/bulk, analytics, search,
   cache and AI isolation coverage. Current tests prove containment, not concurrent
   independent academic workspaces.
3. External AI ingestion/retrieval/vector/callback contract implementation and
   integration tests. Live Google browser round-trip and real email delivery are
   unverified; callback and OTP behavior were tested with synthetic data.
4. Tenant-specific academic onboarding and a staff affiliation/role approval UI.
   Requested roles are stored, but provisioning privileges/profiles remains a
   trusted manual operation. Dean/VC public registration remains unavailable.
5. Reviewed real-user ownership mapping and production migration/backfill. No
   ambiguous production records were auto-assigned. Until reviewed backfill,
   existing accounts retain global login but academic guards reject missing
   membership. The local migration script cannot mutate production.
6. Repository-wide pre-existing lint errors in the user's inspection script and
   existing browser fixture files; affected implementation files pass lint.
7. No 100,000-user load test or independent external-service security certification
   is claimed. No hardcoded new-tenant enablement flag should bypass the legacy
   containment gate.

See [onboarding and rollback instructions](README.md) before any deployment.


## Follow-up: academic ownership layer (13 December 2026)

Implemented nullable ownership for 33 non-AI academic models, a local
AcademicWorkspace registry and an additive transactional SQL patch with 54
institution-qualified relationship constraints. Existing global unique catalogue
keys remain unchanged until the corresponding workflow/lookups are migrated.
Existing deployed records were not reassigned.

Added an immutable scoped Prisma factory, current-membership/readiness authorization,
nested/relation/bulk/transaction scoping, same-institution Core identity validation,
read-only shared CCMAS access and rejection of raw SQL or AI model/relationship
access. Added a reviewed complete-graph backfill service and local-only CLI with
dry-run, graph closure/conflicting-owner checks, academic/readiness table locks,
Core membership validation and idempotent writes. The CLI is limited to the reviewed
legacy workspace and never enables readiness. The SQL patch and data tools were
executed only in disposable local databases with synthetic records.

The metadata generator is reproducible from the generated Prisma datamodel.
Fresh local/test setup now installs the tenant-qualified constraints after db push.
The existing document-week schema assertion was updated to admit the new
institution-qualified identity index while continuing to reject per-week uniqueness.
No test was removed or disabled.

| Follow-up check | Result |
|---|---|
| Full regression suite | Passed: **706 tests, 706 passed, 0 failed, 0 skipped**, approximately 485 seconds |
| New academic isolation tests | Passed: 13 new tests, including two synthetic tenants, foreign IDs, nested/scalar links, bulk writes, transaction scope, parallel clients, identity references and graph backfill |
| Focused document/ownership regression | Passed: 24 tests |
| Production build | Passed |
| TypeScript | Passed |
| Core and academic Prisma validation | Passed |
| Academic Prisma generation | Passed |
| Focused lint | Passed for all follow-up source, scripts and test changes |
| Fresh database setup | Passed in newly created disposable PostgreSQL/pgvector databases |
| SQL patch reapplication | Passed without resets |
| Ownership CLI | Passed: synthetic dry-run, local apply, repeated apply and content preservation; workspace readiness remained false |
| Actual two-tenant dashboard/workflow acceptance | Not run / not yet implemented: existing call sites still need conversion |
| External AI tenant filtering | Not implemented, explicitly deferred by the user |
| Production ownership backfill | Not run; requires reviewed records and deployment authorization |

Logs: `/tmp/akadverse-academic-ownership-final-tests.log`,
`/tmp/akadverse-ownership-build.log`, `/tmp/akadverse-academic-ownership-final-type.log`,
`/tmp/akadverse-academic-ownership-final-lint.log`,
`/tmp/akadverse-ownership-fresh-setup.log`,
`/tmp/akadverse-academic-ownership-patch-rerun.log`, and
`/tmp/akadverse-academic-ownership-cli-check.log`.

**This follow-up does not complete academic multi-tenancy.** Existing services,
pages, actions and APIs still use the legacy database client and containment gate;
they must be migrated before enabling or populating another real academic tenant.
Global academic uniqueness, role/workflow acceptance, cache/job paths and real
ownership review remain on the TODO. AI integration remains untouched and deferred.
