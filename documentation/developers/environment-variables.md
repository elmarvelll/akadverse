# Environment variable ownership

This reference records names and consumers, never values. Local environment files were not copied into documentation. Database URLs, signing keys, provider secrets and service-role keys are server-only. NEXT_PUBLIC variables intentionally reach browsers and must never contain secrets.

| Variables | Purpose |
|---|---|
| DATABASE_URL / DIRECT_URL | Core runtime and direct schema-tooling connections |
| ELEARNING_DATABASE_URL / ELEARNING_DIRECT_URL | Academic runtime and direct tooling connections |
| NEXTAUTH_SECRET / NEXTAUTH_URL / APP_BASE_URL | Session signing and application callback/link origins |
| GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET | Optional Google provider |
| AZURE_AD_CLIENT_ID / AZURE_AD_CLIENT_SECRET / AZURE_AD_TENANT_ID | Optional single-tenant Microsoft provider |
| SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY | Private document storage and signed links |
| STORAGE_DRIVER / LOCAL_STORAGE_DIR | Optional local development disk adapter |
| PAYSTACK_MODE / PAYSTACK_TEST_SECRET_KEY / PAYSTACK_SECRET_KEY | Payment transport and mode |
| TEST_DATABASE_URL / TEST_ELEARNING_DATABASE_URL | Explicit isolated local regression targets |

Additional integration flags and environment names are listed with source consumers in [environment inventory](../audits/environment-inventory.md). Requiredness is feature-dependent: missing optional provider credentials disable the provider; missing storage configuration makes file access return 503. See the retained detailed [environment guide](ENVIRONMENT.md). Preview branch variables must be set for the intended branch and deployment; local .env changes do not configure Vercel.
