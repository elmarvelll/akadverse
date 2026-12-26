# Signup browser cache and remaining form work

Implemented caching on 2026-12-20. See [implementation and operations](../docs/features/institutions.md#sign-up-caching).

- [x] Fetch public institution configuration and all four role domains together; cache by institution ID for 30 minutes.
- [x] Resolve role domains locally with default-domain fallback; role switching reuses configuration.
- [x] Reuse institution-owned academic options. Existing catalog ownership was assigned on 2026-12-20; any future unowned options deliberately remain uncached.
- [x] Use bounded shared in-memory caches with request deduplication; reload clears browser memory. Never cache passwords, OTPs, tokens, or authorization decisions.
- [x] Handle request errors, TTL expiration, retries, rapid selection changes, and late responses without caching failures.
- [x] Keep fresh server authorization on signup and OTP verification.
- [x] Add “Refresh institution settings”; clear affected display caches on rejected signup submissions.
- [x] Verify role switching, expiration, institution isolation, request deduplication, refresh, and error recovery.
- [ ] Decide which safe form drafts should survive navigation/role changes and implement draft preservation independently of cached configuration.
- [ ] Add targeted explanation/automatic reconciliation when fresh server validation rejects changed institution configuration. Current behavior clears display caches and shows the existing error; the user can refresh settings and retry.

Server invalidation does not push updates into existing browser memory. Entries expire on their next lookup after 30 minutes or can be refreshed manually.

Update from `roles-and-onboarding.md`: there will be three role domains (students, lecturers and DAPU) and no HOD domain. When phase 5 removes HOD sign-up, the cached configuration drops the HOD domain.
