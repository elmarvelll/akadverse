# Phase 2: keep each university's academic data separate

Part of [roles-and-onboarding.md](roles-and-onboarding.md). Approved on 23 Dec 2026 with
the order below. Each step leaves the app working.

**Goal.** Two universities use E-Learning at once. Neither can see, change or affect
the other's data, even by guessing an ID.

**Rules.**
- The institution comes from the signed-in user's membership in the database, never
  from the browser.
- Another school's record gives "not found" (404), never "forbidden".
- If the institution is unknown, refuse. Never fall back to everything.
- Super admins get no academic access by default.
- Covenant's current users keep working after every step.

## What the code looks like today (checked 23 Dec 2026)

| Claim | Found |
|---|---|
| ~85 files use `elearningDb` | 85 in `src/` (not tests), plus 10 scripts. 67 routes/pages also call `requireElearningSession()` |
| `scopeAcademicDatabase()` / `academicDatabaseForUser()` unused | True: only their own tests use them (`src/services/e-learning/tenancy/`) |
| 33 models have an optional `institutionId` | True, plus `AcademicWorkspace` where it is required (34 in all) |
| 32 AI models have none | True: Revision (16), Stewart/chat (3), Learning AI (11), `AiIngestTask`, `AiCallLog` |
| CCMAS shared on purpose | True: 6 models, read-only through the scoped client |
| Codes and names unique across all schools | True for session name, college name and code, department code, programme code, course code, matric number and staff ID |
| Current session/semester is global | True: `setCurrentSession`/`setCurrentSemester` clear `isCurrent` on every school's rows; `getCurrentAcademicContext()` reads the first current one anywhere |
| `academicDatabaseForUser()` needs `isReady` | True. It also still lists the removed `dean` and `vc` roles |
| No E-Learning migrations | True: `prisma db push` plus SQL files in `prisma/elearning/patches/` |

Also found:
- `prisma/elearning/patches/20261213_academic_ownership.sql` already adds 54 foreign keys
  of the form `(institutionId, parentId) → parent (institutionId, id)`, so a child can't
  point at another school's parent. Postgres skips them while `institutionId` is null,
  so they only protect anything once the column is required.
- The scoped client refuses raw SQL and every AI model today.
- **A live cross-school leak in Revision.** `RevisionQuestion.scopeKey` hashes subject,
  curriculum, level, language, type and concept key, but not the school. Due cards and
  de-duplication look questions up by `scopeKey`, so questions generated from one
  school's notes can reach another school's students with the same subject.
- Lookups by a global code that must change before those uniques can go:
  `course.findUnique({ code })`, `academicSession.findUnique({ name })`,
  `studentProfile.findUnique({ matricNumber })` and the CCMAS/course code matching in
  `save-course-selection.ts`.
- Uploaded files live at `<session>/<semester>/<offeringId>/<uuid>-<name>`, and
  `confirmUpload` checks that prefix. No school in the path.
- Buddy listings (Core) have no institution: every university sees every listing.
- No in-process cache holds academic data. The only server cache is the sign-up
  institution list, already keyed by institution.
- The local E-Learning database is empty, so the backfill preview has to run on
  staging's copy.

## 1. Uniques that become per institution

| Model | Today | Becomes |
|---|---|---|
| AcademicSession | `name` | `[institutionId, name]` |
| College | `name`, `code` | `[institutionId, name]`, `[institutionId, code]` |
| Department | `code` | `[institutionId, code]` (`[collegeId, name]` stays) |
| Programme | `code` | `[institutionId, code]` (`[departmentId, name]` stays) |
| Course | `code` | `[institutionId, code]` |
| StudentProfile | `matricNumber` | `[institutionId, matricNumber]` |
| FacultyProfile | `staffId` | `[institutionId, staffId]` |
| RevisionQuestion | `[scopeKey, canonicalHash]` | `[institutionId, scopeKey, canonicalHash]`, and the school goes into `scopeKey` |

Stay global, on purpose:
- `*Profile.userId`: one account belongs to one school.
- `CourseMaterial.storagePath`: one shared bucket.
- ID-based keys (`HodProfile.departmentId`, `FacultyProfile.levelAdvisorId`,
  `CourseOffering.curriculumCourseId`).
- Random request and idempotency keys.
- Composite keys built from parent IDs (for example `[courseId, academicSessionId, semesterId]`)
  need no change: the parents already belong to one school, and the 54 foreign keys keep
  them in the same school.

Order: add the per-school indexes next to the global ones (step 1). Drop the global ones
at step 6, right after the five lookups that rely on them (listed above) are made
per school. That early drop is what lets every later step be tested with two schools that
share names. It is safe to undo until phase 3 onboards a second school, because until
then no two schools can share a code.

## 2. Filling in institutionId

A command, `npm run elearning:ownership`: preview by default, `--apply` to write, the same
host check as the admin commands. It replaces the manifest-only backfill in
`scripts/backfills/` for this job.

- **How the owner is worked out.** Once `institutionId` is required, every foreign key
  between two academic records forces both to the same school. So the command groups
  records that are linked, directly or through others, and gives each group one owner.
  - **Evidence for a group:** an `institutionId` a record already has, and the school of
    each user a record names (its profile user, student, lecturer, creator and so on).
    A user's membership counts whether or not it is still active: a former student's
    results still belong to that school.
  - A group with exactly one school gets it.
  - AI records are grouped the same way, through their ID columns. They also take the
    owner of the academic record they point at. They never change an academic group's
    result.
  - A Buddy listing takes its creator's school.
- **Stop instead of guessing.** Nothing is written for a group (and `--apply` refuses
  while any remain) when it has:
  - no evidence at all;
  - evidence for two schools. The report shows which records and users point at each
    school, so the odd ones out can be found;
  - a user with no membership;
  - an ID that points at a record that doesn't exist.

  Alerts with no school are allowed to stay empty (decision 3).
  Output is model names, IDs and counts, never personal data. The full list goes to
  `.local/ownership/`.
- **Apply.** One transaction per database:
  - it locks the tables against writes, works the plan out again inside the transaction,
    refuses if anything is uncertain, then fills in `institutionId` only where it is
    still empty, so a rerun changes nothing;
  - `--only=academic|ai|buddy` applies one group of models at a time, so uncertain AI
    rows don't hold up the academic ones;
  - a school is only assigned if it has an `AcademicWorkspace`, which the foreign keys
    need;
  - it saves an undo file of every ID it filled, and `--undo=<file>` empties exactly
    those again.
- **Make it required (step 4)** only when the preview shows zero unowned academic rows.
  That also makes the 54 foreign keys check every row.

## 3. Current session and semester per institution

- `isCurrent` stays on each row, but is set and cleared only within one school.
- Two partial unique indexes allow one current session and one current semester per
  school: `UNIQUE ("institutionId") WHERE "isCurrent"`.
- `getCurrentAcademicContext(ctx)` takes the request's context, and the
  `syncAllFacultyAdvisorState()` call becomes per school.
- The test changes school A's current semester and shows school B's is unchanged.

## 4. The 32 AI models: add institutionId (recommended)

Recommendation: give every AI model its own required `institutionId`, set from the
parent row when the row is created, and scope them like the other models.

Why not reach them only through a parent:
- 12 of them point at academic records by plain text IDs with no foreign key (for example
  `ChatConversation.offeringId`, `LearningMaterialVersion.materialId`,
  `LearningLessonRun.offeringId`, `RevisionSession.offeringId`). Nothing in the database
  stops a wrong ID from crossing schools.
- The workers, cron jobs and webhooks load these rows by ID with no user. With the
  school on the row, they take it from there and use a scoped client for everything
  else.
- One rule for all models is simpler to test than per-model join checks, and an index on
  `institutionId` is cheaper than a join on every read.
- The revision leak above needs the school on the question anyway.

Cost: 32 columns and a backfill. Owners can be derived from material → offering, or from
the student's membership; conflicts are listed (section 2).

Operational logs (`AiCallLog`, `RevisionAdminAlert`, `RevisionWebhookIdempotency`) get
the column too. It is required wherever it can be worked out; only alerts may leave it
empty (decision 3).

## 5. Code with no signed-in user

- **Cron jobs** (`ai-ingest`, `revision-generation`, `learning-ai`): the queues stay
  global. Each claimed job runs with `systemAcademicDatabase(job.institutionId)`. A job
  with no owner is refused and alerted, never run unscoped.
- **Webhooks** (`/api/webhooks/ai-ingest`, `/api/webhooks/tutor/questions`) and the AI
  service callback:
  1. Check the signature.
  2. Load the referenced row by ID with a narrow system lookup.
  3. Take the school from that row, never from the payload.
  4. Check that the payload's student, offering and material belong to the same school
     (otherwise 404).
  5. Continue with the scoped client.
- **Super admin replay routes** (`/api/e-learning/admin/revision-generation`,
  `/api/e-learning/admin/learning`): they only re-queue jobs by ID and return no academic
  content. They stay as listed system exceptions (decision 4).
- `systemAcademicDatabase` can be imported only from those files (lint rule, section 9).

## 6. Raw SQL, transactions, caches, files, notifications, live classrooms

- **Raw SQL.** 14 `src` files use it, and the scoped client refuses it.
  - Each statement gets an explicit `"institutionId" = $n`, through one helper that takes
    the request context, and each gets a test.
  - Global job-claim queries (`FOR UPDATE SKIP LOCKED`) are system exceptions.
- **Transactions.** 28 files. They use `ctx.db.$transaction(...)`, so the transaction
  client is scoped too. Step 4 proves with a test that Prisma applies the scope inside
  interactive and array transactions.
- **Caches.** Nothing to change today. Rule: any future cache key includes
  `institutionId`; React `cache()` is per request only.
- **Uploaded files.**
  - New uploads go under `<institutionId>/...`; existing objects stay where they are.
  - Downloads and confirms already go through the material or offering lookup, which
    becomes scoped, so another school's file gives 404 and no signed link.
  - Stewart attachments: the same, through the scoped conversation.
- **Notifications.** Rows are per user in Core, and each user belongs to one school.
  Recipients come from scoped queries. A test checks that publishing in school A
  notifies nobody in school B.
- **Live classrooms.** The LiveKit room is the classroom session ID, and a token is
  issued only after a scoped session lookup (another school's gives 404, no token). The
  room name also gets the school as a prefix, as a second guard.

## 7. Productivity

- **Class timetable.** `loadTimetable` uses `elearningDb` and the global current session.
  It changes to the user's context: their school's current session and semester, and
  their scoped registrations and timetable.
- **Buddy listings.** Same school only (decision 2):
  - add `institutionId` to `BuddyListing`, taken from the creator's membership;
  - list and apply only within the same school;
  - existing listings get their creator's school.
- Tasks, habits and events are per user already.

## 8. Order to convert the 85 files

Groups of 5 to 12 files. Each is one step with its own two-school tests.

| Step | Area | Files |
|---|---|---|
| 7 | Calendar and structure (current session per school) | `academic-structure/*` (5), `shared/academic-calendar.ts`, `shared/curriculum/*` (2), `shared/level-advisor-state.ts` |
| 8 | Sign-up writes and people | `auth/student-signup/*` (2), `auth/staff-signup/*` (1), `student-management/*` (2), `faculty-management/*` (1), `shared/identity.ts`, `shared/auth.ts` |
| 9 | Courses and curriculum | `courses/*` (7), `courses/curriculum/*` (6) |
| 10 | Registration, level advisers, results | `course-registration/*` (3), `level-advisory/*` (1), `grading/*` (4) |
| 11 | Materials, files and ingestion | `learning-materials/*` (3), `shared/course-materials/*` (2), `ai-ingest/*` (2), the ai-ingest cron and webhook |
| 12 | Live classrooms | `classroom/*` (7) |
| 13 | Stewart chat | `stuwart/*` (4), `api/e-learning/stewart/conversations/[id]/messages` |
| 14 | Revision questions | `revision-questions/*` (7), `api/e-learning/revision`, the revision cron and webhook, the `scopeKey` fix |
| 15 | Learning AI | `learning-ai/*` (7), the learning cron, both admin replay routes |
| 16 | Pages that query directly, and Productivity | 7 `features/e-learning/**/PageView.tsx` move their queries into services; `productivity-layer/academics.ts`; Buddy listings |

## 9. Lint rule

- An ESLint `no-restricted-imports` rule forbids `@/lib/database/elearning` and
  `@/generated/prisma-elearning`, except in:
  - `src/lib/database/elearning.ts` (defines it);
  - `src/services/e-learning/tenancy/**` (builds the scoped and system clients);
  - `scripts/**` (reviewed commands: ownership, CCMAS import, test setup);
  - tests (`**/__tests__/**`, `tests/helpers/**`).
- A second entry allows `systemAcademicDatabase` only in the cron, webhook, worker and
  replay files listed in section 5.
- During steps 7–16 a temporary list holds the files not yet converted.
  `check:architecture` fails if a file is added to it, so it can only shrink. Step 17
  deletes it.

## 10. Speed

Today one E-Learning request can look up the membership three or four times:
- the session read;
- `requireAcademicMembership` (2 queries);
- services that call `requireElearningSession` again.

Plan:
- `requireAcademicContext()` makes one Core query (the user with their membership and
  institution) and one E-Learning query (the workspace, by primary key). It returns
  `{ userId, role, institutionId, db }`.
- It's wrapped in React `cache()`, so a layout and page share it.
- Route handlers resolve it once and pass `ctx` to services. Services never look it up
  again.
- The scoped client is built once per request.
- The write check on user references in the scoped client batches its membership
  lookup into one query per write (it does already).

## 11. Release: local → staging → production

E-Learning has no migrations, so each E-Learning schema step is a numbered SQL file in
`prisma/elearning/patches/` (idempotent, in one transaction), with a matching undo file
and the same change in `schema.prisma`. The Buddy listing column is a Core migration.

Before every schema or data step, in each environment: back up the E-Learning database
(and Core when the step touches it), with `pg_dump` or a noted Supabase restore point.
Assume nothing about staging's data until the preview has been run there.

**Release 1 (steps 1–4), staging first, then production:**
1. Apply the step 1 patch and the Core migration. The patch goes on **before** `db push`:
   on a database that has rows, push otherwise stops at its "unique constraint will be
   added" warning. Then push and the rest, as in `docs/deployment.md`. Never pass
   `--accept-data-loss`.
2. Run the ownership preview. If it lists anything, stop and resolve it by hand. Then
   `--apply` (it asks you to type each host).
3. Deploy step 3, so every new record gets its school.
4. Run the ownership command again, for records saved before the deploy.
5. Only at zero unowned academic rows: apply the step 4 patch (required column) and set
   Covenant's `isReady` to true.

**Release 2 (steps 5–17):** none of these goes to production on its own. Finish them all,
test them together on staging, then release them together. Order inside the release:
deploy the code, then apply the step 17 patch (required on AI models and Buddy listings)
once the ownership command shows zero there too.

Undo:

| Step | How to undo it |
|---|---|
| New indexes and columns (1) | Drop them (undo file beside the patch) |
| Ownership apply (2, 4) | `--undo=<file>` empties exactly the IDs it filled (only before the column is required) |
| Writes set the school (3) | Vercel rollback. The column is still optional, so older code works |
| Required column (4) | `DROP NOT NULL` |
| Release 2 code | Vercel rollback, after recreating the global uniques (step 6) |
| Dropping the global uniques (6) | Recreate them. This works until a second school reuses a code, which can't happen before phase 3 |

## Steps

| # | Step | Changes behaviour? |
|---|---|---|
| 1 | Additive patch: per-school unique indexes, one-current-per-school indexes, nullable `institutionId` and indexes on the 32 AI models; nullable `institutionId` on `BuddyListing` (Core migration) | No |
| 2 | Ownership command (preview and apply), run locally. You run it on staging, then production | Data only |
| 3 | Every create, createMany, upsert, nested create and raw INSERT on the 33 academic models, the 32 AI models and `BuddyListing` sets `institutionId`, from the parent record or the verified membership. Reads don't change. A check fails if any code can save one of these without a school: the E-Learning and Core clients refuse such a create, the tests cover every create path, and a test lists every raw INSERT | No for users |
| 4 | Rerun the ownership command. Only at zero: required `institutionId` on the 33 academic models (the 54 foreign keys then check every row), and Covenant's `isReady` set to true | No for users |
| 5 | Foundation: `requireAcademicContext()`, `systemAcademicDatabase()`, not-found mapping (another school's ID, a failed `connect`, a cross-school user reference all give 404), AI models allowed in the scoped client (and the ownership metadata generator limited to the reviewed models), the transaction test, the lint rule with its shrinking list | No |
| 6 | Codes per school: make the five global-code lookups per school, drop the global uniques, and add the two-school fixture with identical names, plus its first tests | Only codes: a code is now unique within a school |
| 7–16 | Convert the groups in section 8, one step each, each tested with the identical-name fixture | Yes, area by area (released together) |
| 17 | Required `institutionId` on the AI models and Buddy listings, and delete the temporary lint list | No for users |

## Checkpoints

Stop for review after:
1. steps 1–2;
2. steps 3–4;
3. steps 5–6 (foundation and codes per school);
4. steps 7–10 (calendar to results);
5. steps 11–15 (materials to learning AI);
6. steps 16–17 (the end).

Between checkpoints, carry on without asking, and run the tests after every step. Stop
and ask if a test fails or the owner of a record is uncertain.

## Decisions (23 Dec 2026)

1. Covenant's `isReady` becomes true once `institutionId` is required and nothing is
   unowned (step 4).
2. Buddy listings are same school only.
3. AI `institutionId` is required wherever it can be worked out; only alerts may be empty.
4. The super admin replay routes stay as listed exceptions.
5. Revision questions are never shared between schools.
6. Matric number and staff ID are unique per school.
7. Nothing is assumed about staging's data until the preview has been run there.
8. Existing uploaded files stay where they are; new uploads go under the school's folder.

## Tests

Two test universities, A and B, with the same college, department, programme, course,
session and semester names, and the same matric number and staff ID. For every area:
- A can't read, list, search, count, change or delete B's records.
- That includes direct IDs, nested includes, `connect` by ID, and relation filters. Each
  gives 404 or an empty result, never B's data, and never 403.
- Changing A's current session or semester leaves B's alone.
- Cron jobs and webhooks attribute work to the right school, and refuse a job or payload
  whose IDs span schools.
- Revision questions, Stewart conversations and learning plans never cross schools, even
  with the same subject and curriculum.
- File downloads, classroom tokens and notifications stay within the school.
- The Productivity timetable shows only the user's school; Buddy listings follow
  question 2.
- An unknown or inactive membership is refused, never shown everything.
- A super admin gets no academic data.
- Covenant: a test with Covenant-shaped data checks that a student, lecturer, HOD and
  DAPU still see their own pages after each step.
