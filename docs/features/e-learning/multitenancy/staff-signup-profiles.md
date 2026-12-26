# Academic profiles after staff email verification

Both password and Google staff signup use this workflow. Google staff accounts have no password hash and sign in with Google. See [role-aware Google signup](google-signup-roles.md).

When a staff OTP is accepted and the selected institution has E-Learning enabled, `verifyStaffSignup()` saves the institution membership and creates the requested profile:

| Requested role | E-Learning profile | Fields supplied |
| --- | --- | --- |
| faculty | FacultyProfile | userId, institutionId, departmentId |
| hod | HodProfile | userId, institutionId, departmentId |
| dapu | DapuProfile | userId, institutionId |

Faculty/HOD selections are checked again during verification against current departments, college relationships, institution ownership, and the current signup scope. Unowned or foreign academic departments cannot be used. HOD uniqueness is checked before issuing an OTP and again before creation; the database constraint also handles concurrent creation. A pending HOD profile occupies that department's unique HOD slot even before role approval.

If E-Learning is disabled, signup still saves the Core account and requested membership but creates no academic profile, matching the existing availability behavior.

Profile creation does not grant the requested staff role or any admin role. The current Core account remains `student` while its membership records the requested staff role; academic access still rejects the role mismatch. Replacing that placeholder identity and implementing institution-admin approval remain separate TODOs.

The two databases cannot be committed in one ordinary Prisma transaction. On failure, verification removes only the new attempt's academic profile, then its new Core user (whose membership cascades), and releases the OTP claim for retry. This also attempts cleanup if the academic write committed but its response was lost. If cleanup cannot finish, the OTP stays claimed and the API returns a support-required 503 rather than allowing unsafe duplicate retries. The same email cannot create another account through a repeat verification.

No schema migration or existing-profile backfill is needed. This change applies to future staff signup verifications; it does not create accounts or profiles by itself.

Mocked tests cover all three profiles, disabled institutions, OTP/role mismatch, institution ownership, occupied HOD departments, uniqueness races, failed writes and completion, compensation ordering, and cleanup failure. The standalone database verification runner requires explicitly local databases and an institution ID; it is not run against shared test or production databases.
