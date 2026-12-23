# Authentication implementation

Status: existing credentials, optional Google/Microsoft, student/staff signup and password reset workflows retained. Roles come from Core User and verified institutional membership; signup UI alone does not grant academic scope. Users choose an approved institution and role-specific domain, submit details, verify emailed OTP, then sign in. Existing account behavior remains.

Views are in src/features/auth; server workflows are in src/services/auth; NextAuth configuration is src/auth.ts. use-sign-in-providers controls optional provider buttons. Relevant routes remain /login, /signup and /forgot-password. API paths remain /api/auth/*, /api/signup/*, /api/register and /api/password-reset/*.

Database responsibilities include User, institutional membership, pending signup and password-reset records; academic student/staff profile creation uses the separate academic client. Core and academic writes cannot be one cross-database transaction. Provider/email keys are external prerequisites. Error messages and OTP retry/expiry rules remain in their existing owners. See the `__tests__` folders under `src/services/auth/` and `src/services/institutions/`, and the detailed academic authentication/domain reference. Live Google/Microsoft and delivered-email verification are not claimed by mocked tests.

Microsoft signup now shares the Google role/institution/OTP workflow. It requires a fixed tenant and verified ID-token email claims; username-only profiles are rejected. See [Microsoft setup and role-domain policy](e-learning/multitenancy/microsoft-signup-roles.md).
