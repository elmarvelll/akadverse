# Dependency audit

The inventory resolves static imports, exports, literal dynamic imports, require and mock.module targets with TypeScript's module resolver. Dynamic/computed filesystem access, external links and runtime strings require additional verification.

High-risk dependencies: Prisma native require + tracing includes; generated academic ownership JSON; Python shared tool definitions; package scripts; browser harness aliases; auth mock module IDs; CSS assets relative to moved views; service aliases; routing sidebar active checks; notification/payment deep links; route layouts/provider scope.

Rules: API and server feature code may import services. Client code must not import Prisma or server-only functions. Type-only domain imports do not load runtime code. Shared UI must not depend on role-specific implementations. Existing cycles and module-boundary exceptions must be recorded rather than hidden by barrels.
