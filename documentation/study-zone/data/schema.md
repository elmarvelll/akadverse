> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../README.md) and dated audit evidence for current paths and verification.

# Study Zone — Data Boundaries

## Current state

No Study Zone-specific tables or migrations exist.

## Reused academic data

Study Zone is expected to use existing E-Learning data for academic context, including the student's identity reference, current academic session and semester, registered courses, course structure, syllabus-related data, and learning-material metadata where appropriate.

The exact model-to-feature mapping is pending the build guide. No duplicate models should be introduced until the existing E-Learning schema has been checked against the required behavior.

## Database rules

- Use the E-Learning Prisma client for E-Learning data.
- Keep Core user identity as the existing plain `userId` reference pattern.
- Do not create cross-database foreign keys or cross-database transactions.
- Do not change Marketplace models for Study Zone.
