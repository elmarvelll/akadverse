# ADR-003: Shared academic rendering

Status: accepted (Dec 2026).

The Stuwart response renderer, Markdown, citations and attachment preview live in `src/features/e-learning/shared/stuwart/components`, because both Classroom and Study Zone use them. Shared UI must not depend on one role's private folder.

Marketplace types in `src/types` are the shared client and server contract. Component-private types stay with their component, so services never depend on frontend modules.
