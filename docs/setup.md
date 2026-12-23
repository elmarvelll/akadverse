# Setup

How to run AkadVerse on your own computer. Run every command from the repository root (the folder with `package.json`).

## Requirements

| Tool | Version |
|---|---|
| Node.js | **24 or newer** (`package.json` `engines`, and what CI uses) |
| Git | any recent |
| PostgreSQL | 16+ with the **pgvector** extension, on port **5433**. Docker Desktop is the easy way: the repo's container provides exactly this |

You don't need Python unless you work on the Productivity Assistant (`akadverse-productivity-ai/`), and you don't need the Supabase CLI.

## First-time setup

```bash
git clone <repository-url> akadverse
cd akadverse
npm install                                   # also generates both Prisma clients
cp scripts/local/.env.example .env
# set NEXTAUTH_SECRET in .env:  openssl rand -base64 32
npm run db:local:up                           # start Postgres in Docker on localhost:5433
npm run db:local:setup                        # create both database schemas
npm run dev                                   # http://localhost:3000
```

`npm run setup:local` runs `db:local:up` and `db:local:setup` in one go.

The database starts empty. To use the app you need a super admin account to approve an institution, then you can sign up with an email on that institution's domain. See [Institutions](features/institutions.md).

### Creating a super admin

Super admins can't sign up and can't be promoted in the app. Create one with:

```bash
npm run admin:create-super-admin -- --email ops@example.org --first Ada --last Obi
```

It asks for the password twice without showing it; it refuses a password typed as an argument. The account has no institution and signs in at `/login` with email and password only. It prints the database host; for a database that isn't on your machine, it asks you to type the host before writing anything.

To undo "Disable account" on the Users page, run `npm run admin:enable-super-admin -- --email ops@example.org`.

**Upgrading an older local database.** Before roles, platform admin was the `User.isAdmin` flag. After `npm run db:local:setup`, preview what changes with `npm run admin:convert-platform-admins`, then run it again with `-- --apply`. It turns each `isAdmin` account that has no institution into a `super_admin`. If any `isAdmin` account belongs to an institution, it lists them and changes nothing: create a separate super admin for that person first. Converted admins must sign in again.

**Not using Docker?** Any local Postgres 16+ with pgvector works. Create the databases `akadverse` and `akadverse_elearning` (plus `akadverse_test` and `akadverse_test_elearning` for tests), and point the four database URLs at it.

## Environment files

| File | Read by | Use it for |
|---|---|---|
| `.env` | Next.js **and** the Prisma CLI, migrations and Prisma Studio | Your main settings. Start from `scripts/local/.env.example` |
| `.env.development.local` | Next.js only, during `npm run dev`, and it **overrides** `.env` | Optional. Pointing the dev server somewhere else without changing what Prisma commands use |
| `.env.example` (repo root) | nobody | Template for the optional AI, revision, Microsoft and webhook variables. Copy the lines you need into `.env` |

All `.env*` files except the two templates are git-ignored. Never commit them, and never paste their values into chats, issues or screenshots.

If login or data looks wrong, check `.env.development.local` first: when it exists, the dev server uses its database URLs, not the ones in `.env`.

### Local, staging and production

| | Local | Staging and production |
|---|---|---|
| Database | Postgres on `localhost:5433` | Hosted on Supabase. Staging and production each have their own databases |
| Credentials | Test or development keys, in your `.env` | Live keys, set only in Vercel |

If a value came from the production dashboard or from Vercel, it doesn't belong in your `.env`.

## Environment variables

Only the first group is required. Everything else is optional: leave it empty and only that feature stops working.

**Required**

| Variable | Purpose |
|---|---|
| `DATABASE_URL`, `DIRECT_URL` | Core database (users, institutions, Marketplace, Productivity). `DIRECT_URL` bypasses Supabase's pooler for migrations; locally it's the same URL |
| `ELEARNING_DATABASE_URL`, `ELEARNING_DIRECT_URL` | E-Learning database |
| `NEXTAUTH_SECRET` | Signs session tokens. Generate with `openssl rand -base64 32` |
| `NEXTAUTH_URL` | The app's own URL, `http://localhost:3000` locally |

**Sign-in and email**

| Variable | Purpose |
|---|---|
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | "Continue with Google". Use a development OAuth client with redirect URI `http://localhost:3000/api/auth/callback/google` |
| `AZURE_AD_CLIENT_ID`, `AZURE_AD_CLIENT_SECRET`, `AZURE_AD_TENANT_ID` | "Continue with Microsoft". The tenant must be a specific university tenant ID; `common`, `organizations` and `consumers` are refused. Redirect URI `<origin>/api/auth/callback/azure-ad` |
| `RESEND_API_KEY` | Sends sign-up codes and Marketplace emails. **Leave empty locally** to send nothing: the sign-up code is printed in the `npm run dev` terminal instead |
| `MARKETPLACE_EMAIL_FROM`, `ADMIN_EMAIL`, `SUPPORT_CONTACT`, `NEXT_PUBLIC_SUPPORT_EMAIL` | Sender address, admin notification inbox and support contact. If you set `RESEND_API_KEY`, set `ADMIN_EMAIL` to your own address |

**Files and media**

| Variable | Purpose |
|---|---|
| `STORAGE_DRIVER`, `LOCAL_STORAGE_DIR` | `STORAGE_DRIVER=local` keeps course-material uploads on your disk in `.local-storage/` instead of Supabase. Development only; it refuses to run on Vercel |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_COURSE_MATERIALS_BUCKET` | Course-material storage. Use a development Supabase project and run `npm run storage:setup` once. The service-role key is a full-access secret |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Marketplace business and product images |

**Payments**

| Variable | Purpose |
|---|---|
| `PAYSTACK_MODE` | `test` (default) or `live`. Picks the secret and publishable keys together |
| `PAYSTACK_TEST_SECRET_KEY`, `NEXT_PUBLIC_PAYSTACK_KEY` | Test keys (`sk_test_…`, `pk_test_…`). Use these locally |
| `PAYSTACK_SECRET_KEY`, `NEXT_PUBLIC_PAYSTACK_LIVE_KEY` | Live keys. **Never set locally** |

Paystack's webhook can't reach `localhost`; the checkout page verifies the payment itself, so local checkout still completes. Test cards: <https://paystack.com/docs/payments/test-payments/>.

**Classroom and speech**

| Variable | Purpose |
|---|---|
| `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` | Live classes. From LiveKit Cloud → Settings → Keys |
| `ASSEMBLYAI_API_KEY` | Voice input |

**AI services** (see the root `.env.example` for notes on each)

| Variable | Purpose |
|---|---|
| `CONCEPT_EXPLAINER_API_URL` (or the older `AI_SERVICE_URL`), `AI_SERVICE_API_KEY`, `AI_SERVICE_CALLBACK_SECRET` | Course-material ingestion and Stuwart's AI service |
| `AI_INGEST_ENABLED`, `AI_INGEST_PIPELINE_ENABLED`, `AI_V2_ENABLED`, `AI_INGEST_MAX_ATTEMPTS`, `AI_INGEST_RETRY_BASE_SECONDS`, `AI_INGEST_RETRY_MAX_SECONDS` | Switches and retry tuning for ingestion |
| `AI_WEBHOOK_SECRET`, `GEMINI_API_KEY` | Revision-question webhook and duplicate checking |
| `REVISION_QUESTIONS_ENABLED`, `REVISION_GENERATION_ENABLED`, `REVISION_WORKSPACE_ENABLED`, `REVISION_PIPELINE_ENABLED`, `REVISIONS_UI_ENABLED`, `REVISION_NEW_QUESTION_LIMIT`, `LEARNING_DAILY_NEW_QUESTION_LIMIT` | Revision features and limits |
| `PRODUCTIVITY_AI_SERVICE_URL`, `PRODUCTIVITY_AI_SERVICE_TOKEN`, `PRODUCTIVITY_AI_JWT_KEY_ID`, `PRODUCTIVITY_AI_JWT_PRIVATE_KEY`, `PRODUCTIVITY_AI_JWT_PUBLIC_KEY` | The separate Python Productivity Assistant. `npm run ai:productivity:setup` and `npm run dev:ai` run it locally |

**Operations**

| Variable | Purpose |
|---|---|
| `CRON_SECRET` | Protects `/api/cron/*`. Any random string locally |
| `APP_BASE_URL` | Public origin for links in emails; falls back to `NEXTAUTH_URL` |
| `SIGNUP_CACHE_WEBHOOK_SECRET` | Supabase webhook that clears the sign-up cache, see [Institutions](features/institutions.md#sign-up-caching) |
| `DELIVERY_CODE_SECRET`, `MARKETPLACE_VENDOR_BRIEFING_ENABLED` | Marketplace delivery codes and vendor briefings |
| `DB_TIMING_DEBUG` | `1` logs Core query timings |
| `TEST_DATABASE_URL` | Optional test database override. The E-Learning test database is derived from it |

`VERCEL_*`, `TURBO_*` and `NX_*` are set by Vercel; never set them yourself.

## Databases

AkadVerse uses two PostgreSQL databases, each with its own Prisma schema and client. There are no foreign keys or transactions across them: E-Learning rows store the Core `User.id` as a plain value.

| | Core | E-Learning |
|---|---|---|
| Holds | Users, institutions, Marketplace, Productivity | Colleges, departments, programmes, courses, registrations, results, CCMAS reference data |
| Schema | `prisma/schema.prisma` | `prisma/elearning/schema.prisma` |
| Local database | `akadverse` | `akadverse_elearning` |
| Schema changes | Migrations in `prisma/migrations/` | `prisma db push`, plus `prisma/elearning/constraints.sql` |

**Commands**

| Command | What it does |
|---|---|
| `npm run db:local:up` / `db:local:down` | Start or stop the local Postgres container. Data is kept |
| `npm run db:local:setup` | Core: apply migrations. E-Learning: push the schema and constraints. Run after pulling schema changes |
| `npm run db:local:reset` | **Delete all data** in both local databases and recreate the schemas |
| `npx prisma studio`, `npm run db:elearning:studio` | Browse the Core or E-Learning database |
| `npm run db:core:generate`, `npm run db:elearning:generate` | Regenerate a Prisma client after changing its schema. Use `db:core:generate`, not plain `npx prisma generate`: it also builds the Marketplace runtime schema |

Every `db:local:*` command refuses to run unless all four database URLs point at `localhost`. Plain `npx prisma …` commands have no such guard and run against whatever `.env` says.

**Changing a schema**

- Core: edit `prisma/schema.prisma`, run `npx prisma migrate dev --name <what-changed>` against your local database, and commit the migration folder with the schema change.
- E-Learning: edit `prisma/elearning/schema.prisma`, run `npm run db:elearning:push`, and put any CHECK or partial-index constraints in `prisma/elearning/constraints.sql`.
- `prisma/migrations.mysql.bak/` is a backup from before the move to Postgres. It is never applied.

**Never run these against staging or production**

| Command | Why |
|---|---|
| `npm run db:local:reset`, `prisma migrate reset` | Deletes every row |
| `prisma db push --force-reset`, `npm run db:elearning:push` with a hosted URL | Can drop tables and data |
| `prisma migrate dev` | Can reset the database when it detects drift |
| `npm run db:ccmas:import` | Writes reference data into real data |
| `npm run db:core:studio`, `npm run db:elearning:studio` with a hosted URL | Edits live data directly, with no checks |
| `scripts/cleanup-*.ts` | Deletes accounts and data |

Production schema changes go through the deployment process, see [Deployment](deployment.md).

## Development data

There is no seed: your local database starts empty, and you add what you need.

1. **Through the app first.** Sign up for accounts (passwords are stored hashed, so create accounts by signing up, never by hand), approve institutions as an admin, and use the DAPU, lecturer and Marketplace screens to create the rest.
2. **Prisma Studio for anything the app can't create yet**, such as colleges, departments, programmes or a missing E-Learning profile:

   | Command | Database | Opens |
   |---|---|---|
   | `npm run db:core:studio` | Core (users, institutions, Marketplace) | http://localhost:5555 |
   | `npm run db:elearning:studio` | E-Learning (academic records) | http://localhost:5556 |

   Studio reads the database URLs from `.env` and writes straight to that database with no app checks, so make sure they point at `localhost` first. The Core Studio uses `prisma/schema.prisma`, so the two Marketplace extension tables (`AccountState`, `BusinessDeliveryPrice`) don't appear in it.
3. **CCMAS course reference data:** `npm run db:ccmas:import` loads it from `src/lib/resources/ccmas/Engineering-CCMAS.json`.

The three School Vendor delivery timeframes come from a Core migration, so `db:local:setup` already creates them.

## Troubleshooting

| Problem | Fix |
|---|---|
| `Can't reach database server at localhost:5433` (`P1001`) | Start the database: `npm run db:local:up`. Check the URLs use port 5433 |
| `P1000 Authentication failed` | Your Docker volume has an old password. Locally only: `docker compose -f scripts/local/docker-compose.yml down -v`, then set up again |
| Port 5433 in use | Find it with `lsof -i :5433`, or change the port in `scripts/local/docker-compose.yml` and all four URLs |
| Port 3000 in use | Stop the other `npm run dev`, or run on another port and set `NEXTAUTH_URL` to match |
| Migration failures (`P3009`, `P3018`, drift) | Your local database is out of step, common after switching branches. `npm run db:local:reset`. Prisma refuses `migrate reset` when an AI assistant runs it; run it yourself |
| `Cannot find module '@/generated/prisma-elearning'`, or a model is missing on `prisma` or `tx` | `npm run db:core:generate && npm run db:elearning:generate`, then restart `npm run dev`. In VS Code, use the workspace TypeScript version and restart the TS server |
| You sign in and bounce back to `/login`, or see `NO_SECRET` | `NEXTAUTH_SECRET` is empty or changed. Set it, restart, and clear cookies for `localhost:3000` |
| "That email and password don't match" for an account that should exist | The dev server may be using a different database: check `.env.development.local` |
| No sign-up code email | Expected with `RESEND_API_KEY` empty. The code is in the `npm run dev` terminal |
| Google `redirect_uri_mismatch` | The OAuth client's redirect URI must be exactly `http://localhost:3000/api/auth/callback/google` |
| `NEXT_PUBLIC_*` change has no effect | They're built into browser code. Restart `npm run dev` |

Still stuck: share the command, the full error, `node -v` and your OS with the team, with any secrets removed.
