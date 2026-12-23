# System: User Management (Admin)

## Purpose

Lets a super admin search users, view non-sensitive detail, block or unblock member accounts, and disable another super admin's account.

## Responsibilities

- Search/paginate users by name or email.
- Show a user's role, whether the account is disabled, join date, business count, order count, and deliverer application status (if any) — never their password or any auth secret.
- Disable another super admin's account.

## Actors

Super admins only (see [`../security/authorization.md`](../security/authorization.md)).

## Data

`User` (existing model). Nothing here changes `role`. Disabling sets `disabledAt` and `sessionsRevokedAt` and clears the legacy `isAdmin` column. Enabling clears `disabledAt` only, so sessions from before the disable stay ended.

## Inputs

Search query (`q`), pagination (`page`), a target `userId` (URL param only, never from the request body).

## Outputs

`AdminUserRow[]` (list, includes `role` and `disabled`), `AdminUserDetail` (single, includes `disabledAt`), and 200/400/403/404/409 from disable.

## API

| Route | Method | Purpose |
|---|---|---|
| `/api/marketplace/admin/users` | GET | Paginated/searchable list |
| `/api/marketplace/admin/users/[userId]` | GET | One user's detail |
| `/api/marketplace/admin/users/[userId]/block` | POST | Block a member account |
| `/api/marketplace/admin/users/[userId]/unblock` | POST | Unblock a member account |
| `/api/marketplace/admin/users/[userId]/disable` | POST | Disable a super admin's account |

## Services

`src/services/marketplace/admin/search-users.ts`, `get-user-detail.ts`, and `disableSuperAdmin()` in `src/services/admin/super-admins.ts`.

## Components

`src/features/marketplace/admin/users/views/PageView.tsx` — shows the role badge, a "Super admin" badge and a "Disabled" badge where they apply, and a "Disable account" button (with a confirmation) on active super admins.

## Authentication / Authorization

Every route requires `requireSuperAdmin()`. The disable route also requires a same-origin request.

## State transitions

`User.disabledAt`: `null → now` (disable). To undo it, run `npm run admin:enable-super-admin -- --email <email>`; there is no enable button in the app.

## Error handling

- 400 "You can't disable your own account. Ask another super admin."
- 404 if the target user doesn't exist.
- 409 if the target isn't a super admin, is already disabled, is the last active super admin, or the actor was disabled meanwhile.

## Edge cases

- **Two admins disabling each other at once**: the transaction locks every active super admin row, so only one succeeds.
- **Blocking a super admin**: refused, with a message to disable the account instead.
- **Making a super admin**: not possible here; see `npm run admin:create-super-admin` in [`docs/setup.md`](../../../setup.md).

## Notifications

None — no email is sent when an account is disabled.

## Cron jobs

None.

## Dependencies

`User`, `requireSuperAdmin()` and `recordAudit()` (`AdminActionLog`).

## Relevant files

- `src/services/marketplace/admin/{search-users,get-user-detail}.ts`
- `src/services/admin/super-admins.ts`
- `src/app/api/marketplace/admin/users/**`
- `src/features/marketplace/admin/users/views/PageView.tsx`
