# Integrate academic results across roles

Status: To do.

Complete and connect the existing results implementation across student, DAPU, HOD, staff and faculty views.
Use the current results workflow and permissions in `docs/features/e-learning/spec.md` and
`todo/roles-and-onboarding.md`; check existing functionality before adding replacements.

- [ ] Review the current results pages, APIs, database records and approval flow; identify missing integrations.
- [ ] Faculty/teaching staff: enter and edit scores for assigned courses, validate scores, submit for review,
      and correct results returned with a reason. Other staff access must follow their existing permissions.
- [ ] HOD: review departmental submissions, approve or return them with a note, and record who decided and when.
- [ ] DAPU: integrate the academic oversight, result summaries and reporting allowed by the existing specification.
- [ ] Student: show only the student's own results that are approved and released for viewing, grouped by
      academic session and semester, with accurate grades, credit units and supported GPA/CGPA calculations.
- [ ] Keep submission, review, correction, approval and publication states consistent across the role views.
- [ ] Enforce institution, department, course assignment and student ownership checks on every read and mutation.
- [ ] Preserve audit history and ensure updates appear in the relevant views and notifications.
- [ ] Verify the complete workflow through the UI: faculty submission, HOD return/correction/approval,
      DAPU oversight, and student visibility. Include unauthorized access and separation between institutions.

Done when the permitted users can complete the results workflow through their portals, see consistent data,
and cannot access or change results outside their responsibilities. This item records future work;
it does not mark results implementation complete.
