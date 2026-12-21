# Dependency rules

Routes import extracted views. Server views and API handlers may import services; client views communicate through existing endpoints or Server Actions. Type-only service contracts do not execute server code. Services retain transaction boundaries and must not import React views. Production source must not import dev tooling. Role-specific academic UI may import shared academic UI, but shared UI must not depend on a role implementation.

The learning-response renderer, Markdown presentation, citations and attachment preview are shared by classroom and Study Zone and now live under features/e-learning/shared/stuwart/components. No barrel mixes client and server exports.

See audits/structural-verification.json for resolved import, cycle and relocation syntax evidence. The checker covers literal module imports; computed runtime loading remains a review responsibility. Existing native Prisma loading and explicit output tracing are intentionally retained.
