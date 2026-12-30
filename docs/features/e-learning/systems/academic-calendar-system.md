# System: Academic Calendar

## Ownership and lifecycle

DAPU manages sessions and semester instances in `/dapu/e-learning/sessions-semesters`. The Institutional Admin defines recurring semester names in `AcademicWorkspace.semesterNames`. A session snapshots those definitions into ordered, initially undated semester instances; historical instance names do not change when the definitions change.

A session is pending when `isCurrent=false` and `completedAt=null`, active when `isCurrent=true`, and completed when `completedAt` is set. `isActive` remains the existing availability flag, not a second lifecycle status. Only one session and one semester can be current in each institution, enforced by partial unique indexes. Activation never automatically switches or deactivates another period.

Session creation accepts structured start/end years and an optional name, defaults to `{startYear}/{endYear} Session`, and atomically generates its semesters. Multiple pending sessions may coexist. Session activation does not require semester dates or complete curriculum assignments, and does not activate a semester. Completion requires the active semester to be manually deactivated. Completed sessions, their semester configuration and their assignments are immutable. Legacy unavailable sessions (`isActive=false` with no completion timestamp) remain read-only and are shown as inactive legacy history rather than assigned a fabricated completion date. Completion does not require every semester to have previously been activated.

## Curriculum assignments

`CurriculumAssignment` has one published institutional curriculum per institution, academic session and level. Programme choices are inside the curriculum's allocations, not assignment dimensions. Levels come from programme durations. Partial progress may be saved, but each selected version must cover the applicable programmes, levels and semester definitions.

Before a semester can activate, every required level must have valid assignments and programme/semester coverage. A semester resolves its parent's assignments; the student course resolver then filters by programme, level and semester slot. Publishing a curriculum never assigns it automatically. Existing registrations and results are retained.

Assignments lock after the first semester activation, including between semesters. This is the documented safety policy for protecting existing registrations, teaching instances and results; transitions require a separate controlled migration. Assigned curriculum publication and academic course definitions are protected against mutation. Programme additions and duration changes are blocked while the current session has activated a semester, because the present structure has no future-effective programme versions; prepare those changes after completion or through an approved transition. Create new versions for future periods.

The existing curriculum schema has no explicit declaration that a programme/level/semester intentionally contains no courses. Missing rows therefore remain a coverage blocker; do not infer an exemption or fabricate courses.

## Semester configuration

Dates are inclusive UTC calendar dates. Both dates are required for the semester being activated, and the end must be later. Configured date ranges cannot overlap anywhere in the institution, including across sessions. Future semesters may remain undated. Date updates require a comparison/confirmation modal and the prior `updatedAt` version; stale forms must refresh. Updating dates does not deactivate an active semester.

Activation and reactivation require an active parent session, valid dates, complete setup and curriculum coverage, and no other current semester. Deactivation is manual and preserves dates, assignments and academic records. Passing the end date never automatically closes a semester. An active session may temporarily have no active semester.

## Readiness and access

`src/services/e-learning/academic-administration/readiness.ts` derives foundational setup, session/semester eligibility, assignment coverage and current operations availability from persisted institution-scoped data. `getCurrentAcademicContext()` remains the shared current-period resolver and safely returns no semester when none is active.

Academic Setup, including HOD Management, remains available without an active period. Academic Operations requires both an active session and its active, configured semester plus valid foundational setup and assignments. Sidebar indicators, server route layouts and operational write services use these rules. Historical reads remain separately authorized.

Period mutations share a transaction-scoped advisory lock per institution. Operational writes lock/recheck the active period, and database triggers serialize current academic record writes with period changes. Tenant-qualified foreign keys, uniqueness constraints and lifecycle triggers provide additional protection. Readiness is not stored as a permanent onboarding checkbox or a JWT claim. Server actions revalidate affected role layouts after mutations.

## Teaching instances and history

A reusable `CurriculumCourse` can have separate `CourseOffering` records for different semesters. The offering's semester identity keeps lecturers, materials and classrooms separate across sessions. Legacy offering identities are backfilled only from their unambiguous existing curriculum period. No historical curriculum assignment is guessed.

The History tab displays completed session metadata, original semester dates and available activation/deactivation timestamps, plus the actual persisted curriculum assignments. Unknown historical timestamps remain unconfigured.

## Services and migration

The domain services are in `src/services/e-learning/academic-administration/`. Legacy calendar entry points delegate to the same lifecycle. `timeframes.service.ts` continues to store one deadline of each type per session/semester; a missing deadline means closed.

The additive migration is `prisma/elearning/patches/20261228_academic_administration.sql`, also supplied as a Prisma migration under `migrations/20261228000000_academic_administration/`. Apply only after the existing ownership, per-school-key and curriculum-management patches. Run `scripts/backfills/academic-administration-preflight.ts` against the intended database first, review duplicates/overlaps and legacy assignment requirements, and take a backup. Do not reset or use `db push` against existing staging/production data. Legacy sessions with already-active semesters require an explicit assignment/history review; this migration does not invent the curriculum they used.

## Official calendar documents

DAPU uploads the official academic calendar as a PDF or Word `.docx` document (maximum 8 MB) to the private Supabase course-materials bucket. Calendar spreadsheet uploads and templates are retired. Saving a draft and publishing use a confirmation dialog without requiring a typed reason. Authenticated students and faculty can download the published document through `/api/e-learning/academic-calendar`; PDFs also support inline preview. A draft replacement does not replace the last published document for readers. Revision history retains earlier document paths.

Calendar documents do not create or change operational timelines. DAPU configures registration and submission windows separately. Timetables continue to support Excel import, with venue names stored as free text on each meeting; there is no venue registry, room approval, or venue-clash check. Course, audience and lecturer validation remains in place. The venue-removal migration must be deployed with the updated application so older code does not query the removed table.

Timetable weekdays run from Monday through Sunday without optional teaching-day configuration. The former weekend enablement field and the per-course possible-teaching-day preferences are retired; existing timetable meeting days and lecturer assignments are preserved. Workbook preview filters use programme and level independently or together, matching both against the same allocation audience for a shared meeting.
