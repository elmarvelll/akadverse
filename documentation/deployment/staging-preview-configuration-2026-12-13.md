> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../README.md) and dated audit evidence for current paths and verification.

# Staging Preview configuration — 13 December 2026

## Result

Core staging access is restored. Login, authentication providers and approved institution discovery return HTTP 200. Other integrations remain deliberately restricted below; complete Google login has not been verified.

- Vercel account: `elmarvelll`; scope: `elmarvellls-projects`.
- Existing project: `akadverse` (`prj_cnojHENXxKrneArKESBeQFY5a9wl`). No duplicate project was created.
- Deployment environment: **Preview**, branch **staging**, commit `2634dbfbcd99db13b97e33551a885eb5cf715c03`.
- Deployment: `dpl_789DE28BgRYcbugRJR3iCnknePgk`, **READY**.
- Actual deployment URL: https://akadverse-fe0pp90j0-elmarvellls-projects.vercel.app
- Stable staging URL: https://akadverse-git-staging-elmarvellls-projects.vercel.app
- Production branch remains `main`. Production variables and unrelated Preview variable metadata were compared before/after and remained unchanged.

## Configuration performed

Vercel CLI 59.5.0 was already installed/authenticated. `.vercel/repo.json` links the correct existing project; there is no `.vercel/project.json`. The current local branch is `Multi_tenant`; its source tree is identical to `origin/staging`. The deployment used Vercel's existing staging source, not an upload of the local worktree.

No existing staging-specific variables were present. Default Preview contained only the shared `ADMIN_EMAIL`, which was preserved. The required Production database and Google variables are Sensitive and non-retrievable through the supported export mechanism. The explicitly authorized existing local configuration was used as the fallback. Core and academic database connections were verified with read-only queries; the academic runtime/direct connection identities match. The Google client ID format is valid, but that alone does not validate a Google token exchange.

The approved resolution order was respected: staging-specific, default Preview, compatible retrievable Production, then verified authorized local configuration. A dedicated new random staging NextAuth secret was generated in memory, sent over CLI stdin, and stored as Sensitive on Vercel. The Production authentication secret was not reused or rotated. Database and Google variables are also Sensitive; no server secret was placed in a `NEXT_PUBLIC_` variable.

| Variable name | Source | Target environment | Status |
|---|---|---|---|
| `DATABASE_URL` | authorized local fallback (.env) | Preview / `staging` only | Added — shared live service |
| `DIRECT_URL` | authorized local fallback (.env) | Preview / `staging` only | Added — shared live service |
| `ELEARNING_DATABASE_URL` | authorized local fallback (.env.local) | Preview / `staging` only | Added — shared live service |
| `ELEARNING_DIRECT_URL` | authorized local fallback (.env) | Preview / `staging` only | Added — shared live service |
| `GOOGLE_CLIENT_ID` | authorized local fallback (.env) | Preview / `staging` only | Added — shared live service |
| `GOOGLE_CLIENT_SECRET` | authorized local fallback (.env) | Preview / `staging` only | Added — shared live service |
| `NEXTAUTH_SECRET` | dedicated generated staging secret | Preview / `staging` only | Added — dedicated staging secret |
| `NEXTAUTH_URL` | verified stable staging alias | Preview / `staging` only | Added |
| `APP_BASE_URL` | verified stable staging alias | Preview / `staging` only | Added |
| `ENABLE_DEV_LOGIN` | explicit staging safety configuration | Preview / `staging` only | Added |
| `PAYSTACK_MODE` | explicit staging safety configuration | Preview / `staging` only | Added |
| `AI_INGEST_ENABLED` | explicit staging safety configuration | Preview / `staging` only | Added |
| `AI_V2_ENABLED` | explicit staging safety configuration | Preview / `staging` only | Added |
| `AI_INGEST_PIPELINE_ENABLED` | explicit staging safety configuration | Preview / `staging` only | Added |
| `REVISION_GENERATION_ENABLED` | explicit staging safety configuration | Preview / `staging` only | Added |
| `REVISION_QUESTIONS_ENABLED` | explicit staging safety configuration | Preview / `staging` only | Added |
| `REVISION_WORKSPACE_ENABLED` | explicit staging safety configuration | Preview / `staging` only | Added |
| `REVISION_PIPELINE_ENABLED` | explicit staging safety configuration | Preview / `staging` only | Added |
| `REVISIONS_UI_ENABLED` | explicit staging safety configuration | Preview / `staging` only | Added |
| `MARKETPLACE_VENDOR_BRIEFING_ENABLED` | explicit staging safety configuration | Preview / `staging` only | Added |
| `ADMIN_EMAIL` | Existing shared Preview/Production setting | Existing scopes preserved | Already configured; unchanged |

`NEXTAUTH_URL` and `APP_BASE_URL` point to the verified stable staging alias. This code uses NextAuth v4 with `NEXTAUTH_SECRET`/`NEXTAUTH_URL`; `AUTH_SECRET`, `AUTH_URL` and `AUTH_TRUST_HOST` were not added. Unused aliases such as `DATABASE_PUBLIC_URL`, `NEXT_PUBLIC_APP_URL` and browser-test-only `BASE_URL` were not copied.

The safety configuration disables development login, AI ingestion/v2/revision generation and vendor briefing flags. Paystack mode is set to test, but payment credentials remain absent so test payments cannot create misleading paid records in the shared live database.

## Restricted integrations and shared services

| Variable names / integration | Available source | Target | Status / reason |
|---|---|---|---|
| Four Prisma database variables above | Verified authorized local live connections | Preview / staging | Shared live core and e-learning databases, explicitly authorized. No isolated staging data boundary: authorized testers must avoid creating/changing production records. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Existing authorized local live OAuth client configuration | Preview / staging | Shared Google client; redirect registration and complete login require manual verification. |
| `PAYSTACK_SECRET_KEY`, `PAYSTACK_TEST_SECRET_KEY`, `NEXT_PUBLIC_PAYSTACK_KEY`, `NEXT_PUBLIC_PAYSTACK_LIVE_KEY` | Existing provider configuration | Not copied | Restricted. Even sandbox checkout can change live order/payment records in a shared database. No payment was initiated. |
| `RESEND_API_KEY`, `MARKETPLACE_EMAIL_FROM` | Existing provider configuration | Not copied | Restricted. The existing email service has no recipient sandbox/allowlist and can notify real users. Signup OTP email delivery is unavailable until a safe email testing arrangement is configured. |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Existing provider configuration | Not copied | Restricted. Broad storage mutation/deletion capability is not safe to enable blindly. |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_COURSE_MATERIALS_BUCKET` | Existing provider configuration | Not copied | Restricted. No production storage credentials were shared; material upload/download functionality that requires these remains unavailable. |
| `AI_SERVICE_URL`, `CONCEPT_EXPLAINER_API_URL`, `AI_SERVICE_API_KEY`, `AI_SERVICE_CALLBACK_SECRET`, `AI_WEBHOOK_SECRET`, `GEMINI_API_KEY` | Existing local/Production configuration | Not copied | Restricted. Shared AI execution, webhooks, credit charging and generated learning data require a separate safe test arrangement. |
| `PRODUCTIVITY_AI_SERVICE_URL`, `PRODUCTIVITY_AI_SERVICE_TOKEN`, `PRODUCTIVITY_AI_JWT_KEY_ID`, `PRODUCTIVITY_AI_JWT_PRIVATE_KEY`, `PRODUCTIVITY_AI_JWT_PUBLIC_KEY` | Existing local/Production configuration | Not copied | Restricted. Shared AI execution/signing and production data effects are not enabled. |
| `ASSEMBLYAI_API_KEY`, `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` | Existing local/Production configuration | Not copied | Restricted. Paid/shared speech or classroom operations were not enabled or invoked. |
| `CRON_SECRET`, `DELIVERY_CODE_SECRET` | Existing local/Production configuration | Not copied | Restricted. Production cron credentials and delivery-code signing keys were not shared. Cron routes fail closed without their secret; no cron route was invoked. |

No AI or storage service was newly shared by this operation. Only database connections and the Google OAuth client were shared. No email, payment, notification, registration, institution approval, academic write, backfill or migration was performed. No synthetic users/institutions were created in live databases.

## Deployment and security safeguards

The project has no custom install/build command override. Its `postinstall` and `build` scripts generate Prisma clients; no migration, schema push, seed or backfill is called by those hooks. The completed Vercel build logs confirm the staging branch/commit and generation-only hooks. Redeployment used `vercel redeploy <existing-staging-deployment> --target preview`, not `--prod`; no promotion occurred.

The current staging commit's [Secret Scan passed](https://github.com/elmarvelll/akadverse/actions/runs/49164067010). This does not resolve the older browser-history incident: see [the incident report](../security/gitleaks-incident-2026-12-13.md). No known confirmed-compromised operational credential was selected; unresolved historical browser findings remain subject to owner review. Gitleaks configuration and branch protections were not changed.

Preview authentication protection remains enabled (`all_except_custom_domains`). An unauthenticated request returned a Vercel authentication redirect (302), while owner-authenticated CLI requests could access the protected Preview. Staging remains restricted to authorized Vercel testers; no protection was disabled.

Twenty new variables are scoped specifically to `Preview / staging`. No variable was added to all Preview branches, Production or a paid Custom Environment. No Pro subscription or other paid feature was activated. Existing Production/unrelated Preview variable IDs, assignments, types and timestamps remained unchanged. Local environment files were read only and not modified. Credentials were supplied via stdin, not shell arguments, and never printed.

Automatic approval review rejected a bulk environment pull because it would persist unrelated Production/Preview credentials. That export was not executed or worked around. Configuration continued using only the necessary authorized local fallback values held in memory. No temporary credential export files were created; temporary helper programs contain variable names and logic, not credential values, and were removed after verification.

## Verification

| Check | Result |
|---|---|
| Vercel Preview deployment / production build | READY; compilation, TypeScript and build completed |
| `/login` on deployment URL | HTTP 200; login HTML returned |
| `/api/auth/providers` on deployment and stable URLs | HTTP 200; Credentials and Google; no `NO_SECRET` |
| Google provider callback URL | Points to stable staging callback, not Production |
| `/api/signup/institutions` on deployment and stable URLs | HTTP 200; one approved active institution; no missing `DATABASE_URL` error |
| Prisma initialization | Core and academic read-only connections succeeded |
| Live schema read-only check | Institution and `marketplace.CheckoutFinancialSnapshot` tables exist |
| Error logs for new deployment during verification | Zero error entries observed |
| Core/e-learning `prisma validate` | Both valid |
| Prisma generation / local TypeScript | Passed using `npm run typecheck` |
| Whole-repository lint | Passed: zero errors, 15 existing warnings |
| Safe mocked/policy/security tests | 29 passed; no live database writes or external provider operations |
| Complete Google OAuth flow | Not verified; no user login or Google client changes performed |
| Production database migrations | Not run; none needed for the verified endpoints |

Repository CI remains separately red: its test database lacks `marketplace.CheckoutFinancialSnapshot` and other marketplace setup, although that table exists in the shared live database. See [the existing failed run](https://github.com/elmarvelll/akadverse/actions/runs/49164067021). Lint and type-check stages passed there. This configuration task did not suppress tests or run live migrations to mask that CI setup issue.

## Manual actions

1. Open Google Cloud Console → **Google Auth Platform → Clients** (or **APIs & Services → Credentials**) → the existing Web application OAuth client used by this application.
2. Verify/add this exact **Authorized redirect URI**, preserving all existing Production URIs:

   ```text
   https://akadverse-git-staging-elmarvellls-projects.vercel.app/api/auth/callback/google
   ```

3. This server-side NextAuth flow does not require Google Identity Services JavaScript-origin configuration. If your existing client/setup also uses an origin allowlist, the staging origin is:

   ```text
   https://akadverse-git-staging-elmarvellls-projects.vercel.app
   ```

4. Save the Google client configuration and manually verify Google login with an authorized existing account. If the consent app is in Testing, ensure that account is an allowed test user. Do not remove Production callbacks. Provider discovery alone does not prove redirect registration or client-secret validity.
5. Before OTP, payment, AI, classroom or storage testing, arrange recipient isolation/test sinks, service sandboxes, restricted credentials and preferably separate staging data. These functions are currently restricted, rather than silently enabled against shared Production services.
6. Fix Repository CI's disposable marketplace-schema setup separately. No live database migration is required for the endpoints verified here. Retain Vercel protection; use authorized Vercel access for testers.
7. Continue the independent browser-history incident remediation and owner credential/session review described in its report. No secret rotation or history rewrite was performed here.

References: [Vercel CLI environment variables](https://vercel.com/docs/cli/env), [branch-scoped Preview variables](https://vercel.com/docs/environment-variables), [Vercel redeploy](https://vercel.com/docs/cli/redeploy), [Google redirect URI requirements](https://developers.google.com/identity/openid-connect/reference).
