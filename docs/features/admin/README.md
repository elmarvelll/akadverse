# Admin System — Documentation

## What this is

The Admin Dashboard is the Marketplace's oversight surface: an admin-only area for managing users, verifying and blocking businesses, reviewing disputed orders, auditing order history, monitoring late-delivery fines, and reviewing reported businesses. It's an extension of the Marketplace's pre-existing (smaller) admin area — deliverer-application approval and delivery-coordinator assignment, documented in [`docs/features/marketplace/systems/deliverer-system.md`](../marketplace/systems/deliverer-system.md) and [`delivery-coordinator-system.md`](../marketplace/systems/delivery-coordinator-system.md) — not a parallel system.

This folder is organized like [`docs/marketplace/`](../marketplace/README.md) (same reason: a developer should be able to find "how does X work" without asking the person who built it), scoped specifically to the admin surface. For everything the admin surface *reads* (order events, fines, businesses, deliverer applications), the underlying domain systems are still documented in `docs/marketplace/` — this folder documents the admin-specific layer: who can access it, what it adds (verification, blocking, reports, disputes, disabling super admins), and how.

## Who uses it

Accounts with the `super_admin` role: the AkadVerse team, with no institution. Nothing in the app can make someone a super admin: new ones are created only with `npm run admin:create-super-admin` (see [`docs/setup.md`](../../setup.md)). A super admin can disable another super admin's account from the Users tab, but not their own and not the last active one. See [`security/authorization.md`](security/authorization.md).

## Where things live

- **UI**: `src/app/studashboard/admin/marketplace/` — `layout.tsx` (shared chrome), `page.tsx` (Overview), and one folder per tab (`users/`, `verifications/`, `disputes/`, `events/`, `fines/`, `businesses/`, `reports/`), plus the pre-existing `deliverers/` and `deliveries/` pages.
- **API**: `src/app/api/marketplace/admin/**` — every route gated by `requireSuperAdmin()` (`src/lib/admin.ts`), route → `route.controller.ts` → service, same convention as the rest of the Marketplace backend.
- **Services**: `src/services/marketplace/admin/` — one file per action (`verify-business.ts`, `block-user.ts`, etc.); disabling super admins is in `src/services/admin/super-admins.ts`, plus two shared helpers (`shared/pagination.ts`, `shared/log-admin-action.ts`).
- **Buyer-facing triggers**: `src/services/marketplace/business/report-business.ts` and `src/services/marketplace/order/dispute-order.ts` — the only way Reports/Disputes ever get real data; see [`systems/disputes.md`](systems/disputes.md) and [`systems/reports.md`](systems/reports.md).

## Documentation map

- [`architecture.md`](architecture.md) — how the pieces fit together, request flow, and the authorization boundary.
- [`systems/`](systems/) — one file per admin capability: [`user-management.md`](systems/user-management.md), [`business-oversight.md`](systems/business-oversight.md) (verification + blocking), [`disputes.md`](systems/disputes.md), [`reports.md`](systems/reports.md), [`events-and-fines.md`](systems/events-and-fines.md).
- [`security/authorization.md`](security/authorization.md) — the `requireSuperAdmin()` gate, what it does and doesn't protect, sign-in rules for admins, and disabling accounts.
- [`decisions/`](decisions/) — the history of how admin access was decided (now the `super_admin` role), why blocking is a flag not a delete, why disputes/reports needed new buyer-facing triggers to be real.
- [`data/schema.md`](data/schema.md) — the new `Business` fields, `BusinessReport`, `AdminActionLog`, and the reused-but-previously-dormant `Order` dispute columns.

## Where to start

Read [`architecture.md`](architecture.md), then [`security/authorization.md`](security/authorization.md) — the authorization model is the one thing every other page in this folder assumes you already understand.
