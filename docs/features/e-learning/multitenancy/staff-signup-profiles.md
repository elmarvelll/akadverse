# Lecturer profiles after email verification

Password, Google and Microsoft sign-up all use this workflow. Google and Microsoft accounts can sign up without a password hash. See [role-aware Google signup](google-signup-roles.md).

Lecturers are the only staff who sign up. `verifyStaffSignup()` checks the emailed code and returns the details the university's staff list has; nothing is created. `completeStaffSignup()` then creates, in this order:

1. the Core account (role `faculty`) and its membership, `APPROVED` because the institution admin put the person on the list;
2. the `FacultyProfile`, with the staff ID and department from the list, and the link from the `StaffRecord` to the account.

The school, its lecturer email domain and the list are checked again at each step. This happens whether or not the school has E-Learning switched on; the switch decides only whether E-Learning opens.

`HodProfile` and `DapuProfile` are never made at sign-up. DAPU appoints HODs, and the institution admin chooses DAPU.

The two databases cannot be committed in one transaction. On failure, the attempt's own lecturer profile and list link are removed first, then its Core user (whose membership cascades), and the sign-up is released for a retry. If that cleanup cannot finish, the sign-up stays claimed and the API returns a support-required 503 rather than allowing an unsafe retry.
