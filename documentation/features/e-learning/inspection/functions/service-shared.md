> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../../../README.md) and dated audit evidence for current paths and verification.

# E Learning service shared function reference

[Inspection guide](../README.md) · [Source inventory](../source-inventory.md)

Generated from TypeScript syntax. Entries include private helpers, components, event handlers, effects, and anonymous callbacks. Calls and guards are lexical source order, **not an execution trace**. Each function owns its immediate body; nested callbacks have separate entries. A database call site is not an SQL count. Imported helpers can add work. Full source links provide uncropped expressions.

## src/services/e-learning/shared/academic-calendar.ts

[Open source](../../../../../src/services/e-learning/shared/academic-calendar.ts) · 30 lines · server or shared module

Dependencies: `@/lib/database/elearning`.

### getCurrentAcademicContext

Source lines 20–29. Async function.

Inputs: none.

Source comment: Returns null (not a throw) when nothing's been configured yet — DAPU
hasn't set a current session, or a fresh environment has no data at all.
Callers render an empty/"not configured" state for that rather than
treating it as an error.

Direct database API call sites: **2** (`elearningDb.academicSession.findFirst`, `elearningDb.semester.findFirst`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L22: `!session` → `return null;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L21: `elearningDb.academicSession.findFirst({ where: { isCurrent: true } })`
- L24: `elearningDb.semester.findFirst({ where: { academicSessionId: session.id, isCurrent: true }, })`

Returns:

- L22: `null`
- L28: `{ session, semester }`

## src/services/e-learning/shared/auth.ts

[Open source](../../../../../src/services/e-learning/shared/auth.ts) · 97 lines · server or shared module

Dependencies: `next-auth`, `@prisma/client`, `@/auth`, `@/lib/service-error`, `@/lib/database/elearning`.

### isElearningRole

Source lines 26–28. Synchronous function; may return a Promise.

Inputs: `role: Role`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L27: `(ELEARNING_ROLES as readonly string[]).includes(role)`

Returns:

- L27: `(ELEARNING_ROLES as readonly string[]).includes(role)`

### requireElearningSession

Source lines 34–41. Async function.

Inputs: none.

Source comment: Confirms there's a signed-in session AND that the user's role is part of
the academic system at all (rules out admin/super_admin, who have no
E-Learning portal). Returns the session so callers don't need a second
getServerSession() call.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L36: `!session?.user?.id` → `throw unauthorized();`
- L36: throws `unauthorized()`
- L37: `!isElearningRole(session.user.role)` → `{ throw forbidden("This account doesn't have E-Learning access."); }`
- L38: throws `forbidden("This account doesn't have E-Learning access.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L35: `getServerSession(authOptions)`
- L36: `unauthorized()`
- L37: `isElearningRole(session.user.role)`
- L38: `forbidden("This account doesn't have E-Learning access.")`

Returns:

- L40: `session`

### requireElearningRole

Source lines 46–52. Async function.

Inputs: `allowed: readonly ElearningRole[]`.

Source comment: Confirms the signed-in user's role is one of `allowed`. Use this on top
of (or via) requireElearningSession for anything role-specific — e.g. a
HOD-only approvals endpoint, a DAPU-only timeframe editor.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L48: `!allowed.includes(session.user.role as ElearningRole)` → `{ throw forbidden("You don't have access to this."); }`
- L49: throws `forbidden("You don't have access to this.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L47: `requireElearningSession()`
- L48: `allowed.includes(session.user.role as ElearningRole)`
- L49: `forbidden("You don't have access to this.")`

Returns:

- L51: `session`

### requireStudentProfile

Source lines 64–68. Async function.

Inputs: `session: Session`.

Source comment: ---------------------------------------------------------------------------
Scope checks
Role alone isn't always enough (AGENTS.md §34) — a HOD can only manage
their own department, a Level Adviser only their own level/department.
These resolve the caller's E-Learning profile so route handlers can
compare it against the resource being accessed instead of trusting a
department/level value the client sent.
---------------------------------------------------------------------------

Direct database API call sites: **1** (`elearningDb.studentProfile.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L66: `!profile` → `throw forbidden("No student profile found for this account.");`
- L66: throws `forbidden("No student profile found for this account.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L65: `elearningDb.studentProfile.findUnique({ where: { userId: session.user.id } })`
- L66: `forbidden("No student profile found for this account.")`

Returns:

- L67: `profile`

### requireFacultyProfile

Source lines 70–74. Async function.

Inputs: `session: Session`.

Direct database API call sites: **1** (`elearningDb.facultyProfile.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L72: `!profile` → `throw forbidden("No faculty profile found for this account.");`
- L72: throws `forbidden("No faculty profile found for this account.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L71: `elearningDb.facultyProfile.findUnique({ where: { userId: session.user.id } })`
- L72: `forbidden("No faculty profile found for this account.")`

Returns:

- L73: `profile`

### requireHodProfile

Source lines 76–80. Async function.

Inputs: `session: Session`.

Direct database API call sites: **1** (`elearningDb.hodProfile.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L78: `!profile` → `throw forbidden("No HOD profile found for this account.");`
- L78: throws `forbidden("No HOD profile found for this account.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L77: `elearningDb.hodProfile.findUnique({ where: { userId: session.user.id } })`
- L78: `forbidden("No HOD profile found for this account.")`

Returns:

- L79: `profile`

### requireDapuProfile

Source lines 82–86. Async function.

Inputs: `session: Session`.

Direct database API call sites: **1** (`elearningDb.dapuProfile.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L84: `!profile` → `throw forbidden("No DAPU profile found for this account.");`
- L84: throws `forbidden("No DAPU profile found for this account.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L83: `elearningDb.dapuProfile.findUnique({ where: { userId: session.user.id } })`
- L84: `forbidden("No DAPU profile found for this account.")`

Returns:

- L85: `profile`

### requireLevelAdviserProfile

Source lines 90–96. Async function.

Inputs: `session: Session`.

Source comment: A faculty member only gets Level Adviser scope when their profile
actually says so (AGENTS.md §20) — never inferred from role or the URL.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L92: `!profile.isLevelAdviser` → `{ throw forbidden("You're not assigned as a Level Adviser."); }`
- L93: throws `forbidden("You're not assigned as a Level Adviser.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L91: `requireFacultyProfile(session)`
- L93: `forbidden("You're not assigned as a Level Adviser.")`

Returns:

- L95: `profile`

## src/services/e-learning/shared/course-materials/offering-access.ts

[Open source](../../../../../src/services/e-learning/shared/course-materials/offering-access.ts) · 29 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/lib/service-error`.

### BUCKET

Source lines 9–9. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L9: `process.env.SUPABASE_COURSE_MATERIALS_BUCKET \|\| "Akadverdse documents"`

### slug

Source lines 11–11. Synchronous function; may return a Promise.

Inputs: `s: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L11: `s.replace(/[^\w-]+/g, "-").replace(/-+/g, "-").replace(/^-\|-$/g, "")`
- L11: `s.replace(/[^\w-]+/g, "-").replace(/-+/g, "-")`
- L11: `s.replace(/[^\w-]+/g, "-")`

Returns:

- L11: `s.replace(/[^\w-]+/g, "-").replace(/-+/g, "-").replace(/^-\|-$/g, "") \|\| "x"`

### loadOffering

Source lines 14–21. Async function.

Inputs: `courseOfferingId: string`.

Source comment: The offering plus what's needed to build its storage folder and week count.

Direct database API call sites: **1** (`elearningDb.courseOffering.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L19: `!o` → `throw notFound("That course offering doesn't exist.");`
- L19: throws `notFound("That course offering doesn't exist.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L15: `elearningDb.courseOffering.findUnique({ where: { id: courseOfferingId }, include: { curriculumCourse: { include: { course: true, curriculum: { include: { academicSession: true, semester: true, programme: true } } } } }, })`
- L19: `notFound("That course offering doesn't exist.")`

Returns:

- L20: `o`

### requireLecturer

Source lines 24–28. Async function.

Inputs: `facultyUserId: string`, `courseOfferingId: string`.

Source comment: The caller must be a lecturer or coordinator OF THIS offering.

Direct database API call sites: **1** (`elearningDb.courseOfferingLecturer.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L26: `!link` → `throw forbidden("You're not assigned to this course.");`
- L26: throws `forbidden("You're not assigned to this course.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L25: `elearningDb.courseOfferingLecturer.findUnique({ where: { courseOfferingId_facultyUserId: { courseOfferingId, facultyUserId } } })`
- L26: `forbidden("You're not assigned to this course.")`

Returns:

- L27: `link`

## src/services/e-learning/shared/course-materials/resolve-download.ts

[Open source](../../../../../src/services/e-learning/shared/course-materials/resolve-download.ts) · 43 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/lib/service-error`, `@/lib/storage/supabase-storage`, `@/services/e-learning/shared/course-materials/offering-access`.

### resolveDownload

Source lines 12–29. Async function.

Inputs: `user: { id: string; role: string }`, `materialId: string`, `{ inline = false }: { inline?: boolean } = {}`.

Source comment: `inline` asks for a URL the browser displays rather than saves (Study Zone's in-page PDF viewer); authorization is identical.

Direct database API call sites: **2** (`elearningDb.courseMaterial.findUnique`, `elearningDb.hodProfile.findUnique`). Recognized external service call sites: **1**. These are syntactic counts, not runtime totals.

Branches and failures:

- L14: `!m` → `throw notFound("That material doesn't exist.");`
- L14: throws `notFound("That material doesn't exist.")`
- L17: `user.role === "faculty"` → `{ await requireLecturer(user.id, o.id); }`
- L19: `user.role === "hod"` → `{ const hod = await elearningDb.hodProfile.findUnique({ where: { userId: user.id } }); if (!hod || hod.departmentId !== o.curriculumCourse.curriculum.programme.departmentId) throw forbidden("This material isn't in your department."); }`
- L21: `!hod || hod.departmentId !== o.curriculumCourse.curriculum.programme.departmentId` → `throw forbidden("This material isn't in your department.");`
- L21: throws `forbidden("This material isn't in your department.")`
- L22: `user.role === "student"` → `{ await assertStudentRegistered(user.id, o); }`
- L25: throws `forbidden("You don't have access to this material.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L13: `elearningDb.courseMaterial.findUnique({ where: { id: materialId } })`
- L14: `notFound("That material doesn't exist.")`
- L15: `loadOffering(m.courseOfferingId)`
- L18: `requireLecturer(user.id, o.id)`
- L20: `elearningDb.hodProfile.findUnique({ where: { userId: user.id } })`
- L21: `forbidden("This material isn't in your department.")`
- L23: `assertStudentRegistered(user.id, o)`
- L25: `forbidden("You don't have access to this material.")`
- L27: `createSignedDownloadUrl(m.storageBucket, m.storagePath, inline ? null : m.fileName, 60)`

Returns:

- L28: `{ url, fileName: m.fileName }`

### assertStudentRegistered

Source lines 33–42. Async function.

Inputs: `studentUserId: string`, `offering: Awaited<ReturnType<typeof loadOffering>>`.

Source comment: The student must hold an APPROVED registration for this course in THIS offering's session + semester,
and belong to the programme the offering is for. Guessing an offering/material id grants nothing.

Direct database API call sites: **2** (`elearningDb.studentProfile.findUnique`, `elearningDb.courseRegistration.findFirst`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L36: `!profile || profile.programmeId !== curriculum.programmeId` → `throw forbidden("This course isn't part of your programme.");`
- L36: throws `forbidden("This course isn't part of your programme.")`
- L41: `!reg` → `throw forbidden("You aren't registered for this course.");`
- L41: throws `forbidden("You aren't registered for this course.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L35: `elearningDb.studentProfile.findUnique({ where: { userId: studentUserId } })`
- L36: `forbidden("This course isn't part of your programme.")`
- L37: `elearningDb.courseRegistration.findFirst({ where: { studentUserId, status: "APPROVED", academicSessionId: curriculum.academicSessionId, semesterId: curriculum.semesterId, items: { some: { courseId } } }, select: { id: true }, })`
- L41: `forbidden("You aren't registered for this course.")`

## src/services/e-learning/shared/curriculum/level-advisor-checklist.ts

[Open source](../../../../../src/services/e-learning/shared/curriculum/level-advisor-checklist.ts) · 21 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/services/e-learning/shared/curriculum/load-curriculum`.

### levelAdvisorChecklist

Source lines 9–20. Async function.

Inputs: `curriculumId: string`.

Source comment: Levels in this curriculum that have no Level Advisor for its programme + session (spec §28).

Direct database API call sites: **1** (`elearningDb.levelAdvisorAssignment.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L10: `loadCurriculum(curriculumId)`
- L11: `[...new Set(c.courses.map((x) => x.level))].sort((a, b) => a - b)`
- L11: `c.courses.map((x) => x.level)`
- L12: `elearningDb.levelAdvisorAssignment.findMany({ where: { programmeId: c.programmeId, academicSessionId: c.academicSessionId }, })`
- L15: `levels.map((level) => ({ level, facultyUserId: assigned.find((a) => a.level === level)?.facultyUserId ?? null, assigned: assigned.some((a) => a.level === level), }))`

Returns:

- L15: `levels.map((level) => ({ level, facultyUserId: assigned.find((a) => a.level === level)?.facultyUserId ?? null, assigned: assigned.some((a) => a.level === level), }))`

### anonymous@11:44

Source lines 11–11; nested in `levelAdvisorChecklist`. Synchronous function; may return a Promise.

Inputs: `x`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L11: `x.level`

### anonymous@11:67

Source lines 11–11; nested in `levelAdvisorChecklist`. Synchronous function; may return a Promise.

Inputs: `a`, `b`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L11: `a - b`

### anonymous@15:21

Source lines 15–19; nested in `levelAdvisorChecklist`. Synchronous function; may return a Promise.

Inputs: `level`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L17: `assigned.find((a) => a.level === level)`
- L18: `assigned.some((a) => a.level === level)`

Returns:

- L15: `({ level, facultyUserId: assigned.find((a) => a.level === level)?.facultyUserId ?? null, assigned: assigned.some((a) => a.level === level), })`

### anonymous@17:34

Source lines 17–17; nested in `anonymous@15:21`. Synchronous function; may return a Promise.

Inputs: `a`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L17: `a.level === level`

### anonymous@18:29

Source lines 18–18; nested in `anonymous@15:21`. Synchronous function; may return a Promise.

Inputs: `a`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L18: `a.level === level`

## src/services/e-learning/shared/curriculum/load-curriculum.ts

[Open source](../../../../../src/services/e-learning/shared/curriculum/load-curriculum.ts) · 18 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/lib/service-error`.

### loadCurriculum

Source lines 8–15. Async function.

Inputs: `id: string`.

Direct database API call sites: **1** (`elearningDb.curriculum.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L13: `!c` → `throw notFound("Curriculum not found.");`
- L13: throws `notFound("Curriculum not found.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L9: `elearningDb.curriculum.findUnique({ where: { id }, include: { programme: true, semester: true, academicSession: true, courses: true }, })`
- L13: `notFound("Curriculum not found.")`

Returns:

- L14: `c`

### label

Source lines 17–17. Synchronous function; may return a Promise.

Inputs: `c: Awaited<ReturnType<typeof loadCurriculum>>`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L17: ``${c.programme.name} — ${c.academicSession.name} ${c.semester.name}``

## src/services/e-learning/shared/grading.ts

[Open source](../../../../../src/services/e-learning/shared/grading.ts) · 63 lines · server or shared module

### gradeForScore

Source lines 25–28. Synchronous function; may return a Promise.

Inputs: `totalScore: number`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L26: `GRADE_SCALE.find((b) => totalScore >= b.min)`

Returns:

- L27: `{ grade: band.grade, gradePoint: band.point }`

### anonymous@26:33

Source lines 26–26; nested in `gradeForScore`. Synchronous function; may return a Promise.

Inputs: `b`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L26: `totalScore >= b.min`

### computeFullCA

Source lines 32–36. Synchronous function; may return a Promise.

Inputs: `test1: number | null`, `test2: number | null`, `fullCAOverride: number | null`.

Source comment: Full CA (continuous assessment) is test1 + test2 unless a faculty member
has explicitly overridden it (see the Result model's `fullCA` comment).

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L33: `fullCAOverride !== null` → `return fullCAOverride;`
- L34: `test1 === null && test2 === null` → `return null;`

Returns:

- L33: `fullCAOverride`
- L34: `null`
- L35: `(test1 ?? 0) + (test2 ?? 0)`

### computeTotalScore

Source lines 38–41. Synchronous function; may return a Promise.

Inputs: `fullCA: number | null`, `exam: number | null`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L39: `fullCA === null && exam === null` → `return null;`

Returns:

- L39: `null`
- L40: `(fullCA ?? 0) + (exam ?? 0)`

### computeGpa

Source lines 53–62. Synchronous function; may return a Promise.

Inputs: `results: CourseResultForGpa[]`.

Source comment: GPA for one semester, and (given every published result across a
student's history) CGPA use the same weighted-average-by-credit-unit
formula — AGENTS.md §14 explicitly requires this be computed from real
records, never hard-coded.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L55: `graded.length === 0` → `return null;`
- L58: `totalCredits === 0` → `return null;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L54: `results.filter((r) => r.gradePoint !== null)`
- L57: `graded.reduce((sum, r) => sum + r.creditUnits, 0)`
- L60: `graded.reduce((sum, r) => sum + r.gradePoint! * r.creditUnits, 0)`
- L61: `Math.round((totalPoints / totalCredits) * 100)`

Returns:

- L55: `null`
- L58: `null`
- L61: `Math.round((totalPoints / totalCredits) * 100) / 100`

### anonymous@54:33

Source lines 54–54; nested in `computeGpa`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L54: `r.gradePoint !== null`

### anonymous@57:38

Source lines 57–57; nested in `computeGpa`. Synchronous function; may return a Promise.

Inputs: `sum`, `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L57: `sum + r.creditUnits`

### anonymous@60:37

Source lines 60–60; nested in `computeGpa`. Synchronous function; may return a Promise.

Inputs: `sum`, `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L60: `sum + r.gradePoint! * r.creditUnits`

## src/services/e-learning/shared/identity.ts

[Open source](../../../../../src/services/e-learning/shared/identity.ts) · 66 lines · server or shared module

Dependencies: `@/lib/database/prisma`.

### resolveIdentity

Source lines 24–30. Async function.

Inputs: `userId: string`.

Direct database API call sites: **1** (`prisma.user.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L25: `prisma.user.findUnique({ where: { id: userId }, select: { id: true, firstName: true, lastName: true, email: true }, })`

Returns:

- L29: `user`

### resolveIdentities

Source lines 34–43. Async function.

Inputs: `userIds: string[]`.

Source comment: Batch form — used whenever a page needs to label a list of rows (e.g.
each course's assigned lecturer) instead of resolving one id at a time.

Direct database API call sites: **1** (`prisma.user.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L36: `uniqueIds.length === 0` → `return new Map();`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L38: `prisma.user.findMany({ where: { id: { in: uniqueIds } }, select: { id: true, firstName: true, lastName: true, email: true }, })`
- L42: `users.map((user) => [user.id, user])`

Returns:

- L36: `new Map()`
- L42: `new Map(users.map((user) => [user.id, user]))`

### anonymous@42:28

Source lines 42–42; nested in `resolveIdentities`. Synchronous function; may return a Promise.

Inputs: `user`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L42: `[user.id, user]`

### fullName

Source lines 45–47. Synchronous function; may return a Promise.

Inputs: `identity: ResolvedIdentity | null | undefined`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L46: `identity ? `${identity.firstName} ${identity.lastName}` : "Unknown"`

### notifyUsers

Source lines 55–65. Async function.

Inputs: `userIds: string[]`, `n: { type: string; title: string; message: string; link?: string }`.

Source comment: ---------------------------------------------------------------------------
Notifications — the existing Core `Notification` table (no second
notification system). Lives here because it is the one module allowed to
touch the Core client. Best-effort by design: a failed notification must
never roll back or block an academic decision that already committed.
---------------------------------------------------------------------------

Direct database API call sites: **1** (`prisma.notification.createMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L57: `ids.length === 0` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L59: `prisma.notification.createMany({ data: ids.map((userId) => ({ userId, scope: "ELEARNING" as const, type: n.type, title: n.title, message: n.message, link: n.link ?? null })), })`
- L60: `ids.map((userId) => ({ userId, scope: "ELEARNING" as const, type: n.type, title: n.title, message: n.message, link: n.link ?? null }))`
- L63: `console.error("[elearning] notification failed", error)`

Returns:

- L57: `(void)`

### anonymous@60:21

Source lines 60–60; nested in `notifyUsers`. Synchronous function; may return a Promise.

Inputs: `userId`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L60: `({ userId, scope: "ELEARNING" as const, type: n.type, title: n.title, message: n.message, link: n.link ?? null })`

## src/services/e-learning/shared/level-advisor-state.ts

[Open source](../../../../../src/services/e-learning/shared/level-advisor-state.ts) · 51 lines · server or shared module

Dependencies: `@/generated/prisma-elearning`, `@/lib/database/elearning`.

### syncFacultyAdvisorState

Source lines 13–22. Async function.

Inputs: `db: Db`, `facultyUserId: string`.

Source comment: Bring one faculty member's Level Advisor flags in line with their assignment in the current session.

Direct database API call sites: **3** (`db.academicSession.findFirst`, `db.levelAdvisorAssignment.findFirst`, `db.facultyProfile.update`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L14: `db.academicSession.findFirst({ where: { isCurrent: true }, select: { id: true } })`
- L16: `db.levelAdvisorAssignment.findFirst({ where: { facultyUserId, academicSessionId: current.id }, orderBy: { updatedAt: "desc" } })`
- L18: `db.facultyProfile.update({ where: { userId: facultyUserId }, data: { levelAdvisorId: a?.id ?? null, isLevelAdviser: !!a, levelAdviserOf: a?.level ?? null }, })`

### syncAllFacultyAdvisorState

Source lines 25–50. Async function.

Inputs: none.

Source comment: After the current session changes, every faculty member's derived state must be recomputed.

Direct database API call sites: **1** (`elearningDb.$transaction`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L26: `elearningDb.$transaction(async (tx) => { const current = await tx.academicSession.findFirst({ where: { isCurrent: true }, select: { id: true } }); const wanted = new Map<string, { id: string; level: number }>(); if (current) { for (const a of await tx.levelAdvisorAssignment.findMany({ where: { academicSessionId: current.id }, orderBy: { updatedAt: "asc" } })) { wanted.set(a.facultyUserId, { id: a.`

### anonymous@26:34

Source lines 26–49; nested in `syncAllFacultyAdvisorState`. Async function.

Inputs: `tx`.

Direct database API call sites: **5** (`tx.academicSession.findFirst`, `tx.levelAdvisorAssignment.findMany`, `tx.facultyProfile.findMany`, `tx.facultyProfile.updateMany`, `tx.facultyProfile.update`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L29: `current` → `{ for (const a of await tx.levelAdvisorAssignment.findMany({ where: { academicSessionId: current.id }, orderBy: { updatedAt: "asc" } })) { wanted.set(a.facultyUserId, { id: a.id, level: a.level }); } }`
- L42: `stale.length` → `{ await tx.facultyProfile.updateMany({ where: { userId: { in: stale.map((f) => f.userId) } }, data: { levelAdvisorId: null, isLevelAdviser: false, levelAdviserOf: null } }); for (const f of stale) { const w = wanted.get(f.userId); if (w) await tx.facultyProfile.update({ where: { userId: f.userId }, data: { levelAdvisorId: w.id, isLevelAdviser: true, levelAdviserOf: w.level } }); } }`
- L46: `w` → `await tx.facultyProfile.update({ where: { userId: f.userId }, data: { levelAdvisorId: w.id, isLevelAdviser: true, levelAdviserOf: w.level } });`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L27: `tx.academicSession.findFirst({ where: { isCurrent: true }, select: { id: true } })`
- L30: `tx.levelAdvisorAssignment.findMany({ where: { academicSessionId: current.id }, orderBy: { updatedAt: "asc" } })`
- L31: `wanted.set(a.facultyUserId, { id: a.id, level: a.level })`
- L37: `tx.facultyProfile.findMany({ select: { userId: true, levelAdvisorId: true, isLevelAdviser: true, levelAdviserOf: true } })`
- L38: `profiles.filter((f) => { const w = wanted.get(f.userId); return (w?.id ?? null) !== f.levelAdvisorId \|\| !!w !== f.isLevelAdviser \|\| (w?.level ?? null) !== f.levelAdviserOf; })`
- L43: `tx.facultyProfile.updateMany({ where: { userId: { in: stale.map((f) => f.userId) } }, data: { levelAdvisorId: null, isLevelAdviser: false, levelAdviserOf: null } })`
- L43: `stale.map((f) => f.userId)`
- L45: `wanted.get(f.userId)`
- L46: `tx.facultyProfile.update({ where: { userId: f.userId }, data: { levelAdvisorId: w.id, isLevelAdviser: true, levelAdviserOf: w.level } })`

### anonymous@38:35

Source lines 38–41; nested in `anonymous@26:34`. Synchronous function; may return a Promise.

Inputs: `f`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L39: `wanted.get(f.userId)`

Returns:

- L40: `(w?.id ?? null) !== f.levelAdvisorId \|\| !!w !== f.isLevelAdviser \|\| (w?.level ?? null) !== f.levelAdviserOf`

### anonymous@43:77

Source lines 43–43; nested in `anonymous@26:34`. Synchronous function; may return a Promise.

Inputs: `f`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L43: `f.userId`

## src/services/e-learning/shared/offering-detail.ts

[Open source](../../../../../src/services/e-learning/shared/offering-detail.ts) · 68 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/lib/service-error`, `@/lib/course-materials/config`, `@/services/e-learning/shared/identity`.

### getOfferingDetail

Source lines 14–65. Async function.

Inputs: `offeringId: string`, `{ includeLecturerNames = true }: { includeLecturerNames?: boolean } = {}`.

Direct database API call sites: **1** (`elearningDb.courseOffering.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L29: `!o` → `throw notFound("That course doesn't exist.");`
- L29: throws `notFound("That course doesn't exist.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L15: `elearningDb.courseOffering.findUnique({ where: { id: offeringId }, include: { lecturers: { orderBy: { createdAt: "asc" } }, materials: { orderBy: [{ startWeek: "asc" }, { createdAt: "asc" }] }, curriculumCourse: { include: { course: { include: { department: true } }, ccmasProgrammeCourse: true, curriculum: { include: { academicSession: true, semester: true, programme: true } }, }, }, }, })`
- L29: `notFound("That course doesn't exist.")`
- L31: `resolveIdentities(includeLecturerNames ? o.lecturers.map((l) => l.facultyUserId) : [])`
- L31: `o.lecturers.map((l) => l.facultyUserId)`
- L32: `o.lecturers .map((l) => ({ userId: l.facultyUserId, name: fullName(ids.get(l.facultyUserId)), role: l.role })) .sort((a, b) => (a.role === b.role ? a.name.localeCompare(b.name) : a.role === "COORDINATOR" ? -1 : 1))`
- L32: `o.lecturers .map((l) => ({ userId: l.facultyUserId, name: fullName(ids.get(l.facultyUserId)), role: l.role }))`
- L38: `weeksInSemester(curriculum.semester.startDate, curriculum.semester.endDate)`
- L40: `Math.max(semesterWeeks, ...o.materials.map((m) => m.endWeek))`
- L40: `o.materials.map((m) => m.endWeek)`
- L58: `ccmas.description?.trim()`
- L59: `ccmas.learningOutcomes.map((s) => s.trim()).filter(Boolean)`
- L59: `ccmas.learningOutcomes.map((s) => s.trim())`
- L60: `ccmas.prerequisites?.trim()`

Returns:

- L43: `{ id: o.id, course: { id: cc.course.id, code: cc.course.code, title: cc.course.title, description: cc.course.description, department: cc.course.department?.name ?? null }, creditUnits: cc.creditUnits, level: cc.level, courseType: cc.courseType, programme: { id: curriculum.programme.id, name: curriculum.programme.name, code: curriculum.programme.code }, sessionName: curriculum.academicSession.name, semesterName: curriculum.semester.name, lecturers, totalWeeks, materials: o.materials, // Present o`

### anonymous@31:78

Source lines 31–31; nested in `getOfferingDetail`. Synchronous function; may return a Promise.

Inputs: `l`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L31: `l.facultyUserId`

### anonymous@33:10

Source lines 33–33; nested in `getOfferingDetail`. Synchronous function; may return a Promise.

Inputs: `l`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L33: `fullName(ids.get(l.facultyUserId))`
- L33: `ids.get(l.facultyUserId)`

Returns:

- L33: `({ userId: l.facultyUserId, name: fullName(ids.get(l.facultyUserId)), role: l.role })`

### anonymous@34:11

Source lines 34–34; nested in `getOfferingDetail`. Synchronous function; may return a Promise.

Inputs: `a`, `b`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L34: `a.name.localeCompare(b.name)`

Returns:

- L34: `(a.role === b.role ? a.name.localeCompare(b.name) : a.role === "COORDINATOR" ? -1 : 1)`

### anonymous@40:65

Source lines 40–40; nested in `getOfferingDetail`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L40: `m.endWeek`

### anonymous@59:48

Source lines 59–59; nested in `getOfferingDetail`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L59: `s.trim()`

Returns:

- L59: `s.trim()`

## src/services/e-learning/shared/timeframes.ts

[Open source](../../../../../src/services/e-learning/shared/timeframes.ts) · 42 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/generated/prisma-elearning`.

### phaseAt

Source lines 20–24. Synchronous function; may return a Promise.

Inputs: `now: Date`, `startAt: Date`, `endAt: Date`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L21: `now < startAt` → `return "UPCOMING";`
- L22: `now < endAt` → `return "ACTIVE";`

Returns:

- L21: `"UPCOMING"`
- L22: `"ACTIVE"`
- L23: `"ENDED"`

### getTimeFrame

Source lines 26–32. Async function.

Inputs: `type: TimeFrameType`, `academicSessionId: string`, `semesterId: string`, `now: Date = new Date()`.

Direct database API call sites: **1** (`elearningDb.academicTimeFrame.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L30: `!row` → `return { phase: "NOT_CONFIGURED" as const, startAt: null, endAt: null, now };`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L27: `elearningDb.academicTimeFrame.findUnique({ where: { type_academicSessionId_semesterId: { type, academicSessionId, semesterId } }, })`
- L31: `phaseAt(now, row.startDate, row.endDate)`

Returns:

- L30: `{ phase: "NOT_CONFIGURED" as const, startAt: null, endAt: null, now }`
- L31: `{ phase: phaseAt(now, row.startDate, row.endDate), startAt: row.startDate, endAt: row.endDate, now }`

### getActiveTimeFrame

Source lines 34–37. Async function.

Inputs: `type: TimeFrameType`, `academicSessionId: string`, `semesterId: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L35: `getTimeFrame(type, academicSessionId, semesterId)`

Returns:

- L36: `t.phase === "ACTIVE" ? t : null`

### isTimeFrameOpen

Source lines 39–41. Async function.

Inputs: `type: TimeFrameType`, `academicSessionId: string`, `semesterId: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L40: `getTimeFrame(type, academicSessionId, semesterId)`

Returns:

- L40: `(await getTimeFrame(type, academicSessionId, semesterId)).phase === "ACTIVE"`

