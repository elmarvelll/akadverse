# Test layers

Pure policy/domain tests verify rules without database or provider side effects. In-memory Prisma tests exercise auth/productivity orchestration. Database suites verify transaction/ownership behavior in disposable PostgreSQL. New regression tests exercise actual Next redirect configuration, proxy authorization and canonical navigation. Browser scripts exercise UI interactions against intercepted APIs or isolated seeded servers.

Keep source-path assertions pointed at extracted feature implementations, not thin route wrappers. Do not weaken assertions when moving tests. Existing developer-deleted pages are tested for absence; retired existing views still throw notFound. Detailed command evidence is in audits/baseline-verification.md and audits/restructuring-report.md.
