# Study Zone — planning documents

## Status

The first part of Study Zone is built: students pick a registered course and study its weekly materials with Stuwart beside them. See [the Study Zone system](../e-learning/systems/study-zone-system.md) for how it works. The code is in `src/services/e-learning/learning-materials/study-zone.service.ts`, `src/features/e-learning/student/study-zone` and the `/student/e-learning/study-zone` routes.

Learning Resources and Career Study are not built yet. The documents in this folder are the original plan for all three areas, written before the build. The placeholder folders they mention under `src/services/e-learning/student/study-zone/` have been removed.

Study Zone is intentionally separate from My Learning, while remaining allowed to reuse narrowly-scoped functions from the existing student E-Learning services.

## Documentation map

- [`architecture.md`](architecture.md) — boundary with My Learning and the E-Learning database.
- [`data/schema.md`](data/schema.md) — planned data ownership and reuse boundaries.
- [`security/resource-authorization.md`](security/resource-authorization.md) — authorization requirements and pending resource rules.
- [`systems/learning-resources.md`](systems/learning-resources.md) — planned Learning Resources system.
- [`systems/academic-study.md`](systems/academic-study.md) — planned Academic Study system.
- [`systems/career-study.md`](systems/career-study.md) — planned Career Study system.
- [`decisions/`](decisions/) — decisions recorded for this area.
- [`todo/roadmap.md`](todo/roadmap.md) — open implementation work.
- [`AkadVerse_Study_Zone_NextJS_Development_Plan.md`](AkadVerse_Study_Zone_NextJS_Development_Plan.md) — the supplied long-form Next.js V1 build plan.

## Current constraints

Study Zone will read academic data from the separate E-Learning database. It may reuse existing My Learning functions, but it must not silently become a second My Learning implementation. Uploaded-material retrieval and its final resource-level authorization flow remain pending the build guide.

## Build-plan status

The supplied build plan is preserved in this folder as a planning reference. It proposes a broader shared-platform shape, including `apps/web`, `apps/worker`, pnpm workspaces, shared packages, Redis/BullMQ, Redpanda, an AI Gateway, and Vitest/Playwright. Those proposals are not yet implementation authorization because the current repository is a root-level Next.js app with existing E-Learning and Marketplace boundaries. Any change that materially reconciles the current repository with those proposals will be recorded as a separate decision before implementation.
