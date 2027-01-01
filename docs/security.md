# Security

Access rules, how secrets are handled, and known open issues.

## Access rules

**Every request is checked on the server.** The proxy (`src/proxy.ts`) is the first gate: it checks the signed session token and routes by role. API routes and services then re-check identity, membership and ownership against the database. Navigation links, URL parameters and anything the browser sends grant nothing.

**Roles.** Member roles are `student`, `faculty`, `hod` and `dapu`. Admin roles are `super_admin` and `institution_admin`. New accounts start as their sign-up role and can never sign up as an admin. A requested role or an email domain alone never grants a workspace; academic access needs an active, verified institution membership, re-checked on each request.

**Academic data.**
- Faculty see only the course offerings they are assigned to.
- HODs see only their department.
- Students see course content only with an approved registration for that course.
- Document downloads check the session, material, offering and user before issuing a 60-second private storage link. Local-storage links are HMAC-signed, expire, and can't escape the storage folder.

**Super admin.**
- Super admin is the `super_admin` role. Email addresses never grant it, and nothing in the app can give it: new super admins are created only with `npm run admin:create-super-admin` (see [Setup](setup.md)). The admin commands print the database host, and for any database that isn't local they ask you to type the host before writing anything.
- The admin area is `/super-admin/dashboard`, with management pages under `/super-admin/`.
- The proxy checks the token's role for admin pages and for `/api/admin`, `/api/e-learning/admin` and `/api/marketplace/admin`. The admin layout and `requireSuperAdmin()` re-check the role and `disabledAt` in the **database** on every request.
- Super admins sign in with email and password only; Google and Microsoft are refused. An admin session lasts 12 hours from sign-in, then they sign in again.
- 5 wrong passwords within 15 minutes lock an admin account for 15 minutes. Each attempt is counted in the database before the password is compared, so however many guesses arrive at once, no more than 5 are checked per 15 minutes. The sign-in page shows the same error as any wrong password, so it doesn't reveal whether the email exists or is locked. A password reset clears the lock and ends the admin's existing sessions.
- A super admin can disable another super admin's account from the Users page. It can't sign in, and its current sessions end on their next request. Nobody can disable their own account or the last active super admin; the server checks both. `npm run admin:enable-super-admin` undoes a disable, with an audit record. Sessions from before the disable stay ended: the account signs in again.
- **Ending sessions.** `User.sessionsRevokedAt` is set when an account is disabled and when an admin's password is reset, and is never cleared. On every session read, a session that signed in at or before that time is refused (one with no recorded sign-in time counts as before it). Signing in again works normally.
- Admin roles can't open student, faculty, HOD or DAPU workspaces, and those roles can't open admin areas.
- `User.isAdmin` is a legacy column kept in step with `super_admin` until a later migration drops it. Never read it for permission.

**Institution admin.** The `institution_admin` role opens `/institution-admin`, checked by `requireInstitutionAdmin()` against the database. The layout and every page make that check. An admin sees and changes only their own school: its email domains (changing a saved one needs a super admin's approval), colleges, departments and programmes, semester names, staff approvals, other admins, its name, website and logo, and whether E-Learning and Productivity are on. Only a super admin can switch the Marketplace, because it isn't separated by university. They can also look up, but not change, their school's students and approved staff: name, email, date joined, department, and for students the programme, level and matric number. Their audit log page lists the changes recorded for their school; a super admin's changes show as "AkadVerse", without a name.

**Admin audit log.** Every admin change is recorded in `AdminActionLog` in the same database transaction as the change, so a change is never saved without its record, or a record without its change.

**Marketplace.** Students only. Business ownership comes from owning a `Business` row. Payment, OTP and authorization details: [Marketplace security](features/marketplace/security/authentication-and-authorization.md).

## Secrets

- Real values live only in git-ignored `.env*` files and in Vercel. Only `.env.example` and `scripts/local/.env.example` are committed, and they hold no values.
- Database URLs, signing keys, provider secrets and the Supabase service-role key are server-only. `NEXT_PUBLIC_*` variables reach the browser and must never hold a secret.
- Never copy production credentials into a local file, a test, a fixture, an issue or a chat.
- CI runs Gitleaks on pushes and pull requests to `staging` and `main`, and rejects committed browser profiles (`scripts/check-browser-artifacts.mjs`). `.gitignore` and `.vercelignore` exclude browser profiles and local archives.

## Open issues

**Browser profiles in Git history (open since 13 Dec 2026).** Two test-browser profiles, with saved logins, cookies and browsing history, were committed in Nov 2026. They're gone from the current files, but still in the history of `main`, `staging` and other branches on both GitHub repositories. A full-history Gitleaks scan still reports 202 findings: none confirmed as a live AkadVerse credential, 27 sensitive browser data, 7 false positives, 168 unresolved. Still to do, all needing the owner:
- Sign out the browser sessions and change any saved passwords from those profiles, including the Google account if affected. Review Figma and other developer accounts used there.
- Review the 168 unresolved findings privately.
- Decide on a coordinated history rewrite and force-push across both repositories, then have everyone re-clone.

The full report is in Git history: `git show e92eb02:documentation/security/gitleaks-incident-2026-12-13.md`, with the finding list in `gitleaks-findings-2026-12-13.json` beside it. Never paste scanner matches or browser data into issues or pull requests.

**Admin model.** A super admin has every admin power (there are no permission scopes yet), and admins use the same app and sign-in page as members. See `todo/separate-admin-app.md`.

**Older academic services.** Not all of them use the institution-scoped database client yet; they rely on their own checks. See [Architecture](architecture.md#multi-institution-isolation).

**Marketplace.** Known gaps are listed in [Marketplace security gaps](features/marketplace/security/gaps.md).
