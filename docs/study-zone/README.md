# Study Zone — Documentation

## Status

Study Zone is scaffolded as a student E-Learning service area. No routes, database models, resource retrieval, or UI have been implemented yet. The build guide and future decisions must define those contracts before implementation.

Study Zone is intentionally separate from My Learning, while remaining allowed to reuse narrowly-scoped functions from the existing student E-Learning services.

## Planned structure

```text
services/e-learning/student/study-zone/
├── learning-resources/
├── academic-study/
│   ├── my-courses/
│   └── curriculum/
└── career-study/
    └── career-roadmaps/
```

## Documentation map

- [`architecture.md`](architecture.md) — boundary with My Learning and the E-Learning database.
- [`data/schema.md`](data/schema.md) — planned data ownership and reuse boundaries.
- [`security/resource-authorization.md`](security/resource-authorization.md) — authorization requirements and pending resource rules.
- [`systems/learning-resources.md`](systems/learning-resources.md) — planned Learning Resources system.
- [`systems/academic-study.md`](systems/academic-study.md) — planned Academic Study system.
- [`systems/career-study.md`](systems/career-study.md) — planned Career Study system.
- [`decisions/`](decisions/) — decisions recorded for this area.
- [`log/2026-09.md`](log/2026-09.md) — implementation log.
- [`todo/roadmap.md`](todo/roadmap.md) — open implementation work.

## Current constraints

Study Zone will read academic data from the separate E-Learning database. It may reuse existing My Learning functions, but it must not silently become a second My Learning implementation. Uploaded-material retrieval and its final resource-level authorization flow remain pending the build guide.
