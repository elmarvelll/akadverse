> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../../README.md) and dated audit evidence for current paths and verification.

# E Learning findings and optimization priorities

The findings below separate visible code defects from policy/design choices and runtime hypotheses. They describe the inspected source, not a claim that someone exploited the issue or that a production benchmark established its impact. No application behavior was changed during this inspection.

## Fix result authorization first

### Faculty result IDs are not bound to the authorized course

**High priority, source-confirmed authorization gap.** [updateResultAction](../../../../src/features/e-learning/faculty/results/[courseId]/actions.ts), lines 29–49, checks that faculty is assigned to the submitted courseId/current academic context. It then sends a separately supplied resultId into [updateResultScores](../../../../src/services/e-learning/grading/faculty-results.service.ts), lines 52–77. That service loads by ID and only checks DRAFT. It never verifies the result's course/session/semester against the authorized course/context.

Consequently, knowing another draft result ID can let an otherwise authenticated lecturer assigned to one course edit a different course's result. Bind the result to the actual authorized resource inside the mutation service. Derive course/period from the fetched result, validate the offering/programme policy and use a conditional DRAFT write. Verify with a negative test where the lecturer is assigned to course A but supplies course B's result ID.

### HOD result readers accept out of department URL IDs

**High priority, source-confirmed authorization gaps.** [ResultsByCoursePage](../../../../src/features/e-learning/hod/results/by-course/views/PageView.tsx), lines 21–25, loads a scoped dropdown but directly uses an optional URL courseId. [ResultsByStudentPage](../../../../src/features/e-learning/hod/results/by-student/views/PageView.tsx), lines 18–20, scopes search matches but directly reads a URL studentUserId. [HOD result services](../../../../src/services/e-learning/grading/department-results.service.ts) filter those reads by course/student alone.

A scoped dropdown/search is not an enforced data boundary. Make each reader accept the authenticated HOD scope and include the department predicate or verified membership in the query. Test direct requests with another department's course/student ID, including requests without any search query.

### Course level result access can cross programme offerings

**Design boundary requiring an explicit decision.** [getStudentsForCourse](../../../../src/services/e-learning/student-management/course-students.service.ts) and result reads operate on global course + session + semester. [assertAssignedToCourse](../../../../src/services/e-learning/courses/assigned-courses.service.ts) requires assignment to any matching offering. If two programmes use the same Course with separate teaching teams, one team's result roster includes both programmes' approved registrations.

Decide whether results are centrally course-owned or offering/programme-owned. If independent teaching groups should be isolated, carry offering/placement context into roster/result authorization and persistence. Do not merely add a UI filter while retaining a global mutation query.

## Protect result integrity and historical records

**High priority correctness gap:** score parsing accepts arbitrary finite numbers, converts malformed numbers to null and imposes no component/total limits. `computeFullCA`/`computeTotalScore` treat one missing component as zero. `submitCourseResults` bulk-submits even empty/incomplete draft rows, and HOD publication can make those rows PUBLISHED. Define institutional component ranges and completeness rules, validate on the server and refuse publication of invalid sheets.

**Concurrent write gap:** `updateResultScores` checks DRAFT in a read, then updates by id alone. A simultaneous submission/publication can occur between them, letting a formerly draft row be edited afterward. Scope and expected status must be part of the actual write predicate, with a clear conflict response. Similar check-then-write windows exist in poll responses/votes and question limits, although their consequences differ.

**Historical GPA drift:** [student/results.ts](../../../../src/services/e-learning/grading/student-results.service.ts) and HOD GPA use live Course.creditUnits. Registration displays placement-specific units from CurriculumCourse, which may differ. No result credit snapshot exists. Changing catalog units can retroactively change CGPA, and existing repeated attempts are all averaged. Preserve result-time credits and document a repeat policy before presenting this as a definitive institutional transcript.

**Shared course publication gap:** `saveCourseSelection` creates missing CCMAS operational courses without departmentId, while HOD result queue/publication requires `Course.departmentId === hod.departmentId`. Shared or CCMAS-created null-department courses can therefore be teachable/registrable but absent from a HOD's publication queue. Establish approval ownership through offering/programme or an explicit shared-course authority; assigning an arbitrary department could break reuse across programmes.

## Reduce result sheet loading work

**Source-confirmed performance hotspot.** [FacultyResultsEntryPage](../../../../src/features/e-learning/faculty/results/[courseId]/views/PageView.tsx) calls ensureResultRows, then loads the roster again. [ensureResultRows](../../../../src/services/e-learning/grading/faculty-results.service.ts) sequentially upserts every approved student on every render. Populated entry cost is `N + 9` academic delegate operations plus two Core batches, and a fresh faculty layout adds another profile lookup.

Prefer explicit or bulk missing-row creation with existing marks preserved and uniqueness enforced, reuse one roster and avoid writes during page rendering. Result-save revalidation can repeat this work, so compare full action-plus-render traces. Keep late-approved students and simultaneous faculty edits in the verification scenarios.

## Reduce repeated reads without weakening scope

**Classroom scaling:** a visible student's three-second poll performs six academic delegate operations, then loads all open question vote IDs and poll responses to compute a personalized DTO. At 100 visible students that is about 12,000 academic delegate operations/minute before relation SQL. Consider a shared class snapshot plus small user-specific state, aggregated counts, adaptive polling or suitable realtime delivery. Preserve current membership and answer privacy.

**Dashboard duplication:** Student dashboard separately calls findRegistration and getRegisteredCourses, repeating the same registration read. Faculty dashboard separately gets assigned courses and calls a timetable function that gets assignments again. The faculty shell/profile and page profile are also independent reads. Reuse request-local loaders/read models for identical inputs rather than globally caching mutable scope.

**Course detail name duplication:** My Learning's course detail resolves lecturer names once in getRegisteredCourses and again in getOfferingDetail. Study workspace already suppresses the second batch. Apply a similar deliberate DTO design where the same names are requested twice.

**Adviser queue duplication:** getReviewQueue resolves adviser scope and the nested pending helper resolves it again; student profiles are also queried for different subsets of fields. One scoped read model could remove redundant reads. Preserve exact programme/level/session scope and missing-core summaries.

**CPU/payload growth:** Study workspace filters the material list for every week, roughly `weeks × materials`, and embeds repeated multiweek metadata in each week's array. HOD level results filter all results once per student. These are candidates for indexed maps/bucketing after measuring actual data size. A low operation count can still mean a large serialized payload or quadratic work.

## Academic workflow decisions affecting UX

**Add/Drop credit and approval policy:** add/remove checks the approved registration and change window but not min/max units, required CORE coverage or renewed approvals. An approved student can leave the earlier validated credit band or remove every course. Decide whether this is intended; enforce changes transactionally with the credit policy if not.

**Late adviser backlog:** adviser approval/rejection uses the same registration deadline as student submission. A student submitting just before closure may remain pending afterward. HOD has no equivalent decision deadline. Consider separate submission/review deadlines or a review grace policy, with clear pending-state messaging.

**Published curriculum changes withdraw access:** a real edit sends the whole structure back to PENDING_HOD and deletes affected-level registrations. Students in other levels share the same curriculum publication status even if their registrations were not deleted; reads filtering PUBLISHED and reads relying on existing registration can temporarily behave differently. Results/teaching events are not automatically reconciled. Expose concrete impact before the save and design recovery for closed registration windows.

**Adviser unassignment deletes its linked history:** the UI preserves the faculty account/lecturer roles, but LevelAdvisorAssignmentChange cascades with its deleted assignment. If an auditable historical assignment timeline is required, use an ended/removed state or preserve independent audit records.

**Calendar consistency:** current session flags are updated transactionally but adviser synchronization is separate; a failure can leave derived profile state stale. Current semester can belong to a session that is not current, and readers may return a null semester. Add explicit invariants and an idempotent reconciliation path. Student dashboard passes a merely truthy context to getRegisteredCourses even if semester is null, where non-null assertions can fail.

**Production staff onboarding:** selecting Faculty/HOD/DAPU signup does not grant its role, and only actually granted faculty/HOD roles get profiles in that signup path. This is deliberate privilege protection, but users need an explicit provisioning/approval status rather than a successful signup leading to a confusing portal mismatch. Review JWT refresh after approved role changes.

**Incomplete surfaces:** dashboard announcements are explanatory text; Dean/VC are placeholders; configurable makeup/revalidation deadlines do not create full workflows; document categories Assignment/Quiz do not create submission/assessment systems. Treat these as product scope, not performance bugs.

**Notification visibility:** academic decisions create Core ELEARNING notifications, but the common academic Header has no inbox/bell reader. A successful database notification insert alone does not establish that faculty/HOD/student saw it in their current portal. Decide where each role reads these notifications and make pending-work counts/action links discoverable there.

**Proxy API spelling:** the proxy's role-segment matcher includes `api/elearning`, whereas implemented academic API routes use `api/e-learning`. Those APIs still run their own session/resource guards, which are the operative protection; do not treat the proxy as a second matching role-segment guard for the actual API spelling. Align the matcher/comments and test the intended layering during future authorization work.

## Background jobs storage and integration

**Ingestion delay:** the repository config schedules ingestion cron daily. Upload only queues work; DAPU retry only makes a task READY. Use an authenticated frequent scheduler/queue trigger for prompt ingestion, preserving task leases and avoiding duplicate POSTs. Distinguish Uploaded from AI ready in UX.

**Queue capacity and uncertainty:** personalized processing counts retained lesson/analysis/generation leases against capacity two. Expired uncertain work can keep the queue full until reviewed. This is fail-closed duplication protection, but requires an operational reconciliation procedure and visible queue health, not an automatic blind retry button.

**Storage compensation:** an interrupted upload after PUT/before confirmation can leave an orphan. Deletion removes storage first, so a later DB failure can leave missing binary metadata. Cleanup failures are swallowed in several compensation paths. Add durable reconciliation/retention scanning and owned request identity rather than assuming a cross-service transaction.

**Upload content validation difference:** course upload validates extension/MIME/metadata and actual stored size; it does not inspect file bytes like the Stuwart attachment validator. A mismatched/corrupt binary can be stored and fail later during viewer/ingestion. Consider trusted format validation/quarantine while preserving direct binary upload efficiency.

**Process-local rate limits:** each instance has its own map. Multiple server instances or restarts weaken aggregate limits. Use a shared limiter or durable quota when controlling model spend; AiCallLog usage traceability is not a charging ledger.

**Signed URL lifetime and viewer memory:** access URLs last 60 seconds; later PDF range requests may need an expiry-aware retry strategy. PDF pages already use IntersectionObserver and pixel bounds; measure retained canvases and large Office parses rather than proposing lazy rendering that already exists. Preserve document/context-specific cache boundaries if adding binary caching.

**Deployment invariants:** Prisma schema does not establish SQL-only constraints, vector extension/index or actual RLS policy installation. Inspect local/production database catalogs through an authorized deployment check before relying on these. Pool limits can also queue concurrent calls; Promise.all makes independent work concurrent but does not make database work free.

**Documentation drift:** workflow-states.md still describes a DRAFT/SUBMITTED registration chain and a rejected dead end; current services submit PENDING_LEVEL_ADVISOR and allow resubmission. Schema/file comments retain previous phases, catalogs and query-count claims. Link this inspection from the existing README and update each old chapter alongside future functional changes.

## Suggested implementation order

1. Bind faculty result mutations to real scoped resources; enforce HOD department predicates; settle shared-course/offering ownership.
2. Validate marks/completeness, fence draft updates and snapshot historical units/policy.
3. Remove per-student render upserts and duplicate roster loads; measure action-plus-render latency.
4. Measure classroom load and separate shared state from per-user state; preserve revocation and privacy.
5. Decide Add/Drop, adviser deadline and published-curriculum revision policy before optimizing those writes.
6. Add operational queue recovery/frequent ingestion and storage reconciliation; distinguish pending, uncertain, failed and complete in UX.
7. Reuse request-local data and improve viewer memory/payloads based on traces; keep docs and negative authorization tests aligned.
