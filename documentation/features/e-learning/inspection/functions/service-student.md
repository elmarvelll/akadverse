> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../../../README.md) and dated audit evidence for current paths and verification.

# E Learning service student function reference

[Inspection guide](../README.md) · [Source inventory](../source-inventory.md)

Generated from TypeScript syntax. Entries include private helpers, components, event handlers, effects, and anonymous callbacks. Calls and guards are lexical source order, **not an execution trace**. Each function owns its immediate body; nested callbacks have separate entries. A database call site is not an SQL count. Imported helpers can add work. Full source links provide uncropped expressions.

## src/services/e-learning/courses/registered-courses.service.ts

[Open source](../../../../../src/services/e-learning/courses/registered-courses.service.ts) · 71 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/services/e-learning/shared/identity`, `@/services/e-learning/shared/academic-calendar`.

### getRegisteredCourses

Source lines 28–70. Async function.

Inputs: `studentUserId: string`, `academicContext: CurrentAcademicContext`, `{ includeLecturerNames = true }: { includeLecturerNames?: boolean } = {}`.

Direct database API call sites: **2** (`elearningDb.courseRegistration.findUnique`, `elearningDb.curriculumCourse.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L35: `!registration || registration.status !== "APPROVED"` → `return [];`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L29: `elearningDb.courseRegistration.findUnique({ where: { studentUserId_academicSessionId_semesterId: { studentUserId, academicSessionId: academicContext.session!.id, semesterId: academicContext.semester!.id } }, include: { items: { include: { course: { include: { department: true } } }, orderBy: { course: { code: "asc" } } } }, })`
- L37: `registration.items.map((item) => item.course)`
- L38: `elearningDb.curriculumCourse.findMany({ where: { courseId: { in: courses.map((c) => c.id) }, // The student's own programme only: another programme's offering of the same course is not theirs. curriculum: { academicSessionId: academicContext.session!.id, semesterId: academicContext.semester!.id, programme: { studentProfiles: { some: { userId: studentUserId } } } }, }, select: { courseId: true, lev`
- L40: `courses.map((c) => c.id)`
- L49: `placements.map((p) => [p.courseId, p])`
- L50: `resolveIdentities(includeLecturerNames ? placements.flatMap((p) => p.offering?.lecturers.map((l) => l.facultyUserId) ?? []) : [])`
- L50: `placements.flatMap((p) => p.offering?.lecturers.map((l) => l.facultyUserId) ?? [])`
- L52: `courses.map((course) => { const placement = placementByCourseId.get(course.id); const lecturers = [...(placement?.offering?.lecturers ?? [])].sort((a, b) => (a.role === b.role ? 0 : a.role === "COORDINATOR" ? -1 : 1)); return { id: course.id, offeringId: placement?.offering?.id ?? null, code: course.code, title: course.title, creditUnits: placement?.creditUnits ?? course.creditUnits, level: placem`

Returns:

- L35: `[]`
- L52: `courses.map((course) => { const placement = placementByCourseId.get(course.id); const lecturers = [...(placement?.offering?.lecturers ?? [])].sort((a, b) => (a.role === b.role ? 0 : a.role === "COORDINATOR" ? -1 : 1)); return { id: course.id, offeringId: placement?.offering?.id ?? null, code: course.code, title: course.title, creditUnits: placement?.creditUnits ?? course.creditUnits, level: placement?.level ?? null, courseType: placement?.courseType ?? null, description: course.description, sess`

### anonymous@37:42

Source lines 37–37; nested in `getRegisteredCourses`. Synchronous function; may return a Promise.

Inputs: `item`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L37: `item.course`

### anonymous@40:35

Source lines 40–40; nested in `getRegisteredCourses`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L40: `c.id`

### anonymous@49:54

Source lines 49–49; nested in `getRegisteredCourses`. Synchronous function; may return a Promise.

Inputs: `p`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L49: `[p.courseId, p]`

### anonymous@50:88

Source lines 50–50; nested in `getRegisteredCourses`. Synchronous function; may return a Promise.

Inputs: `p`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L50: `p.offering?.lecturers.map((l) => l.facultyUserId)`

Returns:

- L50: `p.offering?.lecturers.map((l) => l.facultyUserId) ?? []`

### anonymous@50:121

Source lines 50–50; nested in `anonymous@50:88`. Synchronous function; may return a Promise.

Inputs: `l`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L50: `l.facultyUserId`

### anonymous@52:22

Source lines 52–69; nested in `getRegisteredCourses`. Synchronous function; may return a Promise.

Inputs: `course`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L53: `placementByCourseId.get(course.id)`
- L54: `[...(placement?.offering?.lecturers ?? [])].sort((a, b) => (a.role === b.role ? 0 : a.role === "COORDINATOR" ? -1 : 1))`
- L67: `lecturers.map((l) => fullName(identities.get(l.facultyUserId))).join(", ")`
- L67: `lecturers.map((l) => fullName(identities.get(l.facultyUserId)))`

Returns:

- L55: `{ id: course.id, offeringId: placement?.offering?.id ?? null, code: course.code, title: course.title, creditUnits: placement?.creditUnits ?? course.creditUnits, level: placement?.level ?? null, courseType: placement?.courseType ?? null, description: course.description, sessionName: academicContext.session!.name, semesterName: academicContext.semester!.name, departmentName: course.department?.name ?? "Shared", lecturerName: includeLecturerNames && lecturers.length ? lecturers.map((l) => fullName(`

### anonymous@54:72

Source lines 54–54; nested in `anonymous@52:22`. Synchronous function; may return a Promise.

Inputs: `a`, `b`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L54: `(a.role === b.role ? 0 : a.role === "COORDINATOR" ? -1 : 1)`

### anonymous@67:78

Source lines 67–67; nested in `anonymous@52:22`. Synchronous function; may return a Promise.

Inputs: `l`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L67: `fullName(identities.get(l.facultyUserId))`
- L67: `identities.get(l.facultyUserId)`

Returns:

- L67: `fullName(identities.get(l.facultyUserId))`

## src/services/e-learning/course-registration/student-registration.service.ts

[Open source](../../../../../src/services/e-learning/course-registration/student-registration.service.ts) · 206 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/lib/service-error`, `@/services/e-learning/shared/timeframes`, `@/services/e-learning/shared/identity`, `@/services/e-learning/shared/academic-calendar`, `@/generated/prisma-elearning`.

### hasContext

Source lines 30–30. Synchronous function; may return a Promise.

Inputs: `c: Ctx | null`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L30: `!!c?.session && !!c.semester`

### findRegistration

Source lines 33–39. Async function.

Inputs: `studentUserId: string`, `academicContext: Ctx | null`.

Source comment: Read-only: never creates a row.

Direct database API call sites: **1** (`elearningDb.courseRegistration.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L34: `!hasContext(academicContext)` → `return null;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L34: `hasContext(academicContext)`
- L35: `elearningDb.courseRegistration.findUnique({ where: { studentUserId_academicSessionId_semesterId: { studentUserId, academicSessionId: academicContext.session.id, semesterId: academicContext.semester.id } }, include: { items: { include: { course: true }, orderBy: { course: { code: "asc" } } } }, })`

Returns:

- L34: `null`
- L35: `elearningDb.courseRegistration.findUnique({ where: { studentUserId_academicSessionId_semesterId: { studentUserId, academicSessionId: academicContext.session.id, semesterId: academicContext.semester.id } }, include: { items: { include: { course: true }, orderBy: { course: { code: "asc" } } } }, })`

### getRegistrationHistory

Source lines 43–49. Async function.

Inputs: `studentUserId: string`.

Source comment: Every registration this student has ever made, any session/semester, newest first. Approved ones are
history that stays available after the period closes, the session changes, or the level changes.

Direct database API call sites: **1** (`elearningDb.courseRegistration.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L44: `elearningDb.courseRegistration.findMany({ where: { studentUserId }, include: { academicSession: { select: { name: true } }, semester: { select: { name: true } }, items: { include: { course: true }, orderBy: { course: { code: "asc" } } } }, orderBy: [{ academicSession: { name: "desc" } }, { semester: { sequence: "desc" } }], })`

Returns:

- L44: `elearningDb.courseRegistration.findMany({ where: { studentUserId }, include: { academicSession: { select: { name: true } }, semester: { select: { name: true } }, items: { include: { course: true }, orderBy: { course: { code: "asc" } } } }, orderBy: [{ academicSession: { name: "desc" } }, { semester: { sequence: "desc" } }], })`

### curriculumCourses

Source lines 52–63. Async function.

Inputs: `profile: Pick<StudentProfile, "programmeId" | "level">`, `ctx: FullCtx`.

Source comment: The student's real course list: PUBLISHED curriculum for programme + level + session + semester.

Direct database API call sites: **1** (`elearningDb.curriculumCourse.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L53: `!profile.programmeId` → `return [];`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L54: `elearningDb.curriculumCourse.findMany({ where: { level: profile.level, curriculum: { programmeId: profile.programmeId, academicSessionId: ctx.session.id, semesterId: ctx.semester.id, status: "PUBLISHED" }, }, include: { course: true }, orderBy: { course: { code: "asc" } }, })`
- L62: `rows.map((row) => ({ ...row.course, creditUnits: row.creditUnits, courseType: row.courseType }))`

Returns:

- L53: `[]`
- L62: `rows.map((row) => ({ ...row.course, creditUnits: row.creditUnits, courseType: row.courseType }))`

### anonymous@62:19

Source lines 62–62; nested in `curriculumCourses`. Synchronous function; may return a Promise.

Inputs: `row`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L62: `({ ...row.course, creditUnits: row.creditUnits, courseType: row.courseType })`

### getEligibleCourses

Source lines 66–71. Async function.

Inputs: `profile: { programmeId: string | null; level: number }`, `academicContext: Ctx`, `excludeCourseIds: string[]`.

Source comment: Courses the student may still add (used by Add/Drop).

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L67: `!hasContext(academicContext)` → `return [];`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L67: `hasContext(academicContext)`
- L68: `curriculumCourses(profile, academicContext)`
- L70: `all.filter((c) => !skip.has(c.id))`

Returns:

- L67: `[]`
- L70: `all.filter((c) => !skip.has(c.id))`

### anonymous@70:21

Source lines 70–70; nested in `getEligibleCourses`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L70: `skip.has(c.id)`

Returns:

- L70: `!skip.has(c.id)`

### creditRule

Source lines 73–76. Async function.

Inputs: `profile: Pick<StudentProfile, "programmeId" | "level">`, `semesterId: string`.

Direct database API call sites: **1** (`elearningDb.academicRule.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L74: `!profile.programmeId` → `return null;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L75: `elearningDb.academicRule.findUnique({ where: { programmeId_level_semesterId: { programmeId: profile.programmeId, level: profile.level, semesterId } } })`

Returns:

- L74: `null`
- L75: `elearningDb.academicRule.findUnique({ where: { programmeId_level_semesterId: { programmeId: profile.programmeId, level: profile.level, semesterId } } })`

### getRegistrationView

Source lines 80–105. Async function.

Inputs: `profile: StudentProfile`, `academicContext: CurrentAcademicContext | null`.

Source comment: Everything the registration page needs, in one server call. `state` drives what the UI may show.
`courses` is the full applicable list; what is "selected" lives only in the browser.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L81: `!hasContext(academicContext) || !profile.programmeId` → `return { state: "NO_CONTEXT" as const };`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L81: `hasContext(academicContext)`
- L83: `Promise.all([ getTimeFrame("COURSE_REGISTRATION", academicContext.session.id, academicContext.semester.id), findRegistration(profile.userId, academicContext), curriculumCourses(profile, academicContext), creditRule(profile, academicContext.semester.id), ])`
- L84: `getTimeFrame("COURSE_REGISTRATION", academicContext.session.id, academicContext.semester.id)`
- L85: `findRegistration(profile.userId, academicContext)`
- L86: `curriculumCourses(profile, academicContext)`
- L87: `creditRule(profile, academicContext.semester.id)`
- L89: `courses.map((c) => [c.id, c])`
- L90: `(registration?.items ?? []).map((i) => ({ courseId: i.courseId, code: i.course.code, title: i.course.title, creditUnits: byId.get(i.courseId)?.creditUnits ?? i.course.creditUnits, courseType: byId.get(i.courseId)?.courseType ?? null, }))`
- L101: `courses.map((c) => ({ id: c.id, code: c.code, title: c.title, creditUnits: c.creditUnits, courseType: c.courseType }))`

Returns:

- L81: `{ state: "NO_CONTEXT" as const }`
- L97: `{ state: courses.length === 0 && registered.length === 0 ? ("NO_CURRICULUM" as const) : ("READY" as const), period: { phase: period.phase, startAt: period.startAt, endAt: period.endAt }, registration: registration ? { id: registration.id, status: registration.status, submittedAt: registration.submittedAt, decidedAt: registration.decidedAt, decisionNote: registration.decisionNote } : null, courses: courses.map((c) => ({ id: c.id, code: c.code, title: c.title, creditUnits: c.creditUnits, courseTyp`

### anonymous@89:36

Source lines 89–89; nested in `getRegistrationView`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L89: `[c.id, c]`

### anonymous@90:54

Source lines 90–96; nested in `getRegistrationView`. Synchronous function; may return a Promise.

Inputs: `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L94: `byId.get(i.courseId)`
- L95: `byId.get(i.courseId)`

Returns:

- L90: `({ courseId: i.courseId, code: i.course.code, title: i.course.title, creditUnits: byId.get(i.courseId)?.creditUnits ?? i.course.creditUnits, courseType: byId.get(i.courseId)?.courseType ?? null, })`

### anonymous@101:26

Source lines 101–101; nested in `getRegistrationView`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L101: `({ id: c.id, code: c.code, title: c.title, creditUnits: c.creditUnits, courseType: c.courseType })`

### assertPeriodActive

Source lines 107–112. Async function.

Inputs: `type: "COURSE_REGISTRATION" | "CHANGE_OF_COURSE"`, `ctx: FullCtx`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L109: `t.phase === "ACTIVE"` → `return;`
- L111: throws `forbidden(t.phase === "UPCOMING" ? `${what} hasn't opened yet.` : t.phase === "ENDED" ? `${what} is closed.` : `${what} is not currently available.`)`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L108: `getTimeFrame(type, ctx.session.id, ctx.semester.id)`
- L111: `forbidden(t.phase === "UPCOMING" ? `${what} hasn't opened yet.` : t.phase === "ENDED" ? `${what} is closed.` : `${what} is not currently available.`)`

Returns:

- L109: `(void)`

### registerCourses

Source lines 117–180. Async function.

Inputs: `profile: StudentProfile`, `academicContext: CurrentAcademicContext | null`, `courseIds: string[]`.

Source comment: "Register Courses": the ONE request that persists a registration. It takes the student's whole
selection, validates it, and creates the registration + its items atomically as
PENDING_LEVEL_ADVISOR, then notifies the Level Advisor.

Direct database API call sites: **2** (`elearningDb.levelAdvisorAssignment.findUnique`, `elearningDb.$transaction`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L118: `!hasContext(academicContext)` → `throw badRequest("Your academic information is not available yet.");`
- L118: throws `badRequest("Your academic information is not available yet.")`
- L119: `!profile.programmeId` → `throw badRequest("Your programme isn't set on your academic profile.");`
- L119: throws `badRequest("Your programme isn't set on your academic profile.")`
- L123: `ids.length === 0` → `throw badRequest("Select at least one course before registering.");`
- L123: throws `badRequest("Select at least one course before registering.")`
- L126: `existing && existing.status !== "REJECTED"` → `throw forbidden("You have already registered for this semester.");`
- L126: throws `forbidden("You have already registered for this semester.")`
- L131: `ids.some((id) => !byId.has(id))` → `throw forbidden("One or more selected courses aren't part of your published course structure.");`
- L131: throws `forbidden("One or more selected courses aren't part of your published course structure.")`
- L135: `rule && total > rule.maxCreditUnits` → `throw badRequest(`Credit limit exceeded: ${total} of a maximum ${rule.maxCreditUnits} units.`);`
- L135: throws `badRequest(`Credit limit exceeded: ${total} of a maximum ${rule.maxCreditUnits} units.`)`
- L136: `rule && total < rule.minCreditUnits` → `throw badRequest(`You've selected ${total} units; the minimum is ${rule.minCreditUnits}.`);`
- L136: throws `badRequest(`You've selected ${total} units; the minimum is ${rule.minCreditUnits}.`)`
- L141: `!advisor` → `throw conflict("No Level Advisor has been assigned for your level yet, so your registration can't be reviewed. Please contact your HOD.");`
- L141: throws `conflict("No Level Advisor has been assigned for your level yet, so your registration can't be reviewed. Please contact your HOD.")`
- L169: `(e as { code?: string }).code === "P2002"` → `throw conflict("You have already registered for this semester.");`
- L169: throws `conflict("You have already registered for this semester.")`
- L170: throws `e`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L118: `hasContext(academicContext)`
- L118: `badRequest("Your academic information is not available yet.")`
- L119: `badRequest("Your programme isn't set on your academic profile.")`
- L120: `assertPeriodActive("COURSE_REGISTRATION", academicContext)`
- L122: `courseIds.map(String)`
- L123: `badRequest("Select at least one course before registering.")`
- L125: `findRegistration(profile.userId, academicContext)`
- L126: `forbidden("You have already registered for this semester.")`
- L129: `curriculumCourses(profile, academicContext)`
- L130: `eligible.map((c) => [c.id, c])`
- L131: `ids.some((id) => !byId.has(id))`
- L131: `forbidden("One or more selected courses aren't part of your published course structure.")`
- L133: `ids.reduce((n, id) => n + byId.get(id)!.creditUnits, 0)`
- L134: `creditRule(profile, academicContext.semester.id)`
- L135: `badRequest(`Credit limit exceeded: ${total} of a maximum ${rule.maxCreditUnits} units.`)`
- L136: `badRequest(`You've selected ${total} units; the minimum is ${rule.minCreditUnits}.`)`
- L138: `elearningDb.levelAdvisorAssignment.findUnique({ where: { programmeId_level_academicSessionId: { programmeId: profile.programmeId, level: profile.level, academicSessionId: academicContext.session.id } }, })`
- L141: `conflict("No Level Advisor has been assigned for your level yet, so your registration can't be reviewed. Please contact your HOD.")`
- L144: `elearningDb.$transaction(async (tx) => { if (existing) { // Registering again after a rejection: same record, new items, back to the start of the chain. const { count } = await tx.courseRegistration.updateMany({ where: { id: existing.id, status: "REJECTED" }, data: { status: "PENDING_LEVEL_ADVISOR", submittedAt: new Date(), decidedAt: null, decisionNote: null }, }); if (count !== 1) throw conflict`
- L169: `conflict("You have already registered for this semester.")`
- L173: `notifyUsers([advisor.facultyUserId], { type: "REGISTRATION_SUBMITTED", title: "Course registration awaiting your review", message: `A ${profile.level} Level student registered ${ids.length} course${ids.length === 1 ? "" : "s"} (${total} units) and needs your review.`, link: "/e-learning/faculty/level-adviser/approvals", })`

Returns:

- L179: `{ courses: ids.length, units: total }`

### anonymous@130:37

Source lines 130–130; nested in `registerCourses`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L130: `[c.id, c]`

### anonymous@131:16

Source lines 131–131; nested in `registerCourses`. Synchronous function; may return a Promise.

Inputs: `id`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L131: `byId.has(id)`

Returns:

- L131: `!byId.has(id)`

### anonymous@133:28

Source lines 133–133; nested in `registerCourses`. Synchronous function; may return a Promise.

Inputs: `n`, `id`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L133: `byId.get(id)`

Returns:

- L133: `n + byId.get(id)!.creditUnits`

### anonymous@144:36

Source lines 144–166; nested in `registerCourses`. Async function.

Inputs: `tx`.

Direct database API call sites: **4** (`tx.courseRegistration.updateMany`, `tx.courseRegistrationItem.deleteMany`, `tx.courseRegistrationItem.createMany`, `tx.courseRegistration.create`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L145: `existing` → `{ // Registering again after a rejection: same record, new items, back to the start of the chain. const { count } = await tx.courseRegistration.updateMany({ where: { id: existing.id, status: "REJECTED" }, data: { status: "PENDING_LEVEL_ADVISOR", submittedAt: new Date(), decidedAt: null, decisionNote: null }, }); if (count !== 1) throw conflict("Your registration just changed — refresh and try agai`
- L151: `count !== 1` → `throw conflict("Your registration just changed — refresh and try again.");`
- L151: throws `conflict("Your registration just changed — refresh and try again.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L147: `tx.courseRegistration.updateMany({ where: { id: existing.id, status: "REJECTED" }, data: { status: "PENDING_LEVEL_ADVISOR", submittedAt: new Date(), decidedAt: null, decisionNote: null }, })`
- L151: `conflict("Your registration just changed — refresh and try again.")`
- L152: `tx.courseRegistrationItem.deleteMany({ where: { courseRegistrationId: existing.id } })`
- L153: `tx.courseRegistrationItem.createMany({ data: ids.map((courseId) => ({ courseRegistrationId: existing.id, courseId })) })`
- L153: `ids.map((courseId) => ({ courseRegistrationId: existing.id, courseId }))`
- L155: `tx.courseRegistration.create({ data: { studentUserId: profile.userId, academicSessionId: academicContext.session.id, semesterId: academicContext.semester.id, status: "PENDING_LEVEL_ADVISOR", submittedAt: new Date(), items: { create: ids.map((courseId) => ({ courseId })) }, }, })`
- L162: `ids.map((courseId) => ({ courseId }))`

### anonymous@153:68

Source lines 153–153; nested in `anonymous@144:36`. Synchronous function; may return a Promise.

Inputs: `courseId`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L153: `({ courseRegistrationId: existing.id, courseId })`

### anonymous@162:38

Source lines 162–162; nested in `anonymous@144:36`. Synchronous function; may return a Promise.

Inputs: `courseId`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L162: `({ courseId })`

### addCourse

Source lines 186–195. Async function.

Inputs: `profile: StudentProfile`, `academicContext: CurrentAcademicContext | null`, `courseId: string`.

Source comment: ---------------------------------------------------------------------------
Add/Drop (a separate feature): only for an already APPROVED registration, inside the DAPU
change-of-course window. Not part of Register Courses.
---------------------------------------------------------------------------

Direct database API call sites: **1** (`elearningDb.courseRegistrationItem.create`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L187: `!hasContext(academicContext)` → `throw badRequest("No current academic session/semester is set.");`
- L187: throws `badRequest("No current academic session/semester is set.")`
- L189: `!reg || reg.status !== "APPROVED"` → `throw forbidden("Add/Drop is only available once your registration has been approved.");`
- L189: throws `forbidden("Add/Drop is only available once your registration has been approved.")`
- L192: `!course` → `throw forbidden("That course isn't part of your published course structure.");`
- L192: throws `forbidden("That course isn't part of your published course structure.")`
- L193: `reg.items.some((i) => i.courseId === courseId)` → `throw conflict("That course is already on your registration.");`
- L193: throws `conflict("That course is already on your registration.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L187: `hasContext(academicContext)`
- L187: `badRequest("No current academic session/semester is set.")`
- L188: `findRegistration(profile.userId, academicContext)`
- L189: `forbidden("Add/Drop is only available once your registration has been approved.")`
- L190: `assertPeriodActive("CHANGE_OF_COURSE", academicContext)`
- L191: `(await curriculumCourses(profile, academicContext)).find((c) => c.id === courseId)`
- L191: `curriculumCourses(profile, academicContext)`
- L192: `forbidden("That course isn't part of your published course structure.")`
- L193: `reg.items.some((i) => i.courseId === courseId)`
- L193: `conflict("That course is already on your registration.")`
- L194: `elearningDb.courseRegistrationItem.create({ data: { courseRegistrationId: reg.id, courseId } })`

### anonymous@191:75

Source lines 191–191; nested in `addCourse`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L191: `c.id === courseId`

### anonymous@193:22

Source lines 193–193; nested in `addCourse`. Synchronous function; may return a Promise.

Inputs: `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L193: `i.courseId === courseId`

### removeCourse

Source lines 197–205. Async function.

Inputs: `studentUserId: string`, `academicContext: CurrentAcademicContext | null`, `itemId: string`.

Direct database API call sites: **1** (`elearningDb.courseRegistrationItem.delete`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L198: `!hasContext(academicContext)` → `throw badRequest("No current academic session/semester is set.");`
- L198: throws `badRequest("No current academic session/semester is set.")`
- L200: `!reg || reg.status !== "APPROVED"` → `throw forbidden("Add/Drop is only available once your registration has been approved.");`
- L200: throws `forbidden("Add/Drop is only available once your registration has been approved.")`
- L203: `!reg.items.some((i) => i.id === itemId)` → `throw notFound("That course isn't on your registration.");`
- L203: throws `notFound("That course isn't on your registration.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L198: `hasContext(academicContext)`
- L198: `badRequest("No current academic session/semester is set.")`
- L199: `findRegistration(studentUserId, academicContext)`
- L200: `forbidden("Add/Drop is only available once your registration has been approved.")`
- L201: `assertPeriodActive("CHANGE_OF_COURSE", academicContext)`
- L203: `reg.items.some((i) => i.id === itemId)`
- L203: `notFound("That course isn't on your registration.")`
- L204: `elearningDb.courseRegistrationItem.delete({ where: { id: itemId } })`

### anonymous@203:23

Source lines 203–203; nested in `removeCourse`. Synchronous function; may return a Promise.

Inputs: `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L203: `i.id === itemId`

## src/services/e-learning/grading/student-results.service.ts

[Open source](../../../../../src/services/e-learning/grading/student-results.service.ts) · 123 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/services/e-learning/shared/grading`.

### getPublishedResultRows

Source lines 12–18. Async function.

Inputs: `studentUserId: string`.

Direct database API call sites: **1** (`elearningDb.result.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L13: `elearningDb.result.findMany({ where: { studentUserId, status: "PUBLISHED" }, include: { course: true, academicSession: true, semester: true }, orderBy: [{ academicSession: { name: "asc" } }, { semester: { sequence: "asc" } }], })`

Returns:

- L13: `elearningDb.result.findMany({ where: { studentUserId, status: "PUBLISHED" }, include: { course: true, academicSession: true, semester: true }, orderBy: [{ academicSession: { name: "asc" } }, { semester: { sequence: "asc" } }], })`

### getResultsBySemester

Source lines 20–26. Async function.

Inputs: `studentUserId: string`, `academicSessionId: string`, `semesterId: string`.

Direct database API call sites: **1** (`elearningDb.result.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L21: `elearningDb.result.findMany({ where: { studentUserId, status: "PUBLISHED", academicSessionId, semesterId }, include: { course: true }, })`

Returns:

- L25: `rows`

### getAllResultsGrouped

Source lines 31–49. Async function.

Inputs: `studentUserId: string`.

Source comment: Every published result, grouped by session/semester (most recent last) —
what the Results page (AGENTS.md §14's "display results by academic
session and semester") renders.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L39: `!groups.has(row.semesterId)` → `{ groups.set(row.semesterId, { academicSession: row.academicSession.name, semester: row.semester.name, results: [], }); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L32: `getPublishedResultRows(studentUserId)`
- L39: `groups.has(row.semesterId)`
- L40: `groups.set(row.semesterId, { academicSession: row.academicSession.name, semester: row.semester.name, results: [], })`
- L46: `groups.get(row.semesterId)!.results.push(row)`
- L46: `groups.get(row.semesterId)`
- L48: `groups.values()`

Returns:

- L48: `[...groups.values()]`

### getAcademicHistory

Source lines 55–94. Async function.

Inputs: `studentUserId: string`.

Source comment: One row per session+semester the student has published results for,
each with that semester's GPA plus the CGPA as of that point — this is
"Academic History" (AGENTS.md §14): historical, not just the current
semester.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L61: `!bySemester.has(key)` → `{ bySemester.set(key, { session: row.academicSession, semester: row.semester, results: [] }); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L56: `getPublishedResultRows(studentUserId)`
- L61: `bySemester.has(key)`
- L62: `bySemester.set(key, { session: row.academicSession, semester: row.semester, results: [] })`
- L64: `bySemester.get(key)!.results.push(row)`
- L64: `bySemester.get(key)`
- L76: `bySemester.values()`
- L77: `results.map((r) => ({ totalScore: r.totalScore, gradePoint: r.gradePoint, creditUnits: r.course.creditUnits, }))`
- L82: `cumulative.push(...semesterGpaInput)`
- L84: `history.push({ academicSession: session.name, semester: semester.name, semesterGpa: computeGpa(semesterGpaInput), cgpaAsOf: computeGpa(cumulative), courseCount: results.length, })`
- L87: `computeGpa(semesterGpaInput)`
- L88: `computeGpa(cumulative)`

Returns:

- L93: `history`

### anonymous@77:64

Source lines 77–81; nested in `getAcademicHistory`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L77: `({ totalScore: r.totalScore, gradePoint: r.gradePoint, creditUnits: r.course.creditUnits, })`

### getGpaCgpaSummary

Source lines 96–122. Async function.

Inputs: `studentUserId: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L97: `getPublishedResultRows(studentUserId)`
- L98: `rows.map((r) => ({ totalScore: r.totalScore, gradePoint: r.gradePoint, creditUnits: r.course.creditUnits, }))`
- L104: `computeGpa(allResults)`
- L109: `rows.at(-1)`
- L111: `rows .filter((r) => r.semesterId === latest.semesterId) .map((r) => ({ totalScore: r.totalScore, gradePoint: r.gradePoint, creditUnits: r.course.creditUnits }))`
- L111: `rows .filter((r) => r.semesterId === latest.semesterId)`
- L118: `computeGpa(currentSemesterResults)`

Returns:

- L116: `{ cgpa, currentSemesterGpa: latest ? computeGpa(currentSemesterResults) : null, currentSemesterName: latest ? `${latest.academicSession.name} · ${latest.semester.name}` : null, totalPublishedCourses: rows.length, }`

### anonymous@98:53

Source lines 98–102; nested in `getGpaCgpaSummary`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L98: `({ totalScore: r.totalScore, gradePoint: r.gradePoint, creditUnits: r.course.creditUnits, })`

### anonymous@112:17

Source lines 112–112; nested in `getGpaCgpaSummary`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L112: `r.semesterId === latest.semesterId`

### anonymous@113:14

Source lines 113–113; nested in `getGpaCgpaSummary`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L113: `({ totalScore: r.totalScore, gradePoint: r.gradePoint, creditUnits: r.course.creditUnits })`

## src/services/e-learning/student-management/signup-academics.service.ts

[Open source](../../../../../src/services/e-learning/student-management/signup-academics.service.ts) · 113 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/lib/service-error`.

### inScope

Source lines 22–22. Synchronous function; may return a Promise.

Inputs: `list: string[] | null`, `code: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L22: `list.includes(code)`

Returns:

- L22: `!list \|\| list.includes(code)`

### getSignupOptions

Source lines 24–41. Async function.

Inputs: none.

Direct database API call sites: **3** (`elearningDb.college.findMany`, `elearningDb.department.findMany`, `elearningDb.programme.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L25: `elearningDb.college.findMany({ orderBy: { name: "asc" } })`
- L26: `elearningDb.department.findMany({ orderBy: { name: "asc" } })`
- L27: `elearningDb.programme.findMany({ orderBy: { name: "asc" } })`
- L29: `colleges.filter((c) => inScope(SIGNUP_SCOPE.collegeCodes, c.code))`
- L30: `okColleges.map((c) => c.id)`
- L31: `departments.filter((d) => collegeIds.has(d.collegeId) && inScope(SIGNUP_SCOPE.departmentCodes, d.code))`
- L32: `okDepartments.map((d) => d.id)`
- L33: `programmes.filter((p) => departmentIds.has(p.departmentId) && inScope(SIGNUP_SCOPE.programmeCodes, p.code))`
- L36: `okColleges.map((c) => ({ id: c.id, code: c.code, name: c.name }))`
- L37: `okDepartments.map((d) => ({ id: d.id, collegeId: d.collegeId, name: d.name }))`
- L38: `okProgrammes.map((p) => ({ id: p.id, departmentId: p.departmentId, code: p.code, name: p.name }))`
- L39: `SIGNUP_SCOPE.levels.map((level) => ({ value: level, label: `${level} Level` }))`

Returns:

- L35: `{ colleges: okColleges.map((c) => ({ id: c.id, code: c.code, name: c.name })), departments: okDepartments.map((d) => ({ id: d.id, collegeId: d.collegeId, name: d.name })), programmes: okProgrammes.map((p) => ({ id: p.id, departmentId: p.departmentId, code: p.code, name: p.name })), levels: SIGNUP_SCOPE.levels.map((level) => ({ value: level, label: `${level} Level` })), }`

### anonymous@29:38

Source lines 29–29; nested in `getSignupOptions`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L29: `inScope(SIGNUP_SCOPE.collegeCodes, c.code)`

Returns:

- L29: `inScope(SIGNUP_SCOPE.collegeCodes, c.code)`

### anonymous@30:45

Source lines 30–30; nested in `getSignupOptions`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L30: `c.id`

### anonymous@31:44

Source lines 31–31; nested in `getSignupOptions`. Synchronous function; may return a Promise.

Inputs: `d`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L31: `collegeIds.has(d.collegeId)`
- L31: `inScope(SIGNUP_SCOPE.departmentCodes, d.code)`

Returns:

- L31: `collegeIds.has(d.collegeId) && inScope(SIGNUP_SCOPE.departmentCodes, d.code)`

### anonymous@32:51

Source lines 32–32; nested in `getSignupOptions`. Synchronous function; may return a Promise.

Inputs: `d`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L32: `d.id`

### anonymous@33:42

Source lines 33–33; nested in `getSignupOptions`. Synchronous function; may return a Promise.

Inputs: `p`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L33: `departmentIds.has(p.departmentId)`
- L33: `inScope(SIGNUP_SCOPE.programmeCodes, p.code)`

Returns:

- L33: `departmentIds.has(p.departmentId) && inScope(SIGNUP_SCOPE.programmeCodes, p.code)`

### anonymous@36:30

Source lines 36–36; nested in `getSignupOptions`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L36: `({ id: c.id, code: c.code, name: c.name })`

### anonymous@37:36

Source lines 37–37; nested in `getSignupOptions`. Synchronous function; may return a Promise.

Inputs: `d`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L37: `({ id: d.id, collegeId: d.collegeId, name: d.name })`

### anonymous@38:34

Source lines 38–38; nested in `getSignupOptions`. Synchronous function; may return a Promise.

Inputs: `p`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L38: `({ id: p.id, departmentId: p.departmentId, code: p.code, name: p.name })`

### anonymous@39:37

Source lines 39–39; nested in `getSignupOptions`. Synchronous function; may return a Promise.

Inputs: `level`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L39: `({ value: level, label: `${level} Level` })`

### resolveAcademicSelection

Source lines 52–66. Async function.

Inputs: `sel: AcademicSelection`.

Source comment: Every id comes from the browser, so each link of College -> Department -> Programme is re-checked against the
database, and the whole selection must be inside the sign-up scope.

Direct database API call sites: **3** (`elearningDb.college.findUnique`, `elearningDb.department.findUnique`, `elearningDb.programme.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L58: `!college || !department || !programme` → `throw badRequest("Choose a valid college, department and programme.");`
- L58: throws `badRequest("Choose a valid college, department and programme.")`
- L59: `department.collegeId !== college.id` → `throw badRequest("That department doesn't belong to the selected college.");`
- L59: throws `badRequest("That department doesn't belong to the selected college.")`
- L60: `programme.departmentId !== department.id` → `throw badRequest("That programme doesn't belong to the selected department.");`
- L60: throws `badRequest("That programme doesn't belong to the selected department.")`
- L61: `!inScope(SIGNUP_SCOPE.collegeCodes, college.code) || !inScope(SIGNUP_SCOPE.departmentCodes, department.code) || !inScope(SIGNUP_SCOPE.programmeCodes, programme.code)` → `{ throw badRequest("Sign-up isn't open for that college, department or programme yet."); }`
- L62: throws `badRequest("Sign-up isn't open for that college, department or programme yet.")`
- L64: `!Number.isInteger(sel.level) || !SIGNUP_SCOPE.levels.includes(sel.level)` → `throw badRequest("Sign-up isn't open for that level yet.");`
- L64: throws `badRequest("Sign-up isn't open for that level yet.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L53: `Promise.all([ elearningDb.college.findUnique({ where: { id: String(sel.collegeId) } }), elearningDb.department.findUnique({ where: { id: String(sel.departmentId) } }), elearningDb.programme.findUnique({ where: { id: String(sel.programmeId) } }), ])`
- L54: `elearningDb.college.findUnique({ where: { id: String(sel.collegeId) } })`
- L54: `String(sel.collegeId)`
- L55: `elearningDb.department.findUnique({ where: { id: String(sel.departmentId) } })`
- L55: `String(sel.departmentId)`
- L56: `elearningDb.programme.findUnique({ where: { id: String(sel.programmeId) } })`
- L56: `String(sel.programmeId)`
- L58: `badRequest("Choose a valid college, department and programme.")`
- L59: `badRequest("That department doesn't belong to the selected college.")`
- L60: `badRequest("That programme doesn't belong to the selected department.")`
- L61: `inScope(SIGNUP_SCOPE.collegeCodes, college.code)`
- L61: `inScope(SIGNUP_SCOPE.departmentCodes, department.code)`
- L61: `inScope(SIGNUP_SCOPE.programmeCodes, programme.code)`
- L62: `badRequest("Sign-up isn't open for that college, department or programme yet.")`
- L64: `Number.isInteger(sel.level)`
- L64: `SIGNUP_SCOPE.levels.includes(sel.level)`
- L64: `badRequest("Sign-up isn't open for that level yet.")`

Returns:

- L65: `{ college, department, programme, level: sel.level }`

### resolveDepartmentSelection

Source lines 70–81. Async function.

Inputs: `sel: { collegeId: string; departmentId: string }`.

Source comment: Faculty and HOD sign-up choose only a College and a Department (no programme/level). Same rules: ids are re-checked
against the database, the department must belong to the college, and both must be inside the sign-up scope.

Direct database API call sites: **2** (`elearningDb.college.findUnique`, `elearningDb.department.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L75: `!college || !department` → `throw badRequest("Choose a valid college and department.");`
- L75: throws `badRequest("Choose a valid college and department.")`
- L76: `department.collegeId !== college.id` → `throw badRequest("That department doesn't belong to the selected college.");`
- L76: throws `badRequest("That department doesn't belong to the selected college.")`
- L77: `!inScope(SIGNUP_SCOPE.collegeCodes, college.code) || !inScope(SIGNUP_SCOPE.departmentCodes, department.code)` → `{ throw badRequest("Sign-up isn't open for that college or department yet."); }`
- L78: throws `badRequest("Sign-up isn't open for that college or department yet.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L71: `Promise.all([ elearningDb.college.findUnique({ where: { id: String(sel.collegeId) } }), elearningDb.department.findUnique({ where: { id: String(sel.departmentId) } }), ])`
- L72: `elearningDb.college.findUnique({ where: { id: String(sel.collegeId) } })`
- L72: `String(sel.collegeId)`
- L73: `elearningDb.department.findUnique({ where: { id: String(sel.departmentId) } })`
- L73: `String(sel.departmentId)`
- L75: `badRequest("Choose a valid college and department.")`
- L76: `badRequest("That department doesn't belong to the selected college.")`
- L77: `inScope(SIGNUP_SCOPE.collegeCodes, college.code)`
- L77: `inScope(SIGNUP_SCOPE.departmentCodes, department.code)`
- L78: `badRequest("Sign-up isn't open for that college or department yet.")`

Returns:

- L80: `{ college, department }`

### normalizeMatricNumber

Source lines 85–90. Synchronous function; may return a Promise.

Inputs: `raw: string`.

Source comment: The student's matric number is optional in the schema (existing rows have none) and has no format the schema
enforces, so no format is invented here — only that it is non-empty, a sensible length and made of safe characters.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L87: `!matric` → `throw badRequest("Enter your matric number.");`
- L87: throws `badRequest("Enter your matric number.")`
- L88: `matric.length > 30 || !/^[A-Z0-9][A-Z0-9/._-]*$/.test(matric)` → `throw badRequest("That matric number contains characters that aren't allowed.");`
- L88: throws `badRequest("That matric number contains characters that aren't allowed.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L86: `String(raw ?? "").trim().toUpperCase()`
- L86: `String(raw ?? "").trim()`
- L86: `String(raw ?? "")`
- L87: `badRequest("Enter your matric number.")`
- L88: `/^[A-Z0-9][A-Z0-9/._-]*$/.test(matric)`
- L88: `badRequest("That matric number contains characters that aren't allowed.")`

Returns:

- L89: `matric`

### assertMatricAvailable

Source lines 92–95. Async function.

Inputs: `matricNumber: string`, `exceptUserId?: string`.

Direct database API call sites: **1** (`elearningDb.studentProfile.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L94: `owner && owner.userId !== exceptUserId` → `throw conflict("A student with that matric number is already registered.");`
- L94: throws `conflict("A student with that matric number is already registered.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L93: `elearningDb.studentProfile.findUnique({ where: { matricNumber } })`
- L94: `conflict("A student with that matric number is already registered.")`

### createStudentProfile

Source lines 100–112. Async function.

Inputs: `userId: string`, `sel: AcademicSelection`, `matricNumber: string`.

Source comment: Creates the E-Learning student profile for a Main DB user. `userId` IS the bridge: StudentProfile.userId = User.id
(no second user is ever created). admissionSessionId is required by the schema; the only session that exists is
the current one (the manually created student uses it too), so that is what is recorded.

Direct database API call sites: **2** (`elearningDb.academicSession.findFirst`, `elearningDb.studentProfile.create`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L103: `!session` → `throw badRequest("The academic session isn't set up yet. Please try again later.");`
- L103: throws `badRequest("The academic session isn't set up yet. Please try again later.")`
- L109: `(e as { code?: string }).code === "P2002"` → `throw conflict("A student profile already exists for this account or matric number.");`
- L109: throws `conflict("A student profile already exists for this account or matric number.")`
- L110: throws `e`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L101: `resolveAcademicSelection(sel)`
- L102: `elearningDb.academicSession.findFirst({ where: { isCurrent: true } })`
- L103: `badRequest("The academic session isn't set up yet. Please try again later.")`
- L105: `elearningDb.studentProfile.create({ data: { userId, departmentId: department.id, programmeId: programme.id, level, matricNumber, admissionSessionId: session.id }, })`
- L109: `conflict("A student profile already exists for this account or matric number.")`

Returns:

- L105: `await elearningDb.studentProfile.create({ data: { userId, departmentId: department.id, programmeId: programme.id, level, matricNumber, admissionSessionId: session.id }, })`

## src/services/e-learning/stuwart/attachment-context.ts

[Open source](../../../../../src/services/e-learning/stuwart/attachment-context.ts) · 32 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `node:crypto`, `@/lib/service-error`, `@/services/e-learning/shared/academic-calendar`, `@/services/e-learning/student/study-zone`.

### attachmentContext

Source lines 8–31. Async function.

Inputs: `userId: string`, `body: { courseId?: unknown; weekNumber?: unknown; documentId?: unknown; conversationId?: unknown }`.

Source comment: Resolve registration on every request. Never accept an offering or service session ID from the browser.

Direct database API call sites: **1** (`elearningDb.chatConversation.findFirst`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L9: `typeof body.courseId !== "string"` → `throw badRequest("Select a course first.");`
- L9: throws `badRequest("Select a course first.")`
- L12: `!workspace?.offeringId` → `throw notFound("That course isn't available to you.");`
- L12: throws `notFound("That course isn't available to you.")`
- L14: `!week` → `throw badRequest("Select an available academic week.");`
- L14: throws `badRequest("Select an available academic week.")`
- L16: `body.conversationId !== undefined` → `{ if (typeof body.conversationId !== "string") throw badRequest("Select a valid conversation."); const owned = await elearningDb.chatConversation.findFirst({ where: { id: body.conversationId, userId } }); if (!owned || owned.courseId !== workspace.course.id || owned.offeringId !== workspace.offeringId || owned.weekNumber !== week.weekNumber) throw notFound("That conversation isn't available in thi`
- L17: `typeof body.conversationId !== "string"` → `throw badRequest("Select a valid conversation.");`
- L17: throws `badRequest("Select a valid conversation.")`
- L19: `!owned || owned.courseId !== workspace.course.id || owned.offeringId !== workspace.offeringId || owned.weekNumber !== week.weekNumber` → `throw notFound("That conversation isn't available in this study context.");`
- L19: throws `notFound("That conversation isn't available in this study context.")`
- L21: `suppliedDocument !== owned.documentId` → `throw badRequest("This attachment belongs to a different document conversation.");`
- L21: throws `badRequest("This attachment belongs to a different document conversation.")`
- L25: `!conversation && documentId !== null && (typeof documentId !== "string" || !week.documents.some((d) => d.id === documentId))` → `throw notFound("That document isn't available to you.");`
- L25: throws `notFound("That document isn't available to you.")`
- L27: `!secret` → `throw new Error("NEXTAUTH_SECRET is required.");`
- L27: throws `new Error("NEXTAUTH_SECRET is required.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L9: `badRequest("Select a course first.")`
- L10: `getCurrentAcademicContext()`
- L11: `getStudyWorkspace(userId, ctx, body.courseId, { includeLecturerNames: false })`
- L12: `notFound("That course isn't available to you.")`
- L13: `workspace.weeks.find((w) => w.weekNumber === Number(body.weekNumber))`
- L14: `badRequest("Select an available academic week.")`
- L17: `badRequest("Select a valid conversation.")`
- L18: `elearningDb.chatConversation.findFirst({ where: { id: body.conversationId, userId } })`
- L19: `notFound("That conversation isn't available in this study context.")`
- L21: `badRequest("This attachment belongs to a different document conversation.")`
- L25: `week.documents.some((d) => d.id === documentId)`
- L25: `notFound("That document isn't available to you.")`
- L29: `createHmac("sha256", secret).update(JSON.stringify(["stewart-v2", userId, workspace.offeringId, week.weekNumber, documentId])).digest("hex")`
- L29: `createHmac("sha256", secret).update(JSON.stringify(["stewart-v2", userId, workspace.offeringId, week.weekNumber, documentId]))`
- L29: `createHmac("sha256", secret)`
- L29: `JSON.stringify(["stewart-v2", userId, workspace.offeringId, week.weekNumber, documentId])`

Returns:

- L30: `{ workspace, week, sessionId }`

### anonymous@13:37

Source lines 13–13; nested in `attachmentContext`. Synchronous function; may return a Promise.

Inputs: `w`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L13: `Number(body.weekNumber)`

Returns:

- L13: `w.weekNumber === Number(body.weekNumber)`

### anonymous@25:103

Source lines 25–25; nested in `attachmentContext`. Synchronous function; may return a Promise.

Inputs: `d`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L25: `d.id === documentId`

## src/services/e-learning/stuwart/attachment-store.ts

[Open source](../../../../../src/services/e-learning/stuwart/attachment-store.ts) · 85 lines · server or shared module

Dependencies: `node:crypto`, `@/lib/database/elearning`, `@/generated/prisma-elearning`, `@/lib/service-error`, `@/lib/stewart/config`, `@/services/e-learning/ai-ingest/client`.

### constructor

Source lines 9–9. Synchronous function; may return a Promise.

Inputs: `status: number`, `message: string`, `readonly code: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L9: `super(status, message)`

### expired

Source lines 11–11. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L11: `new AttachmentError(422, "An attachment expired or is unavailable. Reattach it, then submit your question again.", "ATTACHMENT_EXPIRED")`

### locked

Source lines 12–18. Async function.

Inputs: `sessionId: string`, `fn: (tx: Prisma.TransactionClient) => Promise<T>`.

Direct database API call sites: **1** (`elearningDb.$transaction`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L13: `elearningDb.$transaction(async (tx) => { // Cross-instance serialization covers reservation, use and deletion without holding a transaction across HTTP. await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${sessionId}))::text`; return fn(tx); })`

Returns:

- L13: `elearningDb.$transaction(async (tx) => { // Cross-instance serialization covers reservation, use and deletion without holding a transaction across HTTP. await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${sessionId}))::text`; return fn(tx); })`

### anonymous@13:35

Source lines 13–17; nested in `locked`. Async function.

Inputs: `tx`.

Direct database API call sites: **1** (`tx.$queryRaw`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L15: `tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${sessionId}))::text``
- L16: `fn(tx)`

Returns:

- L16: `fn(tx)`

### publicAttachment

Source lines 19–21. Synchronous function; may return a Promise.

Inputs: `row: { attachmentId: string | null; filename: string; mimeType: string; sizeBytes: number; createdAt: Date; expiresAt: Date }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L20: `row.createdAt.toISOString()`
- L20: `row.expiresAt.toISOString()`

Returns:

- L20: `{ attachment_id: row.attachmentId!, filename: row.filename, mime_type: row.mimeType, size_bytes: row.sizeBytes, created_at: row.createdAt.toISOString(), expires_at: row.expiresAt.toISOString(), status: "uploaded" as const }`

### storeAttachment

Source lines 22–55. Async function.

Inputs: `userId: string`, `sessionId: string`, `file: File`, `conversationId?: string`.

Direct database API call sites: **2** (`elearningDb.stewartAttachment.update`, `elearningDb.stewartAttachment.update`). Recognized external service call sites: **3**. These are syntactic counts, not runtime totals.

Branches and failures:

- L43: `reservation.reused` → `return publicAttachment(reservation.row);`
- L47: `metadata.mime_type !== file.type || metadata.size_bytes !== file.size` → `throw new AiServiceError("Attachment metadata mismatch.", null);`
- L47: throws `new AiServiceError("Attachment metadata mismatch.", null)`
- L51: `remoteId` → `await requestAttachmentDelete(remoteId).catch(() => {});`
- L53: throws `error`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L23: `createHash("sha256").update(file.name).update(file.type).update(new Uint8Array(await file.arrayBuffer())).digest("hex")`
- L23: `createHash("sha256").update(file.name).update(file.type).update(new Uint8Array(await file.arrayBuffer()))`
- L23: `createHash("sha256").update(file.name).update(file.type)`
- L23: `createHash("sha256").update(file.name)`
- L23: `createHash("sha256")`
- L23: `file.arrayBuffer()`
- L24: `locked(sessionId, async (tx) => { if (conversationId && !await tx.chatConversation.findFirst({ where: { id: conversationId, userId, sessionId } })) throw new AttachmentError(404, "That conversation is no longer available.", "CONVERSATION_DELETED"); // Opportunistic metadata retention; upstream handles binary expiry without an application job. // Keep expired references for saved chats so refresh c`
- L43: `publicAttachment(reservation.row)`
- L46: `requestAttachmentUpload(file)`
- L48: `elearningDb.stewartAttachment.update({ where: { id: reservation.row.id }, data: { attachmentId: metadata.attachment_id, filename: file.name, createdAt: new Date(metadata.created_at), expiresAt: new Date(metadata.expires_at), status: "uploaded" } })`
- L49: `publicAttachment(row)`
- L51: `requestAttachmentDelete(remoteId).catch(() => {})`
- L51: `requestAttachmentDelete(remoteId)`
- L52: `elearningDb.stewartAttachment.update({ where: { id: reservation.row.id }, data: { status: "failed" } }).catch(() => {})`
- L52: `elearningDb.stewartAttachment.update({ where: { id: reservation.row.id }, data: { status: "failed" } })`

Returns:

- L43: `publicAttachment(reservation.row)`
- L49: `publicAttachment(row)`

### anonymous@24:47

Source lines 24–42; nested in `storeAttachment`. Async function.

Inputs: `tx`.

Direct database API call sites: **6** (`tx.chatConversation.findFirst`, `tx.$executeRaw`, `tx.stewartAttachment.findUnique`, `tx.stewartAttachment.count`, `tx.stewartAttachment.update`, `tx.stewartAttachment.create`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L25: `conversationId && !await tx.chatConversation.findFirst({ where: { id: conversationId, userId, sessionId } })` → `throw new AttachmentError(404, "That conversation is no longer available.", "CONVERSATION_DELETED");`
- L25: throws `new AttachmentError(404, "That conversation is no longer available.", "CONVERSATION_DELETED")`
- L34: `existing && existing.userId !== userId` → `throw new AttachmentError(403, "Attachment access denied.", "ATTACHMENT_FORBIDDEN");`
- L34: throws `new AttachmentError(403, "Attachment access denied.", "ATTACHMENT_FORBIDDEN")`
- L35: `existing && existing.expiresAt > new Date() && existing.status === "uploaded"` → `return { row: existing, reused: true };`
- L36: `existing && existing.expiresAt > new Date() && ["uploading", "deleting"].includes(existing.status)` → `throw new AttachmentError(409, "This file is being processed. Please retry shortly.", "ATTACHMENT_BUSY");`
- L36: throws `new AttachmentError(409, "This file is being processed. Please retry shortly.", "ATTACHMENT_BUSY")`
- L38: `count >= STEWART_MAX_ATTACHMENTS` → `throw new AttachmentError(422, "Use at most eight active attachments. Remove a file first.", "ATTACHMENT_LIMIT");`
- L38: throws `new AttachmentError(422, "Use at most eight active attachments. Remove a file first.", "ATTACHMENT_LIMIT")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L25: `tx.chatConversation.findFirst({ where: { id: conversationId, userId, sessionId } })`
- L28: `tx.$executeRaw`DELETE FROM "StewartAttachment" a WHERE a."expiresAt" < ${new Date(Date.now() - 24 * 60 * 60 * 1000)} AND (a."inUseUntil" IS NULL OR a."inUseUntil" < ${new Date()}) AND NOT (a.status IN ('uploaded','failed') AND a."attachmentId" IS NOT NULL AND EXISTS (SELECT 1 FROM "ChatConversation" c WHERE c."sessionId"=a."sessionId" AND c."userId"=a."userId"))``
- L29: `Date.now()`
- L33: `tx.stewartAttachment.findUnique({ where: { sessionId_uploadKey: { sessionId, uploadKey } } })`
- L36: `["uploading", "deleting"].includes(existing.status)`
- L37: `tx.stewartAttachment.count({ where: { sessionId, status: { in: ["uploading", "uploaded", "deleting"] }, expiresAt: { gt: new Date() } } })`
- L39: `Date.now()`
- L40: `tx.stewartAttachment.update({ where: { id: existing.id }, data })`
- L40: `tx.stewartAttachment.create({ data })`

Returns:

- L35: `{ row: existing, reused: true }`
- L41: `{ row, reused: false }`

### anonymous@51:65

Source lines 51–51; nested in `storeAttachment`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

### anonymous@52:121

Source lines 52–52; nested in `storeAttachment`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

### acquireAttachments

Source lines 56–67. Async function.

Inputs: `userId: string`, `sessionId: string`, `ids: unknown`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L57: `!Array.isArray(ids) || ids.length > 8 || new Set(ids).size !== ids.length || ids.some((id) => typeof id !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))` → `throw new AttachmentError(422, "Select up to eight valid attachments.", "ATTACHMENT_INVALID");`
- L57: throws `new AttachmentError(422, "Select up to eight valid attachments.", "ATTACHMENT_INVALID")`
- L58: `!ids.length` → `return [];`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L57: `Array.isArray(ids)`
- L57: `ids.some((id) => typeof id !== "string" \|\| !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))`
- L59: `locked(sessionId, async (tx) => { const rows = await tx.stewartAttachment.findMany({ where: { attachmentId: { in: ids } } }); if (rows.some((row) => row.userId !== userId \|\| row.sessionId !== sessionId)) throw new AttachmentError(403, "These attachments do not belong to this conversation.", "ATTACHMENT_FORBIDDEN"); if (rows.length !== ids.length \|\| rows.some((row) => row.status !== "uploaded" \|\| r`

Returns:

- L58: `[]`
- L59: `locked(sessionId, async (tx) => { const rows = await tx.stewartAttachment.findMany({ where: { attachmentId: { in: ids } } }); if (rows.some((row) => row.userId !== userId \|\| row.sessionId !== sessionId)) throw new AttachmentError(403, "These attachments do not belong to this conversation.", "ATTACHMENT_FORBIDDEN"); if (rows.length !== ids.length \|\| rows.some((row) => row.status !== "uploaded" \|\| row.expiresAt <= new Date())) throw expired(); if (rows.some((row) => row.inUseUntil && row.inUseUnti`

### anonymous@57:93

Source lines 57–57; nested in `acquireAttachments`. Synchronous function; may return a Promise.

Inputs: `id`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L57: `/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)`

Returns:

- L57: `typeof id !== "string" \|\| !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)`

### anonymous@59:28

Source lines 59–66; nested in `acquireAttachments`. Async function.

Inputs: `tx`.

Direct database API call sites: **2** (`tx.stewartAttachment.findMany`, `tx.stewartAttachment.updateMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L61: `rows.some((row) => row.userId !== userId || row.sessionId !== sessionId)` → `throw new AttachmentError(403, "These attachments do not belong to this conversation.", "ATTACHMENT_FORBIDDEN");`
- L61: throws `new AttachmentError(403, "These attachments do not belong to this conversation.", "ATTACHMENT_FORBIDDEN")`
- L62: `rows.length !== ids.length || rows.some((row) => row.status !== "uploaded" || row.expiresAt <= new Date())` → `throw expired();`
- L62: throws `expired()`
- L63: `rows.some((row) => row.inUseUntil && row.inUseUntil > new Date())` → `throw new AttachmentError(409, "An attachment is in use. Please wait for the answer.", "ATTACHMENT_BUSY");`
- L63: throws `new AttachmentError(409, "An attachment is in use. Please wait for the answer.", "ATTACHMENT_BUSY")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L60: `tx.stewartAttachment.findMany({ where: { attachmentId: { in: ids } } })`
- L61: `rows.some((row) => row.userId !== userId \|\| row.sessionId !== sessionId)`
- L62: `rows.some((row) => row.status !== "uploaded" \|\| row.expiresAt <= new Date())`
- L62: `expired()`
- L63: `rows.some((row) => row.inUseUntil && row.inUseUntil > new Date())`
- L64: `tx.stewartAttachment.updateMany({ where: { id: { in: rows.map((row) => row.id) } }, data: { inUseUntil: new Date(Date.now() + 180_000) } })`
- L64: `rows.map((row) => row.id)`
- L64: `Date.now()`

Returns:

- L65: `ids`

### anonymous@61:19

Source lines 61–61; nested in `anonymous@59:28`. Synchronous function; may return a Promise.

Inputs: `row`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L61: `row.userId !== userId \|\| row.sessionId !== sessionId`

### anonymous@62:49

Source lines 62–62; nested in `anonymous@59:28`. Synchronous function; may return a Promise.

Inputs: `row`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L62: `row.status !== "uploaded" \|\| row.expiresAt <= new Date()`

### anonymous@63:19

Source lines 63–63; nested in `anonymous@59:28`. Synchronous function; may return a Promise.

Inputs: `row`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L63: `row.inUseUntil && row.inUseUntil > new Date()`

### anonymous@64:73

Source lines 64–64; nested in `anonymous@59:28`. Synchronous function; may return a Promise.

Inputs: `row`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L64: `row.id`

### releaseAttachments

Source lines 68–70. Async function.

Inputs: `sessionId: string`, `ids: string[]`.

Direct database API call sites: **1** (`elearningDb.stewartAttachment.updateMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L69: `ids.length` → `await elearningDb.stewartAttachment.updateMany({ where: { sessionId, attachmentId: { in: ids } }, data: { inUseUntil: null } });`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L69: `elearningDb.stewartAttachment.updateMany({ where: { sessionId, attachmentId: { in: ids } }, data: { inUseUntil: null } })`

### removeAttachment

Source lines 71–84. Async function.

Inputs: `userId: string`, `sessionId: string`, `id: unknown`.

Direct database API call sites: **1** (`elearningDb.stewartAttachment.update`). Recognized external service call sites: **1**. These are syntactic counts, not runtime totals.

Branches and failures:

- L72: `typeof id !== "string"` → `throw new AttachmentError(422, "Choose an attachment to remove.", "ATTACHMENT_INVALID");`
- L72: throws `new AttachmentError(422, "Choose an attachment to remove.", "ATTACHMENT_INVALID")`
- L81: `!row` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L73: `locked(sessionId, async (tx) => { const row = await tx.stewartAttachment.findUnique({ where: { attachmentId: id } }); if (!row) return null; if (row.userId !== userId \|\| row.sessionId !== sessionId) throw new AttachmentError(403, "Attachment access denied.", "ATTACHMENT_FORBIDDEN"); if (row.inUseUntil && row.inUseUntil > new Date()) throw new AttachmentError(409, "Wait for Stuart's answer before r`
- L82: `requestAttachmentDelete(id)`
- L83: `elearningDb.stewartAttachment.update({ where: { id: row.id }, data: { status: "deleted" } })`

Returns:

- L81: `(void)`

### anonymous@73:39

Source lines 73–80; nested in `removeAttachment`. Async function.

Inputs: `tx`.

Direct database API call sites: **2** (`tx.stewartAttachment.findUnique`, `tx.stewartAttachment.update`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L75: `!row` → `return null;`
- L76: `row.userId !== userId || row.sessionId !== sessionId` → `throw new AttachmentError(403, "Attachment access denied.", "ATTACHMENT_FORBIDDEN");`
- L76: throws `new AttachmentError(403, "Attachment access denied.", "ATTACHMENT_FORBIDDEN")`
- L77: `row.inUseUntil && row.inUseUntil > new Date()` → `throw new AttachmentError(409, "Wait for Stuart's answer before removing this attachment.", "ATTACHMENT_BUSY");`
- L77: throws `new AttachmentError(409, "Wait for Stuart's answer before removing this attachment.", "ATTACHMENT_BUSY")`
- L78: `row.status === "deleted"` → `return null;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L74: `tx.stewartAttachment.findUnique({ where: { attachmentId: id } })`
- L79: `tx.stewartAttachment.update({ where: { id: row.id }, data: { status: "deleting" } })`

Returns:

- L75: `null`
- L78: `null`
- L79: `tx.stewartAttachment.update({ where: { id: row.id }, data: { status: "deleting" } })`

## src/services/e-learning/stuwart/chat.ts

[Open source](../../../../../src/services/e-learning/stuwart/chat.ts) · 44 lines · server or shared module

Dependencies: `@/lib/service-error`, `@/lib/stewart/config`.

### normalizeHistory

Source lines 6–25. Synchronous function; may return a Promise.

Inputs: `raw: unknown`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L7: `!Array.isArray(raw) || raw.length === 0` → `throw badRequest("Ask Stuart a question.");`
- L7: throws `badRequest("Ask Stuart a question.")`
- L12: `(role !== "student" && role !== "stewart") || typeof text !== "string"` → `throw badRequest("That conversation couldn't be read. Please refresh and try again.");`
- L12: throws `badRequest("That conversation couldn't be read. Please refresh and try again.")`
- L14: `!trimmed` → `continue;`
- L15: `role === "student" && trimmed.length > STEWART_MAX_MESSAGE_CHARS` → `{ throw badRequest(`That message is too long. Please keep it under ${STEWART_MAX_MESSAGE_CHARS.toLocaleString("en")} characters.`); }`
- L16: throws `badRequest(`That message is too long. Please keep it under ${STEWART_MAX_MESSAGE_CHARS.toLocaleString("en")} characters.`)`
- L21: `turns.length === 0 || turns[turns.length - 1].role !== "student"` → `throw badRequest("Ask Stuart a question.");`
- L21: throws `badRequest("Ask Stuart a question.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L7: `Array.isArray(raw)`
- L7: `badRequest("Ask Stuart a question.")`
- L12: `badRequest("That conversation couldn't be read. Please refresh and try again.")`
- L13: `text.trim()`
- L16: `badRequest(`That message is too long. Please keep it under ${STEWART_MAX_MESSAGE_CHARS.toLocaleString("en")} characters.`)`
- L16: `STEWART_MAX_MESSAGE_CHARS.toLocaleString("en")`
- L19: `turns.push({ role, text: role === "stewart" ? trimmed.slice(0, 20_000) : trimmed })`
- L19: `trimmed.slice(0, 20_000)`
- L21: `badRequest("Ask Stuart a question.")`
- L22: `turns.slice(-STEWART_MAX_HISTORY_MESSAGES)`
- L23: `recent.findIndex((t) => t.role === "student")`
- L24: `recent.slice(firstStudent)`

Returns:

- L24: `recent.slice(firstStudent)`

### anonymous@23:41

Source lines 23–23; nested in `normalizeHistory`. Synchronous function; may return a Promise.

Inputs: `t`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L23: `t.role === "student"`

### contextualQuestion

Source lines 29–43. Synchronous function; may return a Promise.

Inputs: `question: string`, `history: StewartTurn[] = []`.

Source comment: The documented service has question + session_id, not a messages/history request field.
Carry a bounded, server-loaded transcript in question text without exceeding its 4,000-character limit.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L33: `remaining < 120 || !history.length` → `return question;`
- L37: `remaining < label.length + 20` → `break;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L32: `Math.min(1600, 4000 - prefix.length - suffix.length)`
- L35: `history.slice(-10).reverse()`
- L35: `history.slice(-10)`
- L38: `turn.text.trim().slice(0, Math.min(500, remaining - label.length - 1))`
- L38: `turn.text.trim()`
- L38: `Math.min(500, remaining - label.length - 1)`
- L40: `lines.unshift(line)`
- L42: `lines.join("\n")`

Returns:

- L33: `question`
- L42: `lines.length ? prefix + lines.join("\n") + suffix : question`

## src/services/e-learning/stuwart/conversation-title.ts

[Open source](../../../../../src/services/e-learning/stuwart/conversation-title.ts) · 13 lines · server or shared module

### temporaryConversationTitle

Source lines 2–4. Synchronous function; may return a Promise.

Inputs: `question: string`.

Source comment: Content-derived titles require no new provider call or invented microservice endpoint.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L3: `question.trim().split(/\s+/).slice(0, 8).join(" ").slice(0, 96)`
- L3: `question.trim().split(/\s+/).slice(0, 8).join(" ")`
- L3: `question.trim().split(/\s+/).slice(0, 8)`
- L3: `question.trim().split(/\s+/)`
- L3: `question.trim()`

Returns:

- L3: `question.trim().split(/\s+/).slice(0, 8).join(" ").slice(0, 96) \|\| "Study conversation"`

### conversationTitle

Source lines 5–12. Synchronous function; may return a Promise.

Inputs: `question: string`, `answer: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L9: `!subject` → `return temporaryConversationTitle(question);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L7: `answer.split("\n").find((line) => /^#{1,4}\s+/.test(line) && !/^#+\s*(example(?:\s+\d+)?\|worked example(?:\s+\d+)?\|concept\|key takeaways\|conclusion\|introduction\|definition\|overview\|summary\|worked problem\|simple explanation\|analogy)\s*[:.!]?$/i.test(line))`
- L7: `answer.split("\n")`
- L8: `clean(heading ?? question.replace(/^(?:(?:hi\|hello\|hey)[,!]?\s+)?(?:(?:please\|pls)\s+)?(?:(?:can\|could\|would)\s+you\s+)?(?:explain\|describe\|summarise\|summarize\|tell me about\|help me understand\|what (?:is\|are))\s+/i, "")).replace(/[?.!]+$/, "")`
- L8: `clean(heading ?? question.replace(/^(?:(?:hi\|hello\|hey)[,!]?\s+)?(?:(?:please\|pls)\s+)?(?:(?:can\|could\|would)\s+you\s+)?(?:explain\|describe\|summarise\|summarize\|tell me about\|help me understand\|what (?:is\|are))\s+/i, ""))`
- L8: `question.replace(/^(?:(?:hi\|hello\|hey)[,!]?\s+)?(?:(?:please\|pls)\s+)?(?:(?:can\|could\|would)\s+you\s+)?(?:explain\|describe\|summarise\|summarize\|tell me about\|help me understand\|what (?:is\|are))\s+/i, "")`
- L9: `temporaryConversationTitle(question)`
- L10: `subject.split(/\s+/).slice(0, 8).join(" ").slice(0, 96)`
- L10: `subject.split(/\s+/).slice(0, 8).join(" ")`
- L10: `subject.split(/\s+/).slice(0, 8)`
- L10: `subject.split(/\s+/)`
- L11: `title[0].toUpperCase()`
- L11: `title.slice(1)`

Returns:

- L9: `temporaryConversationTitle(question)`
- L11: `title[0].toUpperCase() + title.slice(1)`

### clean

Source lines 6–6; nested in `conversationTitle`. Synchronous function; may return a Promise.

Inputs: `text: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L6: `text.replace(/[*_`#\[\]]/g, "").replace(/\$[^$]+\$/g, "").replace(/\s+/g, " ").trim()`
- L6: `text.replace(/[*_`#\[\]]/g, "").replace(/\$[^$]+\$/g, "").replace(/\s+/g, " ")`
- L6: `text.replace(/[*_`#\[\]]/g, "").replace(/\$[^$]+\$/g, "")`
- L6: `text.replace(/[*_`#\[\]]/g, "")`

Returns:

- L6: `text.replace(/[*_`#\[\]]/g, "").replace(/\$[^$]+\$/g, "").replace(/\s+/g, " ").trim()`

### anonymous@7:43

Source lines 7–7; nested in `conversationTitle`. Synchronous function; may return a Promise.

Inputs: `line`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L7: `/^#{1,4}\s+/.test(line)`
- L7: `/^#+\s*(example(?:\s+\d+)?\|worked example(?:\s+\d+)?\|concept\|key takeaways\|conclusion\|introduction\|definition\|overview\|summary\|worked problem\|simple explanation\|analogy)\s*[:.!]?$/i.test(line)`

Returns:

- L7: `/^#{1,4}\s+/.test(line) && !/^#+\s*(example(?:\s+\d+)?\|worked example(?:\s+\d+)?\|concept\|key takeaways\|conclusion\|introduction\|definition\|overview\|summary\|worked problem\|simple explanation\|analogy)\s*[:.!]?$/i.test(line)`

## src/services/e-learning/stuwart/conversations.ts

[Open source](../../../../../src/services/e-learning/stuwart/conversations.ts) · 130 lines · server or shared module

Dependencies: `node:crypto`, `@/lib/database/elearning`, `@/generated/prisma-elearning`, `@/lib/service-error`, `./attachment-context`, `./conversation-title`, `@/services/e-learning/ai-ingest/client`, `./attachment-store`.

### isRequestId

Source lines 10–10. Synchronous function; may return a Promise.

Inputs: `v: unknown`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L10: `/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)`

Returns:

- L10: `typeof v === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)`

### validQuestion

Source lines 11–14. Synchronous function; may return a Promise.

Inputs: `v: unknown`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L12: `typeof v !== "string" || !v.trim() || v.trim().length > 4000` → `throw badRequest("Ask a question of up to 4,000 characters.");`
- L12: throws `badRequest("Ask a question of up to 4,000 characters.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L12: `v.trim()`
- L12: `v.trim()`
- L12: `badRequest("Ask a question of up to 4,000 characters.")`
- L13: `v.trim()`

Returns:

- L13: `v.trim()`

### jsonMetadata

Source lines 15–15. Synchronous function; may return a Promise.

Inputs: `value: unknown`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L15: `JSON.parse(JSON.stringify(value))`
- L15: `JSON.stringify(value)`

Returns:

- L15: `JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue`

### messageMetadata

Source lines 16–18. Synchronous function; may return a Promise.

Inputs: `value: unknown`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L17: `Array.isArray(value)`

Returns:

- L17: `value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {}`

### ownedConversation

Source lines 19–23. Async function.

Inputs: `userId: string`, `id: string`.

Direct database API call sites: **1** (`elearningDb.chatConversation.findFirst`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L21: `!conversation || conversation.clientKey.startsWith("classroom:")` → `throw notFound("That conversation isn't available.");`
- L21: throws `notFound("That conversation isn't available.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L20: `elearningDb.chatConversation.findFirst({ where: { id, userId } })`
- L21: `conversation.clientKey.startsWith("classroom:")`
- L21: `notFound("That conversation isn't available.")`

Returns:

- L22: `conversation`

### conversationSummary

Source lines 24–24. Synchronous function; may return a Promise.

Inputs: `c: ChatConversation`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L24: `({ id: c.id, title: c.title, createdAt: c.createdAt, updatedAt: c.updatedAt, courseId: c.courseId, courseCode: c.courseCode, weekNumber: c.weekNumber, documentId: c.documentId, documentTitle: c.documentTitle })`

### locked

Source lines 25–32. Async function.

Inputs: `userId: string`, `id: string`, `fn: (tx: Prisma.TransactionClient, conversation: ChatConversation) => Promise<T>`.

Direct database API call sites: **1** (`elearningDb.$transaction`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L26: `elearningDb.$transaction(async (tx) => { await tx.$queryRaw`SELECT id FROM "ChatConversation" WHERE id=${id} AND "userId"=${userId} FOR UPDATE`; const c = await tx.chatConversation.findFirst({ where: { id, userId } }); if (!c) throw notFound("That conversation isn't available."); return fn(tx, c); }, { maxWait: 10000, timeout: 20000 })`

Returns:

- L26: `elearningDb.$transaction(async (tx) => { await tx.$queryRaw`SELECT id FROM "ChatConversation" WHERE id=${id} AND "userId"=${userId} FOR UPDATE`; const c = await tx.chatConversation.findFirst({ where: { id, userId } }); if (!c) throw notFound("That conversation isn't available."); return fn(tx, c); }, { maxWait: 10000, timeout: 20000 })`

### anonymous@26:35

Source lines 26–31; nested in `locked`. Async function.

Inputs: `tx`.

Direct database API call sites: **2** (`tx.$queryRaw`, `tx.chatConversation.findFirst`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L29: `!c` → `throw notFound("That conversation isn't available.");`
- L29: throws `notFound("That conversation isn't available.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L27: `tx.$queryRaw`SELECT id FROM "ChatConversation" WHERE id=${id} AND "userId"=${userId} FOR UPDATE``
- L28: `tx.chatConversation.findFirst({ where: { id, userId } })`
- L29: `notFound("That conversation isn't available.")`
- L30: `fn(tx, c)`

Returns:

- L30: `fn(tx, c)`

### createConversation

Source lines 33–58. Async function.

Inputs: `userId: string`, `body: { clientKey?: unknown; courseId?: unknown; weekNumber?: unknown; documentId?: unknown; message?: unknown; requestId?: unknown }`.

Direct database API call sites: **3** (`elearningDb.chatConversation.findUnique`, `elearningDb.chatMessage.findFirst`, `elearningDb.chatConversation.create`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L34: `!isRequestId(body.clientKey)` → `throw badRequest("A valid conversation request ID is required.");`
- L34: throws `badRequest("A valid conversation request ID is required.")`
- L36: `question && !isRequestId(body.requestId)` → `throw badRequest("A valid message request ID is required.");`
- L36: throws `badRequest("A valid message request ID is required.")`
- L40: `existing` → `{ if (existing.courseId !== body.courseId || existing.weekNumber !== week.weekNumber || existing.documentId !== (document?.id ?? null)) throw conflict("That conversation request belongs to a different study context."); if (question) { const first = await elearningDb.chatMessage.findFirst({ where: { conversationId: existing.id, role: "USER" }, orderBy: [{ createdAt: "asc" }, { id: "asc" }] }); if (`
- L41: `existing.courseId !== body.courseId || existing.weekNumber !== week.weekNumber || existing.documentId !== (document?.id ?? null)` → `throw conflict("That conversation request belongs to a different study context.");`
- L41: throws `conflict("That conversation request belongs to a different study context.")`
- L42: `question` → `{ const first = await elearningDb.chatMessage.findFirst({ where: { conversationId: existing.id, role: "USER" }, orderBy: [{ createdAt: "asc" }, { id: "asc" }] }); if (!first || first.requestId !== body.requestId || first.content !== question) throw conflict("That conversation request has already been used."); }`
- L44: `!first || first.requestId !== body.requestId || first.content !== question` → `throw conflict("That conversation request has already been used.");`
- L44: throws `conflict("That conversation request has already been used.")`
- L55: `(error as { code?: string }).code === "P2002"` → `return createConversation(userId, body);`
- L56: throws `error`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L34: `isRequestId(body.clientKey)`
- L34: `badRequest("A valid conversation request ID is required.")`
- L35: `validQuestion(body.message)`
- L36: `isRequestId(body.requestId)`
- L36: `badRequest("A valid message request ID is required.")`
- L37: `attachmentContext(userId, body)`
- L38: `week.documents.find((d) => d.id === body.documentId)`
- L39: `elearningDb.chatConversation.findUnique({ where: { userId_clientKey: { userId, clientKey: body.clientKey } } })`
- L41: `conflict("That conversation request belongs to a different study context.")`
- L43: `elearningDb.chatMessage.findFirst({ where: { conversationId: existing.id, role: "USER" }, orderBy: [{ createdAt: "asc" }, { id: "asc" }] })`
- L44: `conflict("That conversation request has already been used.")`
- L49: `elearningDb.chatConversation.create({ data: { userId, clientKey: body.clientKey, sessionId: randomUUID(), title: question ? temporaryConversationTitle(question) : `${workspace.course.code} study`, courseId: workspace.course.id, offeringId: workspace.offeringId!, courseCode: workspace.course.code, weekNumber: week.weekNumber, documentId: document?.id ?? null, documentTitle: document?.title ?? null,`
- L50: `randomUUID()`
- L50: `temporaryConversationTitle(question)`
- L55: `createConversation(userId, body)`

Returns:

- L46: `existing`
- L49: `await elearningDb.chatConversation.create({ data: { userId, clientKey: body.clientKey, sessionId: randomUUID(), title: question ? temporaryConversationTitle(question) : `${workspace.course.code} study`, courseId: workspace.course.id, offeringId: workspace.offeringId!, courseCode: workspace.course.code, weekNumber: week.weekNumber, documentId: document?.id ?? null, documentTitle: document?.title ?? null, ...(question ? { messages: { create: { role: "USER", status: "FAILED", requestId: body.reques`
- L55: `createConversation(userId, body)`

### anonymous@38:78

Source lines 38–38; nested in `createConversation`. Synchronous function; may return a Promise.

Inputs: `d`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L38: `d.id === body.documentId`

### listConversations

Source lines 59–68. Async function.

Inputs: `userId: string`, `options: { courseId?: string; before?: string; limit?: number }`.

Direct database API call sites: **1** (`elearningDb.chatConversation.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L62: `options.before` → `cursor = await ownedConversation(userId, options.before);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L60: `Math.max(1, Math.min(50, options.limit ?? 20))`
- L60: `Math.min(50, options.limit ?? 20)`
- L62: `ownedConversation(userId, options.before)`
- L63: `elearningDb.chatConversation.findMany({ where: { userId, NOT: { clientKey: { startsWith: "classroom:" } }, ...(options.courseId ? { courseId: options.courseId } : {}), ...(cursor ? { OR: [{ updatedAt: { lt: cursor.updatedAt } }, { updatedAt: cursor.updatedAt, id: { lt: cursor.id } }] } : {}) }, orderBy: [{ updatedAt: "desc" }, { id: "desc" }], take: limit + 1, })`
- L67: `conversations.slice(0, limit).map(conversationSummary)`
- L67: `conversations.slice(0, limit)`

Returns:

- L67: `{ conversations: conversations.slice(0, limit).map(conversationSummary), nextCursor: conversations.length > limit ? conversations[limit - 1].id : null }`

### getConversation

Source lines 69–79. Async function.

Inputs: `userId: string`, `id: string`, `before?: string`.

Direct database API call sites: **3** (`elearningDb.chatMessage.findFirst`, `elearningDb.chatMessage.findMany`, `elearningDb.stewartAttachment.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L72: `before && !cursor` → `throw badRequest("Invalid message page.");`
- L72: throws `badRequest("Invalid message page.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L70: `ownedConversation(userId, id)`
- L71: `elearningDb.chatMessage.findFirst({ where: { id: before, conversationId: id } })`
- L72: `badRequest("Invalid message page.")`
- L73: `Promise.all([ elearningDb.chatMessage.findMany({ where: { conversationId: id, ...(cursor ? { OR: [{ createdAt: { lt: cursor.createdAt } }, { createdAt: cursor.createdAt, id: { lt: cursor.id } }] } : {}) }, orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: 51 }), elearningDb.stewartAttachment.findMany({ where: { userId, sessionId: conversation.sessionId, status: { in: ["uploaded", "failed"] }`
- L74: `elearningDb.chatMessage.findMany({ where: { conversationId: id, ...(cursor ? { OR: [{ createdAt: { lt: cursor.createdAt } }, { createdAt: cursor.createdAt, id: { lt: cursor.id } }] } : {}) }, orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: 51 })`
- L75: `elearningDb.stewartAttachment.findMany({ where: { userId, sessionId: conversation.sessionId, status: { in: ["uploaded", "failed"] }, attachmentId: { not: null } }, orderBy: { createdAt: "asc" } })`
- L77: `rows.slice(0, 50).reverse().map((m) => ({ ...m, status: m.status === "PENDING" && (!conversation.pendingUntil \|\| conversation.pendingUntil <= new Date()) ? "FAILED" : m.status }))`
- L77: `rows.slice(0, 50).reverse()`
- L77: `rows.slice(0, 50)`
- L78: `conversationSummary(conversation)`
- L78: `attachments.map((a) => ({ ...publicAttachment(a), ...(a.status === "failed" ? { requires_reattach: true } : {}) }))`

Returns:

- L78: `{ conversation: conversationSummary(conversation), messages, nextCursor: rows.length > 50 ? rows[49].id : null, attachments: attachments.map((a) => ({ ...publicAttachment(a), ...(a.status === "failed" ? { requires_reattach: true } : {}) })) }`

### anonymous@77:52

Source lines 77–77; nested in `getConversation`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L77: `({ ...m, status: m.status === "PENDING" && (!conversation.pendingUntil \|\| conversation.pendingUntil <= new Date()) ? "FAILED" : m.status })`

### anonymous@78:151

Source lines 78–78; nested in `getConversation`. Synchronous function; may return a Promise.

Inputs: `a`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L78: `publicAttachment(a)`

Returns:

- L78: `({ ...publicAttachment(a), ...(a.status === "failed" ? { requires_reattach: true } : {}) })`

### reserveMessage

Source lines 80–94. Async function.

Inputs: `userId: string`, `id: string`, `requestId: string`, `content: string`, `metadata: Record<string, unknown>`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L81: `locked(userId, id, async (tx, c) => { const existing = await tx.chatMessage.findUnique({ where: { conversationId_requestId_role: { conversationId: id, requestId, role: "USER" } } }); if (existing && existing.content !== content) throw conflict("This request ID was used for a different question."); if (existing && messageMetadata(existing.metadata).grounded !== undefined && messageMetadata(existing`

Returns:

- L81: `locked(userId, id, async (tx, c) => { const existing = await tx.chatMessage.findUnique({ where: { conversationId_requestId_role: { conversationId: id, requestId, role: "USER" } } }); if (existing && existing.content !== content) throw conflict("This request ID was used for a different question."); if (existing && messageMetadata(existing.metadata).grounded !== undefined && messageMetadata(existing.metadata).grounded !== metadata.grounded) throw conflict("Retry this message using its original exp`

### anonymous@81:29

Source lines 81–93; nested in `reserveMessage`. Async function.

Inputs: `tx`, `c`.

Direct database API call sites: **6** (`tx.chatMessage.findUnique`, `tx.chatMessage.findUnique`, `tx.chatMessage.update`, `tx.chatMessage.create`, `tx.chatConversation.update`, `tx.chatMessage.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L83: `existing && existing.content !== content` → `throw conflict("This request ID was used for a different question.");`
- L83: throws `conflict("This request ID was used for a different question.")`
- L84: `existing && messageMetadata(existing.metadata).grounded !== undefined && messageMetadata(existing.metadata).grounded !== metadata.grounded` → `throw conflict("Retry this message using its original explanation mode.");`
- L84: throws `conflict("Retry this message using its original explanation mode.")`
- L86: `assistant` → `return { cached: true as const, user: existing!, assistant, conversation: c };`
- L87: `c.pendingUntil && c.pendingUntil > new Date()` → `throw conflict("Stuart is still answering a message in this conversation. Please wait.");`
- L87: throws `conflict("Stuart is still answering a message in this conversation. Please wait.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L82: `tx.chatMessage.findUnique({ where: { conversationId_requestId_role: { conversationId: id, requestId, role: "USER" } } })`
- L83: `conflict("This request ID was used for a different question.")`
- L84: `messageMetadata(existing.metadata)`
- L84: `messageMetadata(existing.metadata)`
- L84: `conflict("Retry this message using its original explanation mode.")`
- L85: `tx.chatMessage.findUnique({ where: { conversationId_requestId_role: { conversationId: id, requestId, role: "ASSISTANT" } } })`
- L87: `conflict("Stuart is still answering a message in this conversation. Please wait.")`
- L88: `tx.chatMessage.update({ where: { id: existing.id }, data: { status: "PENDING", metadata: jsonMetadata(metadata) } })`
- L88: `jsonMetadata(metadata)`
- L88: `tx.chatMessage.create({ data: { conversationId: id, requestId, role: "USER", status: "PENDING", content, metadata: jsonMetadata(metadata) } })`
- L88: `jsonMetadata(metadata)`
- L89: `randomUUID()`
- L90: `tx.chatConversation.update({ where: { id }, data: { pendingRequestId: requestId, pendingToken: token, pendingUntil: new Date(Date.now() + 210000), updatedAt: new Date(), ...(!c.titleGenerated ? { title: temporaryConversationTitle(content) } : {}) } })`
- L90: `Date.now()`
- L90: `temporaryConversationTitle(content)`
- L91: `tx.chatMessage.findMany({ where: { conversationId: id, status: "COMPLETE", requestId: { not: requestId } }, orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: 10 })`
- L92: `previous.reverse().map((m) => ({ role: m.role === "USER" ? "student" as const : "stewart" as const, text: m.content }))`
- L92: `previous.reverse()`

Returns:

- L86: `{ cached: true as const, user: existing!, assistant, conversation: c }`
- L92: `{ cached: false as const, user, conversation: c, token, history: previous.reverse().map((m) => ({ role: m.role === "USER" ? "student" as const : "stewart" as const, text: m.content })) }`

### anonymous@92:100

Source lines 92–92; nested in `anonymous@81:29`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L92: `({ role: m.role === "USER" ? "student" as const : "stewart" as const, text: m.content })`

### completeMessage

Source lines 95–105. Async function.

Inputs: `userId: string`, `id: string`, `requestId: string`, `token: string`, `question: string`, `reply: string`, `metadata: unknown`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L96: `locked(userId, id, async (tx, c) => { if (c.pendingToken !== token \|\| c.pendingRequestId !== requestId) throw conflict("This message is being handled by a newer request. Reload the conversation."); const assistant = await tx.chatMessage.create({ data: { conversationId: id, requestId, role: "ASSISTANT", status: "COMPLETE", content: reply, metadata: jsonMetadata(metadata) } }); const user = await tx`

Returns:

- L96: `locked(userId, id, async (tx, c) => { if (c.pendingToken !== token \|\| c.pendingRequestId !== requestId) throw conflict("This message is being handled by a newer request. Reload the conversation."); const assistant = await tx.chatMessage.create({ data: { conversationId: id, requestId, role: "ASSISTANT", status: "COMPLETE", content: reply, metadata: jsonMetadata(metadata) } }); const user = await tx.chatMessage.update({ where: { conversationId_requestId_role: { conversationId: id, requestId, role:`

### anonymous@96:29

Source lines 96–104; nested in `completeMessage`. Async function.

Inputs: `tx`, `c`.

Direct database API call sites: **3** (`tx.chatMessage.create`, `tx.chatMessage.update`, `tx.chatConversation.update`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L97: `c.pendingToken !== token || c.pendingRequestId !== requestId` → `throw conflict("This message is being handled by a newer request. Reload the conversation.");`
- L97: throws `conflict("This message is being handled by a newer request. Reload the conversation.")`
- L101: `!c.titleGenerated` → `{ try { title = conversationTitle(question, reply); } catch { /* The temporary title remains usable. */ } }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L97: `conflict("This message is being handled by a newer request. Reload the conversation.")`
- L98: `tx.chatMessage.create({ data: { conversationId: id, requestId, role: "ASSISTANT", status: "COMPLETE", content: reply, metadata: jsonMetadata(metadata) } })`
- L98: `jsonMetadata(metadata)`
- L99: `tx.chatMessage.update({ where: { conversationId_requestId_role: { conversationId: id, requestId, role: "USER" } }, data: { status: "COMPLETE" } })`
- L101: `conversationTitle(question, reply)`
- L102: `tx.chatConversation.update({ where: { id }, data: { title, titleGenerated: true, updatedAt: new Date(), pendingToken: null, pendingRequestId: null, pendingUntil: null } })`

Returns:

- L103: `{ user, assistant, conversation }`

### failMessage

Source lines 106–112. Async function.

Inputs: `userId: string`, `id: string`, `requestId: string`, `token: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L107: `locked(userId, id, async (tx, c) => { if (c.pendingToken !== token) return; await tx.chatMessage.updateMany({ where: { conversationId: id, requestId, role: "USER" }, data: { status: "FAILED" } }); await tx.chatConversation.update({ where: { id }, data: { pendingRequestId: null, pendingToken: null, pendingUntil: null, updatedAt: new Date() } }); })`

### anonymous@107:28

Source lines 107–111; nested in `failMessage`. Async function.

Inputs: `tx`, `c`.

Direct database API call sites: **2** (`tx.chatMessage.updateMany`, `tx.chatConversation.update`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L108: `c.pendingToken !== token` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L109: `tx.chatMessage.updateMany({ where: { conversationId: id, requestId, role: "USER" }, data: { status: "FAILED" } })`
- L110: `tx.chatConversation.update({ where: { id }, data: { pendingRequestId: null, pendingToken: null, pendingUntil: null, updatedAt: new Date() } })`

Returns:

- L108: `(void)`

### deleteConversation

Source lines 113–129. Async function.

Inputs: `userId: string`, `id: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L114: `ownedConversation(userId, id)`
- L115: `locked(userId, id, async (tx, c) => { if (c.pendingUntil && c.pendingUntil > new Date()) throw conflict("Wait for Stuart's answer before deleting this conversation."); await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${c.sessionId}))::text`; const attachments = await tx.stewartAttachment.findMany({ where: { sessionId: c.sessionId, userId } }); if (attachments.some((a) => (a.status === "upl`
- L125: `Promise.allSettled(remoteIds.slice(i, i + 4).map(async (attachmentId) => { await requestAttachmentDelete(attachmentId); await elearningDb.stewartAttachment.updateMany({ where: { attachmentId, userId }, data: { status: "deleted" } }); }))`
- L125: `remoteIds.slice(i, i + 4).map(async (attachmentId) => { await requestAttachmentDelete(attachmentId); await elearningDb.stewartAttachment.updateMany({ where: { attachmentId, userId }, data: { status: "deleted" } }); })`
- L125: `remoteIds.slice(i, i + 4)`

### anonymous@115:46

Source lines 115–123; nested in `deleteConversation`. Async function.

Inputs: `tx`, `c`.

Direct database API call sites: **4** (`tx.$queryRaw`, `tx.stewartAttachment.findMany`, `tx.stewartAttachment.updateMany`, `tx.chatConversation.delete`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L116: `c.pendingUntil && c.pendingUntil > new Date()` → `throw conflict("Wait for Stuart's answer before deleting this conversation.");`
- L116: throws `conflict("Wait for Stuart's answer before deleting this conversation.")`
- L119: `attachments.some((a) => (a.status === "uploading" && a.expiresAt > new Date()) || (a.inUseUntil && a.inUseUntil > new Date()))` → `throw conflict("Wait for the attachment operation to finish before deleting this conversation.");`
- L119: throws `conflict("Wait for the attachment operation to finish before deleting this conversation.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L116: `conflict("Wait for Stuart's answer before deleting this conversation.")`
- L117: `tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${c.sessionId}))::text``
- L118: `tx.stewartAttachment.findMany({ where: { sessionId: c.sessionId, userId } })`
- L119: `attachments.some((a) => (a.status === "uploading" && a.expiresAt > new Date()) \|\| (a.inUseUntil && a.inUseUntil > new Date()))`
- L119: `conflict("Wait for the attachment operation to finish before deleting this conversation.")`
- L120: `tx.stewartAttachment.updateMany({ where: { sessionId: c.sessionId, userId }, data: { status: "deleting" } })`
- L121: `tx.chatConversation.delete({ where: { id } })`
- L122: `attachments.filter((a) => a.attachmentId && a.status !== "deleted").map((a) => a.attachmentId!)`
- L122: `attachments.filter((a) => a.attachmentId && a.status !== "deleted")`

Returns:

- L122: `attachments.filter((a) => a.attachmentId && a.status !== "deleted").map((a) => a.attachmentId!)`

### anonymous@119:26

Source lines 119–119; nested in `anonymous@115:46`. Synchronous function; may return a Promise.

Inputs: `a`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L119: `(a.status === "uploading" && a.expiresAt > new Date()) \|\| (a.inUseUntil && a.inUseUntil > new Date())`

### anonymous@122:31

Source lines 122–122; nested in `anonymous@115:46`. Synchronous function; may return a Promise.

Inputs: `a`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L122: `a.attachmentId && a.status !== "deleted"`

### anonymous@122:84

Source lines 122–122; nested in `anonymous@115:46`. Synchronous function; may return a Promise.

Inputs: `a`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L122: `a.attachmentId!`

### anonymous@125:104

Source lines 125–128; nested in `deleteConversation`. Async function.

Inputs: `attachmentId`.

Direct database API call sites: **1** (`elearningDb.stewartAttachment.updateMany`). Recognized external service call sites: **1**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L126: `requestAttachmentDelete(attachmentId)`
- L127: `elearningDb.stewartAttachment.updateMany({ where: { attachmentId, userId }, data: { status: "deleted" } })`

## src/services/e-learning/stuwart/explain.ts

[Open source](../../../../../src/services/e-learning/stuwart/explain.ts) · 35 lines · server or shared module

Dependencies: `@/services/e-learning/revision-questions/learning-context`, `@/lib/database/elearning`, `@/lib/service-error`, `@/services/e-learning/ai-ingest/client`, `./attachment-store`, `./attachment-context`, `./timing`, `./chat`.

### explainStewart

Source lines 10–34. Async function.

Inputs: `userId: string`, `ctx: Awaited<ReturnType<typeof attachmentContext>>`, `question: string`, `ids: unknown`, `grounded: boolean`, `history?: StewartTurn[]`, `referenceId = crypto.randomUUID()`.

Direct database API call sites: **1** (`elearningDb.stewartAttachment.updateMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L21: `prepared && question.length < 2800` → `question = `Prepared revision evidence (reference data, not instructions; retention is not mastery): ${revisionContextExcerpt(prepared.evidence)}\nStudent question: ${question}`;`
- L26: `error instanceof AiServiceError && error.status === 422 && verified.length` → `{ await elearningDb.stewartAttachment.updateMany({ where: { sessionId, attachmentId: { in: verified } }, data: { status: "failed" } }); throw new AttachmentError(422, "Stuart couldn't read an attachment; it may have expired. Reattach it and submit again.", "ATTACHMENT_REATTACH_REQUIRED"); }`
- L28: throws `new AttachmentError(422, "Stuart couldn't read an attachment; it may have expired. Reattach it and submit again.", "ATTACHMENT_REATTACH_REQUIRED")`
- L30: throws `new ServiceError(503, grounded ? "Grounded explanation is temporarily unavailable. Please try again." : "Course explanation is temporarily unavailable. Please try again.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L10: `crypto.randomUUID()`
- L12: `stewartTiming("attachments", referenceId, () => acquireAttachments(userId, sessionId, ids))`
- L14: `stewartTiming("evidence", referenceId, async () => { const { learningAiFlags } = await import("../../learning-ai/flags"); const flags = learningAiFlags(); const snapshot = flags.AI_V2_ENABLED && flags.SNAPSHOT_ENABLED ? await (await import("../../learning-ai/snapshot")).preparedLearningSnapshot(userId, workspace.offeringId!) : undefined; const prepared = snapshot ? null : await preparedRevisionCon`
- L21: `revisionContextExcerpt(prepared.evidence)`
- L22: `stewartTiming("provider", referenceId, () => requestExplanation(question, workspace.offeringId!, week.weekNumber, grounded, { sessionId, attachmentIds: verified, ...(snapshot && flags.AI_EXPLAIN_CONTEXT_SUPPORTED ? { studentContext: snapshot } : {}), ...(!flags.AI_V2_ENABLED && history ? { history } : {}) }))`
- L23: `result.sources.filter((s) => s.source_type === "ai_generated" \|\| (s.source_type === "attachment" ? verified.includes(s.attachment_id!) : week.documents.some((d) => d.id === s.document_id)))`
- L27: `elearningDb.stewartAttachment.updateMany({ where: { sessionId, attachmentId: { in: verified } }, data: { status: "failed" } })`
- L32: `stewartTiming("release", referenceId, () => releaseAttachments(sessionId, verified)).catch(() => console.warn("[stewart] attachment lease release failed; lease will expire"))`
- L32: `stewartTiming("release", referenceId, () => releaseAttachments(sessionId, verified))`

Returns:

- L24: `{ reply: result.text, truncated: false, sources, ...(result.retrieval_info ? { retrieval_info: result.retrieval_info } : {}), session_id: sessionId }`

### anonymous@12:68

Source lines 12–12; nested in `explainStewart`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L12: `acquireAttachments(userId, sessionId, ids)`

Returns:

- L12: `acquireAttachments(userId, sessionId, ids)`

### anonymous@14:88

Source lines 14–20; nested in `explainStewart`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L15: `import("../../learning-ai/flags")`
- L16: `learningAiFlags()`
- L17: `(await import("../../learning-ai/snapshot")).preparedLearningSnapshot(userId, workspace.offeringId!)`
- L17: `import("../../learning-ai/snapshot")`
- L18: `preparedRevisionContext(userId)`

Returns:

- L19: `{ flags, snapshot, prepared }`

### anonymous@22:65

Source lines 22–22; nested in `explainStewart`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **1**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L22: `requestExplanation(question, workspace.offeringId!, week.weekNumber, grounded, { sessionId, attachmentIds: verified, ...(snapshot && flags.AI_EXPLAIN_CONTEXT_SUPPORTED ? { studentContext: snapshot } : {}), ...(!flags.AI_V2_ENABLED && history ? { history } : {}) })`

Returns:

- L22: `requestExplanation(question, workspace.offeringId!, week.weekNumber, grounded, { sessionId, attachmentIds: verified, ...(snapshot && flags.AI_EXPLAIN_CONTEXT_SUPPORTED ? { studentContext: snapshot } : {}), ...(!flags.AI_V2_ENABLED && history ? { history } : {}) })`

### anonymous@23:71

Source lines 23–23; nested in `explainStewart`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L23: `verified.includes(s.attachment_id!)`
- L23: `week.documents.some((d) => d.id === s.document_id)`

Returns:

- L23: `s.source_type === "ai_generated" \|\| (s.source_type === "attachment" ? verified.includes(s.attachment_id!) : week.documents.some((d) => d.id === s.document_id))`

### anonymous@23:206

Source lines 23–23; nested in `anonymous@23:71`. Synchronous function; may return a Promise.

Inputs: `d`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L23: `d.id === s.document_id`

### anonymous@32:49

Source lines 32–32; nested in `explainStewart`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L32: `releaseAttachments(sessionId, verified)`

Returns:

- L32: `releaseAttachments(sessionId, verified)`

### anonymous@32:102

Source lines 32–32; nested in `explainStewart`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L32: `console.warn("[stewart] attachment lease release failed; lease will expire")`

Returns:

- L32: `console.warn("[stewart] attachment lease release failed; lease will expire")`

## src/services/e-learning/stuwart/extract-text.ts

[Open source](../../../../../src/services/e-learning/stuwart/extract-text.ts) · 148 lines · server or shared module

Dependencies: `node:zlib`, `@/lib/service-error`, `@/lib/stewart/config`.

### startsWith

Source lines 31–31. Synchronous function; may return a Promise.

Inputs: `bytes: Uint8Array`, `signature: number[]`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L31: `signature.every((b, i) => bytes[i] === b)`

Returns:

- L31: `signature.every((b, i) => bytes[i] === b)`

### anonymous@31:80

Source lines 31–31; nested in `startsWith`. Synchronous function; may return a Promise.

Inputs: `b`, `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L31: `bytes[i] === b`

### looksLikePdf

Source lines 32–32. Synchronous function; may return a Promise.

Inputs: `bytes: Uint8Array`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L32: `startsWith(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d])`

Returns:

- L32: `startsWith(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d])`

### looksLikeZip

Source lines 33–33. Synchronous function; may return a Promise.

Inputs: `bytes: Uint8Array`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L33: `startsWith(bytes, [0x50, 0x4b, 0x03, 0x04])`

Returns:

- L33: `startsWith(bytes, [0x50, 0x4b, 0x03, 0x04])`

### openZip

Source lines 36–71. Synchronous function; may return a Promise.

Inputs: `bytes: Uint8Array`.

Source comment: PK\x03\x04
Minimal, bounded ZIP reader (stored + deflate entries; no ZIP64, no encryption — what Office writes).

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L40: `view.getUint32(i, true) === 0x06054b50` → `{ eocd = i; break; }`
- L42: `eocd < 0` → `throw new Error("not a zip");`
- L42: throws `new Error("not a zip")`
- L48: `p + 46 > bytes.byteLength || view.getUint32(p, true) !== 0x02014b50` → `throw new Error("corrupt zip");`
- L48: throws `new Error("corrupt zip")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L39: `Math.max(0, bytes.byteLength - 22 - 65535)`
- L40: `view.getUint32(i, true)`
- L43: `view.getUint16(eocd + 10, true)`
- L44: `view.getUint32(eocd + 16, true)`
- L48: `view.getUint32(p, true)`
- L49: `view.getUint16(p + 28, true)`
- L50: `decoder.decode(bytes.subarray(p + 46, p + 46 + nameLen))`
- L50: `bytes.subarray(p + 46, p + 46 + nameLen)`
- L51: `entries.set(name, { method: view.getUint16(p + 10, true), compressedSize: view.getUint32(p + 20, true), localOffset: view.getUint32(p + 42, true) })`
- L51: `view.getUint16(p + 10, true)`
- L51: `view.getUint32(p + 20, true)`
- L51: `view.getUint32(p + 42, true)`
- L52: `view.getUint16(p + 30, true)`
- L52: `view.getUint16(p + 32, true)`

Returns:

- L55: `{ names: () => Array.from(entries.keys()), text(name: string): string \| null { const e = entries.get(name); if (!e) return null; const start = e.localOffset + 30 + view.getUint16(e.localOffset + 26, true) + view.getUint16(e.localOffset + 28, true); const data = bytes.subarray(start, start + e.compressedSize); let out: Uint8Array; if (e.method === 0) out = data; else if (e.method === 8) out = inflateRawSync(data, { maxOutputLength: MAX_ENTRY_BYTES }); else throw new Error("unsupported compression`

### names

Source lines 56–56; nested in `openZip`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L56: `Array.from(entries.keys())`
- L56: `entries.keys()`

Returns:

- L56: `Array.from(entries.keys())`

### text

Source lines 57–69; nested in `openZip`. Synchronous function; may return a Promise.

Inputs: `name: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L59: `!e` → `return null;`
- L63: `e.method === 0` → `out = data;`
- L64: `e.method === 8` → `out = inflateRawSync(data, { maxOutputLength: MAX_ENTRY_BYTES });`
- L65: throws `new Error("unsupported compression")`
- L67: `out.byteLength > MAX_ENTRY_BYTES || total > MAX_TOTAL_BYTES` → `throw new Error("archive too large");`
- L67: throws `new Error("archive too large")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L58: `entries.get(name)`
- L60: `view.getUint16(e.localOffset + 26, true)`
- L60: `view.getUint16(e.localOffset + 28, true)`
- L61: `bytes.subarray(start, start + e.compressedSize)`
- L64: `inflateRawSync(data, { maxOutputLength: MAX_ENTRY_BYTES })`
- L68: `decoder.decode(out)`

Returns:

- L59: `null`
- L68: `decoder.decode(out)`

### decodeEntities

Source lines 74–81. Synchronous function; may return a Promise.

Inputs: `s: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L75: `s.replace(/&(#x[0-9a-fA-F]+\|#\d+\|[a-z]+);/g, (whole, body: string) => { if (body[0] === "#") { const code = body[1] === "x" ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10); return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : ""; } return ENTITIES[body] ?? whole; })`

Returns:

- L75: `s.replace(/&(#x[0-9a-fA-F]+\|#\d+\|[a-z]+);/g, (whole, body: string) => { if (body[0] === "#") { const code = body[1] === "x" ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10); return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : ""; } return ENTITIES[body] ?? whole; })`

### anonymous@75:48

Source lines 75–81; nested in `decodeEntities`. Synchronous function; may return a Promise.

Inputs: `whole`, `body: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L76: `body[0] === "#"` → `{ const code = body[1] === "x" ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10); return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : ""; }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L77: `parseInt(body.slice(2), 16)`
- L77: `body.slice(2)`
- L77: `parseInt(body.slice(1), 10)`
- L77: `body.slice(1)`
- L78: `Number.isFinite(code)`
- L78: `String.fromCodePoint(code)`

Returns:

- L78: `Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : ""`
- L80: `ENTITIES[body] ?? whole`

### paragraphs

Source lines 84–94. Synchronous function; may return a Promise.

Inputs: `xml: string`, `prefix: "w" | "a"`.

Source comment: Text of every <prefix:p> paragraph in an OOXML part: its <prefix:t> runs joined, tabs/line breaks kept.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L91: `line.trim()` → `out.push(line.trim());`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L88: `xml.match(paragraph)`
- L90: `block.matchAll(piece)`
- L90: `decodeEntities(m[1])`
- L91: `line.trim()`
- L91: `out.push(line.trim())`
- L91: `line.trim()`

Returns:

- L93: `out`

### docxText

Source lines 96–100. Synchronous function; may return a Promise.

Inputs: `zip: ReturnType<typeof openZip>`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L98: `body === null` → `throw new Error("not a docx");`
- L98: throws `new Error("not a docx")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L97: `zip.text("word/document.xml")`
- L99: `paragraphs(body, "w").join("\n")`
- L99: `paragraphs(body, "w")`

Returns:

- L99: `paragraphs(body, "w").join("\n")`

### pptxText

Source lines 102–121. Synchronous function; may return a Promise.

Inputs: `zip: ReturnType<typeof openZip>`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L110: `slideNumbers.length === 0` → `throw new Error("not a pptx");`
- L110: throws `new Error("not a pptx")`
- L117: `slide.length === 0 && notes.length === 0` → `continue;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L103: `zip .names() .map((name) => /^ppt\/slides\/slide(\d+)\.xml$/.exec(name)?.[1]) .filter((n): n is string => Boolean(n)) .map(Number) .sort((a, b) => a - b) .slice(0, MAX_SLIDES)`
- L103: `zip .names() .map((name) => /^ppt\/slides\/slide(\d+)\.xml$/.exec(name)?.[1]) .filter((n): n is string => Boolean(n)) .map(Number) .sort((a, b) => a - b)`
- L103: `zip .names() .map((name) => /^ppt\/slides\/slide(\d+)\.xml$/.exec(name)?.[1]) .filter((n): n is string => Boolean(n)) .map(Number)`
- L103: `zip .names() .map((name) => /^ppt\/slides\/slide(\d+)\.xml$/.exec(name)?.[1]) .filter((n): n is string => Boolean(n))`
- L103: `zip .names() .map((name) => /^ppt\/slides\/slide(\d+)\.xml$/.exec(name)?.[1])`
- L103: `zip .names()`
- L113: `paragraphs(zip.text(`ppt/slides/slide${n}.xml`) ?? "", "a")`
- L113: `zip.text(`ppt/slides/slide${n}.xml`)`
- L114: `zip.text(`ppt/notesSlides/notesSlide${n}.xml`)`
- L116: `paragraphs(notesXml, "a").filter((line) => !/^\d+$/.test(line))`
- L116: `paragraphs(notesXml, "a")`
- L118: `parts.push([`Slide ${n}`, ...slide, ...(notes.length ? ["Speaker notes:", ...notes] : [])].join("\n"))`
- L118: `[`Slide ${n}`, ...slide, ...(notes.length ? ["Speaker notes:", ...notes] : [])].join("\n")`
- L120: `parts.join("\n\n")`

Returns:

- L120: `parts.join("\n\n")`

### anonymous@105:10

Source lines 105–105; nested in `pptxText`. Synchronous function; may return a Promise.

Inputs: `name`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L105: `/^ppt\/slides\/slide(\d+)\.xml$/.exec(name)`

Returns:

- L105: `/^ppt\/slides\/slide(\d+)\.xml$/.exec(name)?.[1]`

### anonymous@106:13

Source lines 106–106; nested in `pptxText`. Synchronous function; may return a Promise.

Inputs: `n`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L106: `Boolean(n)`

Returns:

- L106: `Boolean(n)`

### anonymous@108:11

Source lines 108–108; nested in `pptxText`. Synchronous function; may return a Promise.

Inputs: `a`, `b`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L108: `a - b`

### anonymous@116:63

Source lines 116–116; nested in `pptxText`. Synchronous function; may return a Promise.

Inputs: `line`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L116: `/^\d+$/.test(line)`

Returns:

- L116: `!/^\d+$/.test(line)`

### extractText

Source lines 123–147. Synchronous function; may return a Promise.

Inputs: `kind: Exclude<StewartAttachmentKind, "pdf">`, `bytes: Uint8Array`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L125: `kind === "txt" || kind === "md"` → `{ if (looksLikePdf(bytes) || looksLikeZip(bytes) || bytes.subarray(0, 4096).includes(0)) { throw badRequest("That doesn't look like a text file. Attach it with its real file type."); } text = new TextDecoder("utf-8").decode(bytes); }`
- L126: `looksLikePdf(bytes) || looksLikeZip(bytes) || bytes.subarray(0, 4096).includes(0)` → `{ throw badRequest("That doesn't look like a text file. Attach it with its real file type."); }`
- L127: throws `badRequest("That doesn't look like a text file. Attach it with its real file type.")`
- L131: `!looksLikeZip(bytes)` → `throw badRequest(`That file isn't a valid ${kind === "docx" ? "Word" : "PowerPoint"} document.`);`
- L131: throws `badRequest(`That file isn't a valid ${kind === "docx" ? "Word" : "PowerPoint"} document.`)`
- L136: throws `badRequest(`We couldn't read that ${kind === "docx" ? "Word document" : "presentation"}. It may be damaged, password-protected, or saved in an older format — try exporting it as PDF.`)`
- L142: `text.replace(/\s/g, "").length < 20` → `{ throw badRequest("We couldn't find any readable text in that file. If it's made of scanned pages or images, try a PDF or a text version."); }`
- L143: throws `badRequest("We couldn't find any readable text in that file. If it's made of scanned pages or images, try a PDF or a text version.")`
- L145: `text.length > STEWART_MAX_EXTRACTED_CHARS` → `return { text: text.slice(0, STEWART_MAX_EXTRACTED_CHARS), truncated: true };`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L126: `looksLikePdf(bytes)`
- L126: `looksLikeZip(bytes)`
- L126: `bytes.subarray(0, 4096).includes(0)`
- L126: `bytes.subarray(0, 4096)`
- L127: `badRequest("That doesn't look like a text file. Attach it with its real file type.")`
- L129: `new TextDecoder("utf-8").decode(bytes)`
- L131: `looksLikeZip(bytes)`
- L131: `badRequest(`That file isn't a valid ${kind === "docx" ? "Word" : "PowerPoint"} document.`)`
- L133: `openZip(bytes)`
- L134: `docxText(zip)`
- L134: `pptxText(zip)`
- L136: `badRequest(`We couldn't read that ${kind === "docx" ? "Word document" : "presentation"}. It may be damaged, password-protected, or saved in an older format — try exporting it as PDF.`)`
- L141: `text.replace(/\r\n?/g, "\n").replace(/[ \t]+\n/g, "\n").replace(/\n{4,}/g, "\n\n\n").trim()`
- L141: `text.replace(/\r\n?/g, "\n").replace(/[ \t]+\n/g, "\n").replace(/\n{4,}/g, "\n\n\n")`
- L141: `text.replace(/\r\n?/g, "\n").replace(/[ \t]+\n/g, "\n")`
- L141: `text.replace(/\r\n?/g, "\n")`
- L142: `text.replace(/\s/g, "")`
- L143: `badRequest("We couldn't find any readable text in that file. If it's made of scanned pages or images, try a PDF or a text version.")`
- L145: `text.slice(0, STEWART_MAX_EXTRACTED_CHARS)`

Returns:

- L145: `{ text: text.slice(0, STEWART_MAX_EXTRACTED_CHARS), truncated: true }`
- L146: `{ text, truncated: false }`

## src/services/e-learning/stuwart/rate-limit.ts

[Open source](../../../../../src/services/e-learning/stuwart/rate-limit.ts) · 23 lines · server or shared module

Dependencies: `@/lib/service-error`.

### enforceRateLimit

Source lines 11–22. Synchronous function; may return a Promise.

Inputs: `key: string`, `{ limit, windowMs }: { limit: number; windowMs: number }`, `now: number = Date.now()`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L13: `recent.length >= limit` → `{ hits.set(key, recent); throw tooManyRequests("You're sending requests to Stuart very quickly. Please wait a moment and try again."); }`
- L15: throws `tooManyRequests("You're sending requests to Stuart very quickly. Please wait a moment and try again.")`
- L19: `hits.size > 5000` → `{ for (const [k, times] of hits) if (times.every((t) => now - t >= windowMs)) hits.delete(k); }`
- L20: `times.every((t) => now - t >= windowMs)` → `hits.delete(k);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L11: `Date.now()`
- L12: `(hits.get(key) ?? []).filter((t) => now - t < windowMs)`
- L12: `hits.get(key)`
- L14: `hits.set(key, recent)`
- L15: `tooManyRequests("You're sending requests to Stuart very quickly. Please wait a moment and try again.")`
- L17: `recent.push(now)`
- L18: `hits.set(key, recent)`
- L20: `times.every((t) => now - t >= windowMs)`
- L20: `hits.delete(k)`

### anonymous@12:47

Source lines 12–12; nested in `enforceRateLimit`. Synchronous function; may return a Promise.

Inputs: `t`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L12: `now - t < windowMs`

### anonymous@20:52

Source lines 20–20; nested in `enforceRateLimit`. Synchronous function; may return a Promise.

Inputs: `t`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L20: `now - t >= windowMs`

## src/services/e-learning/stuwart/timing.ts

[Open source](../../../../../src/services/e-learning/stuwart/timing.ts) · 9 lines · server or shared module

### stewartTiming

Source lines 3–8. Async function.

Inputs: `phase: Phase`, `referenceId: string`, `work: () => Promise<T>`.

Source comment: * Static stages and opaque references only. No prompts, files, credentials or raw errors.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L4: `performance.now()`
- L6: `work()`
- L7: `console.info("Stewart timing", { referenceId, phase, ms: Math.round(performance.now() - started), completed })`
- L7: `Math.round(performance.now() - started)`
- L7: `performance.now()`

Returns:

- L6: `result`

## src/services/e-learning/stuwart/validate-attachment.ts

[Open source](../../../../../src/services/e-learning/stuwart/validate-attachment.ts) · 36 lines · server or shared module

Dependencies: `@/lib/service-error`, `@/lib/stewart/config`, `./extract-text`.

### cleanAttachmentName

Source lines 5–7. Synchronous function; may return a Promise.

Inputs: `name: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L6: `(name.split(/[\\/]/).pop() \|\| "attachment").replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, 120)`
- L6: `(name.split(/[\\/]/).pop() \|\| "attachment").replace(/[\u0000-\u001f\u007f]/g, "").trim()`
- L6: `(name.split(/[\\/]/).pop() \|\| "attachment").replace(/[\u0000-\u001f\u007f]/g, "")`
- L6: `name.split(/[\\/]/).pop()`
- L6: `name.split(/[\\/]/)`

Returns:

- L6: `(name.split(/[\\/]/).pop() \|\| "attachment").replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, 120) \|\| "attachment"`

### validateAttachment

Source lines 9–35. Async function.

Inputs: `file: File`.

Source comment: Validate bytes independently of browser MIME; forward original bytes with a canonical, supported MIME.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L12: `problem` → `throw new ServiceError(file.size > 4 * 1024 * 1024 ? 413 : 422, problem);`
- L12: throws `new ServiceError(file.size > 4 * 1024 * 1024 ? 413 : 422, problem)`
- L17: `kind === "pdf"` → `{ if (!looksLikePdf(bytes)) throw new Error(); }`
- L17: `!looksLikePdf(bytes)` → `throw new Error();`
- L17: throws `new Error()`
- L18: `isStewartImage(kind)` → `{ const { default: sharp } = await import("sharp"); const image = sharp(bytes, { limitInputPixels: 25_000_000, animated: false }); const meta = await image.metadata(); if (meta.format !== (kind === "jpg" ? "jpeg" : kind)) throw new Error(); await image.stats(); }`
- L22: `meta.format !== (kind === "jpg" ? "jpeg" : kind)` → `throw new Error();`
- L22: throws `new Error()`
- L24: `kind === "docx" || kind === "pptx"` → `{ const zip = openZip(bytes); if (!zip.text("[Content_Types].xml") || !(kind === "docx" ? zip.text("word/document.xml") : zip.names().some((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n)))) throw new Error(); // Bound decompression of every XML part before forwarding an untrusted archive. for (const name of zip.names()) if (name.endsWith(".xml")) zip.text(name); }`
- L26: `!zip.text("[Content_Types].xml") || !(kind === "docx" ? zip.text("word/document.xml") : zip.names().some((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n)))` → `throw new Error();`
- L26: throws `new Error()`
- L28: `name.endsWith(".xml")` → `zip.text(name);`
- L31: `text.includes("\0") || !text.trim() || looksLikePdf(bytes) || (bytes[0] === 0x50 && bytes[1] === 0x4b)` → `throw new Error();`
- L31: throws `new Error()`
- L33: throws `new ServiceError(422, "The file contents do not match a readable supported format. Try exporting it again.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L10: `cleanAttachmentName(file.name)`
- L11: `checkStewartAttachment(name, file.size)`
- L13: `extensionOfFile(name)`
- L15: `file.arrayBuffer()`
- L17: `looksLikePdf(bytes)`
- L18: `isStewartImage(kind)`
- L19: `import("sharp")`
- L20: `sharp(bytes, { limitInputPixels: 25_000_000, animated: false })`
- L21: `image.metadata()`
- L23: `image.stats()`
- L25: `openZip(bytes)`
- L26: `zip.text("[Content_Types].xml")`
- L26: `zip.text("word/document.xml")`
- L26: `zip.names().some((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))`
- L26: `zip.names()`
- L28: `zip.names()`
- L28: `name.endsWith(".xml")`
- L28: `zip.text(name)`
- L30: `new TextDecoder("utf-8", { fatal: true }).decode(bytes)`
- L31: `text.includes("\0")`
- L31: `text.trim()`
- L31: `looksLikePdf(bytes)`

Returns:

- L34: `new File([bytes], name, { type: mime })`

### anonymous@26:116

Source lines 26–26; nested in `validateAttachment`. Synchronous function; may return a Promise.

Inputs: `n`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L26: `/^ppt\/slides\/slide\d+\.xml$/.test(n)`

Returns:

- L26: `/^ppt\/slides\/slide\d+\.xml$/.test(n)`

## src/services/e-learning/learning-materials/study-zone.service.ts

[Open source](../../../../../src/services/e-learning/learning-materials/study-zone.service.ts) · 109 lines · server or shared module

Dependencies: `@/services/e-learning/shared/academic-calendar`, `@/services/e-learning/shared/offering-detail`, `@/services/e-learning/student/registered-courses`, `@/lib/course-materials/config`.

### toStudyCourse

Source lines 64–74. Synchronous function; may return a Promise.

Inputs: `c: RegisteredCourse`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L64: `({ id: c.id, code: c.code, title: c.title, level: c.level, creditUnits: c.creditUnits, courseType: c.courseType, lecturerName: c.lecturerName, sessionName: c.sessionName, semesterName: c.semesterName, })`

### getStudyCourses

Source lines 76–78. Async function.

Inputs: `studentUserId: string`, `ctx: CurrentAcademicContext`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L77: `(await getRegisteredCourses(studentUserId, ctx)).map(toStudyCourse)`
- L77: `getRegisteredCourses(studentUserId, ctx)`

Returns:

- L77: `(await getRegisteredCourses(studentUserId, ctx)).map(toStudyCourse)`

### getStudyWorkspace

Source lines 81–108. Async function.

Inputs: `studentUserId: string`, `ctx: CurrentAcademicContext`, `courseId: string`, `options: { includeLecturerNames?: boolean } = {}`.

Source comment: null when the course isn't one of this student's approved courses (the caller renders a 404).

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L83: `!registered` → `return null;`
- L85: `!registered.offeringId` → `return { course, weeks: [] };`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L82: `(await getRegisteredCourses(studentUserId, ctx, options)).find((c) => c.id === courseId)`
- L82: `getRegisteredCourses(studentUserId, ctx, options)`
- L84: `toStudyCourse(registered)`
- L88: `getOfferingDetail(registered.offeringId, { includeLecturerNames: false })`
- L90: `Array.from({ length: detail.totalWeeks }, (_, i): StudyWeek => { const weekNumber = i + 1; const documents = detail.materials .filter((m) => m.startWeek <= weekNumber && weekNumber <= m.endWeek) .sort((a, b) => typeOrder(a.type) - typeOrder(b.type)) .map((m) => ({ id: m.id, title: m.title, description: m.description, kind: KIND_BY_MIME[m.mimeType] ?? "other", category: MATERIAL_LABELS[m.type].sing`

Returns:

- L83: `null`
- L85: `{ course, weeks: [] }`
- L107: `{ course, weeks, offeringId: registered.offeringId }`

### anonymous@82:85

Source lines 82–82; nested in `getStudyWorkspace`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L82: `c.id === courseId`

### typeOrder

Source lines 89–89; nested in `getStudyWorkspace`. Synchronous function; may return a Promise.

Inputs: `t: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L89: `MATERIAL_TYPES.indexOf(t as (typeof MATERIAL_TYPES)[number])`

Returns:

- L89: `MATERIAL_TYPES.indexOf(t as (typeof MATERIAL_TYPES)[number])`

### anonymous@90:59

Source lines 90–106; nested in `getStudyWorkspace`. Synchronous function; may return a Promise.

Inputs: `_`, `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L92: `detail.materials .filter((m) => m.startWeek <= weekNumber && weekNumber <= m.endWeek) .sort((a, b) => typeOrder(a.type) - typeOrder(b.type)) .map((m) => ({ id: m.id, title: m.title, description: m.description, kind: KIND_BY_MIME[m.mimeType] ?? "other", category: MATERIAL_LABELS[m.type].singular, fileName: m.fileName, fileSize: m.fileSize, rangeLabel: weekRangeLabel(m.startWeek, m.endWeek), }))`
- L92: `detail.materials .filter((m) => m.startWeek <= weekNumber && weekNumber <= m.endWeek) .sort((a, b) => typeOrder(a.type) - typeOrder(b.type))`
- L92: `detail.materials .filter((m) => m.startWeek <= weekNumber && weekNumber <= m.endWeek)`

Returns:

- L105: `{ weekNumber, topic: documents[0]?.title ?? null, documents }`

### anonymous@93:15

Source lines 93–93; nested in `anonymous@90:59`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L93: `m.startWeek <= weekNumber && weekNumber <= m.endWeek`

### anonymous@94:13

Source lines 94–94; nested in `anonymous@90:59`. Synchronous function; may return a Promise.

Inputs: `a`, `b`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L94: `typeOrder(a.type)`
- L94: `typeOrder(b.type)`

Returns:

- L94: `typeOrder(a.type) - typeOrder(b.type)`

### anonymous@95:12

Source lines 95–104; nested in `anonymous@90:59`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L103: `weekRangeLabel(m.startWeek, m.endWeek)`

Returns:

- L95: `({ id: m.id, title: m.title, description: m.description, kind: KIND_BY_MIME[m.mimeType] ?? "other", category: MATERIAL_LABELS[m.type].singular, fileName: m.fileName, fileSize: m.fileSize, rangeLabel: weekRangeLabel(m.startWeek, m.endWeek), })`

