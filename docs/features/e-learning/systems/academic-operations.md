# DAPU academic operations

The four operational destinations are Calendar & Timeline, Applications & Requests, Timetables, and Announcements. Notifications use the existing Core ELEARNING inbox; there is no additional operational notification tab.

## Academic calendar

`AcademicCalendar` belongs to an institution, session and semester. Existing session-wide records retain their null semester as history. New calendar and timetable changes require the current active session and exactly one active semester, with valid configured dates. Historical periods are read-only; uploads never activate a period or change its dates.

The calendar import accepts the canonical nine-column `Calendar` worksheet plus optional `Metadata`, traditional four-column calendars, and the existing row-list CSV alternative. The server bounds ZIP expansion and cells, rejects formulas/external references, resolves explicit institutional audiences, validates inclusive date-only ranges and shows source-coordinate errors. Missing metadata or legacy school-wide audience requires explicit confirmation. Operational keys produce separate optional window proposals; informational publication alone never opens registration or applications.

`/api/e-learning/dapu/imports` supplies templates, preview, confirmation and publication. Preview performs no writes. Its signed 15-minute token binds actor, tenant, active semester, file, proposal, curriculum revision and current artifact revision. Confirmation rechecks these under the institution period lock, writes an idempotent draft atomically, and preserves audit snapshots. Publication is a separate capability-checked action. Readers keep the last published snapshot while a replacement draft is edited.

All-day event dates are stored as date-only values represented at UTC midnight and displayed without conversion. Imported operation deadlines use the institution IANA timezone and the local midnight after the inclusive closing date. Timed manual controls explicitly use UTC.

Official PDFs use private storage and unique institution/session/semester paths. The server verifies stored size, PDF signature and serving content type. Published and historical references remain available; uploads do not extract or invent events.

## Operational timelines

The existing `AcademicTimeFrame` remains the source of registration deadlines. One activity/session/semester configuration prevents overlapping or ambiguous windows. Additional fields store a name, description, explicit state, role audience and notification checkpoint. Effective status combines UTC timestamps, overrides and the parent period. Expired and inactive periods are closed without relying on cron updates.

The UI exposes currently integrated activities: registration submission, registration approval, add/drop and result submission. Existing enum values for unsupported activities remain extension points, without fabricated working application forms. Institution-wide academic scope is the current default; audience can restrict an integrated window to the applicable student, faculty/adviser or HOD role. Different programme/department/level-specific concurrent deadlines are not implemented: those require a scope-aware replacement for the legacy one-window unique key and matching rules.

Administrative actions within the active semester include saving drafts, editing upcoming windows, scheduling, extending, suspending, closing early, reopening and cancellation. All changes require a reason and optimistic version check. Extensions retain the timeline state; extending an expired window keeps it closed until explicitly reopened. Cancelled windows cannot reopen. History records administrator, timestamp, previous configuration and new configuration, including period-driven closure. Session/semester/activity/effective-status history filters and bounded pagination are provided.

Registration submission, add/drop and approval enforce availability on the server. Registration approvals have a separate `COURSE_REGISTRATION_APPROVAL` window; submission closure does not reject existing applications. The SQL registration trigger serializes status changes with period/timeline changes and rejects closed or wrong-audience windows. Existing academic eligibility, ownership, adviser assignment and HOD authority still apply.

Result submission uses its existing deadline check and an additional database guard. The existing HOD-returned-sheet deadline exception remains valid only in an active period. Completed period results cannot be modified.

## Applications and timetables

Applications & Requests monitors existing course registrations with courses, student identity, adviser/HOD decisions, notes and recorded statuses. DAPU is not inserted into the approval chain. Current lists require a current semester; history preserves unresolved statuses. Resubmissions capture rejected courses, notes, decisions and actor identifiers before clearing the current record. Students can read that history even when no semester is active. Unsupported academic application types have no misleading submission/decision controls.

Timetables accept institutional venue-grid Excel workbooks with weekday sheets, Building/Venue columns and variable nonoverlapping time intervals. Adjacent identical repeated cells and horizontal merges coalesce; ambiguous parallel groups require explicit mapping. Course resolution uses active-semester assigned curriculum allocations. Unknown venues require explicit primary-DAPU approval. No courses, programmes or staff are invented.

`TimetableVersion` groups existing `TimetableEntry` records, `AcademicVenue` normalizes physical rooms, and `TimetableAudience` links each meeting to its explicit `CurriculumCourse` allocations. Existing models and historical entries remain. Draft versions are reviewed before atomic publication; one published version per institution/semester/kind is enforced by a partial unique index. Replacement archives prior versions and retains entries and audits. Venue, compulsory cohort and assigned lecturer clashes block publication; elective overlaps are warnings. Back-to-back half-open intervals are valid.

DAPU can inspect weekly, venue and list views, filter audience and meetings, and open saved versions. Published shared views restrict HODs to their departments/programmes, faculty to assigned classes and students to approved registration/allocation links, including approved legacy carryovers. Teaching groups have no dedicated model yet, so the importer blocks ambiguity rather than guessing group membership.

## Announcements and shared visibility

DAPU can compose, edit, publish and archive session-wide or semester-specific announcements with a role audience and optional UTC expiry. Published changes create history and shared inbox notifications. Semester-specific published notices archive on completion; session-wide notices remain during that session.

Students, faculty and HODs access `/e-learning/academic-updates` from their sidebar. The shared view displays the published calendar, appropriate notices, current published timetables and session history. Institution identity comes from the authenticated membership, never the request parameters. Future records do not become current merely because they were prepared or published in advance.

## Period lifecycle

`closePeriodOperations` runs inside the central institution academic-period advisory lock and transaction. It closes timelines and archives notices with append-only snapshots. Semester completion clears current/active state and records `completedAt`; duplicate requests are harmless. Session completion closes remaining operational data and retains calendars, schedules, registrations and decisions. Semester deactivation remains a reversible pause, distinct from completion. New semester activation never deletes prepared future data or copies old operations into the new period.

Calendar/preparation/history pages remain accessible without full operational readiness. Actual academic mutations retain backend guards. Legacy timetable/timeframe page routes redirect to the audited editors to prevent maintaining a second unaudited write path.

## Notifications and scheduling

Significant publication and administrative changes use the existing Core notification inbox and verified institutional membership. HOD-only audiences resolve HOD responsibilities rather than notifying every faculty member. Disabled, unverified and unapproved staff are excluded.

`/api/cron/academic-timelines` uses `CRON_SECRET`, reviewed queue access and school-scoped processing. It observes effective opening, deadline-within-24-hours and closing transitions; a checkpoint prevents duplicate observations under concurrent sweeps. The Vercel fallback is daily. Use an authenticated external scheduler for timely reminders. Delivery follows the existing best-effort notification semantics, not an exactly-once cross-database outbox guarantee. Timeline transitions never create announcement records automatically.

## Migration and rollout

Apply `prisma/elearning/patches/20261228_academic_operations.sql` only after `20261228_academic_administration.sql`, with the intended environment explicitly loaded, a fresh backup, and the normal rollout review. The matching Prisma migration is for an established migration baseline; do not use `migrate deploy` against an unbaselined populated database. Do not reset or force-push a shared database.

The patch adds three owned models (`AcademicCalendar`, `AcademicAnnouncement`, `AcademicOperationChange`), semester completion, timeline metadata and timetable type/examination date. It adds tenant-qualified foreign keys, append-only audit protection, completed-period checks, calendar event scope validation, and registration/result enforcement. Enum addition commits separately before its use; the main schema/integrity changes run transactionally. Existing records are preserved and no curriculum assignments are guessed.

Regenerate Prisma and restart the application after migration. Configure a registration-approval timeline separately from the submission timeline. Existing locked legacy sessions needing curriculum assignments still require an approved data transition; this implementation does not weaken that lock.

## DAPU administration

Administration contains Configuration Panel and Teams. Programme duration settings now live in Configuration Panel, with institution-scoped name search and ten-row server pagination. Existing dependency and locked-session checks remain. Institutional minimum/maximum credit limits intersect with programme limits for new registration submissions; saved registrations are preserved. The attendance threshold remains configured, but there is no attendance-record workflow to enforce it yet. Timezone/weekend defaults and the established user theme preference are available here without an active semester.

Teams grants approved existing faculty/HOD identities View-only or Operator access, with separately selected operational publication. Delegates never receive semester/configuration/Teams management capabilities. Their actual role and account remain unchanged. Proxy, request context, services and notification streams recheck current membership; returning to the actual-role workspace clears delegated API selection. Core delegation changes and actor audits share a transaction. New staff accounts remain Institution Admin's responsibility.

The retired DAPU operational course-structure interface is in `archived/dapu-operational-course-structures/source`; old routes redirect to Curriculum Management. Shared historical curriculum/offering/registration/material relationships remain active and are not removed.

The additional E-Learning migration is `prisma/elearning/patches/20261229_dapu_imports.sql` (also mirrored in its migration directory); Core requires `20261229030000_dapu_delegation`. Apply against an explicitly selected environment using the normal migration baseline. The additive E-Learning patch is repeatable and preserves historical records. Synthetic fixture imports are rejected in production.
