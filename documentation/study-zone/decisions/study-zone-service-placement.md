> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../README.md) and dated audit evidence for current paths and verification.

# Decision: Study Zone stays under the student E-Learning service tier

## Decision

Study Zone is placed at `src/services/e-learning/student/study-zone/`.

## Reason

The existing E-Learning architecture organizes business logic by role tier. Study Zone is a student capability, so keeping it under the student tier avoids introducing a new top-level service boundary before there is a demonstrated need.

## Consequence

If Study Zone later becomes a cross-role or platform-wide domain, its service placement can be reconsidered with a new architecture decision.
