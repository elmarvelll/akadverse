# Security: Admin Authorization

## The gate: `requireSuperAdmin()`

`src/lib/admin.ts` — every admin route controller under `src/app/api/marketplace/admin/**`, `/api/admin/**` and `/api/e-learning/admin/**` calls this first, before touching any input:

```ts
export async function requireSuperAdmin(): Promise<Session> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw unauthorized();
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { role: true, disabledAt: true } });
  if (user?.role !== "super_admin" || user.disabledAt) throw forbidden("Admin access required.");
  return session;
}
```

No session → `ServiceError(401)`. A session whose account isn't an active `super_admin` **in the database** → `ServiceError(403)`, whatever the session claims. Both become the right HTTP response through `runController`/`serviceErrorResponse` (`src/lib/controller-helpers.ts`).

**This is a server-side check on every request.** The proxy (`src/proxy.ts`) also refuses admin paths unless the token's role is `super_admin`, and the admin layout (`src/features/admin/layouts/AdminAccessLayout.tsx`) calls `requireSuperAdmin()` before rendering, but neither replaces the check in each route. Calling an admin endpoint directly (`curl`, devtools) with a non-admin or no session is refused the same way.

`requireInstitutionAdmin()` in the same file is the matching gate for the `institution_admin` role and `/institution-admin`.

## Admin access is the `super_admin` role

- `super_admin` and `institution_admin` are values of the `Role` enum. Sign-up can never produce them, and no route accepts a role from the client.
- New super admins are created only with `npm run admin:create-super-admin`, on the command line. There is no promote endpoint. Every admin command prints the database host, and for any database that isn't local it asks you to type the host before it writes anything (`scripts/admin/guard.ts`).
- `User.isAdmin` is a legacy column, kept equal to "role is `super_admin` and not disabled" so an older release still works, until a later migration drops it. **Never read it for permission.**
- On every session read, the `jwt` callback in `src/auth.ts` refreshes the role from the database and ends the session if the account is disabled or gone, or if the session signed in at or before `User.sessionsRevokedAt` (a session with no recorded sign-in time counts as before it).

## Sign-in rules for admin roles

- **Password only.** Google and Microsoft sign-in are refused for admin accounts (`/login?error=password_only`).
- **12-hour sessions.** The token records when the admin signed in (`authAt`). After 12 hours both the proxy and the `jwt` callback treat the session as ended. Tokens without `authAt` (issued before this change) must sign in again.
- **Lock-out.** 5 wrong passwords within 15 minutes lock an admin account for 15 minutes (`src/services/auth/admin-login/lockout.ts`). Each attempt is counted in the database **before** the password is compared, with one conditional update, so however many guesses arrive at once, no more than 5 are compared per 15-minute window. The sign-in page shows the same error as any wrong password, and an unknown email takes the same time, so the page doesn't reveal whether an account exists or is locked. A password reset clears the lock and ends the admin's existing sessions (`sessionsRevokedAt`). Member accounts aren't locked out for now.

## Disabling a super admin

`POST /api/marketplace/admin/users/[userId]/disable` → `disableSuperAdmin()` in `src/services/admin/super-admins.ts`.

- The **actor** comes only from `requireSuperAdmin()`'s session; the **target** only from the URL. The route also checks the request comes from the same origin.
- A disabled account can't sign in, and its current sessions end on their next request. Disabling also sets `sessionsRevokedAt`, which is never cleared, so those sessions stay ended after an enable.
- Nobody can disable their own account (400) or the last active super admin (409). The transaction locks every active super admin row first, so two admins disabling each other at the same moment can't both succeed.
- Super admins can't be blocked from the Users tab; they are disabled instead.
- The change and its `SUPER_ADMIN_DISABLED` record in `AdminActionLog` are written in one transaction.
- `npm run admin:enable-super-admin -- --email <email>` undoes it; the account then signs in again. It only enables a disabled super admin, writes a `SUPER_ADMIN_ENABLED` record in the same transaction, and has the same host check as the other commands.

## Audit log

Every admin change writes its `AdminActionLog` record with `recordAudit(tx, ...)` (`src/services/audit/record-audit.ts`) inside the same transaction as the change, so neither can be saved without the other. Records include the actor's role and, where useful, `before` and `after`. The commands record their actor as `command:admin:create-super-admin` or `command:admin:convert-platform-admins`. See [`../data/schema.md`](../data/schema.md).

## Tests

- `src/lib/__tests__/admin-permissions.test.ts`: the gates trust the database role, not the session.
- `src/__tests__/admin-token.test.ts` and `src/__tests__/proxy-access.test.ts`: role refresh, disabled accounts, the 12-hour limit, password-only sign-in and old tokens.
- `src/__tests__/session-revocation.db.test.ts`: sessions from before a disable or an admin password reset stay refused, new sign-ins work, students are unaffected.
- `src/services/auth/admin-login/__tests__/lockout.db.test.ts`: the lock-out, including 20 guesses at the same moment.
- `src/services/admin/__tests__/super-admins.db.test.ts`: disabling, including two admins disabling each other at once.
- `src/services/audit/__tests__/audit-atomicity.db.test.ts`: a failed audit write rolls the change back.

## Known gaps

- **`Business.blocked` isn't enforced anywhere outside the admin UI itself** — no buyer-facing or seller-facing route currently checks it. See [`../systems/business-oversight.md`](../systems/business-oversight.md).
- **Admin routes have no rate limiting** other than the sign-in lock-out.
- **`AdminActionLog`/`OrderEvent` (dispute events) are audit records, not alerts** — nothing notifies anyone when an admin action happens.
