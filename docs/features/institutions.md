# Institutions

A school is on AkadVerse once a platform admin approves it from the university directory. Approval records its email domain, and optionally a different domain per role (for example a student-only `stu.` subdomain). Approval alone doesn't open sign-up: a new school starts in `SETUP`, its admin opens staff sign-up (`STAFF_OPEN`), then student sign-up (`LIVE`). Sign-up only accepts emails on the list that institution uploaded for the chosen role, and confirms them with an emailed code. New emails on a list must be on the institution's domain for that role.

## Where it lives

| What | Where |
|---|---|
| Admin UI | `/super-admin/e-learning`, which renders `src/features/institutions/institution-management/components/InstitutionsPanel.tsx` |
| Server logic | `src/services/institutions` (`directory.ts` browses the directory, `admin.ts` approves and updates) |
| Admin APIs | `/api/admin/institutions/*`, checked with `requireSuperAdmin()` against the database role |
| Public sign-up APIs | `/api/signup/institutions`, `/api/signup/student/*`, `/api/signup/staff/*` |
| Models (Core database) | `Institution`, `InstitutionRoleDomain`, `InstitutionMembership`, `PendingSignup` |
| Tests | `__tests__` folders under `src/services/institutions/`, `src/services/e-learning/tenancy/`, `src/app/api/signup/institutions/` |

The directory comes from the public [university-domains-list](https://github.com/Hipo/university-domains-list) JSON, cached for 24 hours and shown 12 at a time, sorted A–Z.

## Rules

- The Core institution, membership and domain records decide access. A requested role or an email domain on its own grants nothing.
- Academic pages need a fresh, active, verified membership, checked on every request.
- Each institution has an E-Learning switch. When it is off, its members can sign in but see a "not available" message in E-Learning.
- Only students and lecturers sign up, with the school email their university's uploaded list has. Being on the list is the approval. The institution admin then chooses which lecturers are DAPU, and DAPU appoints HODs.
- A school has two email domains: one for students and one for lecturers. HOD and DAPU have none of their own. Changing one never affects people already on a list or with an account.

## Sign-up caching

Sign-up reads institution data on every keystroke-driven choice, so it is cached in two places. Code is in `src/lib/cache/institutions/`.

**Request flow**

1. The institution dropdown loads `/api/signup/institutions?page=1` in pages of 50 while `hasMore` is true. Each page is its own server cache entry.
2. Picking an institution loads `/api/signup/institutions?id=…`: `id`, `name`, `defaultDomain`, all `roleDomains` and `academicAvailable`.
3. The browser keeps that configuration for 30 minutes, so switching roles works out the domain locally.
4. `/api/signup/student/options?institutionId=…` lists a school's colleges, departments and programmes. The sign-up forms no longer use it: people's details come from the uploaded student and staff lists. Its answers are cached only when every returned row belongs to that institution; rows without an owner are returned with `cacheable: false`.
5. Failed requests are never cached. Sign-up submission and code verification always read the database.

The browser cache holds at most 50 entries per cache, in memory only. Reloading clears it. It never stores credentials, Google tokens, codes or form drafts.

**Server cache and invalidation**

Server entries use Next.js `unstable_cache` with `revalidate: false`: they have no expiry and are cleared explicitly. Approving or updating an institution in the admin area expires every list page plus that institution's configuration and academic entries, after the database commit.

Changes made directly in Supabase (SQL editor or dashboard) bypass that, so they need database webhooks:

1. Set a long random `SIGNUP_CACHE_WEBHOOK_SECRET` in the deployed app's server environment.
2. In the Core Supabase project, add Database Webhooks for INSERT, UPDATE and DELETE on `public.Institution` and `public.InstitutionRoleDomain`.
3. In the E-Learning project, add the same on `public.AcademicFaculty`, `public.Department` and `public.Program`.
4. Point them at `POST https://YOUR_APP/api/webhooks/signup-cache` with the header `x-signup-cache-secret` set to the secret.

These webhooks are not configured yet: see `todo/supabase-cache-invalidation-webhooks.md`. If an event is missed, a signed-in admin can `POST /api/admin/signup-cache` from the app's origin to expire all sign-up caches. There is no fallback expiry, so a missed invalidation leaves data stale until then. Another browser's in-memory copy still lasts up to 30 minutes, but the server re-checks everything on submit.
