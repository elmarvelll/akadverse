# Administrator workspace and authorization

The administrator workspace lives at `/super-admin/dashboard`, with management pages beneath `/super-admin/`. This URL names the administrator workspace; there is no separate administrator role.

## Roles and permission

The four roles are `student`, `faculty`, `hod`, and `dapu`. `User.isAdmin` is a separate database permission. Any supported role can access administrator pages and APIs when this flag is true. An email address or a role name does not grant administrator access. New student and staff accounts start with `isAdmin: false`.

Students and faculty retain their regular dashboard home. HOD and DAPU retain their E-Learning home. Flagged users see an Admin link/card leading to the administrator workspace. Nobody has an administrator page as their default home, even when `isAdmin` is true. The `/super-admin/` URL is a workspace name, not a role.

## Enforcement

`src/proxy.ts` checks the signed token flag for administrator pages and the `/api/admin`, `/api/e-learning/admin`, and `/api/marketplace/admin` API namespaces. This check precedes the ordinary Marketplace student restriction, allowing flagged users of other roles to administer Marketplace.

The parent administrator server layout and the shared `requireAdmin()` API/service guard query the current database flag. Revoking the flag therefore blocks protected operations even if an older token still contains `isAdmin: true`. Authentication callbacks refresh this flag on subsequent session reads. Client session updates and email local-part matching cannot grant permission. Existing institution guards also check the database flag.

Administrator permission does not bypass the academic role restrictions on student, faculty, HOD, or DAPU pages.

## Compatibility and rollout

Old `/admin` and `/admin/overview` URLs redirect to `/super-admin/dashboard`. Nested `/admin/*` pages redirect to matching `/super-admin/*` pages. Earlier `/studashboard/admin` links are also supported. API endpoint URLs remain unchanged, including relative Axios calls using the `/api` base URL.

The schema removes the retired `super_admin` role. Migration `20261219120000_academic_roles_only` converts existing `super_admin` users, pending signups, and requested memberships to `student`, preserving all `isAdmin` flags. It atomically refuses unsupported values such as retired `admin`, `dean`, or `vc` roles, or unsupported institution domain policies, until those are reviewed. The migration was applied and verified on the development/test Core database on 2026-12-19. Production was not modified. Existing sessions containing the retired role must sign in again after migration. An intended administrator must already have `isAdmin: true` in the database. Existing flags remain unchanged; accounts that previously relied only on email-based promotion no longer gain administrator permission automatically.

## Verification

Mocked authorization tests cover all four roles, flag grants and revocation, stale sessions, email-based escalation prevention, and protected layout rendering. Proxy tests cover administrator APIs, role boundaries, unsupported roles, and academic homes for flagged users. UI tests cover conditional administrator navigation; redirect tests preserve identifiers and query parameters.

Run `node dev/scripts/verify-academic-role-migration.mjs` to rehearse conversion, flag preservation, enum removal, defaults, and rollback in a disposable local PostgreSQL container. This requires the existing `pgvector/pgvector:pg16` Docker image and does not read application environment files.
