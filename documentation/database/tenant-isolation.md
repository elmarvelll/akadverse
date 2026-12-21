# Tenant isolation verification

Read [architecture and existing guard paths](../architecture/multi-tenancy.md). Tests under dev/tests/institutions cover policy, query scoping and database-backed two-institution workflows. Static relocation comparison checks that query/transaction AST structure is unchanged, but this is not proof of every runtime permission. Results and blockers belong in [regression report](../testing/regression-testing.md).

Never remove a tenant filter or exchange the transaction client for a global Prisma singleton during repository extraction. Client-provided institution IDs are data to validate, not authority. Retain authoritative fresh role and membership checks.
