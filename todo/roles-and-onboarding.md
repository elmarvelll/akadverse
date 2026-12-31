We are adding new roles and university onboarding to AkadVerse. Everything here is
decided. If something is unclear or conflicts with the code, ask me. Don't guess.

# HOW WE WORK
- First save this whole message as todo/roles-and-onboarding.md. Compare it with
  every file in todo/. This plan wins. Move anything still useful into it, delete
  institution-administrator-and-staff-approval.md, correct separate-admin-app.md,
  and list the conflicts you found.
- Work one phase at a time. For each phase: read the code, give me a plan (files,
  database changes, tests, risks, how to undo it), then WAIT for my OK.
- After each phase run typecheck, lint, check:architecture, build and npm test,
  tell me how to try it by hand, then stop.
- LOCAL DATABASES ONLY. Staging and production each have their own databases, and
  both hold real data. Never run a migration, script or command against a hosted
  database.
- Don't commit, push, stash, reset, restore, checkout or clean unless I ask.
- Follow AGENTS.md. Tests go in __tests__ folders. Update docs/ and CHANGELOG.md.
- Check permissions on the server every time. Hiding a button is not enough.
- Every form field needs a clear label, an example or hint where useful, and an
  error that says how to fix it.

# THE BIG IDEA
A university is approved, then set up, before anyone from it can sign up.

Super admin
 └─ approves Institution admin
     └─ uploads the staff list (lecturers sign up from it) and chooses DAPU
         └─ DAPU appoints HOD
             └─ appoints Level advisers
Students join last, once courses are published.

# ROLES
Real roles: student, faculty (lecturer), institution_admin, super_admin.
Responsibilities on a lecturer account, NOT roles: DAPU, HOD, level adviser.
User.isAdmin goes away and is replaced by super_admin.

SUPER ADMIN (AkadVerse team)
- Separate account with no institution. The first one is created by a command.
- Approves or rejects university requests, with a reason
- Turns modules (E-Learning, Productivity, Marketplace) on or off per university
- Approves email domain changes after a university is live
- Appoints a new institution admin if a university has none
- Keeps everything isAdmin can do today, including Marketplace admin

INSTITUTION ADMIN (the school's ICT department)
- Always a separate account, never also a student or lecturer
- Login email must NOT be a school email
- Manages only their own institution: colleges, departments, programmes,
  semester names, and one email domain each for students and lecturers
- Uploads the student and staff lists, with school emails. Being on the list is
  the approval
- Makes a lecturer DAPU and takes it away
- Invites and removes other institution admins. All are equal for now
- Can't remove the last active admin. Check this on the server, including two
  admins removing each other at the same time

DAPU (a lecturer, chosen by the institution admin)
- Nobody signs up as DAPU, and there is no DAPU email domain
- Appoints and removes HODs
- Chooses courses per programme from CCMAS, and adds the school's own (e.g. DLD)
- Sets start and end dates for sessions and semesters
- Sets how many years each programme takes

LECTURER
- Signs up with the school email on the staff list, like students. No waiting
- One account per university. Two universities means two accounts
- Can be DAPU, HOD or level adviser, only one of them

HOD (appointed by DAPU)
- One HOD per department, one department per HOD
- Nobody signs up as HOD, and there is no HOD email domain
- Approves lecturers in their department who signed up before the staff list
  decided it
- Appoints and removes level advisers, own department only
- Approves course registrations and reviews course structures, as today
- Approves results, INCLUDING courses they teach. Record who approved
- Can send results back to the lecturer with a note
- When the HOD changes, advisers stay and the new HOD takes over pending approvals
- If a level adviser becomes HOD, warn DAPU first, then end the adviser role

LEVEL ADVISER (appointed by HOD)
- One lecturer advises one programme and level per session, own department only
- A programme and level can have SEVERAL advisers sharing one student list
- How they divide students is up to the school. Don't build splitting
- Record which adviser decided. Once one has decided, the others see who and why,
  and can't decide again. Handle two acting at the same moment

STUDENT
- Signs up last with the school email. Belongs to one university

# HOW A UNIVERSITY JOINS
REQUESTED  -> form submitted, no account exists yet
REJECTED   -> told why, can fix it and resend
SETUP      -> approved. Admin gets a one-time, expiring "set your password" link.
              Never email a password. They only see the checklist until it's done
STAFF OPEN -> in the sign-up dropdown for lecturers
LIVE       -> students can sign up, after DAPU's courses are published

- Entry point for now: a link at the bottom of /signup, "Onboard your school on
  Akadverse"
- A university not in the directory can't join for now
- Covenant repeats the setup, but its current users must keep working throughout
- In local development only, show the set-password link so I can test without email

Request form: full name, job title, phone, login email (confirmed with a code),
university from the list, official letter naming this person and signed by the
Registrar or Vice-Chancellor, staff ID, and NUC licence for private universities.
A super admin checks every request by hand, including phoning the number on the
school's official website, and ticks what they checked. No ID-check APIs.
Store documents privately, for super admins only. Delete the staff ID file after
the decision.

Checklist: email domains, colleges, departments, programmes, semester names.
Colleges, departments and programmes can be typed in or uploaded as CSV.
CSV columns: college code, college, department code, department, programme code,
programme. One row per programme, with a template to download.
CSV rules: preview before saving, errors with row numbers, save all or nothing,
uploading again updates by code, never duplicates, never deletes.
Block public email providers such as gmail.com as school domains.

# LOGIN
Everyone uses /login and is sent to their own area.
- institution_admin -> /institution-admin, super_admin -> /super-admin
- Sign-up only offers Student, Lecturer and DAPU. The server must refuse the rest
- Admins use email and password only, no Google or Microsoft, no code at login
- Admin sessions are shorter than the current 30 days
- Lock for a while after several wrong passwords. Email admins about a login from
  a new device

# COURSE REGISTRATION
Student submits -> the level has an adviser?
  Yes -> any adviser on that level -> HOD
  No  -> HOD directly, clearly marked "No level adviser"
The HOD sees a warning naming each level with no adviser, how many students are
waiting, and an Appoint button. If a level loses its last adviser, students
already waiting must move to the HOD.

New session: advisers are appointed per session. Add a "Keep last year's advisers"
button with a preview showing who carries over, who can't and why (now HOD, left
the department), and which levels are still empty.

# OTHER RULES
- Every admin, DAPU and HOD decision goes in an audit log: who, what, before,
  after, when, which institution
- Renaming a department updates it everywhere
- Merging departments: the institution admin starts it, DAPU must choose the HOD
  before it completes. Old results keep the old department name
- Module off: hide the data, never delete it
- When a university leaves: they can download their records, then data stays hidden
  for 5 years. DON'T BUILD THIS YET, a lawyer must confirm it

# WHAT I KNOW ABOUT THE CODE (check it yourself)
- requireAdmin() in src/lib/admin.ts is the main admin check.
  requireInstitutionAdmin() in src/services/institutions/admin.ts actually checks
  the PLATFORM admin. Rename it so it isn't confusing
- isAdmin is also used in auth.ts, proxy.ts, dashboard.config.ts, the navbars, and
  Marketplace notifications and admin promotion
- Staff who sign up are stored as role "student" until approval, and approval was
  never built. Pending staff must not get student access
- E-Learning is not safe for two universities. Course, college, department,
  programme and session codes or names are unique across ALL schools. Setting the
  current session or semester changes every school. academicDatabaseForUser()
  exists but nothing uses it, while about 85 files use elearningDb directly
- The E-Learning database has no migrations folder, only db push and SQL patches
- SIGNUP_SCOPE is hardcoded to Engineering, EEE, 300 and 400 level
- Levels are hardcoded lists in several screens
- HodProfile allows one HOD per department, and a pending HOD sign-up takes the slot
- LevelAdvisorAssignment allows only one adviser per programme, level and session
- Institution.elearningEnabled exists but has no switch in the UI. Productivity has
  no switch at all

# PHASES
0. Save the plan and fix the old todo files
1. super_admin and institution_admin roles, replacing isAdmin, plus the audit log,
   first super admin command, login routing, and a plan for current isAdmin users
2. Separate each university's academic data. Prove with tests using two
   universities that neither can see or change the other's data
3. Onboarding: request form, review screen, approve or reject, set-password link,
   university states, module switches
   Module switches per university: E-Learning, Productivity and Marketplace.
   - Off: no card, and pages and APIs are refused on the server
   - On but not set up (E-Learning only): card says "Your school is still setting
     this up"
   - On and ready: normal
   Marketplace starts on for Covenant only, because it isn't separated by
   university yet.
4. Institution admin area: checklist, domains, colleges, departments, programmes,
   semester names, CSV upload, managing admins
5. Staff approval, and HOD as a responsibility. Convert current HOD accounts to
   lecturer + HOD
6. Several level advisers, the no-adviser route and warning, keep last year's
   advisers
7. Results sent back with a note, programme years, session dates, department merge

# START NOW
Do phase 0. Then give me the plan for phase 1 only, and wait. Don't write any
phase 1 code yet. In that plan, include every file that changes, the migration,
what happens to existing isAdmin users, the tests, what could break, and how to
undo it.

---

# CARRIED OVER FROM EARLIER PLANS

Added in phase 0. Everything above is the plan as given; where an older note
disagreed with it, the plan above won and the older wording was dropped.

From institution-administrator-and-staff-approval.md (deleted):
- Phase 5: keep a review history for each staff request: requested role,
  reviewer, institution, decision and when.
- Phase 5: approving staff changes two databases (Core role and membership,
  E-Learning profiles). Keep them consistent and recover safely if one write
  fails.
- Phase 5: before approving, check the membership is verified and the
  institution is approved and active.
- Phase 5: tell applicants when they are approved or rejected, and make the
  sign-up wording describe what actually happens.
- Phase 5: sign-up already creates the requested Faculty or DAPU E-Learning
  profile after the email code when E-Learning is on. Approval must reuse it.
- Phases 1 and 5: a role or permission that is removed must stop working at
  once, even for someone already signed in.
- Tests to include: acting on another institution, granting yourself more
  access, two people approving or appointing at the same time, rejecting and
  removing, and recovering from a half-finished change.

From separate-admin-app.md (corrected, not deleted):
- Phase 1: remove the isPlatformOnlyAdmin() stop-gap, the Admin card on the
  student and faculty dashboards and the Admin link in the E-Learning header.
- Phase 1: super admin checks re-read the database on every page and action.
- Phase 1: the audit log grows out of AdminActionLog, which today only covers
  Marketplace.
- Phase 3: the university request review queue lives in the super admin area,
  next to the module switches.
- Tests to include: a super admin who is removed while signed in loses access
  on the next request.

Related plans that stay in todo/:
- dynamic-signup-scope.md (phases 2 and 4): move today's SIGNUP_SCOPE limits
  into Covenant's own settings so its sign-up keeps working, and check
  submitted choices on the server.
- institution-list-caching.md (phases 3 and 4): clear the sign-up cache after
  any new write to institutions, domains, colleges, departments or programmes.
- assign-academic-institution-ownership.md: Covenant's wider setup is now done
  by repeating onboarding (see HOW A UNIVERSITY JOINS).
