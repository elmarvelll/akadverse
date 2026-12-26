# ADR-004: Development tooling kept apart

Status: accepted (Dec 2026). Scripts live in `scripts/`, shared test helpers in `tests/` and end-to-end tests in `e2e/`. The old `dev/` folder is gone.

Scripts, local tools, test helpers and end-to-end tests live outside `src/`, and production code never imports them. Unit and integration tests go in a `__tests__` folder next to the code they cover (`*.test.ts`, `*.db.test.ts`); nothing imports them, so they never reach a bundle. Build-time generators (the Core Prisma composer) must stay available to `npm install` and `npm run build`, but are excluded from runtime bundles. The local storage driver is runtime code, guarded so it refuses to run on Vercel.
