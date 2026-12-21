# TODO: Configure Supabase cache-invalidation webhooks

The application endpoint exists. External Supabase/deployment configuration is still pending.

- [ ] Set `SIGNUP_CACHE_WEBHOOK_SECRET` in the deployed application's server environment.
- [ ] Configure core project `jxylrcunsmulbymgcblv` Database Webhooks for INSERT, UPDATE, DELETE on `public.Institution` and `public.InstitutionRoleDomain`.
- [ ] Configure academic project `yjtblojsawyrvulbpgma` Database Webhooks for the same events on `public.AcademicFaculty`, `public.Department`, and `public.Program`.
- [ ] Send POST events to `https://YOUR_APP/api/webhooks/signup-cache`, with JSON content type and header `x-signup-cache-secret` matching the server secret.
- [ ] Ensure deployment protection permits authenticated webhook deliveries to this endpoint.
- [ ] Verify a direct Supabase edit invalidates cached list/configuration/academic data and the next request reloads it.
- [ ] Verify incorrect secrets are rejected; monitor delivery and arrange retries/manual recovery for failures.
- [ ] Configure each deployment/database environment separately; repeat for production when deploying there.

In-app administrator approval/update already invalidates after commit. There is no fallback server TTL; a missed webhook requires retry or authenticated POST `/api/admin/signup-cache` from the application origin. Server invalidation does not push-clear a browser's 30-minute memory cache.

[Full setup instructions](../documentation/architecture/signup-caching.md#direct-database-changes-deployment-setup).
