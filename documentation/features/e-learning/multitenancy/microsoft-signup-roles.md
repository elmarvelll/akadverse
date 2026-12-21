# Microsoft sign-in and role-aware signup

Implemented 2026-12-21. Microsoft and Google use the same institution selection, four academic roles, current-domain checks and emailed OTP workflow. Microsoft identities are validated using Microsoft-specific ID-token claims, not Google's `email_verified` flag.

## Workflow

1. Login and signup offer Microsoft when its credentials are configured. NextAuth uses the existing `azure-ad` provider ID, a fixed tenant, validated ID tokens, and its standard PKCE/state/nonce checks. The unused Graph profile-photo request is skipped.
2. The callback requires `tid` to match the configured tenant, nonempty `sub` and `oid`, a valid `email`, and boolean `xms_edov: true`. Missing/false/string verification claims, wrong tenants, malformed addresses and username-only identities are rejected, including for existing accounts. A typed email or `preferred_username` never substitutes for that proof.
3. If the verified email already exists, normal sign-in proceeds using that database user's existing role and administrator flag. Provider claims do not grant privileges.
4. Otherwise, the server issues a purpose-bound, encrypted 15-minute signup token and redirects to `/signup?microsoft=...`. The token includes the verified address, name, tenant and object ID, with no requested role or administrator grant. Google/Microsoft signup tokens cannot be interchanged.
5. The user chooses an approved, active institution and student/faculty/HOD/DAPU role. The context API checks the address against that role's current override or the institution's default domain. The form shows the verified address as a locked value and requests no password.
6. Signup submission independently validates the token, institution, role domain, duplicate accounts and applicable academic selections before issuing an emailed OTP. The browser cannot supply a replacement email. Simultaneous provider tokens are rejected.
7. OTP verification rechecks current institution/domain policy and creates the normal account/profile records. Students receive the student role. Staff requests retain the existing administrator-review requirement; profile creation does not approve the Core staff role or grant admin access.
8. After OTP succeeds, the browser restarts `azure-ad` sign-in so NextAuth creates the normal session. A signup token itself is not a session.

Microsoft's `xms_edov` describes verified email-domain ownership; it is not a replacement for this app's mailbox OTP. Microsoft documents that ordinary `email` and `preferred_username` claims alone are not proof for authorization. See the [optional-claims reference](https://learn.microsoft.com/en-us/entra/identity-platform/optional-claims-reference) and [ID-token claims reference](https://learn.microsoft.com/en-us/entra/identity-platform/id-token-claims-reference). Academic authorization continues using current Core roles/memberships and the app's access checks.

## Entra app registration setup

Local credentials are in the ignored `.env.development.local`. In a follow-up on 2026-12-21, the three variables were also saved as sensitive settings in the `akadverse` Vercel project: Preview scoped to the `staging` branch, and Production. All six scope entries were verified. Production `.env` was not modified; no deployment was triggered. The server-only variable names are `AZURE_AD_CLIENT_ID`, `AZURE_AD_CLIENT_SECRET`, `AZURE_AD_TENANT_ID`; never prefix them with `NEXT_PUBLIC_`. `NEXTAUTH_SECRET` remains required for application-issued signup tokens and sessions.

1. Use a Web application registration for the university tenant. Supported account type remains single-tenant. Set the tenant GUID rather than `common`, `organizations`, `consumers` or a tenant-domain alias.
2. Add Web redirect URIs for each supported origin:
   - Local: `http://localhost:3000/api/auth/callback/azure-ad` (adjust the port if necessary).
   - Staging/production: `https://YOUR_ORIGIN/api/auth/callback/azure-ad`.
   Keep `NEXTAUTH_URL` aligned with the deployed origin. A successful callback can redirect a new person to signup; the registered Microsoft callback is still the API URI above.
3. Under Token configuration, add the **ID token** optional claims `email` and `xms_edov`. If necessary, merge these entries into the app manifest's existing `optionalClaims.idToken` array, preserving other entries:

```json
{
  "optionalClaims": {
    "idToken": [
      { "name": "email", "source": null, "essential": false, "additionalProperties": [] },
      { "name": "xms_edov", "source": null, "essential": false, "additionalProperties": [] }
    ]
  }
}
```

4. The application requests `openid profile email` and the email-verification ID-token claims. Requesting a claim in code does not configure the app registration or guarantee Microsoft will release it. Accounts whose email/domain Microsoft cannot verify remain rejected.
5. Set the credentials separately in the appropriate Vercel environments and redeploy. Restart local development if environment changes have not reloaded. The requested staging and Production Vercel variables are now saved; Entra registration settings remain unchanged. Environment changes apply to new deployments only.
6. Perform an interactive Microsoft sign-in after setup: check one existing account, a new compatible role, an incompatible role/domain, missing verification, and final OTP completion. Never log full ID/access tokens, client secrets or signup tokens.

There is no database migration: `PendingSignup.authMethod` is already a String and now accepts `microsoft` alongside `google`/`credentials`. Signup tokens, account permissions and authorization decisions are not added to public caches. `/api/signup/microsoft-context` returns only the public email/name context and sets `Cache-Control: no-store`.

## Code ownership

- `src/auth.ts`: provider configuration, verified identity matching and new-user redirect.
- `src/services/auth/microsoft-signup/`: claim policy and purpose-bound signup token.
- `src/services/auth/oauth-signup/read-signup-identity.ts`: shared provider input dispatch; rejects ambiguous or malformed inputs.
- `src/app/api/signup/microsoft-context/route.ts`: fresh institution/role-domain compatibility.
- Existing student/staff signup services: validation, pending auth method and OTP account creation.
- `src/features/auth/signup/oauth-signup.ts`: browser provider labels, API paths and post-OTP provider IDs; both forms reuse their existing workflows.

## Verification

The supplied tenant's public OIDC discovery document returned HTTP 200 with the expected tenant issuer and authorization/token endpoints. This verifies tenant discovery only, not the client secret or tenant-admin optional-claim settings.

Automated tests cover all four compatible roles, all incompatible role-domain combinations, current default/override domains, suspension, token purpose/expiry/tenant isolation, ambiguous inputs, verified-claim rejection, existing-account sign-in, new-user redirects, OTP creation with no password/admin escalation and staff-profile creation with approval preserved. Browser fixtures cover all four roles and the post-OTP `azure-ad` sign-in restart without real accounts, emails or Microsoft authentication.

A real interactive Microsoft authorization and delivered mailbox OTP remain manual checks after Entra setup. Test results do not claim these external actions were performed.

Final checks: 82 regression tests, 8 isolated browser checks, TypeScript, targeted ESLint, architecture checks and the production build passed. The running local `/api/auth/providers` endpoint advertises `azure-ad` alongside credentials and Google. No real signup emails or accounts were created by these checks.

Vercel environment-save receipt: [scope/type verification](../../../changes/microsoft-vercel-environments-2026-12-21.json). No secret values are included.
