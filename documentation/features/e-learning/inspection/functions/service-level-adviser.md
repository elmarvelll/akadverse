> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../../../README.md) and dated audit evidence for current paths and verification.

# E Learning service level adviser function reference

[Inspection guide](../README.md) · [Source inventory](../source-inventory.md)

Generated from TypeScript syntax. Entries include private helpers, components, event handlers, effects, and anonymous callbacks. Calls and guards are lexical source order, **not an execution trace**. Each function owns its immediate body; nested callbacks have separate entries. A database call site is not an SQL count. Imported helpers can add work. Full source links provide uncropped expressions.

## src/services/e-learning/course-registration/level-adviser.service.ts

[Open source](../../../../../src/services/e-learning/course-registration/level-adviser.service.ts) · 222 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/lib/service-error`, `@/services/e-learning/shared/identity`, `@/services/e-learning/shared/timeframes`, `@/services/e-learning/shared/academic-calendar`, `@/generated/prisma-elearning`.

### adviserScope

Source lines 23–27. Async function.

Inputs: `adviser: FacultyProfile`, `sessionId: string`.

Source comment: The adviser's current assignment (Programme + Level), only if it's for this session.

Direct database API call sites: **1** (`elearningDb.levelAdvisorAssignment.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L24: `!adviser.levelAdvisorId` → `return null;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L25: `elearningDb.levelAdvisorAssignment.findUnique({ where: { id: adviser.levelAdvisorId } })`

Returns:

- L24: `null`
- L26: `a && a.academicSessionId === sessionId ? { programmeId: a.programmeId, level: a.level } : null`

### assertPeriodActive

Source lines 29–35. Async function.

Inputs: `sessionId: string`, `semesterId: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L31: `t.phase === "ACTIVE"` → `return;`
- L32: throws `forbidden( t.phase === "UPCOMING" ? "Course registration hasn't opened yet, so registrations can't be reviewed." : t.phase === "ENDED" ? "Course registration is closed, so registrations can no longer be approved or rejected." : "Course registration is not currently available." )`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L30: `getTimeFrame("COURSE_REGISTRATION", sessionId, semesterId)`
- L32: `forbidden( t.phase === "UPCOMING" ? "Course registration hasn't opened yet, so registrations can't be reviewed." : t.phase === "ENDED" ? "Course registration is closed, so registrations can no longer be approved or rejected." : "Course registration is not currently available." )`

Returns:

- L31: `(void)`

### scopedRegistrations

Source lines 39–63. Async function.

Inputs: `adviser: FacultyProfile`, `academicContext: CurrentAcademicContext | null`, `statuses: Status[]`.

Direct database API call sites: **2** (`elearningDb.studentProfile.findMany`, `elearningDb.courseRegistration.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L40: `!academicContext?.session || !academicContext.semester` → `return [];`
- L42: `!scope` → `return [];`
- L48: `studentsInScope.length === 0` → `return [];`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L41: `adviserScope(adviser, academicContext.session.id)`
- L44: `elearningDb.studentProfile.findMany({ where: { programmeId: scope.programmeId, level: scope.level }, select: { userId: true, matricNumber: true }, })`
- L50: `elearningDb.courseRegistration.findMany({ where: { studentUserId: { in: studentsInScope.map((s) => s.userId) }, academicSessionId: academicContext.session.id, semesterId: academicContext.semester.id, status: { in: statuses }, }, include: { items: { include: { course: true } } }, orderBy: { submittedAt: "asc" }, })`
- L52: `studentsInScope.map((s) => s.userId)`
- L60: `resolveIdentities(registrations.map((r) => r.studentUserId))`
- L60: `registrations.map((r) => r.studentUserId)`
- L61: `studentsInScope.map((s) => [s.userId, s.matricNumber])`
- L62: `registrations.map((r) => ({ ...r, studentName: fullName(identities.get(r.studentUserId)), matricNumber: matric.get(r.studentUserId) ?? null }))`

Returns:

- L40: `[]`
- L42: `[]`
- L48: `[]`
- L62: `registrations.map((r) => ({ ...r, studentName: fullName(identities.get(r.studentUserId)), matricNumber: matric.get(r.studentUserId) ?? null }))`

### anonymous@52:48

Source lines 52–52; nested in `scopedRegistrations`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L52: `s.userId`

### anonymous@60:64

Source lines 60–60; nested in `scopedRegistrations`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L60: `r.studentUserId`

### anonymous@61:46

Source lines 61–61; nested in `scopedRegistrations`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L61: `[s.userId, s.matricNumber]`

### anonymous@62:28

Source lines 62–62; nested in `scopedRegistrations`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L62: `fullName(identities.get(r.studentUserId))`
- L62: `identities.get(r.studentUserId)`
- L62: `matric.get(r.studentUserId)`

Returns:

- L62: `({ ...r, studentName: fullName(identities.get(r.studentUserId)), matricNumber: matric.get(r.studentUserId) ?? null })`

### getRegistrationsInScope

Source lines 66–68. Async function.

Inputs: `adviser: FacultyProfile`, `academicContext: CurrentAcademicContext | null`.

Source comment: Every registration in scope, any status — the "Course Registrations" view.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L67: `scopedRegistrations(adviser, academicContext, ["PENDING_LEVEL_ADVISOR", "PENDING_HOD", "APPROVED", "REJECTED"])`

Returns:

- L67: `scopedRegistrations(adviser, academicContext, ["PENDING_LEVEL_ADVISOR", "PENDING_HOD", "APPROVED", "REJECTED"])`

### getPendingApprovals

Source lines 70–72. Async function.

Inputs: `adviser: FacultyProfile`, `academicContext: CurrentAcademicContext | null`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L71: `scopedRegistrations(adviser, academicContext, ["PENDING_LEVEL_ADVISOR"])`

Returns:

- L71: `scopedRegistrations(adviser, academicContext, ["PENDING_LEVEL_ADVISOR"])`

### getReviewQueue

Source lines 80–139. Async function.

Inputs: `adviser: FacultyProfile`, `academicContext: CurrentAcademicContext | null`.

Source comment: ---------------------------------------------------------------------------
The review screen: for each pending registration, the student's context and a course-by-course
comparison of the FULL applicable curriculum against what they submitted. CORE / ELECTIVE /
OPTIONAL are respected: only an unselected CORE course counts as "missing required"; an
unselected elective or optional course is simply "Not Selected".
---------------------------------------------------------------------------

Direct database API call sites: **4** (`elearningDb.programme.findUniqueOrThrow`, `elearningDb.curriculumCourse.findMany`, `elearningDb.academicRule.findUnique`, `elearningDb.studentProfile.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L81: `!academicContext?.session || !academicContext.semester` → `return { state: "NO_CONTEXT" as const };`
- L83: `!scope` → `return { state: "NO_SCOPE" as const };`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L82: `adviserScope(adviser, academicContext.session.id)`
- L85: `Promise.all([ elearningDb.programme.findUniqueOrThrow({ where: { id: scope.programmeId }, include: { department: true } }), getTimeFrame("COURSE_REGISTRATION", academicContext.session.id, academicContext.semester.id), elearningDb.curriculumCourse.findMany({ where: { level: scope.level, curriculum: { programmeId: scope.programmeId, academicSessionId: academicContext.session.id, semesterId: academic`
- L86: `elearningDb.programme.findUniqueOrThrow({ where: { id: scope.programmeId }, include: { department: true } })`
- L87: `getTimeFrame("COURSE_REGISTRATION", academicContext.session.id, academicContext.semester.id)`
- L88: `elearningDb.curriculumCourse.findMany({ where: { level: scope.level, curriculum: { programmeId: scope.programmeId, academicSessionId: academicContext.session.id, semesterId: academicContext.semester.id, status: "PUBLISHED" } }, include: { course: true }, orderBy: { course: { code: "asc" } }, })`
- L93: `elearningDb.academicRule.findUnique({ where: { programmeId_level_semesterId: { programmeId: scope.programmeId, level: scope.level, semesterId: academicContext.semester.id } } })`
- L95: `curriculumRows.map((r) => ({ courseId: r.courseId, code: r.course.code, title: r.course.title, creditUnits: r.creditUnits, courseType: r.courseType }))`
- L96: `curriculum.filter((c) => c.courseType === "CORE")`
- L98: `getPendingApprovals(adviser, academicContext)`
- L99: `elearningDb.studentProfile.findMany({ where: { userId: { in: pending.map((p) => p.studentUserId) } }, select: { userId: true, level: true } })`
- L99: `pending.map((p) => p.studentUserId)`
- L100: `profiles.map((p) => [p.userId, p.level])`
- L102: `pending.map((r) => { const submitted = new Set(r.items.map((i) => i.courseId)); const inCurriculum = new Map(curriculum.map((c) => [c.courseId, c])); const rows = [ ...curriculum.map((c) => ({ ...c, status: submitted.has(c.courseId) ? ("Submitted" as const) : ("Not Selected" as const) })), // Submitted but no longer in the published structure (it may have been changed): shown, never hidden. ...r.i`

Returns:

- L81: `{ state: "NO_CONTEXT" as const }`
- L83: `{ state: "NO_SCOPE" as const }`
- L132: `{ state: "READY" as const, context: { department: programme.department.name, programme: `${programme.name} (${programme.code})`, level: scope.level, session: academicContext.session.name ?? "", semester: academicContext.semester.name ?? "" }, period: { phase: period.phase, startAt: period.startAt, endAt: period.endAt }, rule: rule ? { min: rule.minCreditUnits, max: rule.maxCreditUnits } : null, registrations, }`

### anonymous@95:41

Source lines 95–95; nested in `getReviewQueue`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L95: `({ courseId: r.courseId, code: r.course.code, title: r.course.title, creditUnits: r.creditUnits, courseType: r.courseType })`

### anonymous@96:42

Source lines 96–96; nested in `getReviewQueue`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L96: `c.courseType === "CORE"`

### anonymous@99:99

Source lines 99–99; nested in `getReviewQueue`. Synchronous function; may return a Promise.

Inputs: `p`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L99: `p.studentUserId`

### anonymous@100:40

Source lines 100–100; nested in `getReviewQueue`. Synchronous function; may return a Promise.

Inputs: `p`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L100: `[p.userId, p.level]`

### anonymous@102:37

Source lines 102–130; nested in `getReviewQueue`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L103: `r.items.map((i) => i.courseId)`
- L104: `curriculum.map((c) => [c.courseId, c])`
- L106: `curriculum.map((c) => ({ ...c, status: submitted.has(c.courseId) ? ("Submitted" as const) : ("Not Selected" as const) }))`
- L108: `r.items.filter((i) => !inCurriculum.has(i.courseId)).map((i) => ({ courseId: i.courseId, code: i.course.code, title: i.course.title, creditUnits: i.course.creditUnits, courseType: null, status: "Submitted (not in current structure)" as const }))`
- L108: `r.items.filter((i) => !inCurriculum.has(i.courseId))`
- L110: `rows.filter((x) => x.status !== "Not Selected")`
- L111: `rows.filter((x) => x.status === "Not Selected")`
- L116: `levelOf.get(r.studentUserId)`
- L124: `notSelected.filter((x) => x.courseType === "CORE").map((x) => x.code)`
- L124: `notSelected.filter((x) => x.courseType === "CORE")`
- L125: `curriculum.reduce((n, c) => n + c.creditUnits, 0)`
- L126: `requiredCore.reduce((n, c) => n + c.creditUnits, 0)`
- L127: `submittedRows.reduce((n, x) => n + x.creditUnits, 0)`

Returns:

- L112: `{ id: r.id, studentName: r.studentName, matricNumber: r.matricNumber, level: levelOf.get(r.studentUserId) ?? scope.level, submittedAt: r.submittedAt, rows, summary: { applicableCourses: curriculum.length, submittedCourses: submittedRows.length, notSelectedCourses: notSelected.length, requiredCoreCourses: requiredCore.length, missingCore: notSelected.filter((x) => x.courseType === "CORE").map((x) => x.code), curriculumUnits: curriculum.reduce((n, c) => n + c.creditUnits, 0), requiredCoreUnits: re`

### anonymous@103:43

Source lines 103–103; nested in `anonymous@102:37`. Synchronous function; may return a Promise.

Inputs: `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L103: `i.courseId`

### anonymous@104:49

Source lines 104–104; nested in `anonymous@102:37`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L104: `[c.courseId, c]`

### anonymous@106:25

Source lines 106–106; nested in `anonymous@102:37`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L106: `submitted.has(c.courseId)`

Returns:

- L106: `({ ...c, status: submitted.has(c.courseId) ? ("Submitted" as const) : ("Not Selected" as const) })`

### anonymous@108:25

Source lines 108–108; nested in `anonymous@102:37`. Synchronous function; may return a Promise.

Inputs: `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L108: `inCurriculum.has(i.courseId)`

Returns:

- L108: `!inCurriculum.has(i.courseId)`

### anonymous@108:67

Source lines 108–108; nested in `anonymous@102:37`. Synchronous function; may return a Promise.

Inputs: `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L108: `({ courseId: i.courseId, code: i.course.code, title: i.course.title, creditUnits: i.course.creditUnits, courseType: null, status: "Submitted (not in current structure)" as const })`

### anonymous@110:39

Source lines 110–110; nested in `anonymous@102:37`. Synchronous function; may return a Promise.

Inputs: `x`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L110: `x.status !== "Not Selected"`

### anonymous@111:37

Source lines 111–111; nested in `anonymous@102:37`. Synchronous function; may return a Promise.

Inputs: `x`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L111: `x.status === "Not Selected"`

### anonymous@124:41

Source lines 124–124; nested in `anonymous@102:37`. Synchronous function; may return a Promise.

Inputs: `x`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L124: `x.courseType === "CORE"`

### anonymous@124:77

Source lines 124–124; nested in `anonymous@102:37`. Synchronous function; may return a Promise.

Inputs: `x`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L124: `x.code`

### anonymous@125:44

Source lines 125–125; nested in `anonymous@102:37`. Synchronous function; may return a Promise.

Inputs: `n`, `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L125: `n + c.creditUnits`

### anonymous@126:48

Source lines 126–126; nested in `anonymous@102:37`. Synchronous function; may return a Promise.

Inputs: `n`, `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L126: `n + c.creditUnits`

### anonymous@127:46

Source lines 127–127; nested in `anonymous@102:37`. Synchronous function; may return a Promise.

Inputs: `n`, `x`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L127: `n + x.creditUnits`

### inScope

Source lines 144–155. Async function.

Inputs: `adviser: FacultyProfile`, `registrationId: string`.

Source comment: ---------------------------------------------------------------------------
Decisions
---------------------------------------------------------------------------

Direct database API call sites: **2** (`elearningDb.courseRegistration.findUnique`, `elearningDb.studentProfile.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L146: `!registration` → `throw notFound("Registration not found.");`
- L146: throws `notFound("Registration not found.")`
- L147: `registration.status !== "PENDING_LEVEL_ADVISOR"` → `throw forbidden("This registration isn't awaiting Level Advisor review.");`
- L147: throws `forbidden("This registration isn't awaiting Level Advisor review.")`
- L151: `!scope || !studentProfile || studentProfile.programmeId !== scope.programmeId || studentProfile.level !== scope.level` → `{ throw forbidden("This student isn't in your Level Advisor scope."); }`
- L152: throws `forbidden("This student isn't in your Level Advisor scope.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L145: `elearningDb.courseRegistration.findUnique({ where: { id: registrationId } })`
- L146: `notFound("Registration not found.")`
- L147: `forbidden("This registration isn't awaiting Level Advisor review.")`
- L149: `adviserScope(adviser, registration.academicSessionId)`
- L150: `elearningDb.studentProfile.findUnique({ where: { userId: registration.studentUserId } })`
- L152: `forbidden("This student isn't in your Level Advisor scope.")`

Returns:

- L154: `{ registration, studentProfile }`

### approveRegistration

Source lines 157–173. Async function.

Inputs: `adviser: FacultyProfile`, `registrationId: string`.

Direct database API call sites: **2** (`elearningDb.courseRegistration.updateMany`, `elearningDb.hodProfile.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L162: `count !== 1` → `throw conflict("This registration was just updated by someone else.");`
- L162: throws `conflict("This registration was just updated by someone else.")`
- L164: `hod` → `{ await notifyUsers([hod.userId], { type: "REGISTRATION_PENDING_HOD", title: "Course registration awaiting HOD approval", message: `A ${studentProfile.level} Level registration was approved by the Level Advisor and needs your approval.`, link: "/e-learning/hod/approvals/course-registration", }); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L158: `inScope(adviser, registrationId)`
- L159: `assertPeriodActive(registration.academicSessionId, registration.semesterId)`
- L161: `elearningDb.courseRegistration.updateMany({ where: { id: registrationId, status: "PENDING_LEVEL_ADVISOR" }, data: { status: "PENDING_HOD" } })`
- L162: `conflict("This registration was just updated by someone else.")`
- L163: `elearningDb.hodProfile.findUnique({ where: { departmentId: studentProfile.departmentId } })`
- L165: `notifyUsers([hod.userId], { type: "REGISTRATION_PENDING_HOD", title: "Course registration awaiting HOD approval", message: `A ${studentProfile.level} Level registration was approved by the Level Advisor and needs your approval.`, link: "/e-learning/hod/approvals/course-registration", })`

Returns:

- L172: `registration`

### approveAll

Source lines 177–207. Async function.

Inputs: `adviser: FacultyProfile`, `academicContext: CurrentAcademicContext | null`.

Source comment: Approve every eligible registration in this adviser's scope, now. The set is computed on the server
from the adviser's own assignment (never from ids the browser sends), and updated atomically.

Direct database API call sites: **4** (`elearningDb.studentProfile.findMany`, `elearningDb.courseRegistration.findMany`, `elearningDb.courseRegistration.updateMany`, `elearningDb.hodProfile.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L178: `!academicContext?.session || !academicContext.semester` → `throw forbidden("Your academic session isn't set up yet.");`
- L178: throws `forbidden("Your academic session isn't set up yet.")`
- L180: `!scope` → `throw forbidden("You have no Level Advisor assignment for the current session.");`
- L180: throws `forbidden("You have no Level Advisor assignment for the current session.")`
- L188: `pending.length === 0` → `return { approved: 0 };`
- L194: `count > 0` → `{ const deptId = students[0]?.departmentId; const hod = deptId ? await elearningDb.hodProfile.findUnique({ where: { departmentId: deptId } }) : null; if (hod) { await notifyUsers([hod.userId], { type: "REGISTRATION_PENDING_HOD", title: "Course registrations awaiting HOD approval", message: `The Level Advisor approved ${count} ${scope.level} Level registration${count === 1 ? "" : "s"}; they need yo`
- L197: `hod` → `{ await notifyUsers([hod.userId], { type: "REGISTRATION_PENDING_HOD", title: "Course registrations awaiting HOD approval", message: `The Level Advisor approved ${count} ${scope.level} Level registration${count === 1 ? "" : "s"}; they need your approval.`, link: "/e-learning/hod/approvals/course-registration", }); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L178: `forbidden("Your academic session isn't set up yet.")`
- L179: `adviserScope(adviser, academicContext.session.id)`
- L180: `forbidden("You have no Level Advisor assignment for the current session.")`
- L181: `assertPeriodActive(academicContext.session.id, academicContext.semester.id)`
- L183: `elearningDb.studentProfile.findMany({ where: { programmeId: scope.programmeId, level: scope.level }, select: { userId: true, departmentId: true } })`
- L184: `elearningDb.courseRegistration.findMany({ where: { studentUserId: { in: students.map((s) => s.userId) }, academicSessionId: academicContext.session.id, semesterId: academicContext.semester.id, status: "PENDING_LEVEL_ADVISOR" }, select: { id: true }, })`
- L185: `students.map((s) => s.userId)`
- L190: `elearningDb.courseRegistration.updateMany({ where: { id: { in: pending.map((p) => p.id) }, status: "PENDING_LEVEL_ADVISOR" }, data: { status: "PENDING_HOD" }, })`
- L191: `pending.map((p) => p.id)`
- L196: `elearningDb.hodProfile.findUnique({ where: { departmentId: deptId } })`
- L198: `notifyUsers([hod.userId], { type: "REGISTRATION_PENDING_HOD", title: "Course registrations awaiting HOD approval", message: `The Level Advisor approved ${count} ${scope.level} Level registration${count === 1 ? "" : "s"}; they need your approval.`, link: "/e-learning/hod/approvals/course-registration", })`

Returns:

- L188: `{ approved: 0 }`
- L206: `{ approved: count }`

### anonymous@185:48

Source lines 185–185; nested in `approveAll`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L185: `s.userId`

### anonymous@191:36

Source lines 191–191; nested in `approveAll`. Synchronous function; may return a Promise.

Inputs: `p`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L191: `p.id`

### rejectRegistration

Source lines 209–221. Async function.

Inputs: `adviser: FacultyProfile`, `registrationId: string`, `note: string | null`.

Direct database API call sites: **1** (`elearningDb.courseRegistration.updateMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L213: `count !== 1` → `throw conflict("This registration was just updated by someone else.");`
- L213: throws `conflict("This registration was just updated by someone else.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L210: `inScope(adviser, registrationId)`
- L211: `assertPeriodActive(registration.academicSessionId, registration.semesterId)`
- L212: `elearningDb.courseRegistration.updateMany({ where: { id: registrationId, status: "PENDING_LEVEL_ADVISOR" }, data: { status: "REJECTED", decidedAt: new Date(), decisionNote: note } })`
- L213: `conflict("This registration was just updated by someone else.")`
- L214: `notifyUsers([registration.studentUserId], { type: "REGISTRATION_REJECTED", title: "Course registration rejected", message: `Your course registration was rejected by your Level Advisor${note ? `: ${note}` : "."} You can register again while registration is open.`, link: "/e-learning/student/course-control/registration", })`

Returns:

- L220: `registration`

