# TODO: Review Google authentication for staff

- [x] Verify Google sign-in for existing faculty, HOD, and DAPU accounts using their verified registered email. Existing Google sign-in currently accepts existing accounts regardless of academic role; investigate any staff-specific failures before changing it.
- [x] Extend new-account Google signup to Faculty, HOD, and DAPU, alongside Student.
- [x] Support explicit staff role and institution selection where appropriate, using current institution/domain rules and the staff verification requirements.
- [x] Preserve server-side validation of Google identity and verified email. Google authentication alone must not grant a staff role or administrator permission.
- [x] Verify existing staff login, new staff signup if implemented, wrong-domain rejection, missing accounts, and clear error messages.

Implemented with automated service/callback and role-picker regression coverage. The signup page no longer forces Google identities into the student flow. Staff accounts still require separate role approval. Live Google OAuth testing with real institutional accounts is still a manual verification step.

Update from `roles-and-onboarding.md`: nobody signs up as HOD; the HOD sign-up option is removed in its phase 5, and HOD becomes a responsibility on a lecturer account. Administrator access is the `super_admin` role (phase 1), and admin accounts can't sign in with Google or Microsoft.
