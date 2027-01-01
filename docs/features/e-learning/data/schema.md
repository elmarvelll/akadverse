# E-Learning — Schema

Source of truth: `prisma/elearning/schema.prisma`. This is a summary with the *why*, not a restatement of every field — read the schema file itself for exact types/defaults.

## No `User` model

Deliberately absent. Authentication and `role` live on the Core database's `User` (`prisma/schema.prisma`). Every model below that belongs to a person stores a plain `userId` string (that table's `id`), never a relation — see [`../architecture.md`](../architecture.md#identity-one-core-user-no-duplication).

## Academic calendar

- **`AcademicSession`** stores structured start/end years, optional dates, `isCurrent`, activation/completion timestamps and the first-activation assignment lock. **`Semester`** snapshots a recurring semester definition, has initially nullable dates and its own activation/deactivation timestamps. Per-institution partial unique indexes enforce one current session and semester; completion is immutable and activation never switches another period automatically.
- **`AcademicTimeFrame`** (`type`: `COURSE_REGISTRATION | RESULT_UPLOAD | RESULT_REVALIDATION | CHANGE_OF_COURSE | MAKEUP_APPLICATION`, scoped to one session **and** semester, `startDate`/`endDate`). `semesterId` is **required**, not nullable — see [`../decisions/timeframe-semester-required.md`](../decisions/timeframe-semester-required.md) for why (a real bug this schema caught, not a stylistic choice). `@@unique([type, academicSessionId, semesterId])` — one row per deadline type per semester, upserted by DAPU rather than accumulated.

## Academic org hierarchy (§30)

`AcademicFaculty` → `Department` → `Program`, plus reusable `Course` records with optional owning `Department` and `Programme` links. Level and semester placement belong to `CurriculumCourse`. `AcademicFaculty` is named that specifically to avoid colliding with "faculty" the *role* — it's the organizational unit (e.g. "Engineering"), not a person.

## Role profiles

One model per role that has E-Learning-specific data — `role` itself stays on Core `User` (above):

| Model | Holds | Notes |
|---|---|---|
| `StudentProfile` | `departmentId`, `programId?`, `level`, `matricNumber?`, `admissionSessionId` | |
| `FacultyProfile` | `departmentId`, `staffId?`, `isLevelAdviser`, `levelAdviserOf?` | Level Adviser is a responsibility on this profile, **not** a separate role (§5/§20) — see the model's own comment on the planned historical `LevelAdviserAssignment` evolution, not yet built. |
| `HodProfile` | `departmentId` (`@unique` — one HOD per department at a time) | Current-responsibility only, same "not yet historical" caveat as above. |
| `DapuProfile` | nothing beyond `userId` | DAPU is university-wide, no departmental scope. |

Dean/VC get **no profile model** — nothing to scope them by until their functionality is specified (§29).

## Courses, assignments, resources

- **`Course`** — the institution catalogue identity, with optional `departmentId` and `programmeId` ownership. Either may be blank; leaving both blank creates a shared course. If both are supplied, services require the programme to belong to that department. Programme references are institution-qualified in the database. Owning a course does not create curriculum allocations, and the same course may still be allocated to other programmes. Apply `prisma/elearning/patches/20261227_course_programme.sql` before running code that reads programme ownership.

- **`CourseAssignment`** — which faculty member taught a course in a given session+semester. **Historical by design** (§40): `@@unique([courseId, academicSessionId, semesterId])`, so a new semester's assignment is a new row, never an overwrite of a "current lecturer" field. HOD's Assignment History page reads this directly.
- **`LearningResource`** (`type`: `NOTE | DOCUMENT | ASSIGNMENT | OTHER`, `fileUrl?`, `uploadedByUserId`) and **`Syllabus`** (one per course+session+semester, plain `content` text) — both scoped to course+session+semester.
- **`TimetableEntry`** (`dayOfWeek`, `startTime`/`endTime` as `"HH:MM"` strings — not `DateTime`, since a timetable slot is a time-of-day, not a timezone-sensitive instant — `venue`, `isApproved`). Who teaches it is **not** duplicated here; resolved via `CourseAssignment` for the same course+session+semester (one historical source of truth, §40). Only visible to faculty/students once `isApproved` (§28).

## Curriculum, offerings and course documents

- **`Curriculum`** (programme + session + semester, `status`: `SAVED | PENDING_HOD | RETURNED | PUBLISHED | ARCHIVED`) → **`CurriculumCourse`** (course, level, units, type, source, optional `ccmasProgrammeCourseId` link to the CCMAS reference).
- **`CourseOffering`** is unique per institution, curriculum allocation and semester. A reusable allocation can have multiple historical teaching instances; each owns its lecturers, materials and classrooms. **`CourseOfferingLecturer`** records lecturer/coordinator responsibilities separately from the underlying staff identity.
- **`CourseMaterial`** — a lecturer-uploaded document for one offering, covering `startWeek..endWeek`, with the Supabase Storage bucket/path. Full description: [`../systems/course-materials-system.md`](../systems/course-materials-system.md).

## Registration and results

- **`CourseRegistration`** (one per student per session+semester — `@@unique([studentUserId, academicSessionId, semesterId])`) + **`CourseRegistrationItem`** (one row per course on it). `status` is the workflow enum — see [`workflow-states.md`](workflow-states.md).
- **`Result`** (`test1`, `test2`, `exam`, `fullCA`, `totalScore`, `grade`, `gradePoint`, `status`, `enteredByUserId`) — one row per student per course per session+semester. `status` — see [`workflow-states.md`](workflow-states.md).

## Back-relations

Every model above that references `AcademicSession`/`Semester`/`Department`/`Course` required an explicit list field added on the *other* side too (Prisma requires both sides of a relation to be declared) — visible as the growing `courseAssignments`/`learningResources`/`syllabuses`/`courseRegistrations`/`results`/`timeFrames`/`timetableEntries` lists on `AcademicSession`/`Semester` as each new model was added phase by phase. Not redundant data, just Prisma's relation declaration requirement.

## Temporary Stuwart attachment metadata (10 November 2026)

`StewartAttachment` records the authenticated student, server-derived conversation scope, upload fingerprint, microservice attachment ID, safe filename/MIME/size, upload status, service creation/expiry and active explanation lease. No binaries are stored. Unique remote IDs and per-session fingerprints prevent duplicate confirmed upload references; transactional reservations enforce eight active slots across application replicas. Expiry metadata is indexed for opportunistic cleanup. Identity is an application-level Core user ID, following this database's existing cross-database identity convention.

Apply `prisma/elearning/patches/20261110_stewart_attachments.sql` before deployment. See [Stuwart attachment contracts and lifecycle](../systems/stewart-attachments.md) for authorization, six-hour binary expiry, cleanup, retry and test behavior.

## Stuwart conversations and messages (11 November 2026)

`ChatConversation` owns a student's chat title, independent service session, academic context snapshot and generation lease. `ChatMessage` has a cascading conversation FK, USER/ASSISTANT enum, content, time, request identity, status and optional provenance/attachment JSON. Owner/activity indexes and unique request/role keys support pagination and retry safety. Core identity remains an application-level user ID across databases. The additive SQL patch is `prisma/elearning/patches/20261111_stewart_conversations.sql`. See [conversation contracts and rollout](../systems/stewart-conversations.md).

**`CurriculumAssignment`** links an institution, academic session and academic level to one published institutional curriculum. `@@unique([institutionId, academicSessionId, level])` prevents conflicting versions. Students resolve programme-specific courses within that assigned version and semester slot. Assignments lock after the first semester activation, and completed-session assignments remain historical. See [academic calendar lifecycle](../systems/academic-calendar-system.md).
