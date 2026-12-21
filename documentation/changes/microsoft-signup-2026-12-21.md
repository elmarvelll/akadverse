# Microsoft OAuth signup — implementation review

Implemented Microsoft signup for student, faculty, HOD and DAPU using the existing Google institution/role/OTP workflow. Existing accounts sign in using the verified token email. New users receive a provider-specific signup token, select their institution and role, pass fresh domain checks and complete OTP. Staff approval and administrator-grant rules remain unchanged.

[Complete code diff](microsoft-signup-2026-12-21.diff) · [Entra setup and behavior](../features/e-learning/multitenancy/microsoft-signup-roles.md)

## Verification

- 82 regression tests passed.
- 8 browser fixture checks passed, including all four roles and post-OTP Microsoft sign-in.
- TypeScript, targeted ESLint, architecture checks and production build passed.
- Public tenant OIDC discovery returned 200; local provider discovery advertises `azure-ad`.
- Interactive Microsoft authorization, client-secret acceptance, optional-claim release and real delivered OTP remain external/manual checks.
- No database migrations, real signup emails or account writes were performed.

## Environment setup

The three supplied Microsoft credentials were saved only to the ignored `.env.development.local`. Secrets are excluded from this diff/report. `.env` and Vercel/Entra settings were not changed. Microsoft optional `email` and `xms_edov` ID-token claims and Web callback URIs must be configured in Entra.

## Changed source/documentation files (23)

- [.env.example](../../.env.example)
- [dev/tests/auth/microsoft-role-signup.test.ts](../../dev/tests/auth/microsoft-role-signup.test.ts)
- [dev/tests/auth/staff-profile-signup.test.ts](../../dev/tests/auth/staff-profile-signup.test.ts)
- [dev/tests/regression/microsoft-role-signup-ui.test.tsx](../../dev/tests/regression/microsoft-role-signup-ui.test.tsx)
- [documentation/features/authentication.md](../../documentation/features/authentication.md)
- [documentation/features/e-learning/multitenancy/microsoft-signup-roles.md](../../documentation/features/e-learning/multitenancy/microsoft-signup-roles.md)
- [prisma/schema.prisma](../../prisma/schema.prisma)
- [src/app/api/signup/microsoft-context/route.ts](../../src/app/api/signup/microsoft-context/route.ts)
- [src/auth.ts](../../src/auth.ts)
- [src/features/auth/shared/auth-error-message.ts](../../src/features/auth/shared/auth-error-message.ts)
- [src/features/auth/signup/StaffSignup.tsx](../../src/features/auth/signup/StaffSignup.tsx)
- [src/features/auth/signup/StudentSignup.tsx](../../src/features/auth/signup/StudentSignup.tsx)
- [src/features/auth/signup/oauth-signup.ts](../../src/features/auth/signup/oauth-signup.ts)
- [src/features/auth/signup/views/PageView.tsx](../../src/features/auth/signup/views/PageView.tsx)
- [src/lib/oauth-provider-policy.ts](../../src/lib/oauth-provider-policy.ts)
- [src/services/auth/microsoft-signup/microsoft-identity.ts](../../src/services/auth/microsoft-signup/microsoft-identity.ts)
- [src/services/auth/microsoft-signup/microsoft-signup-token.ts](../../src/services/auth/microsoft-signup/microsoft-signup-token.ts)
- [src/services/auth/oauth-signup/read-signup-identity.ts](../../src/services/auth/oauth-signup/read-signup-identity.ts)
- [src/services/auth/signup-otp/issue-signup-otp.ts](../../src/services/auth/signup-otp/issue-signup-otp.ts)
- [src/services/auth/staff-signup/start-staff-signup.ts](../../src/services/auth/staff-signup/start-staff-signup.ts)
- [src/services/auth/staff-signup/verify-staff-signup.ts](../../src/services/auth/staff-signup/verify-staff-signup.ts)
- [src/services/auth/student-signup/start-student-signup.ts](../../src/services/auth/student-signup/start-student-signup.ts)
- [src/services/auth/student-signup/verify-student-signup.ts](../../src/services/auth/student-signup/verify-student-signup.ts)

The patch compares files against their working-tree state before this task, preserving earlier uncommitted work. Generated Prisma artifacts and these additional review artifacts are excluded. The ignored development environment file was also updated; its values are intentionally excluded.
