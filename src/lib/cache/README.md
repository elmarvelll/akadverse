# Shared caches

Keep cache utilities outside `app/`, which organizes route entry points. Group feature-specific caches under directories such as `institutions/`.

- `browser-cache.ts`: bounded in-memory TTL cache with in-flight deduplication and invalidation generations.
- `institutions/browser.ts`: public signup configuration and owned academic choices, cached for 30 minutes. Never store credentials, OTPs, Google tokens, or authorization decisions here.
- `institutions/server.ts`: Next Data Cache reads for public institution pages, per-institution configuration, and institution-owned academic options. No timed revalidation.
- `institutions/tags.server.ts`: environment/database-scoped keys and tags. Restart the application after changing database targets.
- `institutions/invalidation.server.ts`: expire matching entries after a successful commit, or from authenticated webhook/manual endpoints.
- `institutions/types.ts`: public response types shared by browser/server modules.

Server-side signup submission, OTP verification, and academic authorization must continue querying current database state. Cached display data never grants permission. An invalidation does not clear another browser's memory; browser entries expire on their next lookup or can be explicitly refreshed.
