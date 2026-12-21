# Getting started

Use Node 24+ and npm with the committed lockfile. Run npm ci to install and generate both Prisma clients. Copy dev/tools/local/.env.example to a local .env and use isolated local database/service settings. Do not copy deployed credentials into tests.

Run npm run db:local:up, npm run db:local:setup and npm run db:local:seed only for your local environment; the tools enforce local targets. Then run npm run dev. Package command names remain stable despite relocated implementations. For migration/regression tests use a disposable pgvector/pgvector:pg16 database, not a developer database containing work you need to preserve.

Read [database guidance](../database/schema-overview.md), [test instructions](../testing/running-tests.md), and the relocated detailed [local setup guide](SETUP.md).
