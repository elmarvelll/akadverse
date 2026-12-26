# Architecture

AkadVerse is one Next.js 16 app (a modular monolith) with two PostgreSQL databases and one separately deployed Python service, the Productivity Assistant in `akadverse-productivity-ai/`.

Pages render feature views. API routes and Server Actions call services. Services own the business rules, database access and transactions.

## Folders

| Folder | What's in it |
|---|---|
| `src/app` | Next.js routes only: pages, layouts, API routes, loading and error boundaries, global CSS. Each `page.tsx` is a thin adapter that renders a view |
| `src/features/<module>` | UI, by module and role: `auth`, `workspace` (student and faculty hubs), `e-learning`, `marketplace`, `productivity-layer`, `institutions`, `admin`. Page implementations are `views/PageView.tsx` |
| `src/services/<module>` | Business logic, policies and transactions. Server-only |
| `src/components` | Small app-wide components: dropdown, page title, theme, scrolling, voice |
| `src/lib` | Configured clients and integrations: `database` (both Prisma clients), `payments`, `storage`, `cache`, `http` |
| `src/config` | Dashboard destinations and legacy URL redirects |
| `src/types` | Shared types, including `next-auth.d.ts` |
| `prisma/` | Both schemas, Core migrations, E-Learning constraints |
| `scripts/` | Build, CI, deployment, setup, backfill and reset scripts. `scripts/local/` holds the local database tools (Docker, guards, `.env.example`) |
| `tests/` | Shared test helpers and fixtures. The tests themselves go in a `__tests__` folder next to the code they cover (`*.test.ts`, and `*.db.test.ts` when they need the test databases) |
| `e2e/` | Playwright end-to-end tests (`*.spec.ts`), run by `npm run test:e2e` and in CI on pull requests into `staging` and `main` |
| `docs/` | This documentation |

## Dependency rules

- Routes import views. Server views and API handlers may import services. Client views talk to the server through API endpoints or Server Actions.
- Services never import React views. Type-only imports of service contracts are fine.
- Production code never imports `scripts/`, `tests/` or `e2e/`. The one exception is build time: `npm install`, `npm run dev` and `npm run build` run `scripts/generate-core-prisma.mjs` to build the Core Prisma client. `next.config.ts` keeps them out of the serverless bundles, and `npm run check:architecture` fails if `src/` imports them.
- Shared academic UI must not depend on one role's UI. The Stuwart response renderer, Markdown, citations and attachment preview are shared by Classroom and Study Zone, so they live in `src/features/e-learning/shared/stuwart/components`.
- Marketplace types in `src/types` are the shared client and server contract. Component-private types stay with their component.
- No barrel file mixes client and server exports.

`npm run check:architecture` checks imports, cycles and unresolved paths, and runs in CI. It only sees literal imports; dynamic loading needs review by hand.

## Routes

| Who | Home |
|---|---|
| Student | `/student/dashboard` |
| Faculty | `/faculty/dashboard` |
| Student, faculty, HOD, DAPU E-Learning | `/student/e-learning`, `/faculty/e-learning`, `/hod/e-learning`, `/dapu/e-learning` |
| Marketplace (students only) | `/student/marketplace` |
| Business, vendor, deliverer | `/marketplace/business/[id]`, `/marketplace/vendor-dashboard/[id]`, `/marketplace/deliverer` |
| Productivity Layer | `/student/productivity-layer` |
| Platform admin | `/super-admin/dashboard`, with management pages under `/super-admin/` |

- HOD and DAPU go straight to their E-Learning portal.
- An admin who belongs to no institution goes straight to the admin area. An admin who is also a member of an institution keeps their normal home and gets an Admin link.
- Old URLs (`/studashboard/*`, `/e-learning/<role>/*`, `/admin/*`) redirect with 307 through `src/config/legacy-routes.config.ts`, keeping path values and query strings.
- API, webhook, OAuth callback and cron URLs never change.
- Navigation is not authorization: the server checks every request.

## Authentication and access

- NextAuth v4 is configured in `src/auth.ts`: email and password, plus optional Google and Microsoft. Sessions are JWTs carrying the user's role and institution. Each session read refreshes the role from the database and ends the session if the account is disabled or the session signed in at or before `User.sessionsRevokedAt`.
- `src/proxy.ts` (Next 16's replacement for middleware) checks the token and routes by role before a page renders. It imports only the light JWT helpers, never Prisma.
- The member roles are `student`, `faculty`, `hod` and `dapu`. A Level Adviser is a faculty appointment, not a role.
- The admin roles are `super_admin` (the whole platform) and `institution_admin` (one institution). The proxy checks the token's role; `requireSuperAdmin()` and `requireInstitutionAdmin()` in `src/lib/admin.ts` re-check the database, so disabling an account takes effect immediately. Admin sessions last 12 hours.
- Marketplace requires the student role. Business ownership comes from owning a `Business` row.
- The old development login provider has been removed. The proxy and session callback reject any token it issued.

Details: [Security](security.md).

## Databases

| | Core | E-Learning |
|---|---|---|
| Schema | `prisma/schema.prisma` | `prisma/elearning/schema.prisma` |
| Client | `@prisma/client`, via `src/lib/database/prisma.ts` | `src/generated/prisma-elearning`, via `src/lib/database/elearning.ts` |
| Changes | Migrations in `prisma/migrations/` | `db push` plus `prisma/elearning/constraints.sql` |

- The Core runtime client is a composed schema: `generate-core-prisma.mjs` merges `prisma/schema.prisma` with `prisma/marketplace-runtime/extensions.prisma` into `prisma/marketplace-runtime/schema.prisma`, which is generated, git-ignored, and must never be migrated or pushed. Marketplace migrations have their own input under `prisma/marketplace-schema`.
- The E-Learning client is loaded natively, so `next.config.ts` explicitly includes its query engine. Keep the generator output and that tracing config in step.
- The E-Learning database needs pgvector.
- There are no foreign keys or transactions across the two databases. E-Learning profiles reference the Core `User.id` as a plain value.

## Multi-institution isolation

Institutions, memberships and role domains live in the Core database ([Institutions](features/institutions.md)).

- `requireAcademicMembership` reloads the user's role and membership on each request.
- `academicDatabaseForUser` also checks for an active verified membership, an approved institution and a ready academic workspace, then returns a Prisma client scoped to that institution. `scopeAcademicQuery` adds the ownership filters and rejects unsupported or raw queries.
- Not every older academic service uses the scoped client yet. HOD department, faculty assignment, student registration and document access checks still live in their services.
- Never remove a tenant filter, or swap a transaction client for the global Prisma client. An institution ID sent by the browser is data to validate, not authority.

## AI services

- Course-material ingestion and Concept Explainer calls go through `src/services/e-learning/ai-ingest/client.ts`.
- Learning AI (metering, workers, revision scheduling) stays in the academic services.
- The Productivity Assistant is the separate Python app. AkadVerse calls it over HTTP with signed delegation; its tool definitions live in `src/services/productivity-layer/assistant`.
- Tests use fake providers, never paid live calls.

Protocol details: [AI ingestion contract](features/e-learning/systems/ai-ingestion-contract.md), [Stuwart](features/e-learning/systems/stewart.md).

## Adding a feature

1. Put the UI under its module and role in `src/features`, as a `views/` component built from existing UI.
2. Add a thin `page.tsx` under the role's route that renders it.
3. For data, add or reuse an authenticated API handler in `src/app/api` that calls a service in `src/services`. Keep Prisma and secrets on the server.
4. Check ownership: institution, department, offering, session and user for academic changes; student access plus business, vendor or admin authority for Marketplace changes.
5. Pass transaction clients through; don't open a new client inside a transaction.
6. Add tests, and a line to `CHANGELOG.md`.

A new role means reviewing the Prisma `Role` enum and every server guard, not just adding a navigation entry.

## Conventions

- Keep Next.js file names (`page`, `layout`, `route`, `loading`, `error`) in `src/app`. React components use PascalCase file names.
- Keep `"use client"` and `"use server"` boundaries explicit. A constant exported from a `"use client"` file becomes a client reference when a server component imports it, so put shared constants in a plain module.
- New services use `.service.ts`, policies `.policy.ts`, repositories `.repository.ts`. Don't add a repository wrapper per query or create empty layers.
- Import with `@/`. Keep feature-specific hooks, types and constants next to their feature.
- Use the shared `Dropdown` component, never a native `<select>`.
- Before moving code, check package scripts, test mocks, CSS, runtime loaders, CI and doc links.
