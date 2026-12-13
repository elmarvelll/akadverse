# System: Authentication & Account-Type Domains

## Purpose

One AkadVerse-wide login (NextAuth — `src/lib/auth.ts`) serves both Marketplace and E-Learning. This doc covers **sign-up**: the institutional-email rule, the emailed OTP that **every account type** (Student, Faculty, HOD, DAPU) must enter before its account exists, and how a new student is created across the two databases. **Login is a normal email + password form that accepts any email** — it has no role or domain selector.

## Actors

Everyone signs in through `/login`. Sign-up is at `/signup`.

## Email rule (sign-up only)

Akadverse serves many universities, so **no university's domain is built in** (until 2026-12 the Role field fixed one university's domain; that superseded §8 of the spec). `/signup` has one ordinary email field for the whole address and a separate **Role** dropdown: Student, Faculty, HOD, DAPU (VC and Dean are not selectable — no functionality yet).

`services/auth/signup-email.ts` (`requireSignupEmail`) is applied to every account type, typed or from Google, when the code is issued **and** again when the account is created:

| Rule | Why |
|---|---|
| Must be a valid address | One `@`, dotted domain, no spaces or control characters. |
| Must not be a personal mailbox (Gmail, Yahoo, Outlook… — `src/lib/account-domains.ts`) | Anyone can open one. |
| The platform admin's local part only at that person's existing addresses | `isAdminEmail` matches the local part at **any** domain, so without this a stranger could sign up as an administrator. |

**What it does not prove:** that someone is enrolled at a particular university. There is no university/tenant record in either database yet, so there is nothing to check a domain against, and everyone who signs up picks from the same Colleges and Departments. Per-university domains belong on that record once it exists.

## Email verification (OTP) — every account type

Every sign-up verifies ownership of the exact address being signed up, through one shared mechanism, `services/auth/signup-otp/`:

| File | Role |
|---|---|
| `issue-signup-otp.ts` | After the caller validated the details: resend cooldown, site-wide circuit breaker, store a `PendingSignup` (hashed code + details), email the code to that address. |
| `claim-signup-otp.ts` | Expiry, attempt limit, constant-time check, atomic one-time claim (with `release()` for a failed account write). |
| `resend-signup-otp.ts` | A fresh code to the pending sign-up's own email. |
| `otp.ts`, `config.ts`, `send-otp-email.ts` | HMAC hashing, tunables, the (role-neutral) email. |

| Account type | API | Services |
|---|---|---|
| Student | `/api/signup/student/{start,verify,resend}` | `services/auth/student-signup/` |
| Faculty, HOD, DAPU | `/api/signup/staff/{start,verify,resend}` | `services/auth/staff-signup/` |

UI: `src/app/signup/StudentSignup.tsx` and `StaffSignup.tsx`, both ending in the shared `SignupOtpStep.tsx`. **`/api/register` is retired** (410): until 2026-10-05 it created Faculty/HOD/DAPU accounts with no email verification. VC and Dean can't sign up (not selectable, refused by the staff flow).

## Forgot password

`/forgot-password` → `/api/password-reset/{start,resend,complete}` (public in `src/proxy.ts`) → `services/auth/password-reset/`. It uses the sign-up code system above (same generator, hashing, 5-minute expiry, 5 tries, 60-second cooldown, email provider), with these differences:

- **Table:** `PasswordReset` (Main DB, migration `20261213120000_password_reset`): one row per email, deleted on success and after 24 h.
- **No account lookup by strangers:** an email with no account gets the same answers, cooldown and "tries left" as one with an account. It gets a row with a hash no code can match, and no email. The email is sent after the response (`after()`), so response time doesn't give it away either.
- **Tries are counted before the code is checked**, in one conditional write, so simultaneous guesses can't pass the limit. At most 10 codes per email per day, because each new code resets the tries.
- **Separate from sign-up codes:** the hash is bound to `password-reset:<email>`, so neither kind of code works for the other.
- **Google accounts** (no password) get their first password this way; Google sign-in keeps working.
- **Existing sessions stay signed in:** sessions are JWTs that the server can't revoke, so a reset doesn't sign other devices out.

Tests: `tests/auth/password-reset.test.ts`.

## Student sign-up (Main DB `User` + E-Learning `StudentProfile`)

Services: `services/auth/student-signup/`. API: `/api/signup/student/{options,start,verify,resend,google-context}` (public in `src/proxy.ts`).

```text
Sign up → Role: Student (Faculty/HOD instead pick only College + Department) → institutional email → College / Department / Programme / Level (dropdowns from the
E-Learning DB) → first/last name, matric number, password → "Send verification code"
   start:   validate everything server-side → store a PendingSignup (hashed OTP, bcrypt password hash) → email the 6-digit code
   verify:  check the code → create the Main User → create the E-Learning StudentProfile (StudentProfile.userId === User.id)
            → the browser signs in normally (credentials) → student home
```

- **Dropdown data** comes from `services/e-learning/student/signup-academics.ts`. During the testing phase it is restricted to one dataset by **codes** (never IDs): College `CoE`, Department `EIENG` (Electrical and Information Engineering), Programme `EEE` (Electrical and Electronics Engineering), Level 300. Widen `SIGNUP_SCOPE` there to open more. Every id from the browser is re-validated against the database, including College → Department → Programme.
- **StudentProfile fields**: `userId`, `departmentId`, `programmeId`, `level`, `matricNumber`, `admissionSessionId`. College isn't stored (it follows from the department). `admissionSessionId` is required by the schema; the only session that exists is the current one (the manually-created student uses it too), so that is recorded.
- **Matric number**: optional in the schema and no format is defined, so no format is invented — it is required at sign-up, upper-cased, must be non-empty, ≤ 30 characters of `A-Z 0-9 / . _ -`, and unique.
- **OTP**: 6 digits, `crypto.randomInt`; only an HMAC-SHA256 hash (bound to the email, keyed with `NEXTAUTH_SECRET`) is stored; 5-minute expiry; 5 wrong attempts per code; 60-second resend cooldown; a new code invalidates the old one; one-time use (claimed atomically); the code is emailed in the **body only** (never the subject — `sendEmail()` logs subjects) and never returned by an API. Email goes through the existing Resend wrapper.
- **`PendingSignup`** (Main DB) is the one table added for this: the flow is "verify OTP, then create the User", so before verification there is no `User` row for the OTP to live on, and a stateless token can't enforce attempts/cooldown/single use. Rows are deleted on success and after 24 h.
- **Two-database safety**: everything is validated before the first write; the User is created first with a pre-generated id, then the StudentProfile; if the profile write fails, the User created in that call is deleted and the OTP is released so the student can retry; an existing account with no profile ("link" mode) only gets a profile attached (no second User, password untouched); an existing account with a non-student role, or a student who is already registered, is refused.
- **Faculty and HOD sign-up** also asks for a **College** and a **Department** (dropdowns from the E-Learning DB, same testing-phase scope); DAPU is university-wide and asks for neither. They are required and re-validated on the server (`resolveDepartmentSelection`: the department must belong to the college and be in scope). **Choosing them grants nothing**: the role is never set by the form (still the database / the dev-only exception), and a profile is created (`services/auth/staff-signup/create-staff-profile.ts`) only for an account whose role really is faculty/hod, in the chosen department. A HOD profile is unique per department and approvals are routed to "the HOD of a department", so it is never created when the department already has one — the sign-up is refused up front instead. Consequence to be aware of: for an ordinary sign-up the chosen department is validated but not stored, because there is no approval step or table for a pending staff affiliation yet.
- **Faculty / HOD / DAPU sign-up** (`start-staff-signup.ts` → OTP → `verify-staff-signup.ts`): the email is re-checked; Faculty/HOD's College → Department is re-validated; an existing email is refused before any email is sent. On a correct code the User is created with the schema's **default role** (choosing Faculty/HOD/DAPU never grants it — `staff-role.ts`), except the dev-test exception below, which also gets its Faculty/HOD profile in the chosen department.

## Google

"Continue with Google" is on both pages. Google **alone grants nothing** (`src/lib/auth.ts` `signIn` callback):

- An **existing** account signs in normally — no OTP again.
- A **new** Google user must have a verified institutional address (otherwise refused: Gmail and other personal mailboxes can't become students). They are **not auto-created**: they are sent to `/signup?google=<token>` — a short-lived token signed by the server with the identity Google verified — where the email is locked, they give their academic details, receive the OTP, and only then is the account created. Afterwards they continue through Google to get a session.

## Login

`src/app/login/page.tsx`: a normal `type="email"` field + password (+ Google). Any email address works; it is trimmed and lower-cased (login and `authorize`) so letter case doesn't matter. Role/authorization always come from the account in the database, never from anything typed on this page.

## Verified

`scripts/verify-student-signup.ts` (service level, both real databases: domain rules, academic validation, OTP send/wrong/attempts/expiry/cooldown/resend/reuse, User + StudentProfile linking, duplicates, link mode, two-database rollback, Google callback, `/api/register` retired; Faculty/HOD/DAPU: OTP sent to the exact address, wrong/resend/reuse, account only after the code, no role granted, dev-test exception) and `scripts/verify-signup-browser.ts` (real Chrome at phone/tablet/desktop in dark and light: Role field and fixed domain, dropdowns, readable contrast, no overflow, full sign-up flow through the UI, plain login). Not verified: real email delivery (tests replace the sender / disable Resend) and the live Google OAuth round-trip (no browser Google account) — the callback logic is unit-tested, the redirect itself is not.

## The dev-test exception (§7)

`services/auth/staff-signup/staff-role.ts`'s `DEV_TEST_LOCAL_PART = "marvelousifezue31"` (moved from the retired `/api/register`). If, and only if, **both**:

1. `process.env.NODE_ENV !== "production"`, **and**
2. the new account's email local part is exactly `marvelousifezue31`,

...then the role assigned at creation is taken from the domain actually used (`DEV_TEST_DOMAINS`) instead of defaulting to `student`. This lets that one account sign up under each domain — `marvelousifezue31@stu.cu.edu.ng`, `@faculty.cu.edu.ng`, `@HODEIE.cu.stu.ng`, `@DAPU.cu.edu.ng` — and get **real, separately-stored** accounts with real roles, rather than one account pretending to be six roles via a runtime switch. In production this whole branch is dead code — `NODE_ENV=production` alone makes it unreachable regardless of local part.

## Follow-up needed for each new dev-test role account

Creating the Core `User` row (via signup) is not enough — the corresponding E-Learning profile (`StudentProfile`/`FacultyProfile`/`HodProfile`/`DapuProfile`) still has to exist before that account's pages work (`requireStudentProfile` etc. in `services/e-learning/shared/auth.ts` throw `403` otherwise — this is the authorization system working correctly, not a bug). `npm run db:elearning:seed` (`scripts/elearning-seed.ts`) links these automatically for the four `marvelousifezue31@*` accounts if they already exist by email; re-run it after creating a new one.
