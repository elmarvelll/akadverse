# TODO: Daily pending-signup cleanup cron job

Add a daily scheduled job to delete stale `PendingSignup` database records, independently of signup traffic. These are unfinished signup records, not sent email messages or existing user accounts.

- [ ] Add a cron endpoint protected by the application's existing cron authentication.
- [ ] Schedule it daily using the project's deployment scheduler; document the schedule and timezone.
- [ ] Delete only pending signups whose `createdAt` is older than `PENDING_SIGNUP_RETENTION_MS` (currently 24 hours), preserving newer records and existing users.
- [ ] Reuse the retention constant rather than duplicating its value in the job.
- [ ] Once scheduled cleanup is operational, remove the per-request housekeeping deletion from `src/services/auth/signup-otp/issue-signup-otp.ts`. Preserve resend, OTP issuance, and rate-limit behavior, including handling an old pending signup before the next cron run.
- [ ] Keep OTP expiration checks during verification. OTP validity must never depend on when cleanup runs.
- [ ] Log deletion counts and failures without logging email addresses, OTPs, or pending signup contents.
- [ ] Verify retention boundaries, authenticated access, repeat runs, and preservation of active signups and user accounts.

Implementation is deferred; this TODO does not create or schedule a job yet.
