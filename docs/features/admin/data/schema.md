# Data: Admin Schema Changes

Source of truth: `prisma/schema.prisma`. Everything below was added or newly wired up in this pass — check that file for anything this drifts from.

## `User` — admin roles and account fields

Admin access is the `Role` enum's `super_admin` value (and `institution_admin` for one institution), added back by migration `20261223120000_admin_roles`. The same migration added:

| Field | Type | Purpose |
|---|---|---|
| `disabledAt` | `DateTime?` | Set when a super admin disables the account. A disabled account can't sign in |
| `failedLoginCount` | `Int @default(0)` | Wrong passwords in the current window (admin roles only) |
| `failedLoginWindowStart` | `DateTime?` | When the current 15-minute window started |
| `lockedUntil` | `DateTime?` | Sign-in refused until then. A password reset clears it |
| `sessionsRevokedAt` | `DateTime?` | From `20261223140000_sessions_revoked_at`. Sessions that signed in at or before it are refused. Set on disable and on an admin's password reset; never cleared |

`User.isAdmin` (`Boolean @default(false)`, from `20260828180000_user_is_admin_flag`) was the admin check before roles. It is now a legacy column kept equal to "active `super_admin`" so an older release keeps working, and a later migration drops it. Never read it for permission. `npm run admin:convert-platform-admins` turns existing `isAdmin` accounts with no institution into `super_admin`.

## `Business` — new fields

| Field | Type | Purpose |
|---|---|---|
| `verified` | `Boolean @default(false)` | Admin-reviewed trust flag |
| `verifiedAt` | `DateTime?` | Set once, by `verify-business.ts` |
| `verifiedBy` | `String?` | The admin's `User.id` |
| `blocked` | `Boolean @default(false)` | Admin-imposed restriction |
| `blockedAt` | `DateTime?` | |
| `blockedReason` | `String? @db.Text` | Required at block time, cleared on unblock |
| `blockedBy` | `String?` | The admin's `User.id`, cleared on unblock |

Deliberately separate from the pre-existing `deliveryRestricted`/`deliveryRestrictedAt`/`lateDeliveryCount` fields — see [`../systems/business-oversight.md`](../systems/business-oversight.md) for why these must never be conflated.

## `BusinessReport` — new model

```text
BusinessReport
├── id
├── businessId    → Business (onDelete: Cascade)
├── reporterId     → User (onDelete: Cascade)
├── reason         (Text, required)
├── status         ReportStatus @default(PENDING)
├── reviewedAt
├── reviewedBy      (User.id, not a relation — see below)
└── createdAt
```

`reviewedBy` is a plain string (the reviewing admin's id), not a relation — consistent with `Business.verifiedBy`/`blockedBy` and `LateDeliveryFine`'s existing convention of storing an actor id without a formal FK, since these are audit fields, not data the schema needs to join through routinely. `reporterId`, by contrast, **is** a real relation to `User` (added deliberately — see the note in [`data/schema.md`](#reporterid-is-a-real-relation)) because report listings routinely need the reporter's identity, not just an audit trail of it.

New enum: `ReportStatus { PENDING REVIEWED }`.

### `reporterId` is a real relation

The first draft of `list-reports.ts` treated `reporterId` as a bare string and manually joined to `User` with a second query. That was corrected before shipping: `reporterId` is a proper `@relation` to `User`, with `User.businessReports BusinessReport[]` as the back-relation, and `list-reports.ts` uses a normal Prisma `include`. This required a second migration (`20260828171500_business_report_reporter_fk`) since the FK was added after the table already existed from the first migration — see the log entry for what that looked like in practice.

## `AdminActionLog` — new model

```text
AdminActionLog
├── id
├── adminId     (User.id — the actor, from requireSuperAdmin(), never client-supplied;
│                "command:admin:..." for records written by a command)
├── actorRole     Role? (the actor's role when they acted)
├── institutionId String? (the institution the change belongs to, if any)
├── action       String, e.g. "SUPER_ADMIN_DISABLED", "SUPER_ADMIN_CREATED", "BUSINESS_VERIFIED",
│                "BUSINESS_BLOCKED", "BUSINESS_UNBLOCKED", "REPORT_REVIEWED"
├── targetType   String, e.g. "user" | "business" | "report"
├── targetId
├── message      (Text?, human-readable context)
├── before / after Json? (the changed values, where useful)
└── createdAt
```

`action` is a free-text string, not an enum — unlike `OrderEventType`, this log exists purely for human review, not for driving any business-logic branching, so a growing/changing vocabulary of action labels doesn't need a schema migration each time. Written by `recordAudit(tx, ...)` in `src/services/audit/record-audit.ts` (Marketplace actions go through `shared/log-admin-action.ts`, which calls it), always inside the same transaction as the change, from every mutating admin action (disable, verify, block, unblock, review-report, roster and delivery changes) — **not** from dispute resolution, which writes to `OrderEvent` instead (see below).

## `OrderEventType` — two new values

`DISPUTE_OPENED`, `DISPUTE_RESOLVED` — added to the existing enum rather than creating a parallel dispute-log, because a dispute is inherently scoped to one `Order`, exactly what `OrderEvent` already models. See [`../architecture.md`](../architecture.md#two-audit-trails-deliberately-not-merged) for why this and `AdminActionLog` stay separate.

## `Order` — no schema change, previously-dormant fields now used

`isDisputed`, `disputeReason`, `disputeCreatedAt`, `disputeResolvedAt`, `disputeResolvedBy`, `disputeResolution` all already existed (added in an earlier pass, never wired up — flagged as dormant in `docs/features/marketplace/data/schema.md` before this pass). This pass writes and reads them for the first time; no migration was needed for `Order` itself.

## Migrations added this pass

- `20260828170000_admin_dashboard` — `Business` fields, `BusinessReport` (without the `reporterId` FK yet), `AdminActionLog`, `OrderEventType` additions.
- `20260828171500_business_report_reporter_fk` — adds the `BusinessReport.reporterId → User` foreign key and index, added moments after the first migration once the relation was corrected (see above).
