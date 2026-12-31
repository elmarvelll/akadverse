# AkadVerse academic timetable

Status: To do. This file documents future work; it does not implement timetable features or database changes.

Complete and integrate academic timetable management across DAPU, HOD, faculty and student portals. Review and extend the existing implementation rather than creating a second timetable system. Follow [the E-Learning specification, §§17 and 28](../docs/features/e-learning/spec.md).

## Existing foundation

The E-Learning schema already contains `TimetableEntry` with institution, course, academic session, semester, weekday, start/end times, venue and approval state. Existing DAPU pages support reviewing, approving and sending timetables to HODs under `src/features/e-learning/dapu/timetable/`; timetable services live under `src/services/e-learning/academic-structure/`.

## Future requirements

- [ ] Audit existing timetable pages, services, faculty/student views and permissions; identify missing functionality before introducing new models or routes.
- [ ] Provide a usable DAPU timetable workspace for adding, editing, reviewing and approving entries, then distributing approved schedules to HODs according to the specification.
- [ ] Scope every entry and operation to the correct institution, academic session and semester. Integrate with [institution-managed active sessions](institution-academic-sessions.md) when that work is implemented.
- [ ] Resolve applicable courses, programmes, academic levels and teaching assignments from existing academic records; define how shared courses and multiple teaching groups are scheduled.
- [ ] Validate weekdays, start/end times and venues. Detect conflicting venue, lecturer and applicable student-group schedules before approval; define the rules for legitimate shared sessions.
- [ ] Display approved timetable entries to the appropriate faculty and students based on their teaching assignments and academic scope. Do not expose draft schedules or another institution's records.
- [ ] Preserve historical schedules and approval decisions; define how changes to approved entries are reviewed and communicated.
- [ ] Provide responsive timetable views with useful session, semester, programme and level filters where authorized; use existing interface and Framer Motion conventions.
- [ ] Verify creation, review, approval, distribution, conflict handling, permissions, institutional isolation and faculty/student visibility through meaningful automated tests and UI checks.

Done when authorized academic staff can manage and publish a consistent timetable, and relevant faculty and students can view their approved schedules without access outside their scope.
