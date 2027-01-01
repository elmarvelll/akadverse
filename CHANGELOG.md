# Changelog

Notable changes to AkadVerse, newest first. Dates are when the work was
committed, not when it was deployed. The name in brackets is who made the
change.

**Adding an entry:** in the same pull request as your change, add a line under
`Unreleased` in the right group (Added, Changed, Fixed, Removed), ending with
your name. Write what changed for someone using or working on the app, not the
commit message. When a batch is released, move `Unreleased` into a dated
section.

## Unreleased

- Added announcement result loading states for author/read/view filters and pagination, shared with student and faculty timetable loading indicators. (Codex)

- Redesigned announcement filters with selectable author chips, an All/Unread toggle, clear filters, and responsive spacing. (Codex)

- Added an accessible timetable loading skeleton while student and faculty filters update their results. (Codex)

- Added segment-only student/faculty timetable filtering, staff-role and read-status announcement filters, clearer inactive-semester guidance, and simplified registration status text. (Codex)

- Added My Courses with a standalone registration/deadline countdown, reshaped the student overview around academic status, timelines, recent announcements and today’s timetable, and documented the independent student–adviser–HOD registration architecture. (Codex)

- Applied and verified the approved staging announcement metadata and independent read-state schema update. (Codex)

- Separated eligible student learning from registration approval, added independent DAPU/lecturer announcements and read state, shared academic timelines, Applications, calendars, scoped timetables, profiles and themes; requires the student/lecturer operations SQL patch. (Codex)

- Provisioned the two Covenant University staging test staff accounts as approved lecturers with DAPU appointments, with explicit test-provisioning audit records and private local credentials. (Codex)

- Read current institution email domains during signup so database updates no longer leave the previous faculty domain cached. (Codex)

- Run staging Vercel functions in Frankfurt, close to the E-Learning database. (Codex)
- Redirect signed-out users visiting DAPU E-Learning to login instead of showing a server error. (Codex)

- Compacted the Teams staff action, removed performance timing instrumentation across the app and Python assistant, and repaired validation fixtures and fresh database setup. (Ifezue Marvelous)

- Made calendar document saving and publication confirmation-only without requiring a typed reason, while retaining change history. (Codex)

- Added non-blocking, session-scoped timetable and calendar upload checkpoints to academic setup progress without changing activation or access rules. (Codex)

- Simplified timetable draft/publication confirmation, kept programme/level/course-code filters, and removed the duplicate published lecture entry list. (Codex)

- Removed optional teaching-day settings, legacy per-course day preferences and weekend gating, and changed timetable workbook preview filters to programme and level with exact audience matching. (Codex)

- Added independent and combined course/level dropdown filters to timetable workbook previews, with clear filters and pagination reset. (Codex)

- Replaced DAPU calendar spreadsheets with private PDF/Word uploads and published downloads/previews, and replaced the venue registry and room checks with plain timetable venue text. Apply the venue-removal migration alongside the updated application. (Codex)

- Fixed DAPU dark-mode form and confirmation text, compacted timetable filtering, aligned calendar filters, and made timeline activities primary with optional names. (Codex)

- Improved DAPU operational dark-mode headings and compact hover links, aligned calendar/timetable import guidance and file selection with curriculum imports, added confirmed timetable draft revisions and schedule filters, and added independent department/level application filters. (Codex)

- Fixed curriculum row navigation while keeping Duplicate version independent, simplified the back link, and repaired missing DAPU Teams and academic import schema updates with safe setup notices. (Codex)

### Added

- The student list CSV has a required school email column. It must be on the university's student email domain and used once. The Students page shows and searches it. Files made from the old template need the new column. Needs the E-Learning patch `20261231_student_emails.sql`, before `prisma db push`. (Ysabel)
- Pages open at once with grey placeholders while their data loads, in every area (students, lecturers, HODs, DAPU, institution admins, super admins, marketplace, Productivity), instead of waiting on the previous page or showing a spinner. (Ysabel)
- Added semester-bound timetable and calendar Excel previews, explicit audience/venue mapping, signed idempotent drafts and versioned publication; relocated programme settings into the DAPU Configuration Panel, archived retired DAPU course-structure screens, reused the shared theme and confirmation dialogs, and added audited least-privilege Teams delegation. Apply the new Core delegation migration and E-Learning import migration before use. (Codex)

- Added an institution-scoped DAPU application-request notification inbox using the existing Core notification store and broadcaster, with persistent read state, bounded SSE synchronization, hidden-tab cleanup and links to Applications & Requests; actual request-transition triggers await the request workflow. (Codex)
- Added persisted DAPU calendar/PDF versions and Excel/CSV event imports, role-aware operational timelines, registration application history, lecture/examination timetable editing and publication, academic announcements, shared institutional updates and deadline notifications, with transactional period closure and append-only history. Requires the new academic operations SQL patch. (Codex)

- Added DAPU session lifecycles, automatically generated semesters, level-based curriculum assignments and history, persisted academic readiness with operational access guards, and paginated HOD management with reusable confirmation dialogs; teaching offerings now retain their semester identity. (Codex)

- Documented future AkadVerse timetable integration, including the existing timetable foundation, approval workflow, conflict checks and scoped faculty/student visibility. (Codex)

- Curriculum allocation, import and course selection sections can collapse without resetting their contents; allocation Actions use an upward chevron, and the allocation totals banner is removed. (Codex)

- Course and curriculum upload panels include keyboard-accessible Guidelines tabs and downloadable template guides with institution references; draft allocation actions appear in an animated Actions dropdown with Edit, Deactivate/Activate and Remove. (Codex)

- Curriculum imports accept institution programme full names and Compulsory course types, with updated templates, labels and filters; ambiguous names are rejected and legacy codes/Core values remain compatible. (Codex)

- Course creation, editing, curriculum allocations and Excel/CSV imports accept zero credit units, while rejecting missing, negative and fractional units; the Excel template now allows 0–30. (Codex)

- Course Management supports optional owning programmes on creation, editing and Excel/CSV imports, with institution/department validation and programme-aware catalogue filtering; adds an additive Course programme patch. (Codex)

- DAPU Course Management now imports Excel/CSV files through validation, preview and explicit confirmation, preserving matching existing courses and rejecting conflicts; its template downloads as a styled .xlsx workbook. (Codex)
- DAPU curriculum course selections now persist across debounced searches, department filters and pagination, with local loading feedback; bulk import appears before manual allocation, file/template controls use buttons, and curriculum panels and dashboard use reduced-motion-aware Framer Motion transitions. (Codex)
- DAPU Curriculum Management now supports reusable drafts, multi-programme Course Allocations, version history, publication and archiving, inline Course Management creation, and validated CSV/Excel imports with explicit confirmation; an additive E-Learning database patch is required. (Codex)
- Documented the proposed Curriculum Assignment model, session/programme/level exclusivity and future student curriculum resolution requirements in todo/. (Codex)
- DAPU Course Management supports programme/level/department/status filters, course editing, archive/restore and deletion only for unused courses; three institution-wide academic policies can now be saved without enabling enforcement. (Codex)
- Redesigned DAPU academic administration navigation and pages with a read-only 2026/2027 session, existing semester controls, operation availability indicators and labelled frontend previews; tracked future Institutional Admin session ownership in todo/. (Codex)
- Added a to-do checklist for integrating academic results across student, DAPU, HOD, staff and faculty views. (Codex)
- Institution admins can upload their student list and staff list as CSV files on the Students and Staff pages, with a template and a preview, and see who on them hasn't signed up yet. (Ysabel)
- The institution admin area has a dark theme, switched on and off beside the title of the Configuration Panel. It is the same choice as on the sign-in and onboarding pages: changing it in one changes all three. (Ysabel)
- Toast notifications: in the institution admin area, how a save or other action went now shows in a card at the top right for 5 seconds instead of inside the page. (Ysabel)
- Institution admins have an Audit log page: every change recorded for their university, with who made it and when, and a filter. It and Team (the Admins page, renamed) are at the bottom of the sidebar. (Ysabel)
- Institution admins have a Configuration Panel: the university's name, website and logo (shown in their sidebar), switches for E-Learning and Productivity, opening sign-up, and their own staff approval emails. A live university can now turn E-Learning on itself once its setup steps are done. Needs the Core migration `20261226120000_institution_settings` first. (Ysabel)
- Institution admins have a Students page and a Staff page listing everyone who has joined, with search, and a role filter for staff. The number cards on the Overview open them. (Ysabel)
- The setup card on the institution admin Overview has a striped progress bar with the percentage at the end of the green part. Under the greeting, the page says when its numbers were last updated and has a Refresh button. (Ysabel)
- The institution admin area has its own frame: the university's name and "Admin Console" and sign-up stage at the top of the sidebar, and a top bar with a breadcrumb, search (pages, colleges, departments, programmes, admins, staff waiting), account menu, notifications for staff to approve and a button to the FAQs page (still being built). The Overview page says when staff and students can't use E-Learning yet and what opens it. (Ysabel)
- "Back to sign in" in the /onboard sidebar. It asks first, then deletes the unfinished request with its files. (Ysabel)
- After a request is sent, /onboard starts again at the email step, so another school can be added from the same browser. (Ysabel)
- The phone field on /onboard has a country picker (flag and code) and starts with the school's country code. Beside the sidebar, only the form scrolls, not the whole panel. (Ysabel)
- /onboard shows a tick or cross as soon as a school is chosen: one that already has an active admin, or a request under review, can't be added again. (Ysabel)
- The country dropdown on /onboard lists the 16 West African countries, each with its flag, and has a search box. Any shared Dropdown can now use option icons and `search`. (Ysabel)
- /onboard saves each finished step, so a university can close the page and finish later on any device. Requests that are started but never sent are deleted after 30 days untouched, with their files and code emails, by the new daily `/api/cron/onboarding-cleanup`. (Ysabel)
- The institution admin area has a sidebar and an overview page: how many students, lecturers and DAPU have joined, who is waiting for approval, and the setup steps as a list. Email domains, colleges and departments, semester names, staff approvals and admins each have their own page. (Ysabel)
- Browser tests for onboarding, staff approval, course registration, results and two-school separation (`npm run test:e2e:onboarding`), which use only the local test databases. (Ysabel)
- HODs can send results back to the lecturer with a note, and approvals record who approved. DAPU sets how many years each programme takes (levels follow, everywhere including sign-up) and the dates of sessions and semesters. Institution admins can merge departments; DAPU completes the merge by choosing the HOD, and old results keep the old department name. (Ysabel)
- A level can have several level advisers: any of them can review its registrations, and everyone sees who decided and why. Levels with no adviser send registrations straight to the HOD (marked "No level adviser"), the HOD is warned about them, and "Keep last year's advisers" copies the previous session's advisers after a preview. (Ysabel)
- Lecturers and DAPU wait for approval after signing up: institution admins approve DAPU (and lecturers while a department has no HOD), and HODs approve their department's lecturers. HOD is now a responsibility DAPU gives a lecturer, appointed and removed on the new Heads of Department page; nobody signs up as HOD. (Ysabel)
- Institution admins have their own area: a setup checklist (email domains, colleges, departments and programmes typed in or uploaded as CSV, semester names), buttons to open staff and then student sign-up, and other admins to invite or remove. (Ysabel)
- Universities can ask to join at /onboard; super admins review, approve or reject them, and the new admin sets a password through a one-time link. Each school can switch E-Learning, Productivity and Marketplace on or off, and sign-up only lists schools that are open to your role. (Ysabel)
- Every AI record and Buddy listing must now have its school; the database refuses one without. (Ysabel)
- Buddy listings are visible only to students of the same school; dashboards, offering pages and the Productivity timetable show only your own school's records. (Ysabel)
- Personalised lessons, learning snapshots and AI call logs are kept per school. (Ysabel)
- Revision questions, cards and webhook deliveries are kept per school; `npm run elearning:revision-scope-keys` updates existing questions after release. (Ysabel)
- CI: a weekly `npm audit` that also runs when `package.json` or
  `package-lock.json` changes, and the Productivity AI service's Python tests
  (`pytest` on Python 3.13). (Ysabel)
- Admin area: responsive layout with a mobile menu, collapsible sidebar in
  the E-Learning style, and the notification bell in the top bar. (Ysabel)
- Institutions: browse the full directory A–Z, 12 at a time, with search and
  paging. (Ysabel)
- `CHANGELOG.md`. (Ysabel)
- Documentation rules in `AGENTS.md` (people write `docs/`, scripts write
  `.local/`), enforced by a new "Check docs rule" step in Repository CI.
  (Ysabel)
- Playwright end-to-end tests in `e2e/` (`npm run test:e2e`): route
  protection, sign-in errors, sign-up, password reset, the student portal,
  Marketplace back links, E-Learning access and the admin institutions page.
  They run in CI on pull requests into `staging` and `main`. Signed-in tests
  use accounts you create yourself; see `docs/testing.md`. (Ysabel)
- `super_admin` and `institution_admin` roles. Super admins are separate
  accounts with no institution, created only with
  `npm run admin:create-super-admin`; `npm run admin:convert-platform-admins`
  converts existing admins (preview first, `--apply` to change). For a
  database that isn't local, the admin commands show the host and ask you to
  type it before writing anything. (Ysabel)
- Admin sign-in rules: password only (no Google or Microsoft), 12-hour
  sessions, and 5 wrong passwords in 15 minutes lock an admin account for 15
  minutes. Each attempt is counted before the password is compared, so no
  more than 5 are checked per 15 minutes however many arrive at once. A
  password reset clears the lock. (Ysabel)
- Super admins can disable another super admin's account from the Users page.
  A disabled account can't sign in and its sessions end. Nobody can disable
  themselves or the last active super admin.
  `npm run admin:enable-super-admin` undoes it, with an audit record. (Ysabel)
- `User.sessionsRevokedAt`: set when an account is disabled and when an
  admin's password is reset, and never cleared. Sessions that signed in at or
  before it are refused, so re-enabling an account never brings back an old
  session. Signing in again works normally. (Ysabel)
- A placeholder `/institution-admin` page for institution admins. (Ysabel)
- Admin notification routes (`/api/marketplace/admin/notifications/stream`
  and `.../[id]/read`), so the admin bell no longer calls student-only
  routes. (Ysabel)
- Keeping each university's academic data separate, step 1: per-school
  unique codes, names, matric numbers and staff IDs next to the global ones;
  at most one current session and semester per school; an optional
  `institutionId` on the 32 E-Learning AI models and on Buddy listings.
  Nothing uses them yet. On an existing database, apply
  `prisma/elearning/patches/20261223_per_school_keys.sql` before `db push`
  (see `docs/deployment.md`). (Ysabel)
- `npm run elearning:ownership`: works out which school owns each academic,
  AI and Buddy record from how records link and users' memberships, lists
  anything uncertain instead of guessing, and with `--apply` fills
  `institutionId` where it is empty and saves an undo file (`--undo`).
  Preview by default; for a database that isn't local it asks you to type the
  host before writing. (Ysabel)
- `npm run elearning:ownership -- --workspace=<institutionId>` creates an
  approved school's E-Learning workspace (not ready). (Ysabel)
- `npm run elearning:ownership -- --ready=<institutionId>` opens a school's
  E-Learning workspace only when every academic record has its school;
  `--not-ready` closes it. (Ysabel)

### Changed

- Reset Frankfurt staging courses, curricula and their allocations after a verified backup, preserving other table counts. (Codex)

- Separated the DAPU welcome heading from the academic status card so academic status loads independently beneath it. (Codex)

- Curriculum Management now uses the shared DAPU loading skeleton without a second page-loading spinner. (Codex)

- Merged the DAPU welcome and academic status card, grouped statistics loading into two full-width skeleton rows, and reduced repeated reads and payloads across academic setup pages with expanded timing diagnostics. (Codex)

- Restored pulsing blank gray skeletons for independently loading DAPU Overview sections, matching the shared E-Learning loading style. (Codex)

- Streamed DAPU Overview sections after shared access verification, reused academic/workspace reads, corrected semester readiness guards and registration metrics, and added configurable Prisma pooling with faster local session connections. (Codex)

- Added request-correlated server timings for DAPU Overview and auth-session access checks, academic readiness, and database operations. (Codex)

- Formatted the DAPU Overview source with consistent spacing and indentation for readability. (Codex)

- Lecturers sign up the way students do: university, school email, emailed code, their details from the staff list (read only), password. Being on the list is the approval, so nobody waits. (Ysabel)
- The staff list CSV has a required school email column, and names, staff ID and department as before. Files made from the old template need it, and a list uploaded before has to be uploaded again with emails before those lecturers can sign up. Needs the E-Learning patch `20261231_staff_emails.sql`, before `prisma db push`. (Ysabel)
- DAPU is a responsibility on a lecturer's account, like HOD, and no longer something to sign up as. The institution admin gives it and takes it away on the Staff page. Existing DAPU accounts keep working, and become lecturer accounts that keep DAPU once the staff list has their school email. (Ysabel)
- Sign-up offers two roles, Student and Lecturer, and a university has an email domain for each. DAPU's own email domain is gone. (Ysabel)
- Removed the institution admin's Staff approvals page, with its notifications and email setting. Uploading a staff list with their school email approves anyone still waiting, and the Overview shows how many staff haven't signed up. (Ysabel)
- In the institution admin area, the upload instructions are bullet points, Download the template shows a spinner until the file arrives, and the grey placeholders on the student pages match their layout. (Ysabel)
- Student sign-up asks only for the role, university and school email. After the emailed code, students see their details from their university's list, read only, choose a password and create the account. An email that isn't on the list is refused, with a link to write to the school's admin. This now applies to schools with E-Learning off too, so every school needs a student list with emails before students can sign up. (Ysabel)
- Each student on the list has a page in the institution admin area with their details, course registrations and activity: sign-ins, registrations and approvals, and changes by the university. Students' sign-ins are recorded from now on. Needs the Core migration `20261231180000_sign_ins`. (Ysabel)
- Fixed the 8 database tests that failed every GitHub check: the undo of the required-school patch now works with tables added since, the timetable clash test always picks two compulsory courses, and the revision test sets its own feature switch. (Ysabel)
- The Staff page opens on the uploaded staff list, with everyone on it whether or not they have signed up. It used to open on people who had signed up, so a new list seemed to disappear. (Ysabel)
- Each lecturer on the staff list has a page in the institution admin area like students do, with their details, courses and activity, and can be edited and deleted there. Lecturers' sign-ins are recorded from now on. Someone who is HOD, DAPU or a level adviser can't be deleted until that ends. (Ysabel)
- Changing a university's email domain no longer stops people already on its lists from signing up, being uploaded again or being edited: they keep the email they have, and type all of it at sign-up. Only new emails need the new domain. (Ysabel)
- Institution admins can edit a student on their student list, on a page of its own, and delete one. Someone who has signed up gets the corrected details on their account; deleting them closes it and keeps their records, and uploading them again opens it. (Ysabel)
- Students can sign up before their university has an academic session, and use Productivity and the Marketplace. Their academic record is made the first time they open E-Learning after the session is set. (Ysabel)
- The picture on the sign-in and sign-up pages has 24px corners. (Ysabel)
- `npm run db:local:setup` updates an existing local database to the DAPU schema instead of stopping at a unique constraint warning. (Ysabel)
- Institution admins can set a student support email in the Configuration Panel; it is where that link goes. Needs the Core migration `20261231120000_student_support_email` first. (Ysabel)
- Uploading a CSV in the institution admin area shows the file with what is happening to it: a moving bar while it is checked or saved, then a tick, or what went wrong with a Try again button. (Ysabel)
- Students no longer choose their college, programme or level at sign-up, and lecturers no longer choose a department. It comes from the list their university uploaded. A student's level is worked out from their year of admission. Nobody can sign up as a student or lecturer until that list is uploaded. (Ysabel)
- The institution admin's bell keeps every change made at the university until the admin clears it, one at a time or with Clear all. (Ysabel)
- One graduation cap icon across the app (institution admin, marketplace tutoring category, official classes in the schedule), and a new Students icon in the institution admin sidebar. (Ysabel)
- Institution admins set any email domain their university uses, at any stage. Changing a saved one now needs a super admin's approval, in a new Domain changes tab under E-Learning; until then the current one stays in use. (Ysabel)
- New icons for the four steps in the /onboard sidebar. (Ysabel)
- Examples in form fields are written inside the field as "e.g. …" and no longer refer to Covenant University. (Ysabel)
- Every page in the institution admin area now has the Overview's look: a big heading, cards with their main button at the top right, and rows with icons or initials. Recent staff decisions have their own card. Its blue matches the sign-in button, and buttons show a spinner while they save. (Ysabel)
- Cards, panels, dialogs, buttons and fields all have the same 8px corners across the whole app. Circles, pills and very small elements keep their shape. (Ysabel)
- Green status badges share one shade made from `#74c365`, set in `src/app/globals.css`. (Ysabel)
- Normal text across the site is slightly heavier (weight 450 instead of 400). (Ysabel)
- /onboard shows a green tick or a red cross as you type your email: it can't already have an account or be a university address. It ends on "Request sent successfully". (Ysabel)
- Every text field and dropdown in the app now shows focus the same way: a blue edge with a light blue ring (`src/components/field-focus.css`). (Ysabel)
- /onboard is simpler: one form with a sidebar and four steps (verify email, institution details, personal information, document uploads). It now also asks for the website, address and an optional logo, which super admins see on the request. Needs Core migration `20261224180000_request_institution_details`. (Ysabel)
- Every new academic and AI record gets its school when it's saved, taken from
  the records it links to or the verified membership of the users it names;
  a save whose links point at two schools, or at none, is refused. Buddy
  listings take their creator's school, and only school members can post one.
  A lecturer's Level Adviser role follows their own school's current session.
  (Ysabel)
- Every academic record must have its school: the database refuses one
  without it. Apply `prisma/elearning/patches/20261224_academic_owner_required.sql`
  before `db push` (see `docs/deployment.md`); it refuses while any record has
  no school. (Ysabel)
- E-Learning code gets the user's school through `requireAcademicContext()`;
  another school's record, a failed connect or a user from another school is
  "not found" (404). AI records are part of each school's database client.
  ESLint allows the unscoped client only in the files listed in
  `scripts/architecture/elearning-access.json`, and that list can only shrink.
  (Ysabel)
- Session names, college, department, programme and course codes, matric
  numbers and staff IDs are unique within a school, so two schools can use the
  same ones (`prisma/elearning/patches/20261224_per_school_codes.sql`). (Ysabel)
- The academic calendar, timetables, curriculum, sign-up options, student and
  staff sign-up, HOD course and lecturer lists and course rosters read and write
  only the user's own school; each school has its own current session.
  (Ysabel)
- Courses, course structures, HOD review and lecturer assignment, offerings and
  registered courses read and write only the user's own school; another
  school's course or offering is "not found". (Ysabel)
- Course registration, Level Adviser and HOD approvals, Level Adviser
  appointments, registration and result windows, and results read and write
  only the user's own school. Raw SQL on a school's database client runs only
  when it filters on that school. (Ysabel)
- Course materials, document downloads and AI ingestion work within the
  user's own school. New uploads are stored under the school's folder
  (`<institutionId>/...`); existing files stay where they are. The ingestion
  worker runs each task on its school's data and flags a task with no school
  instead of running it. (Ysabel)
- Live classes, their questions, polls, lessons and classroom Stuart work
  within the user's own school; another school's class is "not found". The
  LiveKit room name now starts with the school's ID. (Ysabel)
- Stuart conversations, messages and attachments work within the user's own
  school. (Ysabel)
- `.env.example` is grouped by feature with one short comment per group.
  (Ysabel)
- Admin access is the `super_admin` role, re-checked in the database on every
  request (`requireAdmin()` is now `requireSuperAdmin()`), instead of the
  `User.isAdmin` flag, which is kept in step until a later migration drops it.
  Super admins go straight to the admin area and can't open member
  workspaces. Every admin must sign in again after this release; see
  `docs/deployment.md`. (Ysabel)
- Every admin audit record is written in the same transaction as the change
  it describes, and records the actor's role and, where useful, before and
  after. (Ysabel)
- Moved the admin dashboard's open gaps to `todo/admin-dashboard.md`.
  (Ysabel)
- Students whose institution doesn't have E-Learning see a message instead of
  being sent back to sign-up. (Ysabel)
- Database tests run against a separate local test database and create their
  own clearly fake data, which they delete afterwards. (Ysabel)
- Renamed `documentation/` to `docs/`. (Ysabel)
- Restructured `docs/` into `setup.md`, `architecture.md`, `deployment.md`,
  `security.md`, `decisions/` and `features/`, with outdated facts corrected
  (Node 24, the full list of environment variables, admin URLs, staging
  sharing production's databases). Marketplace payment rules moved to
  `docs/features/marketplace/systems/payment-lifecycle.md`. (Ysabel)
- Moved scripts out of `dev/`: build, CI, deployment, setup, reset and
  backfill scripts to `scripts/`, and local database tools to
  `scripts/local/`. (Ysabel)
- Tests now live in a `__tests__` folder next to the code they cover:
  `*.test.ts` for unit tests, `*.db.test.ts` for tests that need the test
  databases. Shared helpers are in `tests/`, imported as `@tests/...`. `npm run test:unit` and `npm run test:db` run each kind, and
  `npm test -- all <folder>` runs one area. The testing guide is now
  `docs/testing.md`. (Ysabel)

### Fixed

- Fixed dark DAPU sidebar, chart-label and notification contrast, replaced the academic-status gradient with a neutral surface, and kept Configuration Panel settings accessible while operation-setting columns await migration. (Codex)

- Reused Institution Admin’s exact dark palette throughout DAPU and verified nullable reusable-curriculum parents during client generation; E-Learning clients now refresh when their generated schema changes instead of retaining a stale required programme ID. (Codex)

- Marketplace notification streams and read operations now enforce MARKETPLACE scope; disconnected SSE subscribers cannot fail persisted notification creation, and inbox rows/unread counts share one PostgreSQL snapshot. (Codex)
- Renamed DAPU navigation and page headings to Applications & Requests and Calendar & Timeline while preserving existing URLs. (Codex)
- Semester date updates, activation and academic operations now reject dates outside the parent session's configured years, using existing loaded data without additional database queries. (Codex)

- Limit Tailwind class scanning to application source so temporary build artifacts cannot generate malformed CSS and break page compilation. (Codex)

- Bulk academic imports batch ownership lookups and reuse workspace/membership checks within each write, reducing repeated database calls while preserving per-row tenant validation and atomic rollback; expired imports return a clear retry message. (Codex)

- Course and curriculum Excel imports now read valid exports with prefixed spreadsheet XML and nonstandard comment/VML metadata, preserving cell values and existing validation limits. (Codex)
- A university approved from the super admin directory no longer opens to students straight away: it starts in setup, like one approved from a request, and nobody can sign up until its admin opens sign-up. (Ysabel)
- A student account with no programme or level sees in E-Learning how to add them, instead of an error page. Student sign-up says straight away when the university has no academic session yet, not after the emailed code. (Ysabel)
- A university that is already live can fill in an email domain it never set. (Ysabel)
- Locally, a university on the onboarding form can upload its documents; the local file store no longer asks for a sign-in on signed upload links. (Ysabel)
- Login: when sign-in fails because of a server or database error, the page
  says "Something went wrong on our side. Please try again in a moment."
  instead of saying the email and password don't match. Wrong details,
  disabled and locked accounts still share one message. (Ysabel)
- CI: the main-branch check no longer puts the branch name straight into a
  shell command, and Repository CI runs once per pull request instead of twice.
  The e2e job prepares the Marketplace schema and uploads its report. (Ysabel)
- Queued Marketplace emails and revision learning contexts take their first
  due time from the app's clock, so they are sent or refreshed straight away
  instead of occasionally waiting for the next retry. (Ysabel)
- Repository CI now names its databases `akadverse_test` and
  `akadverse_test_elearning` and runs `test:marketplace:setup`, so the
  Marketplace tests have their schema. (Ysabel)
- `npm run ai:productivity:setup` and `npm run sync:vercel-env` find the repo
  root again; both broke when the scripts moved into `dev/`. (Ysabel)

### Removed
- The manifest-based academic ownership backfill
  (`scripts/backfills/backfill-academic-ownership.ts`), replaced by
  `npm run elearning:ownership`. (Ysabel)
- "Grant admin" / "Remove admin" in the admin Users page, with their promote
  and revoke-admin routes, and the Admin links in the student and faculty
  dashboards, the Marketplace navbar and the E-Learning header. (Ysabel)
- Finished one-time scripts: the E-Learning reset (`scripts/elearning-reset/`,
  `db:elearning:inventory`, `db:elearning:reset:plan`, `db:elearning:reset`,
  `test:elearning:reset`), the academic reset (`scripts/academic-reset/`) and
  the clean-up scripts for fake academy data and test accounts. They are in Git
  history. (Ysabel)
- The three module workflows and their shared Snyk template. They never ran:
  GitHub doesn't load reusable workflows from a subfolder. (Ysabel)
- Unused `turbo.json`, root `docker-compose.yml` (the local database uses
  `scripts/local/docker-compose.yml`) and `src/lib/admin-identity.ts`. The
  Next.js tracing test moved to `tests/`, which `npm test` now includes, and
  `portable-postgres.ps1` finds the repo root again. (Ysabel)
- The development seed and its demo accounts (`db:local:seed`,
  `db:elearning:seed`). Local databases start empty; add data through the app
  or Prisma Studio (`npm run db:core:studio`, `npm run db:elearning:studio`),
  see `docs/setup.md`. (Ysabel)
- `dev/`, including the old browser verification and measurement scripts
  (`verify-*`, `measure-*`) and their npm scripts (`*:browser`,
  `test:productivity:performance`, `test:productivity:http`,
  `test:revision:live`). They remain in Git history. (Ysabel)
- Three tests that couldn't fail or checked only history or class names: the
  test-runner smoke test, the upgrade test for the institution migration
  (applied 13 December), and a Marketplace shell class-name check. (Ysabel)
- Old `schedule-manager/` prototype. The live version is in
  `src/features/productivity-layer`. (Ysabel)
- Old reports, audits, logs, productivity notes and the October 2026
  implementation changelog from `docs/` (about 200 files). They remain in
  Git history under `documentation/`. (Ysabel)
- Outdated Study Zone note (`memory.txt`) and the empty placeholder folders
  under `src/services/e-learning/student/study-zone`. Study Zone itself is in
  `src/services/e-learning/learning-materials/study-zone.service.ts`.
  (Ysabel)

## December 2026

### Added
- Multi-institution support: approval, memberships and role domains (13 Dec).
  (Marvelous)
- Forgot password (13 Dec). (Ysabel)
- Per-institution switch for E-Learning (21 Dec). (Marvelous)

### Changed
- Redesigned the login and sign-up pages (13–15 Dec). (Ysabel)
- Restructured the app: UI in `src/features`, business logic in
  `src/services`, tests and scripts in `dev/` (21 Dec). (Marvelous)
- Dashboards now live at role-based URLs such as `/student/dashboard`.
  Old links redirect (21 Dec). (Marvelous)
- Admin access now depends only on `User.isAdmin`. Existing `super_admin`
  users became `student`, with their admin flag unchanged (21 Dec).
  (Marvelous)

### Fixed
- Multi-institution, file storage and production issues (15–21 Dec).
  (Marvelous)

### Removed
- Old checkpoints and empty placeholder folders (13 Dec). (Ysabel)
- Browser profile files committed by mistake (13 Dec). (Marvelous)

## November 2026

### Added
- Stewart, the AI study assistant: document questions and saved
  conversations (4–12 Nov). (Marvelous)
- AI ingestion of course materials (4 Nov). (Marvelous)
- Live classroom for students and faculty (7 Nov). (Ysabel)
- Productivity Layer: schedule, tasks and habits, using AkadVerse login
  and database (12–15 Nov). (Robert)
- CCMAS curriculum import and reset tools (13 Nov). (Marvelous)
- Productivity Assistant, with a separate Python AI service (16 Nov).
  (Marvelous)
- Voice input and revision questions (16 Nov). (Marvelous)
- Buddy system, picture-in-picture and guided AI lessons (17 Nov).
  (Marvelous)

### Changed
- Checkout reserves stock and verifies payment before creating an order
  (4 Nov). (Marvelous)
- Vendors can set delivery days and close individual dates (4 Nov).
  (Marvelous)

## October 2026

### Added
- Staff sign-up and the first Study Zone pages (9 Oct). (Marvelous)

### Fixed
- Paystack test checkout (9 Oct). (Marvelous)

## September 2026

### Added
- School vendors: shops, cart, checkout and delivery (8–9 Sep). (Marvelous)
- E-Learning portals for students, faculty, HODs and DAPU (21 Sep).
  (Marvelous)
- Student sign-up with email codes (21 Sep). (Marvelous)
- Repository CI and secret scanning (23–25 Sep). (Stephen)
- Study Zone development plan (25 Sep). (Stephen)

## August 2026

### Added
- Initial project structure (26 Aug). (Stephen, Marvelous)
- Marketplace: businesses, products, orders, deliverers, payouts and admin
  (31 Aug). (Marvelous)
- Scheduled background jobs (31 Aug). (Marvelous)
