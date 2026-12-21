# Institution signup caching

Implemented 2026-12-20. Shared utilities live in `src/lib/cache/`, grouped by feature under `institutions/`. The `app/` directory remains responsible for route entry points. Browser helpers, server reads, invalidation, tags, and shared public types have separate modules so both API handlers and signup components can reuse them.

## Request flow

1. The institution dropdown requests pages of 50 from `/api/signup/institutions?page=1`, continuing while `hasMore` is true. Each page has its own server cache entry. The unused public `q` filter is removed; administrator search remains available.
2. Selecting an institution requests `/api/signup/institutions?id=...`. The response contains `id`, `name`, `defaultDomain`, all `roleDomains`, and `academicAvailable`. The optional legacy `role` parameter still returns a resolved `domain` for compatibility.
3. The browser stores that public configuration by institution ID for 30 minutes. Switching roles resolves the domain locally, using the default when no override exists.
4. Academic dropdown choices use `/api/signup/student/options?institutionId=...`. Current institution authorization is checked before reading server-cached choices. Both server and browser cache choices only when all returned academic rows belong to the selected institution. Existing legacy unowned rows remain available but bypass caching (`cacheable: false`). Assigning their ownership remains a separate TODO.
5. Failed requests are not stored. Concurrent reads share a promise; cleanup ignores late responses for an old selection without aborting another consumer's shared request. Refresh/retry clears the affected browser entries. Signup submission and OTP verification continue reading current database state.

The browser cache is bounded to 50 entries per cache and uses module memory, not persistent storage. Reloading clears it; expiration is evaluated on lookup, not by a background timer. It does not store credentials, Google tokens, OTPs, or form drafts. Draft preservation remains pending.

## Server keys and invalidation

Next.js `unstable_cache` keys include the function, its arguments, versioned key parts, and environment/database scope. List pages, institution configuration, and institution-owned academic choices have distinct entries. `revalidate: false` means no scheduled expiry; infrastructure can still evict cached data. HTTP responses remain `no-store`, independently of the Data Cache.

Successful administrator approval/update commits expire all institution-list pages (a change can move page boundaries) and that institution's configuration/academic entries. `revalidateTag(tag, { expire: 0 })` immediately expires matching entries. It does not need to physically erase the whole cache: the next matching read queries the database and stores a fresh result. Other institutions' configuration entries and unrelated caches remain valid. Webhook/manual recovery expires all signup entries using shared tags.

Server invalidation does not clear another browser's in-memory entries. Those expire after 30 minutes on lookup or through “Refresh institution settings”. Fresh server validation still rejects revoked or incompatible signup details. A rejected signup clears the browser display cache; targeted automatic reconciliation is still a TODO.

## Direct database changes: deployment setup

Application administrator approval/update already invalidates after commit, without a webhook secret. Direct Supabase SQL/dashboard changes require webhooks; these external settings have not been configured by this implementation.

1. Set a long random `SIGNUP_CACHE_WEBHOOK_SECRET` in the deployed application's server environment. Only a placeholder was added to `.env.example`; existing environment files were not modified.
2. In the core Supabase project, configure Database Webhooks for INSERT, UPDATE, DELETE on `public.Institution` and `public.InstitutionRoleDomain`.
3. In the academic project, configure the same events on `public.AcademicFaculty`, `public.Department`, and `public.Program`.
4. Send POST requests to `https://YOUR_APP/api/webhooks/signup-cache`, with JSON content type and header `x-signup-cache-secret` equal to that server secret. Use the standard Supabase event body containing `schema`, `table`, and `type`.
5. Monitor delivery, arrange retries/reconciliation for failed events, and test updates after deployment. Missing configuration returns 503; missing/wrong secrets return 401; invalid events return 400. Only accepted events invalidate the cache. Preview/deployment protection must permit this authenticated endpoint if used there.

For a missed event, an authenticated current-database administrator can POST `/api/admin/signup-cache` from the application's origin to expire all signup caches. Existing administrator session and same-origin checks apply. No recovery UI button was added. There is no fallback TTL: a missed invalidation can leave server data stale until recovery. Future creation/deletion and academic-management application writes must also invalidate after successful commits. An invalidation error after commit cannot roll back the already committed database change; retry invalidation before repeating the mutation.

## Verification

- 125 regression tests passed, including 17 dedicated cache tests and public-route coverage.
- 10 browser checks passed with intercepted API fixtures: role reuse, refresh, selection races, retry, and existing responsive/transition behavior. No accounts or emails were created.
- Type checking, targeted ESLint, architecture checks, and production build passed.
- Live local production-server checks against the development test database passed: list requests went from 4 recorded database operations to 0 on a cache hit; configuration requests went from 5 to 0. Valid invalidation made the next list/configuration reads execute database operations again. Unauthorized invalidation left entries usable.
- Live academic options returned `cacheable: false` because current rows have incomplete institution ownership. Those requests still incur database latency until the ownership TODO is completed. This implementation does not claim to remove that remaining bottleneck.

The live check only read test data and invalidated local cache entries; it did not change account or institution records.

## Follow-up: catalog ownership assigned

Later on 2026-12-20, the 4 existing colleges, 5 departments, and 3 programmes were assigned to Covenant University in the development test academic database. A required `AcademicWorkspace` owner reference was created with `isReady: false`. Earlier live results above describe the state before that assignment. Catalog ownership now meets the academic cache ownership requirement; wider academic provisioning remains incomplete. See the [ownership receipt](../changes/academic-catalog-ownership-2026-12-20.json) and [Supabase webhook TODO](../../todo/supabase-cache-invalidation-webhooks.md).

The follow-up live production-server check passed and returned `cacheable: true` for academic options. List/configuration cache hits and authenticated invalidation were also reverified. No users or emails were created.
