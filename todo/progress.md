# Progress: roles, onboarding and academic separation

Working file for [roles-and-onboarding.md](roles-and-onboarding.md) and
[phase-2-academic-separation.md](phase-2-academic-separation.md). If a session ends, read
this first and carry on from **Next**.

## How we work (from 23 Dec 2026)

- Build everything left, phase 2 step 3 to the end of phase 7, without stopping for approval.
  This replaces the checkpoints.
- Keep the planned order; finish phase 2 before phase 3.
- After each step: the affected tests. After each phase: typecheck, lint, check:architecture,
  build and the full `npm test`.
- Commit each passing step on `ysabel/roles-and-onboarding` ("feat:", "fix:" or "test:").
  Never commit failing work. Never push, merge, force, reset, restore, stash or clean.
- Never skip, delete or loosen a test to make it pass.
- Unclear: pick the safest option that fits the plan, write it under Decisions, carry on.
- Before each commit, read the diff for missing permission checks, data crossing schools,
  and saves without a school.
- Stop only for: a hosted database, a real secret, a real email; the same problem failing
  after three different attempts; a plan contradiction that affects security or data.
- Never: connect to staging or production, read an .env backup, build "university leaves".
- Playwright tests create their own data in the local **test** database only.

## Change of approach (23 Dec, from you)

- "Stop running the tests and checks, just build it out, then we can fix the bugs." From phase 2
  step 7 on: no test, lint, architecture or build runs per step. I still write the tests the plan
  needs and commit each step so nothing is lost, but those commits are untested. One full run of
  everything at the end, then fix.

## Done

- Phase 0, phase 1 (committed and pushed earlier).
- Phase 2 step 1: per-school keys patch, AI `institutionId` columns, `BuddyListing.institutionId`.
- Phase 2 step 2: `npm run elearning:ownership` (preview, `--apply`, `--only`, `--undo`).
- Phase 2 step 3: every academic and AI write sets `institutionId` (ownership guard on the
  E-Learning client), Buddy listings take the creator's school, check tests, `--workspace`,
  the staging guide in `docs/deployment.md`, old manifest backfill deleted.

- Phase 2 step 4: `institutionId` required on the 33 academic models (patch
  `20261224_academic_owner_required.sql` + undo), `--ready` / `--not-ready`, local dev
  database updated (preview showed 0 records, so nothing to fill).

- Phase 2 step 5: `requireAcademicContext()`, `systemAcademicDatabase()`, 404 mapping, AI
  models in the scoped client, reviewed-models generator, transaction test, lint rule with
  `scripts/architecture/elearning-access.json` (83 files not yet scoped; may only shrink).

- Phase 2 step 6: session, college, department, programme and course codes/names, matric numbers
  and staff IDs unique per school (`20261224_per_school_codes.sql` + undo); lookups include the
  school; `twoSchoolScenario()` fixture with identical names and its first tests.

- Phase 2 step 7 (untested): calendar, CCMAS reference, time frames, timetable, curriculum
  helpers and adviser state use the school's client; current session and semester per school;
  every page and action passes its request's context; 9 files off the list (74 left).

- Phase 2 step 8 (untested): sign-up options, student and staff sign-up, the profile helpers,
  HOD course and lecturer lists, assignment history and course rosters per school; sign-up
  files use `systemAcademicDatabase` (66 files left on the list).

- Phase 2 step 9 (untested): `courses/*` and `courses/curriculum/*` take the request's scope;
  callers in later steps' files (classroom, grading, Stewart, revision, Productivity) use
  `academicScopeForUser` until their own step; two-school test for courses and curriculum
  (53 files left on the list).

- Phase 2 step 10 (untested): `course-registration/*`, `level-advisory/*`, `grading/*` and
  `shared/timeframes.ts` take the request's scope; raw SQL allowed on the scoped client only
  with `"institutionId" = ${school}`; two-school test (44 files left on the list).

- Phase 2 step 11 (untested): materials, downloads, ingestion per school; uploads under
  `<institutionId>/`; webhook takes the school from its own task row (`tenancy/system-lookups.ts`);
  worker is a reviewed queue file (`queueFiles` in elearning-access.json, source test);
  classroom uses a transitional `classroomScope` until step 12 (37 files left).

- Phase 2 step 12 (untested): `classroom/*` take the request's scope; LiveKit room is
  `<institutionId>:<classId>`; two-school test (30 files left).

- Phase 2 step 13 (untested): `stuwart/*` and the messages route take the request's scope;
  raw locks filter on the school; advisory locks allowed as is; revision and learning AI callers
  use a transitional `studentScope` until steps 14–15; two-school test.

- Phase 2 step 14 (untested): `revision-questions/*` and the revision route take the scope. The webhook
  takes the school from our own teaching event (or, for a replay, our stored receipt), never the payload.
  The revision worker and the context sweep are queue files: they claim across schools, then run each
  job on its school's client, and refuse a job with no school (NO_SCHOOL, plus an admin alert). The
  school is now part of `scopeKey`; the global `[scopeKey, canonicalHash]` key is dropped
  (`20261224_revision_per_school.sql`). New `npm run elearning:revision-scope-keys` rehashes existing
  questions. Two-school test (19 files left).

- Phase 2 step 15 (untested): `learning-ai/*` and the learning route take the scope; `callAi(scope, ...)`
  saves each AI call log on the school's client. The lesson worker and snapshot refresh are queue
  files (activities without a school are refused with NO_SCHOOL). The two super-admin routes keep
  their read-only overviews across schools; a change finds the row's school first and runs there.
  Transitional `studentScope` helpers are gone. Two-school test (8 files left).

- Phase 2 step 16 (untested): the six pages and the layout that read directly now read through
  `requireAcademicContext()`; `getOfferingDetail(scope, ...)`; the Productivity timetable reads the
  owner's own school; Buddy browse, detail, apply/accept and the assistant's Buddy tools see only
  the viewer's verified school (another school's listing is "not found"). `notYetScoped` is empty.

- Phase 2 step 17 (untested): `institutionId` is required on the 31 AI tables
  (`20261224_ai_owner_required.sql`, same refusing default as the academic tables; admin alerts stay
  optional) and on Buddy listings (Core migration `20261224120000_buddy_listing_school_required`,
  which refuses while any listing has none). The duplicate FacultyProfile indexes are dropped when no
  constraint uses them (`20261224_drop_duplicate_indexes.sql`) and no longer created. The
  `notYetScoped` lists are gone; a source test limits `academicScopeForUser` to Productivity.
  **Phase 2 is built.**

- Phase 3 (untested): university requests (`/onboard`: email code, form with the directory search,
  documents to a private bucket, status, fix and resend after a rejection); the super admin's review
  screen (E-Learning → Requests: checks, approve, reject with a reason, resend the link, 60-second
  document links); approval creates the school in SETUP plus an institution admin with a one-time
  48-hour set-password link (`/set-password`); university stages SETUP / STAFF_OPEN / LIVE; module
  switches for E-Learning, Productivity and Marketplace (super admin's institution editor, audited,
  checked on the server); workspace cards follow them; sign-up lists and accepts schools by stage.
  Migration `20261224130000_university_onboarding`.

- Phase 4 (untested): the institution admin area at `/institution-admin`: setup checklist (email domains for
  students, lecturers and DAPU; colleges, departments, programmes typed in or uploaded as CSV with a template,
  preview, row errors, all or nothing, update by code; semester names), then "Open staff sign-up" (opens the
  academic workspace) and "Open student sign-up", and managing admins (invite with a one-time link, resend,
  remove; never yourself or the last active admin). Everything is audited. `requireSchoolAdmin()` in tenancy is
  the only way these requests reach the school's academic data. New E-Learning column
  `AcademicWorkspace.semesterNames` (db push).

- Phase 5 (untested): staff approval. Staff sign up as the lecturer or DAPU they are, with a PENDING membership
  (Core migration `20261224150000_staff_approval`, which also moves staff who were waiting as students); they see
  only `/pending-approval` and nothing staff-only works. The institution admin approves DAPU, and lecturers while
  their department has no HOD (admin area "Staff approvals"); the HOD approves their department's lecturers
  (`/hod/e-learning/staff`). Decisions lock the membership, are audited (the review history), and email the
  applicant; reviewers are emailed about new sign-ups. HOD is now a responsibility: the account stays "faculty"
  and DAPU's appointment makes the session act as "hod" (`tenancy/responsibilities.ts`); DAPU appoints and removes
  HODs at `/dapu/e-learning/hods`, with the level adviser warning. HOD sign-up is refused.
  `npm run elearning:hod-responsibility` converts existing HOD accounts.

- Phase 6 (untested): several level advisers per level. A lecturer advises one level per session and a HOD can't
  advise (E-Learning patch `20261224_several_advisers.sql`, before db push). Any adviser of the level may decide;
  the first decision wins and the others see who decided and why (`adviserDecidedByUserId`, `adviserDecidedAt`,
  `adviserNote`; the HOD's as `hodDecidedByUserId`). A level with no adviser sends registrations straight to the
  HOD, marked "No level adviser" (`noLevelAdviser`), and when a level's last adviser leaves (removed, or appointed
  HOD) the students already waiting move to the HOD. The HOD approvals page warns about levels without an adviser,
  with a link to appoint one. "Keep last year's advisers" on the HOD's adviser page previews who carries over, who
  can't and why, and which levels stay empty, then saves in one go.

- Phase 7 (untested): the HOD sends a course's results back to the lecturer with a note (required); the lecturer
  sees it on their results page and can submit again even after the upload window has closed. Approving records
  who approved and when, and stores the department's name on each result. Both are audited and tell the lecturer.
  Programmes have a length of 1 to 7 years (DAPU's new Programme Length page); every level list and check now comes
  from it: sign-up (SIGNUP_SCOPE is gone; every college, department and programme is offered), course structures,
  level advisers and HOD results. DAPU sets session and semester dates; semester names come from the institution
  admin's list. Department merge: the institution admin starts it (and can cancel), DAPU completes it on Heads of
  Department by choosing the HOD; programmes, students, lecturers and courses move, old results keep the old name,
  and the emptied department is removed. E-Learning patch `20261224_programme_years_and_merges.sql` (after push).

- Browser tests 1–7 (written, not run): `e2e/onboarding/*.spec.ts` with `npm run test:e2e:onboarding`, against the
  local test databases only (own dev server on port 3110, output folder `.next-e2e`).

## In progress

- One full run: typecheck, lint, architecture check, build, unit and database tests, the onboarding browser tests.

## Next

- Fix what the run finds, then the final report.

## Decisions made for you

(Each one: what, why, date.)

- **The school is set in one place, a Prisma extension on the E-Learning client** (23 Dec).
  Every create, upsert and nested create takes its school from its parents, the record it
  hangs off, and the verified memberships of the users it names. Callers only pass a school
  where a record has no parent (a session, a college, a course), and they read it from the
  verified membership (`requireAcademicSchool`). Why: one place to get right instead of ~150
  call sites; a new write can't forget it.
- **Two schools in one write → 404 "Not found"; none → refused (500)** (23 Dec). 404 like any
  cross-school access, so it doesn't reveal the other school's records. Only revision admin
  alerts may stay empty (decision 3 in the phase 2 plan).
- **Users without a verified email give no evidence** (23 Dec). Same rule as access: an
  unverified membership can't place records in a school.
- **A child of an older record that has no school yet stays empty too** (23 Dec), because the
  `(institutionId, parentId)` foreign key would refuse a school on the child. The ownership
  command fills both in, and step 4 makes the column required, which ends this.
- **Core isn't wrapped** (23 Dec). Only `BuddyListing` needs a school there; the Buddy service
  sets it from the creator's verified membership and refuses non-members. A source test
  keeps every Buddy listing write in that service.
- **Unknown teaching event on the revision webhook → 404 `TEACHING_EVENT_NOT_FOUND`** (23 Dec).
  The receipt needs the event's school; without an event there's nothing to own it.
- **Advisory locks may run on a school's client as is** (24 Dec). `SELECT pg_advisory_xact_lock(hashtext(?))`
  reads no table, so the raw-SQL rule allows exactly that form.
- **Queue workers claim jobs globally, then work per school** (24 Dec). The plan keeps queues
  global. Workers are listed in `queueFiles` with the only tables they may touch globally (a
  source test checks it); everything else runs on `systemAcademicDatabase(task.institutionId)`.
  A task with no school is set to ATTENTION with a message and logged, never run.
- **Webhooks find the school with a narrow lookup** (24 Dec): `schoolOfRow()` in tenancy returns
  only the owning school of one row by ID.
- **Raw SQL on a school's client must contain `"institutionId" = ${thatSchool}`** (23 Dec).
  The scoped client checks the statement's text and values before running it; anything else
  is refused as before. It's a guard rail for the plan's "explicit institutionId in every
  statement" rule, not a SQL parser, so raw statements still need review.
- **Another school's result, registration or adviser assignment gives 404** (23 Dec), and a
  missing result is now 404 instead of 400.
- **A lecturer check on another school's course or offering gives 404, not 403** (23 Dec).
  The plan's tests say "never 403" for cross-school access. When the assignment is missing,
  one extra count tells "not in your school" (404) from "not assigned" (403).
- **Sign-up uses the system client for the school it was given** (23 Dec). There is no
  signed-in member yet, so `requireAcademicContext()` can't apply; the school comes from
  `registrationInstitution` (approved, E-Learning on) and every read and write goes through
  `systemAcademicDatabase(institution.id, "sign-up")`.
- **Level Adviser state follows each lecturer's own school's current session** (23 Dec).
  Pulled forward from step 7: the global "current session" linked lecturers to another
  school's assignments and the foreign keys refused it.
- **`--workspace=<institutionId>` on the ownership command** (23 Dec). Nothing else creates an
  AcademicWorkspace yet; it requires an approved, active Core school and starts not ready.
  Phase 3's admin onboarding will create it for new schools.
- **Required, but optional to Prisma when creating** (23 Dec). The academic column is
  `String @default(dbgenerated("academic_owner_required()"))`: the default is a function that
  raises an error. Prisma's create types don't demand the school (the guard fills it from the
  parents, as you asked: "from the parent record"), and the database still refuses any row
  without one, raw SQL included. A plain `String` would have forced every nested create to
  pass the school by hand.
- **Opening Covenant's workspace is a command, not part of the patch** (23 Dec):
  `--ready=<institutionId>` refuses unless the columns are required, no academic record is
  empty, and the school is approved and active. The patch can't know which school is
  Covenant, and a separate step can be undone with `--not-ready`.
- **The ownership command's database test undoes the step 4 patch for its own run** and
  applies it again at the end (23 Dec). That keeps the academic fill tested and checks both
  patch files. Two tests that saved deliberately unowned academic rows now check the database
  refuses them instead, and a third school's rows stay invisible.
- **`requireAcademicContext()` also requires E-Learning to be switched on for the school and its
  workspace to be ready** (23 Dec). The first matches today's `requireElearningSession`; the
  second is the plan's readiness gate. So Covenant's workspace must be opened (`--ready`)
  before release 2 goes out, and new schools get theirs from phase 3's onboarding.
- **Cross-school writes give 404, including a user from another school** (23 Dec). Prisma's
  not-found, missing-relation and foreign-key errors inside a school's client become 404.
  Unsupported operations (raw SQL, unknown models) stay 403: they're programming mistakes,
  not another school's data.
- **Required to-one links involving an AI model have no database key across schools** (23 Dec).
  Prisma can't filter a required to-one include, so they rely on the guard (a new AI record
  takes its parent's school) and the ownership command (linked records share one school).
- **The temporary list lives in `scripts/architecture/elearning-access.json`** (23 Dec), read
  by ESLint, with a frozen copy of the starting 83 files; `check:architecture` fails on a new
  entry or a stale one.
- **Revision questions keep their global `[scopeKey, canonicalHash]` key until step 14** (23 Dec).
  Step 14 puts the school into `scopeKey` (the leak fix), which makes that key per school by
  itself; dropping it now would break the webhook's exact-duplicate lookup for no gain.
- **Existing revision questions are rehashed by a script, not a patch** (24 Dec). The key is a
  hash worked out in code, so `npm run elearning:revision-scope-keys` recomputes it per school. It
  only changes a row whose stored key is exactly the old key from its own columns, and lists any
  other row for a person to check. Run it right after the step 14 release: until then, existing
  cards are hidden, not lost.
- **The scoped client allows two more raw statements as is** (24 Dec): `hashtextextended(?, 0)`
  advisory locks (one value) and `SET LOCAL search_path` with no values (used by the vector search).
- **Pages keep their reads inline, on the request's school client** (24 Dec), rather than moving
  them into new services: it's the same protection with fewer moving parts.
- **`academicScopeForUser` stays, for Productivity only** (24 Dec). Productivity isn't an E-Learning
  request (it also runs for assistant tool calls), so it reads the owner's verified school. Step 17
  limits who may import it.
- **Buddy users without a verified school see no listings** (24 Dec), and legacy listings with no
  school are hidden until the ownership backfill gives them their creator's school.
- **Super-admin E-Learning tools see every school** (24 Dec): the learning and revision
  overviews are platform operations, so their reads stay global (listed with the queue files).
  Every change they make finds the row's school first and runs on that school's client.
- **Revision jobs with no school are refused, not run** (24 Dec): status FAILED, code `NO_SCHOOL`,
  and an admin alert. Admin alerts stay global: they're for super admins.
- **Elective courses and CCMAS-derived courses are matched within the DAPU's school only**
  (23 Dec): an elective ID from another school counts as one that doesn't exist.
- **Services not yet converted that are handed a user ID use `academicScopeForUser(userId)`**
  (23 Dec): that user's verified school, or nothing at all. Removed in steps 13 to 16.
- **Fixture schools have ready workspaces** (23 Dec), since actions now go through
  `requireAcademicContext()`.
- **The old manifest backfill and its guides were deleted** (23 Dec), as you asked; the tests
  that only covered it went with it. `generate-academic-ownership.mjs` stays.

- **Existing schools are LIVE with Productivity on; Marketplace is on only for Covenant** (24 Dec).
  The migration sets `marketplaceEnabled` for identityKey `NG:covenant university` only. Nothing
  changes for today's users.
- **Students with no university keep Productivity and Marketplace** (24 Dec). The switches belong
  to a school; refusing them would lock out accounts made before memberships. E-Learning needs a
  school, so their E-Learning card is hidden.
- **E-Learning "on but not set up" means the school isn't LIVE yet** (24 Dec): the card says "Your
  school is still setting this up" and the server still refuses until the workspace is ready.
- **Request codes go through the email outbox and are delivered at once** (24 Dec), so a failed
  send is retried. Codes are never in the subject.
- **A rejected requester reopens the request by confirming their email again** (24 Dec), with a
  fresh code, instead of a separate link. They see the reason, fix it and send it again.
- **Approving a school that's already here (Covenant) keeps its stage and switches** (24 Dec), so
  its users keep working. A new school starts in SETUP with E-Learning and Productivity on and
  Marketplace off.
- **The set-password link is returned to the reviewer only outside production** (24 Dec), for
  local testing. In production it is only in the email.
- **The staff ID file is deleted after either decision** (24 Dec); the letter and NUC licence stay
  for the record.
- **The admin login must not be any school's address** (24 Dec): the directory domains, every
  institution's domains and every role domain, including subdomains.
- **Sign-up stages** (24 Dec): SETUP accepts nobody; STAFF_OPEN accepts DAPU, lecturers and HODs;
  LIVE accepts everyone. The list shows students only LIVE schools and staff STAFF_OPEN and LIVE
  ones; sign-up start, verify and Google/Microsoft context refuse the wrong stage on the server.
- **Requester session is a signed, 2-hour, httpOnly cookie naming the request** (24 Dec). Uploads
  and submission read the request from it, never from the browser's body.

- **Domains must belong to the school** (24 Dec): one of its known domains (from the directory) or a subdomain
  of one, never a public provider, never another school's. Anything else is added by AkadVerse. That stops an
  admin claiming another university's addresses.
- **Once a school is LIVE, only AkadVerse changes its email domains** (24 Dec). The plan says super admins
  approve domain changes after a school is live; until an approval flow exists, the super admin's institution
  editor is that path.
- **Nothing is deleted from the structure** (24 Dec): typos are fixed by renaming (code and name). Deleting a
  college, department or programme can strand student and staff records; it can come later with checks.
- **A college counts as done only with a department, and a department only with a programme** (24 Dec), so
  nobody signs up into an empty department.
- **Audit rows for academic changes are written right after the change** (24 Dec): the academic records are in
  the E-Learning database, and the audit log is in Core, so they can't share a transaction. Core changes
  (domains, stage, admins) write their audit row in the same transaction.
- **"Open staff sign-up" also opens the academic workspace** (24 Dec), because DAPU and lecturers need E-Learning
  from their first day. Closing it again stays with AkadVerse.
- **The institution admin opens student sign-up** (24 Dec), once DAPU has published at least one programme's
  courses. The plan says students join "after DAPU's courses are published" without saying who opens it.
- **Admins and sign-up controls appear once the checklist is complete** (24 Dec), as the plan says ("they only
  see the checklist until it's done"). The server doesn't block admin changes during setup, so a compromised
  admin can still be removed at any time.
- **Admins can't remove themselves** (24 Dec): another admin does it, which keeps the last-admin rule simple.
- **An old link expires instead of being marked used** when a new one is sent (24 Dec), so "used" always means
  the person set a password. "Resend invite" is refused once they have.

- **HOD is worked out per request, not stored as a role** (24 Dec). The account's role stays "faculty"; a HOD
  appointment (the existing HodProfile) makes the session act as "hod", so the HOD area and every HOD check work
  unchanged, and removing the appointment makes the same account a lecturer again on its next page load. Old
  "hod" accounts keep working until the conversion script runs.
- **Staff get their requested role at sign-up, with a PENDING membership** (24 Dec), instead of "student". So
  waiting staff never get student features, and every staff check refuses them until approved. The proxy sends
  them to `/pending-approval`.
- **Staff who were waiting as students move to their requested role, waiting** (24 Dec), in the migration. They
  lose student access, as the plan requires. A waiting HOD sign-up waits as a lecturer.
- **Rejected staff keep their account and see the reason** (24 Dec); they can't use anything. Nothing is deleted.
- **Reviewers are told by email** (24 Dec): the HOD of the lecturer's department, or the institution admins.
  There's no in-app notification centre for these roles yet.
- **Appointing a level adviser as HOD ends their adviser role for the current and later sessions** (24 Dec), after
  DAPU confirms. Earlier sessions stay as history. The page shows the warning before DAPU submits; the server
  refuses without the confirmation.
- **"Last year" is the session just before by name** (24 Dec): "2025/2026" before "2026/2027". Session dates
  are optional, so names are the only order every school has.
- **A carried-over adviser who already advises a level this session is skipped, not moved** (24 Dec), with the
  reason shown. Running "Keep" twice adds nobody.
- **Registrations waiting for an adviser move to the HOD only when the level has no adviser left** (24 Dec). While
  one adviser remains, nothing moves. Moved registrations stay with the HOD even if an adviser is appointed later,
  so nobody's registration is reviewed twice.
- **The "approved lecturer" check lives in `shared/identity.ts`** (24 Dec), the one E-Learning file meant to read
  Core users. Audit rows from E-Learning services (HOD appointments, results, programme years, merges) are written
  through the Core client after the change, as the institution admin's are; the architecture check doesn't forbid it.
- **Sign-up offers every college, department and programme of the school** (24 Dec), replacing the fixed testing
  list. Who can sign up is already controlled by the school's stage. Not limited to programmes with a published
  course structure, because Covenant's existing programmes would disappear from sign-up.
- **Existing programmes get enough years for the levels they already use, at least 4** (24 Dec), in the patch. New
  programmes default to 4. Shortening is refused while students, course structures or current advisers use a level
  that would go.
- **A sent-back sheet can be resubmitted after the upload window closes** (24 Dec), because the HOD asked for the
  fix. A note of 5 to 1,000 characters is required to send back.
- **Semester order comes from the institution admin's list of names** (24 Dec); schools without names type one, as
  before. Dates are saved as midnight UTC on the chosen day. Semesters must fall within the session's dates (when
  set) and can't overlap.
- **The onboarding browser tests set sign-up codes in the test database** (24 Dec) instead of reading email: their dev
  server uses a known secret and no email key, so nothing is sent. They pick a real university (Bells University of
  Technology) from the public directory the form uses, because a school not in the directory can't join.
- **Merges** (24 Dec): only one open merge per department; programmes with the same name in both departments must be
  renamed first; the HOD may be any approved lecturer of either department (a HOD of a third department can't);
  choosing a level adviser needs DAPU's confirmation and ends that role, as with appointing a HOD. Both old HOD
  appointments end. The emptied department is removed; the merge record keeps both names. The admin who started it
  is stored as a plain ID (`startedByAdminId`), since admin accounts aren't school members.
- **Lecturers whose department gets a HOD while they wait move to that HOD** (24 Dec): the admin's decision checks
  for a HOD again just before saving and refuses if there is one.

## Problems

- The Marketplace switch is checked in `getActiveSession` and `requireStudent`, but has no test of
  its own yet (they need a signed-in session); covered by the browser tests later.

- `learning-ai/plans.ts` logs a course offering's ID in `AiCallLog.courseId`. The ownership
  map accepts either a course or an offering there, so it gets the right school. Not changed:
  renaming the stored value would break replay of existing requests (REQUEST_ID_CONFLICT).
- `setCurrentSession` / `setCurrentSemester` still clear `isCurrent` in every school and take
  any ID. Planned for step 7 (current session per school). Adviser state is already per school,
  so it stays correct meanwhile.
- Rows left in the local test database by older test runs had no school; the guard refused
  them. Fixed by rebuilding it with `npm run test:db:setup` (the test database only).
