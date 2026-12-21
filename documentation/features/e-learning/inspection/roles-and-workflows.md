> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../../README.md) and dated audit evidence for current paths and verification.

# E Learning roles and academic workflows

## Feature and scope map

| Role | Implemented features | Scope |
|---|---|---|
| Student | Academic dashboard; registration; approved Add/Drop; registration history/status; My Learning; contents/outcomes/materials; study workspace/viewers/screenshots; Stuwart conversations/attachments; published results; GPA/CGPA/history; classroom participation; practice, revisions and gated personalized lessons | Own identity, academic programme, approved registrations, owned learning records |
| Faculty | Dashboard and timetable; assigned subjects; subject details/week materials; upload/delete/retry entry points; results roster/entry/submission; host classes, lessons/questions/polls | Assigned course offerings; some older result functions operate at course level |
| Faculty as Level Adviser | Registration history in scope; curriculum comparison; individual approval/rejection; approve all | Assigned programme + level + academic session; decisions also require the registration timeframe |
| HOD | Dashboard; curriculum review/approve/return; lecturer/coordinator assignment; adviser assign/change/unassign/history; final registration approval/rejection; course result publication; results by level/course/student | Own department, subject to the specific result authorization gaps in the findings |
| DAPU | Sessions/semesters/current context; CCMAS links; course catalog; course structure selection/save/publish/review; five timeframes; timetable review/approve/distribution; ingestion operations | University-wide academic administration |
| Dean and VC | Placeholder pages | No implemented management workflow |

The navigation comes from `src/features/e-learning/shared/components/nav-config.ts`. Faculty adviser navigation uses a server-derived flag. Hidden navigation is a convenience, not an access check. The shared Header, Sidebar and Shell manage shell layout, active links and collapsed state. Loading, not-found and error components handle route transitions and failures; individual actions differ in how consistently they return usable messages.

Use [routes-and-actions.md](routes-and-actions.md) to locate every page/action, including small redirect and compatibility pages. The tables below explain their underlying capabilities rather than treating every navigation label as a separate subsystem.

## Academic calendar and deadlines

All roles depend on `shared/academic-calendar.ts#getCurrentAcademicContext`: it finds the current session, then the current semester inside that session. No session returns null. A session without a current semester returns an object whose semester is null, which callers must explicitly handle.

DAPU's `listSessions` includes semesters. `createSession` trims and validates consecutive years in `YYYY/YYYY`, checks for an existing name, then inserts. `setCurrentSession` clears other current flags and sets the selected row in one transaction, then separately calls `syncAllFacultyAdvisorState`. `createSemester` validates name, positive sequence and date ordering, checks for a name/sequence clash within the session, then creates. `setCurrentSemester` loads the semester and clears all other current-semester flags before setting it.

`shared/timeframes.ts#phaseAt` is pure: before start is UPCOMING; `start <= now < end` is ACTIVE; at/after end is ENDED. `getTimeFrame` performs one lookup using type + session + semester; no row gives NOT_CONFIGURED. `getActiveTimeFrame` and `isTimeFrameOpen` are wrappers. The server's clock governs decisions, not a countdown in the browser.

DAPU `upsertTimeFrame` checks ordering and that the semester belongs to the selected session, then upserts the compound key. The five types are COURSE_REGISTRATION, CHANGE_OF_COURSE, RESULT_UPLOAD, RESULT_REVALIDATION and MAKEUP_APPLICATION. Having a configurable type does not establish a corresponding full application workflow: registration, Add/Drop and result submission are the concrete consumers discussed here. Revalidation/makeup remain calendar configuration rather than complete student processing screens.

`TimeFrameEditor` and `DateTimeRange` provide input and status UI; the action parses form values before calling the service. Stored DateTime instants and HTML datetime-local inputs need deliberate timezone handling if users operate outside the institution's timezone. A unique key prevents two stored rows for the same deadline identity, not overlaps across different types or semesters.

## DAPU course catalog and CCMAS reference

`course-structure.ts#listAcademicFaculties` returns colleges with departments; `listCourses` returns reusable courses and placement counts. `createCourse` normalizes code, validates title and positive integer units, validates an optional department, returns an existing operational course if code matches, otherwise refuses a CCMAS-owned code and creates a university course. Adding a catalog Course does not place it in a student's curriculum or create a lecturer assignment.

`ccmas-reference.ts#getAcademicTree` supplies the college/department/programme selection hierarchy. `listCcmasProgrammes` limits reference choices to completed imports. `linkCcmasProgramme` validates the reference before writing the explicit programme link. These are reference links, not automatic operational course allocation.

The course structure UI uses `StructurePicker`, `StructureEditor` and `PublishPanel`. Browser selections are provisional until a save action. `curriculum/context.ts#resolveContext` verifies the complete college → department → programme chain and session → semester chain, and validates the level. Five individually valid IDs are insufficient if they do not form the right chain.

`getStructureView` assembles saved selections and linked reference data. `listElectiveCandidates` supplies eligible university catalog courses. `currentCurriculum` selects the newest non-archived version for programme/session/semester. `courseTypeFromLetter` maps E to ELECTIVE, O to OPTIONAL and other letters to CORE. These are operational interpretations of reference letters, not inferred course-title matches.

## Saving publishing and revising a structure

```mermaid
stateDiagram-v2
  [*] --> SAVED: DAPU saves selection
  SAVED --> PENDING_HOD: Publish to HOD
  PENDING_HOD --> RETURNED: HOD returns with note
  RETURNED --> SAVED: DAPU edits and saves
  PENDING_HOD --> PUBLISHED: HOD approves
  PUBLISHED --> PENDING_HOD: Real published edit
  PUBLISHED --> ARCHIVED: Superseded by another published version
```

`saveCourseSelection` operates on **one level** inside a structure that can contain multiple levels:

1. Resolve the academic context; deduplicate CCMAS and elective IDs.
2. Verify CCMAS rows belong to the linked programme at this level. Verify electives exist and are active; refuse representing CCMAS codes as university electives.
3. Load the existing working curriculum. If already published, require a HOD available to reapprove changes.
4. In a transaction, reload the working curriculum and check it is SAVED, RETURNED or PUBLISHED. Create a SAVED version if none exists, using the next version number.
5. Batch-load operational courses by reference codes. Create only missing Course rows. Assemble desired placements with units/type/source/reference IDs.
6. Load existing placements. Refuse assigning a desired course to a second level in the same structure.
7. Compare existing and desired rows. Saving an unchanged published selection is a no-op.
8. For removed placements, inspect offerings. Refuse removal if course materials exist; otherwise explicitly remove offerings and placements. Lecturer/day children can cascade.
9. Create missing placements, update changed placements and require a nonempty resulting structure.
10. For ordinary edits, write SAVED. For a real published change, write PENDING_HOD, clear approval/publication metadata and **delete registrations for students currently in that programme and level in that session/semester**. Their items cascade.
11. After commit, notify HOD and affected students about a reopened structure and cleared registrations.

This is one of the most consequential behaviors in the system. Reopening is not simply editing a label: it can withdraw learning access because approved registrations disappear. Existing result rows are not automatically reconciled by this function. Student current level determines whom the cleanup affects. A later optimization must preserve or intentionally redesign this policy rather than accidentally removing the registration deletion.

`publishStructuresToHods` deduplicates requested curriculum IDs, loads structures and department HODs, and partitions eligible SAVED structures from skipped entries. Missing HOD, empty structure and wrong status produce explicit skip reasons. One transaction conditionally moves every eligible structure to PENDING_HOD; a competing status change aborts the batch. After commit it notifies each HOD, checks adviser coverage by level and can send another missing-adviser notification. `submitCourseStructure` wraps the same path for one ID and treats a skip as an error.

`listStructuresForReview` builds DAPU's review list. It is a read model, not another approval stage. Existing comments claiming DAPU only manages a course catalog are obsolete for this implemented curriculum workflow.

## HOD curriculum review and publication

`listCurriculaForHod` scopes programme/level filters to the HOD department and the visible statuses; it computes course/unit summaries per level. `getCurriculumForHod` loads one structure and verifies department scope. `levelAdvisorChecklist` finds distinct levels and whether each has an adviser for that programme/session.

`hodApproveCurriculum` requires PENDING_HOD and complete adviser coverage, then conditionally publishes the selected version and archives other published versions for the same programme/session/semester in one transaction. The creator is notified after commit. HOD approval itself is publication: there is no later DAPU release.

`hodReturnCurriculum` requires the same department and pending status plus a nonblank note, conditionally marks RETURNED and notifies the creator. DAPU must save the revised selection before submitting again.

## HOD lecturer and coordinator assignment

`listAssignableCourses` loads sessions, department programmes, faculty profiles, available levels and published placements with lecturer assignments. It resolves all names in one Core batch and applies session/semester/programme/level filters. The HOD chooses a placement, not an arbitrary global course identity.

`scopedCurriculumCourse` validates the placement and its programme department; `departmentFaculty` verifies the faculty profile department. `offeringFor` upserts the unique offering for that placement. `assignLecturer` inserts a LECTURER relationship and converts duplicate uniqueness errors into a conflict message.

`setCoordinator` performs those checks, ensures the offering exists, then transactionally demotes any other coordinator and upserts the selected faculty as coordinator. `removeLecturer` loads the assignment through its offering/placement/programme, verifies department, then deletes it. Removing a coordinator does not automatically choose a replacement.

`getDepartmentCourses`, `getDepartmentFaculty` and `getAssignmentHistory` support department lists/history. The active assignment representation is `CourseOfferingLecturer`; older `CourseAssignment` rows are not the source for current faculty access.

## HOD adviser assignment and history

`assignOrChangeLevelAdvisor` validates level, programme ownership, session existence and department membership of the selected faculty. Within a transaction it loads the programme/level/session assignment, returns unchanged if the same faculty already holds it, refuses another assignment for the same faculty in that session, updates or creates the assignment and appends a change record. It releases the old faculty's derived pointer before syncing the new one to avoid a unique-pointer collision.

`syncFacultyAdvisorState` reads the current session and that faculty's assignment, then updates the profile's pointer/flag/level together. `syncAllFacultyAdvisorState` recomputes every faculty member after a current-session change, clearing changed pointers before setting replacements.

`listAdvisorContexts` derives programme/level contexts from structures, students and existing assignments instead of fabricating levels. It loads a bounded recent history per assignment and batch-resolves identities. Filters only narrow department-scoped results.

`unassignLevelAdvisor` locks the assignment row, verifies department and the expected faculty to detect a stale confirmation, clears pointing faculty flags, deletes the assignment and resyncs the faculty state. It preserves the faculty Core account and lecturer relationships. However, change records belong to the assignment and cascade on deletion, so unassignment is not a durable audit history of that removed relationship.

## Student dashboard and registration reads

`StudentDashboardPage` loads profile and academic context concurrently. With a profile it concurrently obtains `findRegistration` and `getRegisteredCourses` without lecturer names. The latter repeats the registration lookup, and only APPROVED registrations count toward registered courses. Its deadlines/announcements area currently displays explanatory text, not a complete announcements feed.

`findRegistration` is read-only; missing context returns null. `getRegistrationHistory` returns all of the student's registrations with session/semester/items, newest first. `curriculumCourses` reads placements only from a PUBLISHED curriculum matching programme, level, session and semester and overrides catalog units with placement units. `creditRule` gets the matching AcademicRule. `getRegistrationView` loads timeframe, registration, curriculum and rule concurrently and produces NO_CONTEXT, NO_CURRICULUM or READY plus UI data.

`RegistrationWorkspace` manages selection in browser state. Selecting or deselecting courses does not write a draft registration. The final button sends the complete selection through `registerCoursesAction`. The action authenticates, loads the profile/current context and calls the service; expected ServiceErrors return `{ok:false,error}` so selections can remain visible.

## Submitting a registration

```mermaid
stateDiagram-v2
  [*] --> PENDING_LEVEL_ADVISOR: Register Courses
  PENDING_LEVEL_ADVISOR --> PENDING_HOD: Adviser approves
  PENDING_LEVEL_ADVISOR --> REJECTED: Adviser rejects
  PENDING_HOD --> APPROVED: HOD approves
  PENDING_HOD --> REJECTED: HOD rejects
  REJECTED --> PENDING_LEVEL_ADVISOR: Student registers again while open
```

`registerCourses` requires full context and programme, checks COURSE_REGISTRATION is active, deduplicates course IDs and refuses an empty selection. It refuses an existing non-rejected registration. It rechecks all selected courses against the published applicable curriculum, computes placement-unit totals, enforces an existing credit rule and requires a programme/level/session adviser assignment.

For a new submission the transaction creates the registration with nested items directly as PENDING_LEVEL_ADVISOR. For a rejected submission it conditionally resets the existing row, deletes old items and creates new items. A unique student/session/semester key protects double submissions; a conditional status update protects competing resubmissions. It then notifies the adviser and returns course/unit counts. DAPU is not a registration approver.

Missing CORE selections are shown to the adviser; the submission service does not automatically require every CORE course. Whether missing-core registration should be blocked is an academic policy choice, not an implemented invariant.

## Adviser review and decisions

`adviserScope` verifies the profile's assignment belongs to the requested academic session and returns programme/level. `scopedRegistrations` finds students in that scope, registrations in the requested statuses and academic context, then labels them with batched Core identities. `getRegistrationsInScope` requests all operational statuses; `getPendingApprovals` requests pending adviser work only.

`getReviewQueue` loads programme/department, timeframe, published curriculum and credit rule, then pending registrations and student profile levels. For each submission it compares the **full** curriculum against selected courses, includes selected courses no longer in the structure, and computes applicable/selected/missing-core course and unit summaries. Missing ELECTIVE or OPTIONAL courses are Not Selected, not missing required courses.

`inScope` checks the target is PENDING_LEVEL_ADVISOR and its student's programme/level match the current adviser assignment. `approveRegistration` also checks the registration timeframe is still active and conditionally moves it to PENDING_HOD, then notifies the department HOD if one exists. `rejectRegistration` applies the same scope/timeframe conditions, writes REJECTED/timestamp/note and notifies the student that they can register again while open.

`approveAll` computes pending IDs server-side from the adviser's own scope; it does not trust a client list. It checks the window, loads students and pending registrations, conditionally updates the batch and notifies the HOD. It does not enforce missing CORE or unit summaries during the decision. The UI is supporting human review, not an automatic curriculum validator.

The registration deadline also closes adviser decisions. That can leave a late submission waiting indefinitely after the period ends unless DAPU reopens the window. HOD decisions deliberately do not share that deadline.

## HOD final registration decisions and Add Drop

`getPendingRegistrationApprovals` finds department students, current-context PENDING_HOD registrations and batched names/matric numbers. `assertRegistrationInScope` verifies pending status and student's department. `approveRegistration` conditionally writes APPROVED and decidedAt, then notifies the student; `rejectRegistration` writes REJECTED/note/time and notifies. Neither requires the registration window to be active. These action handlers load the authenticated HOD profile but do not need a current-context lookup to decide a specific registration.

Once approved, `getRegisteredCourses` exposes course access. Add/Drop is a separate window: `addCourse` requires an approved current registration and active CHANGE_OF_COURSE timeframe, verifies the course still belongs to the published applicable curriculum, rejects duplicates and inserts an item. `removeCourse` requires the same approval/window and verifies item ownership before deleting.

Neither Add/Drop function rechecks min/max credits or initiates another adviser/HOD approval. Changes apply immediately to the approved registration. Dropping courses can affect material/classroom/revision eligibility, while result rows already created are not removed by these functions.

## Faculty subjects roster timetable and results

`getMySubjects` and `requireMySubject` use offering lecturer assignments. Subject details use `getOfferingDetail` after the access check; week documents belong to that offering. `getAssignedCourses` supplies course identities; `assertAssignedToCourse` checks faculty assignment to a course in session/semester. It does not distinguish two programmes' offerings of the same course when later result functions operate globally by course.

`getFacultyTimetable` limits approved timetable rows to assigned courses/current academic context. DAPU's pending/approved timetable lists filter `isApproved`; creating a timetable row currently requires a venue but has limited time validation. Approving sets the flag. The Send to HODs label is not a separate stored distribution stage: approval makes entries visible to faculty readers.

`getStudentsForCourse` queries items under APPROVED registrations for course/session/semester, then loads student profiles and Core names. It does not take offering/programme scope. That same roster is used for result row creation and entry display.

`ensureResultRows` loads that roster and sequentially upserts one DRAFT result per student. Existing rows are preserved. The page calls it on every render before separately loading roster and results. `getResultsForCourse` then reads all course/session/semester results.

`updateResultScores` loads the chosen result by ID, requires DRAFT, computes Full CA/total/grade/point and updates it. `parseScore` turns blank or non-finite strings into null. There is no implemented component range validation. The action's course assignment check is not tied to the fetched result ID; this is a high-priority authorization finding.

`submitCourseResults` requires an active RESULT_UPLOAD timeframe and bulk-updates DRAFT rows to SUBMITTED. It does not require every student to have complete or valid marks. `getPendingResultApprovals` groups submitted rows by department-owned course. `approveResultUpload` verifies the course's department and publishes all submitted rows for it/current context. There is no implemented intermediate validation/approval stage or result rejection/correction screen in this path.

## Result mathematics and student records

`computeFullCA` uses an explicit override when provided; otherwise adds the two tests, treating a single missing component as zero and returning null only if both are missing. `computeTotalScore` similarly adds CA and exam, treating one missing side as zero. `gradeForScore` uses A ≥70/5 points, B ≥60/4, C ≥50/3, D ≥45/2, E ≥40/1 and otherwise F/0. Inputs beyond the intended scale are not rejected here.

`computeGpa` includes rows with non-null gradePoint, sums `gradePoint × creditUnits`, divides by total credits and rounds to two decimals. No graded rows or zero credits gives null. Student result functions filter PUBLISHED: `getResultsBySemester` reads one period; `getAllResultsGrouped` groups history; `getAcademicHistory` walks periods oldest to newest, accumulating CGPA; `getGpaCgpaSummary` returns cumulative GPA and GPA for the **latest period with published results**, which may differ from the current academic semester.

These functions use live `Course.creditUnits`, not a result-time unit snapshot or CurriculumCourse placement units. Editing catalog units later can change historical GPA. Repeated attempts are all included by this implementation; there is no best-attempt or repeat-replacement policy in `computeGpa`.

HOD `getResultsByLevel` finds students by current profile department/level, reads period results and computes a matrix/GPA. `findStudentsByQuery` scopes matric searches to department. But `getResultsByCourse` and `getResultsByStudent` themselves lack department scope, and their pages accept URL IDs without proving membership in the scoped dropdown/search results. The findings explain the resulting cross-department exposure.
