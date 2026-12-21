# Shared academic rendering

Status: implemented in working tree, pending final review.

Move learning response, Markdown, citations and attachment rendering into academic shared/stuwart because classroom and Study Zone both consume it. Preserve the same implementations. Do not make shared classroom UI depend on a private student folder.

Existing src/types marketplace DTOs remain the intentionally shared client/server transport contracts. Private component state/types remain feature-owned. This keeps backend services independent of private frontend modules while preserving the current public TypeScript contracts.
