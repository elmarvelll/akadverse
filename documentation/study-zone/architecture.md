> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../README.md) and dated audit evidence for current paths and verification.

# Study Zone — Architecture

## Placement

Study Zone is a student-scoped E-Learning service area:

```text
src/services/e-learning/student/study-zone/
```

This preserves the existing E-Learning service-layer rule that student capabilities live under `src/services/e-learning/student/`. Study Zone remains a separate product area from My Learning through its own service modules, documentation, and future route surface.

## Data source

Study Zone reads academic data from the E-Learning PostgreSQL database through the existing E-Learning Prisma client. It must not introduce a second academic database or duplicate the Core identity model.

## Relationship with My Learning

My Learning owns its current behavior and remains unchanged by this scaffold. Study Zone may reuse stable, narrowly-scoped functions where their inputs, authorization guarantees, and returned data are appropriate. Reuse must be explicit and documented; Study Zone must not import UI pages or bypass service-layer authorization.

The exact shared-function boundary is intentionally pending the build guide.

## Planned domains

- Learning Resources
- Academic Study
  - My Courses
  - Curriculum
- Career Study
  - Career Roadmaps

## Route and API status

No Study Zone route or API contract has been created. This avoids locking in URLs or request shapes before the build guide is reviewed.
