# Adding a feature to this codebase

Choose its existing module and role under src/features. Add a views component composed of existing UI and, when needed, local components/hooks/types. Expose it with a lightweight adapter under the canonical role route. Use an existing API contract or add an authenticated handler under app/api that invokes a business service. Keep Prisma and secret-bearing integrations on the server.

For academic changes verify institution, department, offering/session/semester and user ownership; for marketplace changes verify student access plus the relevant business/vendor/admin authority. Preserve transaction clients through database helpers. Add focused behavior tests under dev/tests and update the endpoint and route inventories. Role additions require reviewing the existing Prisma enum and every server guard, not merely adding a navigation entry.
