# TODO: Institution administrator assignment and staff approval

Introduce institution-level administrator authority to review staff requests and assign HOD and DAPU roles within the administrator's own institution.

- [ ] Define how platform administrators appoint and revoke institution administrators. Keep institution-level authority separate from the platform-wide `isAdmin` flag. Decide whether to model this authority as an institution membership permission/responsibility rather than adding a fifth academic role.
- [ ] Add an explicit staff approval status and review history, including requested role, reviewer, institution, decision, and timestamps.
- [ ] Replace the current placeholder behavior that creates staff applicants as students. Pending applicants must not gain student-only access merely because staff approval is unfinished.
- [ ] Let authorized institution administrators review verified staff requests and assign or revoke HOD and DAPU roles for members of their own institution only.
- [ ] Validate verified membership, institution status, and required academic setup. HOD assignment must identify the correct department and enforce the existing one-HOD-per-department rule.
- [ ] Keep the Core user role, membership role/approval, and required E-Learning profiles consistent. Account for the separate databases and recover safely if a profile update fails.
- [ ] Add an institution-scoped review screen and protected server endpoints. Check current administrator authority on every mutation; hiding buttons is insufficient.
- [ ] Notify applicants of approval or rejection and update the signup wording so it accurately describes the implemented process.
- [ ] Refresh or reject stale sessions after role or permission changes; revoked authority must not remain usable through old tokens.
- [ ] Test cross-institution assignment attempts, unauthorized/self-escalation attempts, concurrent HOD assignments, rejection/revocation, and recovery from partial failures.

Implementation is deferred. Faculty approval policy remains a separate decision; this task explicitly covers institution administrators assigning HOD and DAPU roles.

Current signup now creates requested Faculty/HOD/DAPU profiles after OTP verification when E-Learning is enabled, without granting staff roles. Approval must reuse those profiles and handle the fact that a pending HOD profile already occupies the department's unique HOD slot.
