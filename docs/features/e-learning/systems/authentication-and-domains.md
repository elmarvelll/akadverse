# System: Authentication & Account-Type Domains

> Historical single-institution behavior below has been superseded by the
> [institution foundation](../multitenancy/README.md). Signup now requires an
> approved institution and resolves role domains from the database. Staff signup
> no longer promotes the development email account. Existing credentials remain
> valid; academic access requires a reviewed verified membership.

Signup reads the institution's current role domains from the database on each selection or settings refresh, without retaining the configuration in the server or browser cache. Covenant University's faculty signup domain is `covenantuniversity.edu.ng`; existing account email addresses remain unchanged. The domain examples below describe the historical configuration.

## Purpose

One AkadVerse-wide login (NextAuth — `src/auth.ts`) serves both Marketplace and E-Learning. This doc covers **sign-up**: the Role field that fixes the email domain, the emailed OTP that **every account type** (Student, Faculty, HOD, DAPU) must enter before its account exists, and how a new student is created across the two databases. **Login is a normal email + password form that accepts any email** — it has no role or domain selector.

## Actors

Everyone signs in through `/login`. Sign-up is at `/signup`.

## Role → email domain (sign-up only)

`src/features/auth/signup/views/PageView.tsx` has a **Role** dropdown (its own field) offering Student, Faculty, HOD and DAPU (VC and Dean are not selectable — no functionality yet). The role fixes the domain shown right beside the email input (plain non-editable text), and the complete address is displayed under the field. `src/lib/account-domains.ts` — `ACCOUNT_TYPES`:

| Role | Domain |
|---|---|
| Student | `stu.cu.edu.ng` |
| Faculty | `faculty.cu.edu.ng` |
| HOD | `HODEIE.cu.stu.ng` |
| DAPU | `DAPU.cu.edu.ng` |

The HOD domain is intentionally inconsistent with the others (`.cu.stu.ng` vs `.cu.edu.ng`) — exactly what §8 specifies; do not "fix" it. Domains are stored/compared lower-case. The **server never trusts the browser's display**: `buildEmail` rebuilds the address from the local part + role and `isEmailForRole` re-checks the domain (and that the local part contains no `@`/spaces, so a domain can't be smuggled in).

## Email verification (OTP) — every account type

Every sign-up verifies ownership of the exact address being signed up, through one shared mechanism, `src/services/auth/signup-otp/`:

| File | Role |
|---|---|
| `issue-signup-otp.ts` | After the caller validated the details: resend cooldown, site-wide circuit breaker, store a `PendingSignup` (hashed code + details), email the code to that address. |
| `claim-signup-otp.ts` | Expiry, attempt limit, constant-time check, atomic one-time claim (with `release()` for a failed account write). |
| `resend-signup-otp.ts` | A fresh code to the pending sign-up's own email. |
| `otp.ts`, `config.ts`, `send-otp-email.ts` | HMAC hashing, tunables, the (role-neutral) email. |

| Account type | API | Services |
|---|---|---|
| Student | `/api/signup/student/{start,verify,complete,resend}` | `src/services/auth/student-signup/` |
| Lecturer | `/api/signup/staff/{start,verify,complete,resend}` | `src/services/auth/staff-signup/` |

UI: `src/features/auth/signup/ListedSignup.tsx` for both, with the shared `SignupOtpStep.tsx`. **`/api/register` is retired** (410): until 2026-10-05 it created Faculty/HOD/DAPU accounts with no email verification. Only students and lecturers sign up. HOD and DAPU are given to a lecturer afterwards, and the server refuses them at sign-up; so are VC and Dean.

## Forgot password

`/forgot-password` → `/api/password-reset/{start,resend,complete}` (public in `src/proxy.ts`) → `src/services/auth/password-reset/`. It uses the sign-up code system above (same generator, hashing, 5-minute expiry, 5 tries, 60-second cooldown, email provider), with these differences:

- **Table:** `PasswordReset` (Main DB, migration `20261213120000_password_reset`): one row per email, deleted on success and after 24 h.
- **No account lookup by strangers:** an email with no account gets the same answers, cooldown and "tries left" as one with an account. It gets a row with a hash no code can match, and no email. The email is sent after the response (`after()`), so response time doesn't give it away either.
- **Tries are counted before the code is checked**, in one conditional write, so simultaneous guesses can't pass the limit. At most 10 codes per email per day, because each new code resets the tries.
- **Separate from sign-up codes:** the hash is bound to `password-reset:<email>`, so neither kind of code works for the other.
- **Google accounts** (no password) get their first password this way; Google sign-in keeps working.
- **Existing sessions stay signed in:** sessions are JWTs that the server can't revoke, so a reset doesn't sign other devices out.

Tests: `src/services/auth/password-reset/__tests__/password-reset.test.ts`.

## Student sign-up (Main DB `User` + E-Learning `StudentProfile`)

Services: `src/services/auth/student-signup/`. API: `/api/signup/student/{options,start,verify,resend,google-context}` (public in `src/proxy.ts`).

```text
Sign up → Role: Student → university → email (the part before the @, or all of it) → "Continue"
   start:    find the email on the university's student list → store a PendingSignup (hashed code) → email the 6-digit code
   verify:   check the code → return the student's details, shown read only, and a one-time token
   complete: token + password → create the Main User → create the E-Learning StudentProfile (StudentProfile.userId === User.id)
             → the browser signs in normally (credentials) → student home
```

- **Who can sign up** is decided by the university's student list (`StudentRecord`), which the institution admin uploads as CSV on their Students page. The school email must be on it, whether or not the school has E-Learning on, and each person on it can be used by one account. The student types only their email and password: names, programme and level come from the list (`src/services/auth/student-signup/student-on-list.ts`; upload: `src/services/institutions/school-admin/student-import.service.ts`).
- **Details show only after the code**: before it, anybody could type a classmate's email. An email that isn't on the list is refused before any code is sent, with a link to write to the school's support email (`Institution.supportEmail`, set in the Configuration Panel; no link while it's empty). The confirm step stays open for 30 minutes after the code.
- **Level** is worked out from the year of admission and the current session: 100 Level in the first year, one more each session, never past the programme's last. A level in the file wins over that (direct entry, for example) and is kept as `levelShift`. It is written to `StudentProfile.level` at sign-up and on each upload. Students who carry over: `todo/carry-over-setup.md`.
- **StudentProfile fields**: `userId`, `departmentId`, `programmeId`, `level`, `matricNumber`, `admissionSessionId`. College isn't stored (it follows from the department). `admissionSessionId` is the session they were admitted in when AkadVerse has it, otherwise the current one.
- **No academic session yet**: students can still sign up, for Productivity and the Marketplace. They get no `StudentProfile`, and E-Learning says the session isn't set up. The profile is made the first time they open E-Learning after DAPU sets the current session (`ensureStudentProfile`).
- **School emails on the list**: every row uploaded needs one, used once within the school. A new email must be on the school's student domain (lecturers' domain for the staff list). After a domain change, people already on a list or with an account keep the email they have, in uploads, editing and sign-up; they type their whole address at sign-up. Sign-up itself checks only the list. Rows from before the list had emails keep none, and those students can't sign up, until the next upload.
- **Editing and deleting a student** (`src/services/institutions/school-admin/student-edit.service.ts`): the admin can correct anything except the email of someone who has signed up. Deleting someone who has signed up closes their account (`User.disabledAt`, inactive membership) and keeps their academic records; uploading them again, matched by email or by matric number and name, opens it. Lecturers are the same (`staff-edit.service.ts`), but can't be deleted while they are HOD, DAPU or a level adviser, or move department while HOD or level adviser, and come back by school email only.
- **Matric and registration numbers**: the list needs at least one per student. Upper-cased without spaces, ≤ 30 characters of `A-Z 0-9 / . _ -`, unique within the school.
- **OTP**: 6 digits, `crypto.randomInt`; only an HMAC-SHA256 hash (bound to the email, keyed with `NEXTAUTH_SECRET`) is stored; 5-minute expiry; 5 wrong attempts per code; 60-second resend cooldown; a new code invalidates the old one; one-time use (claimed atomically); the code is emailed in the **body only** (never the subject — `sendEmail()` logs subjects) and never returned by an API. Email goes through the existing Resend wrapper.
- **`PendingSignup`** (Main DB) is the one table added for this: the flow is "verify OTP, then create the User", so before verification there is no `User` row for the OTP to live on, and a stateless token can't enforce attempts/cooldown/single use. Rows are deleted on success and after 24 h.
- **Two-database safety**: everything is validated before the first write; the User is created first with a pre-generated id, then the StudentProfile; if the profile write fails, the User created in that call is deleted and the OTP is released so the student can retry; an existing account with no profile ("link" mode) only gets a profile attached (no second User, password untouched); an existing account with a non-student role, or a student who is already registered, is refused.
- **Lecturer sign-up** (`src/services/auth/staff-signup/`) has the same steps, with the university's staff list (`StaffRecord`, uploaded on the institution admin's Staff page; `lecturer-on-list.ts`): school email → code → name, staff ID and department, read only → password. **Being on the list is the approval**: the institution admin put them there, so the account is `APPROVED` at once. Accounts from before that may still be waiting; uploading a staff list with their school email approves them, or their HOD does (`src/services/institutions/staff-approval/`).
- **DAPU** is a responsibility on a lecturer's account, like HOD: the institution admin gives it and takes it away on the Staff page (`src/services/institutions/school-admin/dapu.service.ts`). The account's role stays `faculty`; a `DapuProfile` makes the session act as `dapu` from the next request (`src/services/e-learning/tenancy/responsibilities.ts`). A school can have several. Nobody is both DAPU and HOD, or DAPU and level adviser. Accounts made when people signed up as DAPU keep working, and become lecturer accounts that keep DAPU when the staff list has their school email.

## Google

"Continue with Google" is on both pages. Google **alone grants nothing** (`src/auth.ts` `signIn` callback):

- An **existing** account signs in normally — no OTP again.
- A **new** Google user must have a verified `@stu.cu.edu.ng` address (otherwise refused: Gmail and other domains can't become students). They are **not auto-created**: they are sent to `/signup?google=<token>` — a short-lived token signed by the server with the identity Google verified — where the email is locked, they give their academic details, receive the OTP, and only then is the account created. Afterwards they continue through Google to get a session.

## Login

`src/features/auth/login/views/PageView.tsx`: a normal `type="email"` field + password (+ Google). Any email address works; it is trimmed and lower-cased (login and `authorize`) so letter case doesn't matter. Role/authorization always come from the account in the database, never from anything typed on this page.

## Verified

`dev/scripts/verify-student-signup.ts` (removed with `dev/` in Dec 2026; in Git history) (service level, both real databases: domain rules, academic validation, OTP send/wrong/attempts/expiry/cooldown/resend/reuse, User + StudentProfile linking, duplicates, link mode, two-database rollback, Google callback, `/api/register` retired; Faculty/HOD/DAPU: OTP sent to the exact address, wrong/resend/reuse, account only after the code, no role granted, dev-test exception) and `dev/scripts/verify-signup-browser.ts` (removed with `dev/` in Dec 2026; in Git history) (real Chrome at phone/tablet/desktop in dark and light: Role field and fixed domain, dropdowns, readable contrast, no overflow, full sign-up flow through the UI, plain login). Not verified: real email delivery (tests replace the sender / disable Resend) and the live Google OAuth round-trip (no browser Google account) — the callback logic is unit-tested, the redirect itself is not.

## Making role accounts for local testing

Sign up as a student or lecturer from a list, or make the Core `User` row directly. Then the corresponding E-Learning profile (`StudentProfile`/`FacultyProfile`/`HodProfile`/`DapuProfile`) still has to exist before that account's pages work (`requireStudentProfile` etc. in `src/services/e-learning/shared/auth.ts` throw `403` otherwise — this is the authorization system working correctly, not a bug). To add a missing profile locally, use Prisma Studio (`npm run db:elearning:studio`).
