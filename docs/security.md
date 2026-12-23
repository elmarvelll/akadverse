# Security

Access rules, how secrets are handled, and known open issues.

## Access rules

**Every request is checked on the server.** The proxy (`src/proxy.ts`) is the first gate: it checks the signed session token and routes by role. API routes and services then re-check identity, membership and ownership against the database. Navigation links, URL parameters and anything the browser sends grant nothing.

**Roles.** `student`, `faculty`, `hod` and `dapu`. New accounts start as their sign-up role with `isAdmin: false`. A requested role or an email domain alone never grants a workspace; academic access needs an active, verified institution membership, re-checked on each request.

**Academic data.**
- Faculty see only the course offerings they are assigned to.
- HODs see only their department.
- Students see course content only with an approved registration for that course.
- Document downloads check the session, material, offering and user before issuing a 60-second private storage link. Local-storage links are HMAC-signed, expire, and can't escape the storage folder.

**Platform admin.**
- Admin is the `User.isAdmin` database flag, not a role, and any role can hold it. Email addresses and role names never grant it.
- The admin area is `/super-admin/dashboard`, with management pages under `/super-admin/`.
- The proxy checks the token's flag for admin pages and for `/api/admin`, `/api/e-learning/admin` and `/api/marketplace/admin`. The admin layout and `requireAdmin()` re-check the **database** flag, so removing the flag takes effect immediately, even for an older session.
- An admin who belongs to no institution lands in the admin area and can't open student workspaces. An admin who is also an institution member keeps their normal home and gets an Admin link.
- Admin doesn't bypass academic role checks on student, faculty, HOD or DAPU pages.
- There is no way to create the first admin from the app; it means setting the flag in the database. See `todo/separate-admin-app.md` for the planned replacement.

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

**Staging shares the production databases.** Testing on staging changes real data. See [Deployment](deployment.md).

**Admin model.** One flag grants every admin power, there's no audit log of admin actions, and admins share the student login and app. See `todo/separate-admin-app.md`.

**Older academic services.** Not all of them use the institution-scoped database client yet; they rely on their own checks. See [Architecture](architecture.md#multi-institution-isolation).

**Marketplace.** Known gaps are listed in [Marketplace security gaps](features/marketplace/security/gaps.md).
