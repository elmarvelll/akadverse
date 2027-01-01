# TODO: Separate admin app for platform administrators

Most of this plan is now decided by [roles-and-onboarding.md](roles-and-onboarding.md),
which wins wherever the two disagree. What it decided:

- Admins stay in the main app. Everyone signs in at `/login`; a `super_admin` is
  sent to `/super-admin` and an `institution_admin` to `/institution-admin`. There
  is no separate sign-in page or admin subdomain for now.
- A super admin is a `User` with the role `super_admin` and no institution, not a
  separate `AdminAccount` table. `User.isAdmin` goes away (phase 1 stopped reading
  it for permission; a later migration drops the column).
- No permission scopes for now: a super admin keeps everything `isAdmin` can do
  today, including Marketplace admin.
- Admins sign in with email and password only: no Google or Microsoft, and no
  code at login. Instead, admin sessions last 12 hours and 5 wrong passwords in
  15 minutes lock the account for 15 minutes (both done in phase 1). The email
  about a new device moves to phase 3.
- The first super admin is created by a command. It is built and tested against
  local databases only; running it against a hosted database is a separate,
  explicit decision.
- Done in phase 1: the conversion command for existing `isAdmin` users, removing
  the `isPlatformOnlyAdmin()` stop-gap and the Admin links in the student app,
  and writing the audit log in the same transaction as each change.
- The university request review queue lives in `/super-admin` (phase 3).

## Not decided: ideas kept for later

None of these is part of roles-and-onboarding.md. Raise them again before
building anything here.

- [ ] A separate deployable admin app (for example on `admin.<domain>`) with its
  own session cookie, sharing the database clients and services.
- [ ] Permission scopes such as `institutions`, `marketplace` and `users`, with
  named admin roles built from them (for example a Marketplace moderator).
- [ ] A command to list admins. (`admin:create-super-admin` and
  `admin:enable-super-admin` exist; disabling is in the app's Users page, and
  promoting from the app was removed.)

Implementation is deferred.
