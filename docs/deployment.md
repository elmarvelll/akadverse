# Deployment

AkadVerse is deployed on Vercel, from the Vercel project `akadverse`. The Productivity Assistant (`akadverse-productivity-ai/`) is deployed separately.

## Student and lecturer academic operations update

Apply `prisma/elearning/patches/20270101_student_lecturer_operations.sql` to the target E-Learning database before deploying the student/lecturer academic operations changes. It adds announcement author/audience metadata and an independent message-read table without changing existing registrations or learning progress. Regenerate the E-Learning Prisma client with the application build. The patch is additive and safe to apply twice; use the target environment's direct database connection.

## Environments

| Environment | Branch | URL |
|---|---|---|
| Production | `main` | The production domain |
| Staging | `staging`, as a Vercel **Preview** with branch-scoped variables | `https://akadverse-git-staging-elmarvellls-projects.vercel.app` |
| Other previews | any other pushed branch | Per-deployment Vercel URL |

Previews are behind Vercel authentication, so only people with access to the Vercel team can open them.

> **Staging has its own databases.** Staging's four database variables point at its own Core and E-Learning databases, separate from production's. Email, payments, file storage, AI, LiveKit, cron and delivery-code secrets were deliberately left out of staging, so those features don't work there.

## What a deploy runs

`npm install` (`postinstall`) and `npm run build` only generate the Prisma clients and build the app. **No deploy runs migrations, schema pushes or seeds.** Schema changes are a separate, manual step (below).

The daily cron jobs are listed in `vercel.json`: deliverer inventory, delivery schedule, AI ingestion, revision generation, learning AI and onboarding cleanup (deletes university requests that were started but never sent, 30 days after they were last touched). They call `/api/cron/*` with `CRON_SECRET`. More frequent jobs, such as checkout reconciliation, aren't possible on the current Vercel plan; see [Payment lifecycle](features/marketplace/systems/payment-lifecycle.md#reconciliation-schedule).

## Changing the production schema

1. Back up the database you are changing.
2. Core: `npx prisma migrate deploy` against production, **before** deploying code that needs the new schema. E-Learning: apply `prisma/elearning/patches/20261223_per_school_keys.sql`, `patches/20261224_academic_owner_required.sql`, `patches/20261224_ai_owner_required.sql`, `patches/20261224_several_advisers.sql`, `patches/20261231_student_emails.sql` and `patches/20261231_staff_emails.sql` first (without them, push stops at its "unique constraint will be added" warning, or fails on the missing default function), then `prisma db push` with the E-Learning schema, then apply `prisma/elearning/constraints.sql`, `patches/20261213_academic_ownership.sql`, `patches/20261223_per_school_keys.sql`, `patches/20261224_academic_owner_required.sql`, `patches/20261224_per_school_codes.sql`, `patches/20261224_revision_per_school.sql`, `patches/20261224_ai_owner_required.sql`, `patches/20261224_drop_duplicate_indexes.sql`, `patches/20261224_several_advisers.sql`, `patches/20261224_programme_years_and_merges.sql` and `patches/20261226_people_lists.sql`, in that order. The owner-required patches refuse, changing nothing, while any academic or AI record has no school, and the Core migration `20261224120000_buddy_listing_school_required` refuses while any Buddy listing has none: see [Filling in each record's school](#filling-in-each-records-school). The patches are safe to apply twice. Don't pass `--accept-data-loss`.
3. Deploy the code.
4. Right after the release that adds `20261224_revision_per_school.sql`: `ELEARNING_DATABASE_URL='<e-learning url>' npm run elearning:revision-scope-keys` shows how many revision questions need the school added to their key, and `-- --apply` does it (you type the host to confirm). Until then, those students' existing revision cards are hidden, not lost. Safe to run twice.
5. Right after the release that adds `20261224150000_staff_approval`: `DATABASE_URL='<core url>' ELEARNING_DATABASE_URL='<e-learning url>' npm run elearning:hod-responsibility` shows which HOD accounts become lecturers who hold the HOD appointment, and which waiting HOD sign-ups wait as lecturers instead; `-- --apply` does it (you type both hosts to confirm). Until then old HOD accounts keep working as they are. It lists anything it can't convert safely for you to check. Safe to run twice. The migration itself moves staff who were waiting as students (they had student access by mistake) to their requested role, waiting for approval.

Only the project owner does this. Never run `migrate dev`, `migrate reset`, `db push --force-reset` or any seed against a hosted database. Staging has its own databases: apply the same change there first, as a separate step.

## Releasing admin roles (`20261223120000_admin_roles`, `20261223140000_sessions_revoked_at`)

Release to staging first and check it, then repeat the same steps for production. Each has its own databases, so every step runs against the environment you are releasing.

1. Back up that environment's Core database.
2. **Migrate:** `npx prisma migrate deploy` against that environment's Core database. Both migrations only add enum values and columns, so the current release keeps working.
3. **Deploy** the code: the `staging` branch for staging, `main` for production. From now on admin access is the `super_admin` role, not `User.isAdmin`, and every admin must sign in again. Until step 4, nobody can open the admin area.
4. **Create or convert super admins.** Run the commands with `DATABASE_URL` set to that environment's Core database for that one command (it takes precedence over `.env`). Each command prints the host, and for a database that isn't on your machine it asks you to type the host before it writes anything.
   - Convert existing admins: `npm run admin:convert-platform-admins` to preview, then again with `-- --apply`. If it lists admins who belong to an institution, it changes nothing: create a separate super admin for each of them first, then remove `isAdmin` from their member account.
   - Create new ones: `npm run admin:create-super-admin -- --email <email> --first <first name> --last <last name>`.
5. Check that each super admin can sign in with their password. Converted accounts that only used Google or Microsoft have no password: they set one at `/forgot-password`.

**Rolling back.** Rolling back an environment's code before its step 4 is safe. After step 4 the previous release can't read the `super_admin` and `institution_admin` roles, so those accounts can't sign in on it. Before rolling back, set each converted account's `role` back to the value in the `before` field of its `PLATFORM_ADMIN_CONVERTED` entry in `AdminActionLog`; their `isAdmin` flag is still set. Accounts made with `admin:create-super-admin` have no earlier role and stay unusable on the old release.

## Filling in each record's school

Every academic, AI and Buddy record is getting an `institutionId`, the school it belongs to. New records already get one when they're saved. Older records are filled in with `npm run elearning:ownership`, which works each record's school out from its links to other records and its users' school memberships, and never guesses. Release to staging first and check it, then repeat for production.

Before you start, the environment needs the schema change from [Changing the production schema](#changing-the-production-schema): Core migration `20261223160000_buddy_listing_institution`, and the E-Learning per-school patch, push and patches.

1. **Back up** that environment's Core and E-Learning databases.
2. **Deploy** the code. From now on new records get their school when they're saved. A new record whose parent has no school yet stays empty too, and the command fills both in.
3. **Preview.** Run the command with both database variables set to that environment for that one command; they take precedence over `.env`:

   ```bash
   DATABASE_URL='<core url>' ELEARNING_DATABASE_URL='<e-learning url>' npm run elearning:ownership
   ```

   It prints both hosts first, then for each group (academic, AI, Buddy) how many records already have a school, how many it will fill and with which school, and the uncertain groups. The preview writes nothing to either database. The full list is saved in `.local/ownership/preview-<time>.json` on your machine.
4. **Create missing workspaces.** An uncertain group whose reason is "the school has no AcademicWorkspace" needs one first. For each school, using its Core institution ID from the preview:

   ```bash
   DATABASE_URL='<core url>' ELEARNING_DATABASE_URL='<e-learning url>' npm run elearning:ownership -- --workspace=<institutionId>
   ```

   The school must be approved and active in Core. The workspace starts as not ready, so the school's E-Learning stays closed until its onboarding is complete. Running it again changes nothing.
5. **Resolve the other uncertain groups.** Each one lists its reasons, the schools with evidence, and record IDs. Nothing in an uncertain group is written. Fix the records the list points at (for example, a student whose membership is missing), then preview again. Use `--only=academic`, `--only=ai` or `--only=buddy` to look at one group.
6. **Apply.** Add `-- --apply` (optionally with `--only=<group>`). For a host that isn't on your machine, it asks you to type the host before it writes anything. It refuses while anything in the chosen groups is uncertain, and fills `institutionId` only where it's still empty. Keep the undo files it saves in `.local/ownership/`.
7. **Check.** Preview again: "to fill" and "uncertain" should be 0 in every group. Only revision admin alerts may stay empty.

8. **Make it required.** Once step 7 shows 0 for academic records, apply `prisma/elearning/patches/20261224_academic_owner_required.sql` and push, as in [Changing the production schema](#changing-the-production-schema). It refuses, changing nothing, while any academic record has no school. From then on the database refuses an academic record without one.
9. **Open the school's workspace.** For each school whose E-Learning is in use (Covenant):

   ```bash
   DATABASE_URL='<core url>' ELEARNING_DATABASE_URL='<e-learning url>' npm run elearning:ownership -- --ready=<institutionId>
   ```

   It refuses unless step 8 is done, no academic record lacks a school, and the school is approved and active. `--not-ready=<institutionId>` closes it again.

**Undoing.** `npm run elearning:ownership -- --undo=.local/ownership/undo-<database>-<time>.json`, with the same database variables, empties `institutionId` again on exactly the records that apply filled, where they still hold that school. Records created since step 2 keep their school. After step 8, first apply `20261224_academic_owner_required.undo.sql` and roll the code back to before that release.

A later release makes `institutionId` required on AI records and Buddy listings too, so run step 7 again before it.

## Environment variables

Vercel holds the deployed app's variables. A change applies only to **new** deployments, so redeploy after changing one. `NEXT_PUBLIC_*` variables are built into browser code; never put a secret in one.

The sync script copies variables from a local env file into a Vercel environment through the Vercel CLI, without putting values in Git or on the command line:

```bash
vercel login && vercel link                          # once per machine; choose the akadverse project yourself
npm run sync:vercel-env -- --dry-run                 # Production: show the plan, change nothing
ENV_FILE=.env bash scripts/sync-vercel-env.sh preview   # sync .env to Preview (the default file is .env.local)
```

- It shows a plan and asks before changing anything. Variables on Vercel that aren't in your file are never deleted.
- It never syncs reserved names (`VERCEL_*`, `NODE_ENV`, `CI` and so on), empty values, or (for Production and Preview) `localhost` values.
- It stores everything as Sensitive except `NEXT_PUBLIC_*`, and never prints values.
- It warns if a runtime database URL uses Supabase's session pooler (port 5432). On Vercel, use the transaction pooler (port 6543 with `?pgbouncer=true`).
- Options: `FORCE=1` skips the prompt, `EXCLUDE=A,B` skips variables, `ALLOW_LOCALHOST=1` allows `localhost` values.

## Outside Vercel

| Service | What to configure |
|---|---|
| Google OAuth | Each environment's callback, e.g. `https://<domain>/api/auth/callback/google`, on the OAuth client. Staging's callback must be registered by hand, and full Google login on staging hasn't been verified |
| Microsoft (Entra ID) | Redirect URI `https://<domain>/api/auth/callback/azure-ad`, and the `email` and `xms_edov` optional ID-token claims |
| Paystack | Webhook URL `https://<domain>/api/webhooks/paystack`, for the mode set by `PAYSTACK_MODE` |
| Supabase | Database webhooks for the sign-up cache. Not configured yet; see [Institutions](features/institutions.md#sign-up-caching) |

## Rolling back

Redeploy the previous good deployment from Vercel (or `vercel rollback`). A rollback doesn't undo migrations. If the bad release included a schema change, the old code must still work with the new schema, or you need a deliberate follow-up migration. Never reset a hosted database to recover.
