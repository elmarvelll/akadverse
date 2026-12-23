# TODO: Separate admin app for platform administrators

Today a platform administrator is an ordinary `User` with `isAdmin: true`, using the same login, session cookie and Next.js app as students and staff; the admin area is the `/super-admin` workspace inside it (see `docs/security.md`). That causes problems:

- An admin account must still have an academic role (it is stored as `student`), so the app treats it as a student unless special-cased. `isPlatformOnlyAdmin()` in `src/config/dashboard.config.ts` / `src/proxy.ts` is a stop-gap that sends admins with no institution membership straight to `/super-admin/dashboard`.
- One flag grants everything: institutions, every Marketplace action, users, disputes. There is no "institutions only" or "Marketplace moderator".
- The first admin can only be created by editing the database by hand.
- Admin pages share the student app's attack surface, session lifetime and deployment.

Goal: a separate admin application with its own accounts, sign-in and permissions, plus a script to create and manage admins.

## Decisions

- [ ] Choose the shape:
  - (a) a separate deployable app (e.g. `apps/admin`, served on its own subdomain such as `admin.<domain>`) sharing the database clients and services; or
  - (b) the same deployment with a fully separate admin route group, sign-in and session cookie.
  Prefer (a) unless deployment cost rules it out.
- [ ] Choose the admin identity model: a dedicated `AdminAccount` table (recommended: no academic role, no institution membership, never a Marketplace buyer) or a `User` with a non-academic account type.
- [ ] Define permission scopes, e.g. `institutions`, `marketplace`, `users`, `elearning`, `admins` (manage other admins), and named admin roles built from them (super admin, institution reviewer, Marketplace moderator).

## Admin management script

- [ ] Add `npm run admin:create -- --email <email> --name "<first> <last>" [--scopes institutions,marketplace]`: creates the admin account, generates a one-time password or emails a set-password link, and prints nothing secret to logs.
- [ ] Add `admin:list`, `admin:grant`, `admin:revoke` and `admin:disable` subcommands.
- [ ] Guard it like `scripts/local/local-guard.mjs`: an explicit target environment, a confirmation prompt for staging/production, and a record of every change in the audit log.
- [ ] Use it to bootstrap the first super admin, replacing manual database edits.

## Admin app

- [ ] Its own sign-in page and session cookie (separate name/domain, shorter lifetime), with MFA required for every admin.
- [ ] Move the `/super-admin/*` pages, `AdminShell` and the `/api/admin`, `/api/e-learning/admin` and `/api/marketplace/admin` handlers into the admin app; keep shared domain services in shared modules so both apps use the same rules.
- [ ] Check the admin's current scopes from the database on every page and mutation (as `requireAdmin()` does today for the flag); hiding buttons is not enough.
- [ ] Record every admin mutation (who, what, before/after, when) in an audit log, extending `AdminActionLog` beyond Marketplace.
- [ ] Host the institution self-enrolment review queue here (schools apply, AkadVerse approves or rejects), together with institution E-Learning enablement.

## Migration and cleanup

- [ ] Migrate existing `isAdmin: true` users: create matching admin accounts, keep their normal student/staff accounts for academic use, then remove `User.isAdmin` once nothing reads it.
- [ ] Remove the `isPlatformOnlyAdmin()` stop-gap, the Admin card on the student dashboard and the Admin link in the E-Learning header from the main app.
- [ ] Redirect old `/super-admin/*` URLs to the admin app.
- [x] Document the platform-only admin stop-gap (done in `docs/security.md`).
- [ ] Tests: scope checks per endpoint, revoked/disabled admins with old sessions, a main-app session that cannot reach the admin app (and the reverse), script guards, and audit records.

Related: `institution-administrator-and-staff-approval.md` (institution-level admins are separate from platform admins and stay in the main app).

Implementation is deferred.
