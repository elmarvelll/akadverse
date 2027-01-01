# Institution signup server caching

Implemented on 2026-12-20. See [implementation and operations](../docs/features/institutions.md#sign-up-caching).

- [x] Measure request/database latency; the audit was removed in the Dec 2026 docs clean-up and is in Git history under `documentation/audits/signup-performance-2026-12-20/`.
- [x] Use the installed Next.js Data Cache with `unstable_cache` and no timed revalidation.
- [x] Cache approved, active institution pages separately, with page in the key. Remove unused public `q` filtering.
- [x] Keep HTTP responses `no-store`; server Data Cache is independent.
- [x] Expire all list pages and the affected institution configuration/options after successful super admin approval or update commits.
- [x] Implement authenticated database-webhook invalidation and a manual recovery endpoint for super admins (`requireSuperAdmin()`, checked in the database).
- [x] Preserve fresh signup/OTP authorization checks. Public configuration is display data only.
- [x] Verify cache hits, page isolation, commit ordering, broad/scoped invalidation, and unauthorized webhook rejection.
- [ ] [Configure deployed `SIGNUP_CACHE_WEBHOOK_SECRET` and Supabase Database Webhooks](supabase-cache-invalidation-webhooks.md) for direct database changes, with delivery monitoring/retries. No fallback TTL was added: missed events require retry or manual invalidation.
- [ ] Connect any future institution creation/deletion or academic-management application writes to invalidation after commit.
- [x] Assign the existing 4 colleges, 5 departments, and 3 programmes to Covenant University. Legacy unowned choices elsewhere still bypass caching; wider provisioning remains a separate TODO.
- [ ] Check deployed function/database region placement; retain Prisma connection pooling.
