# Deployment

AkadVerse is deployed on Vercel, from the Vercel project `akadverse`. The Productivity Assistant (`akadverse-productivity-ai/`) is deployed separately.

## Environments

| Environment | Branch | URL |
|---|---|---|
| Production | `main` | The production domain |
| Staging | `staging`, as a Vercel **Preview** with branch-scoped variables | `https://akadverse-git-staging-elmarvellls-projects.vercel.app` |
| Other previews | any other pushed branch | Per-deployment Vercel URL |

Previews are behind Vercel authentication, so only people with access to the Vercel team can open them.

> **Staging uses the production databases.** Since 13 Dec 2026, staging's four database variables point at the same Core and E-Learning databases as production. Anything you create or change on staging changes real data. Email, payments, file storage, AI, LiveKit, cron and delivery-code secrets were deliberately left out of staging, so those features don't work there. A separate staging database is still to do.

## What a deploy runs

`npm install` (`postinstall`) and `npm run build` only generate the Prisma clients and build the app. **No deploy runs migrations, schema pushes or seeds.** Schema changes are a separate, manual step (below).

The daily cron jobs are listed in `vercel.json`: deliverer inventory, delivery schedule, AI ingestion, revision generation and learning AI. They call `/api/cron/*` with `CRON_SECRET`. More frequent jobs, such as checkout reconciliation, aren't possible on the current Vercel plan; see [Payment lifecycle](features/marketplace/systems/payment-lifecycle.md#reconciliation-schedule).

## Changing the production schema

1. Back up the database you are changing.
2. Core: `npx prisma migrate deploy` against production, **before** deploying code that needs the new schema. E-Learning: `prisma db push` with the E-Learning schema, then apply `prisma/elearning/constraints.sql`.
3. Deploy the code.

Only the project owner does this. Never run `migrate dev`, `migrate reset`, `db push --force-reset` or any seed against a hosted database. Remember that staging shares these databases.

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
