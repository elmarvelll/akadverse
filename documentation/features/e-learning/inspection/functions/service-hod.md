> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../../../README.md) and dated audit evidence for current paths and verification.

# E Learning service hod function reference

[Inspection guide](../README.md) · [Source inventory](../source-inventory.md)

Generated from TypeScript syntax. Entries include private helpers, components, event handlers, effects, and anonymous callbacks. Calls and guards are lexical source order, **not an execution trace**. Each function owns its immediate body; nested callbacks have separate entries. A database call site is not an SQL count. Imported helpers can add work. Full source links provide uncropped expressions.

## src/services/e-learning/faculty-management/assignments.service.ts

[Open source](../../../../../src/services/e-learning/faculty-management/assignments.service.ts) · 36 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/services/e-learning/shared/identity`.

### getDepartmentCourses

Source lines 12–14. Async function.

Inputs: `departmentId: string`.

Direct database API call sites: **1** (`elearningDb.course.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L13: `elearningDb.course.findMany({ where: { departmentId }, orderBy: { code: "asc" } })`

Returns:

- L13: `elearningDb.course.findMany({ where: { departmentId }, orderBy: { code: "asc" } })`

### getDepartmentFaculty

Source lines 16–20. Async function.

Inputs: `departmentId: string`.

Direct database API call sites: **1** (`elearningDb.facultyProfile.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L17: `elearningDb.facultyProfile.findMany({ where: { departmentId } })`
- L18: `resolveIdentities(profiles.map((p) => p.userId))`
- L18: `profiles.map((p) => p.userId)`
- L19: `profiles.map((p) => ({ ...p, name: fullName(identities.get(p.userId)) }))`

Returns:

- L19: `profiles.map((p) => ({ ...p, name: fullName(identities.get(p.userId)) }))`

### anonymous@18:59

Source lines 18–18; nested in `getDepartmentFaculty`. Synchronous function; may return a Promise.

Inputs: `p`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L18: `p.userId`

### anonymous@19:23

Source lines 19–19; nested in `getDepartmentFaculty`. Synchronous function; may return a Promise.

Inputs: `p`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `fullName(identities.get(p.userId))`
- L19: `identities.get(p.userId)`

Returns:

- L19: `({ ...p, name: fullName(identities.get(p.userId)) })`

### getAssignmentHistory

Source lines 24–35. Async function.

Inputs: `departmentId: string`.

Source comment: Every lecturer assignment ever made in this department, across sessions/semesters (each offering
belongs to one session + semester, so assigning someone else next semester never erases the past).

Direct database API call sites: **1** (`elearningDb.courseOfferingLecturer.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L25: `elearningDb.courseOfferingLecturer.findMany({ where: { courseOffering: { curriculumCourse: { curriculum: { programme: { departmentId } } } } }, include: { courseOffering: { include: { curriculumCourse: { include: { course: true, curriculum: { include: { academicSession: true, semester: true, programme: true } } } } } } }, orderBy: { createdAt: "desc" }, })`
- L30: `resolveIdentities(rows.map((r) => r.facultyUserId))`
- L30: `rows.map((r) => r.facultyUserId)`
- L31: `rows.map((r) => { const cc = r.courseOffering.curriculumCourse; return { id: r.id, role: r.role, course: cc.course, level: cc.level, programme: cc.curriculum.programme, academicSession: cc.curriculum.academicSession, semester: cc.curriculum.semester, facultyName: fullName(identities.get(r.facultyUserId)) }; })`

Returns:

- L31: `rows.map((r) => { const cc = r.courseOffering.curriculumCourse; return { id: r.id, role: r.role, course: cc.course, level: cc.level, programme: cc.curriculum.programme, academicSession: cc.curriculum.academicSession, semester: cc.curriculum.semester, facultyName: fullName(identities.get(r.facultyUserId)) }; })`

### anonymous@30:55

Source lines 30–30; nested in `getAssignmentHistory`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L30: `r.facultyUserId`

### anonymous@31:19

Source lines 31–34; nested in `getAssignmentHistory`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L33: `fullName(identities.get(r.facultyUserId))`
- L33: `identities.get(r.facultyUserId)`

Returns:

- L33: `{ id: r.id, role: r.role, course: cc.course, level: cc.level, programme: cc.curriculum.programme, academicSession: cc.curriculum.academicSession, semester: cc.curriculum.semester, facultyName: fullName(identities.get(r.facultyUserId)) }`

## src/services/e-learning/courses/hod-offerings.service.ts

[Open source](../../../../../src/services/e-learning/courses/hod-offerings.service.ts) · 118 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/lib/service-error`, `@/services/e-learning/shared/identity`, `@/generated/prisma-elearning`.

### scopedCurriculumCourse

Source lines 19–28. Async function.

Inputs: `hod: HodProfile`, `curriculumCourseId: string`.

Source comment: Only courses of a PUBLISHED structure in the HOD's department can be assigned.

Direct database API call sites: **1** (`elearningDb.curriculumCourse.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L24: `!cc` → `throw notFound("Course not found.");`
- L24: throws `notFound("Course not found.")`
- L25: `cc.curriculum.programme.departmentId !== hod.departmentId` → `throw forbidden("That course isn't in your department.");`
- L25: throws `forbidden("That course isn't in your department.")`
- L26: `cc.curriculum.status !== "PUBLISHED"` → `throw conflict("Lecturers can only be assigned to courses of an approved (published) course structure.");`
- L26: throws `conflict("Lecturers can only be assigned to courses of an approved (published) course structure.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L20: `elearningDb.curriculumCourse.findUnique({ where: { id: curriculumCourseId }, include: { curriculum: { include: { programme: true } }, course: true }, })`
- L24: `notFound("Course not found.")`
- L25: `forbidden("That course isn't in your department.")`
- L26: `conflict("Lecturers can only be assigned to courses of an approved (published) course structure.")`

Returns:

- L27: `cc`

### departmentFaculty

Source lines 30–34. Async function.

Inputs: `hod: HodProfile`, `facultyUserId: string`.

Direct database API call sites: **1** (`elearningDb.facultyProfile.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L32: `!f || f.departmentId !== hod.departmentId` → `throw badRequest("Choose a faculty member from your department.");`
- L32: throws `badRequest("Choose a faculty member from your department.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L31: `elearningDb.facultyProfile.findUnique({ where: { userId: facultyUserId } })`
- L32: `badRequest("Choose a faculty member from your department.")`

Returns:

- L33: `f`

### offeringFor

Source lines 36–37. Synchronous function; may return a Promise.

Inputs: `curriculumCourseId: string`.

Direct database API call sites: **1** (`elearningDb.courseOffering.upsert`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L37: `elearningDb.courseOffering.upsert({ where: { curriculumCourseId }, update: {}, create: { curriculumCourseId } })`

Returns:

- L37: `elearningDb.courseOffering.upsert({ where: { curriculumCourseId }, update: {}, create: { curriculumCourseId } })`

### assignLecturer

Source lines 39–49. Async function.

Inputs: `hod: HodProfile`, `curriculumCourseId: string`, `facultyUserId: string`.

Direct database API call sites: **1** (`elearningDb.courseOfferingLecturer.create`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L46: `(e as { code?: string }).code === "P2002"` → `throw conflict("That faculty member is already assigned to this course.");`
- L46: throws `conflict("That faculty member is already assigned to this course.")`
- L47: throws `e`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L40: `scopedCurriculumCourse(hod, curriculumCourseId)`
- L41: `departmentFaculty(hod, facultyUserId)`
- L42: `offeringFor(curriculumCourseId)`
- L44: `elearningDb.courseOfferingLecturer.create({ data: { courseOfferingId: offering.id, facultyUserId, role: "LECTURER" } })`
- L46: `conflict("That faculty member is already assigned to this course.")`

### setCoordinator

Source lines 53–65. Async function.

Inputs: `hod: HodProfile`, `curriculumCourseId: string`, `facultyUserId: string`.

Source comment: Make someone the coordinator: they are added as a lecturer if needed, and any previous coordinator
becomes a normal lecturer — atomically, so there is never more than one (the DB also enforces it).

Direct database API call sites: **1** (`elearningDb.$transaction`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L54: `scopedCurriculumCourse(hod, curriculumCourseId)`
- L55: `departmentFaculty(hod, facultyUserId)`
- L56: `offeringFor(curriculumCourseId)`
- L57: `elearningDb.$transaction(async (tx) => { await tx.courseOfferingLecturer.updateMany({ where: { courseOfferingId: offering.id, role: "COORDINATOR", facultyUserId: { not: facultyUserId } }, data: { role: "LECTURER" } }); await tx.courseOfferingLecturer.upsert({ where: { courseOfferingId_facultyUserId: { courseOfferingId: offering.id, facultyUserId } }, update: { role: "COORDINATOR" }, create: { cour`

### anonymous@57:34

Source lines 57–64; nested in `setCoordinator`. Async function.

Inputs: `tx`.

Direct database API call sites: **2** (`tx.courseOfferingLecturer.updateMany`, `tx.courseOfferingLecturer.upsert`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L58: `tx.courseOfferingLecturer.updateMany({ where: { courseOfferingId: offering.id, role: "COORDINATOR", facultyUserId: { not: facultyUserId } }, data: { role: "LECTURER" } })`
- L59: `tx.courseOfferingLecturer.upsert({ where: { courseOfferingId_facultyUserId: { courseOfferingId: offering.id, facultyUserId } }, update: { role: "COORDINATOR" }, create: { courseOfferingId: offering.id, facultyUserId, role: "COORDINATOR" }, })`

### removeLecturer

Source lines 67–75. Async function.

Inputs: `hod: HodProfile`, `courseOfferingLecturerId: string`.

Direct database API call sites: **2** (`elearningDb.courseOfferingLecturer.findUnique`, `elearningDb.courseOfferingLecturer.delete`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L72: `!row` → `throw notFound("That assignment doesn't exist.");`
- L72: throws `notFound("That assignment doesn't exist.")`
- L73: `row.courseOffering.curriculumCourse.curriculum.programme.departmentId !== hod.departmentId` → `throw forbidden("That course isn't in your department.");`
- L73: throws `forbidden("That course isn't in your department.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L68: `elearningDb.courseOfferingLecturer.findUnique({ where: { id: courseOfferingLecturerId }, include: { courseOffering: { include: { curriculumCourse: { include: { curriculum: { include: { programme: true } } } } } } }, })`
- L72: `notFound("That assignment doesn't exist.")`
- L73: `forbidden("That course isn't in your department.")`
- L74: `elearningDb.courseOfferingLecturer.delete({ where: { id: row.id } })`

### listAssignableCourses

Source lines 79–117. Async function.

Inputs: `hod: HodProfile`, `f: { sessionId?: string; semesterId?: string; programmeId?: string; level?: number }`.

Source comment: Everything the Assign Lecturers page needs — published courses in the HOD's department,
filterable by session, semester, programme and level, with their current lecturers.

Direct database API call sites: **5** (`elearningDb.academicSession.findMany`, `elearningDb.programme.findMany`, `elearningDb.facultyProfile.findMany`, `elearningDb.curriculumCourse.findMany`, `elearningDb.curriculumCourse.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L80: `Promise.all([ elearningDb.academicSession.findMany({ orderBy: { name: "desc" }, select: { id: true, name: true, isCurrent: true, semesters: { orderBy: { sequence: "asc" }, select: { id: true, name: true, isCurrent: true } } } }), elearningDb.programme.findMany({ where: { departmentId: hod.departmentId }, orderBy: { name: "asc" }, select: { id: true, name: true, code: true } }), elearningDb.faculty`
- L81: `elearningDb.academicSession.findMany({ orderBy: { name: "desc" }, select: { id: true, name: true, isCurrent: true, semesters: { orderBy: { sequence: "asc" }, select: { id: true, name: true, isCurrent: true } } } })`
- L82: `elearningDb.programme.findMany({ where: { departmentId: hod.departmentId }, orderBy: { name: "asc" }, select: { id: true, name: true, code: true } })`
- L83: `elearningDb.facultyProfile.findMany({ where: { departmentId: hod.departmentId }, select: { userId: true } })`
- L85: `sessions.find((s) => s.id === f.sessionId)`
- L85: `sessions.find((s) => s.isCurrent)`
- L86: `session?.semesters.find((s) => s.id === f.semesterId)`
- L89: `elearningDb.curriculumCourse.findMany({ where: { curriculum: scope }, distinct: ["level"], select: { level: true }, orderBy: { level: "asc" } })`
- L92: `elearningDb.curriculumCourse.findMany({ where: { ...(f.level ? { level: f.level } : {}), curriculum: { ...scope, academicSessionId: session.id, ...(semester ? { semesterId: semester.id } : {}), ...(f.programmeId ? { programmeId: f.programmeId } : {}) }, }, include: { course: true, curriculum: { include: { programme: { select: { name: true, code: true } }, semester: { select: { name: true } }, acad`
- L106: `resolveIdentities([...facultyProfiles.map((p) => p.userId), ...rows.flatMap((r) => r.offering?.lecturers.map((l) => l.facultyUserId) ?? [])])`
- L106: `facultyProfiles.map((p) => p.userId)`
- L106: `rows.flatMap((r) => r.offering?.lecturers.map((l) => l.facultyUserId) ?? [])`
- L107: `facultyProfiles.map((p) => ({ userId: p.userId, name: fullName(names.get(p.userId)) })).sort((a, b) => a.name.localeCompare(b.name))`
- L107: `facultyProfiles.map((p) => ({ userId: p.userId, name: fullName(names.get(p.userId)) }))`
- L109: `levelRows.map((l) => l.level)`
- L110: `rows.map((r) => ({ curriculumCourseId: r.id, code: r.course.code, title: r.course.title, creditUnits: r.creditUnits, courseType: r.courseType, level: r.level, programme: `${r.curriculum.programme.name} (${r.curriculum.programme.code})`, semester: r.curriculum.semester.name, session: r.curriculum.academicSession.name, lecturers: (r.offering?.lecturers ?? []).map((l) => ({ id: l.id, facultyUserId: l`

Returns:

- L108: `{ sessions, programmes, faculty, session, semester, levels: levelRows.map((l) => l.level), courses: rows.map((r) => ({ curriculumCourseId: r.id, code: r.course.code, title: r.course.title, creditUnits: r.creditUnits, courseType: r.courseType, level: r.level, programme: `${r.curriculum.programme.name} (${r.curriculum.programme.code})`, semester: r.curriculum.semester.name, session: r.curriculum.academicSession.name, lecturers: (r.offering?.lecturers ?? []).map((l) => ({ id: l.id, facultyUserId: l`

### anonymous@85:33

Source lines 85–85; nested in `listAssignableCourses`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L85: `s.id === f.sessionId`

### anonymous@85:79

Source lines 85–85; nested in `listAssignableCourses`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L85: `s.isCurrent`

### anonymous@86:44

Source lines 86–86; nested in `listAssignableCourses`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L86: `s.id === f.semesterId`

### anonymous@106:65

Source lines 106–106; nested in `listAssignableCourses`. Synchronous function; may return a Promise.

Inputs: `p`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L106: `p.userId`

### anonymous@106:99

Source lines 106–106; nested in `listAssignableCourses`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L106: `r.offering?.lecturers.map((l) => l.facultyUserId)`

Returns:

- L106: `r.offering?.lecturers.map((l) => l.facultyUserId) ?? []`

### anonymous@106:132

Source lines 106–106; nested in `anonymous@106:99`. Synchronous function; may return a Promise.

Inputs: `l`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L106: `l.facultyUserId`

### anonymous@107:39

Source lines 107–107; nested in `listAssignableCourses`. Synchronous function; may return a Promise.

Inputs: `p`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L107: `fullName(names.get(p.userId))`
- L107: `names.get(p.userId)`

Returns:

- L107: `({ userId: p.userId, name: fullName(names.get(p.userId)) })`

### anonymous@107:112

Source lines 107–107; nested in `listAssignableCourses`. Synchronous function; may return a Promise.

Inputs: `a`, `b`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L107: `a.name.localeCompare(b.name)`

Returns:

- L107: `a.name.localeCompare(b.name)`

### anonymous@109:77

Source lines 109–109; nested in `listAssignableCourses`. Synchronous function; may return a Promise.

Inputs: `l`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L109: `l.level`

### anonymous@110:23

Source lines 110–115; nested in `listAssignableCourses`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L114: `(r.offering?.lecturers ?? []).map((l) => ({ id: l.id, facultyUserId: l.facultyUserId, name: fullName(names.get(l.facultyUserId)), role: l.role }))`

Returns:

- L110: `({ curriculumCourseId: r.id, code: r.course.code, title: r.course.title, creditUnits: r.creditUnits, courseType: r.courseType, level: r.level, programme: `${r.curriculum.programme.name} (${r.curriculum.programme.code})`, semester: r.curriculum.semester.name, session: r.curriculum.academicSession.name, lecturers: (r.offering?.lecturers ?? []).map((l) => ({ id: l.id, facultyUserId: l.facultyUserId, name: fullName(names.get(l.facultyUserId)), role: l.role })), })`

### anonymous@114:52

Source lines 114–114; nested in `anonymous@110:23`. Synchronous function; may return a Promise.

Inputs: `l`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L114: `fullName(names.get(l.facultyUserId))`
- L114: `names.get(l.facultyUserId)`

Returns:

- L114: `({ id: l.id, facultyUserId: l.facultyUserId, name: fullName(names.get(l.facultyUserId)), role: l.role })`

## src/services/e-learning/courses/curriculum-review.service.ts

[Open source](../../../../../src/services/e-learning/courses/curriculum-review.service.ts) · 105 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/lib/service-error`, `@/services/e-learning/shared/identity`, `@/generated/prisma-elearning`, `@/services/e-learning/shared/curriculum/level-advisor-checklist`.

### getCurriculumForHod

Source lines 13–21. Async function.

Inputs: `hod: HodProfile`, `curriculumId: string`.

Source comment: Department scope is enforced here, on the server, for every HOD read/write.

Direct database API call sites: **1** (`elearningDb.curriculum.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L18: `!c` → `throw notFound("Curriculum not found.");`
- L18: throws `notFound("Curriculum not found.")`
- L19: `c.programme.departmentId !== hod.departmentId` → `throw forbidden("This curriculum belongs to another department.");`
- L19: throws `forbidden("This curriculum belongs to another department.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L14: `elearningDb.curriculum.findUnique({ where: { id: curriculumId }, include: { programme: { include: { department: true } }, semester: true, academicSession: true, courses: { include: { course: true }, orderBy: [{ level: "asc" }, { course: { code: "asc" } }] } }, })`
- L18: `notFound("Curriculum not found.")`
- L19: `forbidden("This curriculum belongs to another department.")`

Returns:

- L20: `c`

### listCurriculaForHod

Source lines 29–57. Async function.

Inputs: `hod: HodProfile`, `filter: { programmeId?: string; level?: number } = {}`.

Direct database API call sites: **3** (`elearningDb.curriculum.findMany`, `elearningDb.programme.findMany`, `elearningDb.curriculumCourse.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L31: `Promise.all([ elearningDb.curriculum.findMany({ where: { ...scope, ...(filter.programmeId ? { programmeId: filter.programmeId } : {}), ...(filter.level ? { courses: { some: { level: filter.level } } } : {}), }, include: { programme: true, semester: true, academicSession: true, courses: { select: { level: true, creditUnits: true } } }, orderBy: [{ passedToHodAt: "desc" }], }), elearningDb.programme`
- L32: `elearningDb.curriculum.findMany({ where: { ...scope, ...(filter.programmeId ? { programmeId: filter.programmeId } : {}), ...(filter.level ? { courses: { some: { level: filter.level } } } : {}), }, include: { programme: true, semester: true, academicSession: true, courses: { select: { level: true, creditUnits: true } } }, orderBy: [{ passedToHodAt: "desc" }], })`
- L41: `elearningDb.programme.findMany({ where: { departmentId: hod.departmentId }, orderBy: { name: "asc" }, select: { id: true, name: true, code: true } })`
- L42: `elearningDb.curriculumCourse.findMany({ where: { curriculum: scope }, distinct: ["level"], select: { level: true }, orderBy: { level: "asc" } })`
- L44: `rows.map((c) => { const levels = [...new Set(c.courses.map((x) => x.level))].sort((a, b) => a - b); return { ...c, totalCourses: c.courses.length, totalUnits: c.courses.reduce((n, x) => n + x.creditUnits, 0), byLevel: levels.map((level) => { const at = c.courses.filter((x) => x.level === level); return { level, courses: at.length, units: at.reduce((n, x) => n + x.creditUnits, 0) }; }), }; })`
- L56: `levelRows.map((l) => l.level)`

Returns:

- L56: `{ structures, programmes, levels: levelRows.map((l) => l.level) }`

### anonymous@44:31

Source lines 44–55; nested in `listCurriculaForHod`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L45: `[...new Set(c.courses.map((x) => x.level))].sort((a, b) => a - b)`
- L45: `c.courses.map((x) => x.level)`
- L49: `c.courses.reduce((n, x) => n + x.creditUnits, 0)`
- L50: `levels.map((level) => { const at = c.courses.filter((x) => x.level === level); return { level, courses: at.length, units: at.reduce((n, x) => n + x.creditUnits, 0) }; })`

Returns:

- L46: `{ ...c, totalCourses: c.courses.length, totalUnits: c.courses.reduce((n, x) => n + x.creditUnits, 0), byLevel: levels.map((level) => { const at = c.courses.filter((x) => x.level === level); return { level, courses: at.length, units: at.reduce((n, x) => n + x.creditUnits, 0) }; }), }`

### anonymous@45:46

Source lines 45–45; nested in `anonymous@44:31`. Synchronous function; may return a Promise.

Inputs: `x`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L45: `x.level`

### anonymous@45:69

Source lines 45–45; nested in `anonymous@44:31`. Synchronous function; may return a Promise.

Inputs: `a`, `b`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L45: `a - b`

### anonymous@49:36

Source lines 49–49; nested in `anonymous@44:31`. Synchronous function; may return a Promise.

Inputs: `n`, `x`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L49: `n + x.creditUnits`

### anonymous@50:27

Source lines 50–53; nested in `anonymous@44:31`. Synchronous function; may return a Promise.

Inputs: `level`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L51: `c.courses.filter((x) => x.level === level)`
- L52: `at.reduce((n, x) => n + x.creditUnits, 0)`

Returns:

- L52: `{ level, courses: at.length, units: at.reduce((n, x) => n + x.creditUnits, 0) }`

### anonymous@51:37

Source lines 51–51; nested in `anonymous@50:27`. Synchronous function; may return a Promise.

Inputs: `x`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L51: `x.level === level`

### anonymous@52:62

Source lines 52–52; nested in `anonymous@50:27`. Synchronous function; may return a Promise.

Inputs: `n`, `x`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L52: `n + x.creditUnits`

### anonymous@56:58

Source lines 56–56; nested in `listCurriculaForHod`. Synchronous function; may return a Promise.

Inputs: `l`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L56: `l.level`

### hodApproveCurriculum

Source lines 64–87. Async function.

Inputs: `hod: HodProfile`, `curriculumId: string`.

Source comment: HOD approval IS the publication: DAPU -> HOD -> students. Approving sets the structure to
PUBLISHED, which is what makes it the curriculum students register from — there is no further
DAPU step. Every level needs a Level Advisor first (spec §25). One transaction: this structure
becomes PUBLISHED and any earlier published version of the same programme/session/semester is
archived (kept as history, never deleted). DAPU is told.

Direct database API call sites: **1** (`elearningDb.$transaction`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L66: `c.status !== "PENDING_HOD"` → `throw conflict("This curriculum isn't awaiting HOD review.");`
- L66: throws `conflict("This curriculum isn't awaiting HOD review.")`
- L68: `missing.length` → `throw badRequest(`Assign a Level Advisor for ${missing.map((m) => `${m.level} Level`).join(", ")} first.`);`
- L68: throws `badRequest(`Assign a Level Advisor for ${missing.map((m) => `${m.level} Level`).join(", ")} first.`)`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L65: `getCurriculumForHod(hod, curriculumId)`
- L66: `conflict("This curriculum isn't awaiting HOD review.")`
- L67: `(await levelAdvisorChecklist(c.id)).filter((x) => !x.assigned)`
- L67: `levelAdvisorChecklist(c.id)`
- L68: `badRequest(`Assign a Level Advisor for ${missing.map((m) => `${m.level} Level`).join(", ")} first.`)`
- L68: `missing.map((m) => `${m.level} Level`).join(", ")`
- L68: `missing.map((m) => `${m.level} Level`)`
- L70: `elearningDb.$transaction(async (tx) => { const { count } = await tx.curriculum.updateMany({ where: { id: c.id, status: "PENDING_HOD" }, data: { status: "PUBLISHED", approvedByUserId: hod.userId, approvedAt: now, publishedAt: now, hodNote: null }, }); if (count !== 1) throw conflict("This curriculum was just updated by someone else."); await tx.curriculum.updateMany({ where: { programmeId: c.progra`
- L81: `notifyUsers([c.createdByUserId], { type: "CURRICULUM_PUBLISHED", title: "Course structure approved and published", message: `${c.programme.name} — ${c.academicSession.name} ${c.semester.name} was approved by the HOD and is now available to students.`, link: `/e-learning/dapu/course-structure/review?curriculum=${c.id}`, })`

### anonymous@67:62

Source lines 67–67; nested in `hodApproveCurriculum`. Synchronous function; may return a Promise.

Inputs: `x`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L67: `!x.assigned`

### anonymous@68:82

Source lines 68–68; nested in `hodApproveCurriculum`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L68: ``${m.level} Level``

### anonymous@70:34

Source lines 70–80; nested in `hodApproveCurriculum`. Async function.

Inputs: `tx`.

Direct database API call sites: **2** (`tx.curriculum.updateMany`, `tx.curriculum.updateMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L75: `count !== 1` → `throw conflict("This curriculum was just updated by someone else.");`
- L75: throws `conflict("This curriculum was just updated by someone else.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L71: `tx.curriculum.updateMany({ where: { id: c.id, status: "PENDING_HOD" }, data: { status: "PUBLISHED", approvedByUserId: hod.userId, approvedAt: now, publishedAt: now, hodNote: null }, })`
- L75: `conflict("This curriculum was just updated by someone else.")`
- L76: `tx.curriculum.updateMany({ where: { programmeId: c.programmeId, academicSessionId: c.academicSessionId, semesterId: c.semesterId, status: "PUBLISHED", id: { not: c.id } }, data: { status: "ARCHIVED" }, })`

### hodReturnCurriculum

Source lines 91–104. Async function.

Inputs: `hod: HodProfile`, `curriculumId: string`, `note: string`.

Source comment: HOD sends the structure back to DAPU with a note (department-scoped). DAPU is told;
editing the structure makes it a draft again, then it is re-saved and re-published.

Direct database API call sites: **1** (`elearningDb.curriculum.updateMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L94: `!text` → `throw badRequest("Tell DAPU what needs to change.");`
- L94: throws `badRequest("Tell DAPU what needs to change.")`
- L95: `c.status !== "PENDING_HOD"` → `throw conflict("This curriculum isn't awaiting HOD review.");`
- L95: throws `conflict("This curriculum isn't awaiting HOD review.")`
- L97: `count !== 1` → `throw conflict("This curriculum was just updated by someone else.");`
- L97: throws `conflict("This curriculum was just updated by someone else.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L92: `getCurriculumForHod(hod, curriculumId)`
- L93: `note.trim()`
- L94: `badRequest("Tell DAPU what needs to change.")`
- L95: `conflict("This curriculum isn't awaiting HOD review.")`
- L96: `elearningDb.curriculum.updateMany({ where: { id: c.id, status: "PENDING_HOD" }, data: { status: "RETURNED", hodNote: text } })`
- L97: `conflict("This curriculum was just updated by someone else.")`
- L98: `notifyUsers([c.createdByUserId], { type: "CURRICULUM_RETURNED", title: "Course structure returned by HOD", message: `${c.programme.name} — ${c.academicSession.name} ${c.semester.name} was returned: ${text}`, link: `/e-learning/dapu/course-structure/review?curriculum=${c.id}`, })`

## src/services/e-learning/level-advisory/appointments.service.ts

[Open source](../../../../../src/services/e-learning/level-advisory/appointments.service.ts) · 151 lines · server or shared module

Dependencies: `@/generated/prisma-elearning`, `@/lib/database/elearning`, `@/lib/service-error`, `@/services/e-learning/shared/identity`, `@/services/e-learning/shared/level-advisor-state`.

### assignOrChangeLevelAdvisor

Source lines 19–60. Async function.

Inputs: `hod: HodProfile`, `p: { programmeId: string; level: number; academicSessionId: string; facultyUserId: string }`.

Source comment: Assign, or change, the Level Advisor for one Programme + Level + Session.
Every id is re-validated against the HOD's real scope; nothing from the browser is trusted.

Direct database API call sites: **4** (`elearningDb.programme.findUnique`, `elearningDb.academicSession.findUnique`, `elearningDb.facultyProfile.findUnique`, `elearningDb.$transaction`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L23: `!Number.isInteger(p.level) || p.level < 100 || p.level > 600 || p.level % 100 !== 0` → `throw badRequest("Level must be 100, 200, 300, 400, 500 or 600.");`
- L23: throws `badRequest("Level must be 100, 200, 300, 400, 500 or 600.")`
- L29: `!programme || programme.departmentId !== hod.departmentId` → `throw forbidden("That programme isn't in your department.");`
- L29: throws `forbidden("That programme isn't in your department.")`
- L30: `!session` → `throw badRequest("That academic session doesn't exist.");`
- L30: throws `badRequest("That academic session doesn't exist.")`
- L31: `!faculty || faculty.departmentId !== hod.departmentId` → `throw badRequest("Choose a faculty member from your department.");`
- L31: throws `badRequest("Choose a faculty member from your department.")`
- L57: `(e as { code?: string }).code === "P2002"` → `throw conflict("Someone else just assigned this Level Advisor — refresh and try again.");`
- L57: throws `conflict("Someone else just assigned this Level Advisor — refresh and try again.")`
- L58: throws `e`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L23: `Number.isInteger(p.level)`
- L23: `badRequest("Level must be 100, 200, 300, 400, 500 or 600.")`
- L24: `Promise.all([ elearningDb.programme.findUnique({ where: { id: p.programmeId } }), elearningDb.academicSession.findUnique({ where: { id: p.academicSessionId } }), elearningDb.facultyProfile.findUnique({ where: { userId: p.facultyUserId } }), ])`
- L25: `elearningDb.programme.findUnique({ where: { id: p.programmeId } })`
- L26: `elearningDb.academicSession.findUnique({ where: { id: p.academicSessionId } })`
- L27: `elearningDb.facultyProfile.findUnique({ where: { userId: p.facultyUserId } })`
- L29: `forbidden("That programme isn't in your department.")`
- L30: `badRequest("That academic session doesn't exist.")`
- L31: `badRequest("Choose a faculty member from your department.")`
- L35: `elearningDb.$transaction(async (tx) => { const existing = await tx.levelAdvisorAssignment.findUnique({ where: { programmeId_level_academicSessionId: key } }); if (existing?.facultyUserId === faculty.userId) return { assignmentId: existing.id, changed: false as const }; // The faculty record carries one current advisor pointer, so a person advises one level per session. const other = await tx.level`
- L57: `conflict("Someone else just assigned this Level Advisor — refresh and try again.")`

Returns:

- L35: `await elearningDb.$transaction(async (tx) => { const existing = await tx.levelAdvisorAssignment.findUnique({ where: { programmeId_level_academicSessionId: key } }); if (existing?.facultyUserId === faculty.userId) return { assignmentId: existing.id, changed: false as const }; // The faculty record carries one current advisor pointer, so a person advises one level per session. const other = await tx.levelAdvisorAssignment.findFirst({ where: { facultyUserId: faculty.userId, academicSessionId: p.aca`

### anonymous@35:43

Source lines 35–55; nested in `assignOrChangeLevelAdvisor`. Async function.

Inputs: `tx`.

Direct database API call sites: **5** (`tx.levelAdvisorAssignment.findUnique`, `tx.levelAdvisorAssignment.findFirst`, `tx.levelAdvisorAssignment.update`, `tx.levelAdvisorAssignment.create`, `tx.levelAdvisorAssignmentChange.create`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L37: `existing?.facultyUserId === faculty.userId` → `return { assignmentId: existing.id, changed: false as const };`
- L44: `other` → `throw conflict(`That faculty member is already the Level Advisor for ${other.programme.name} ${other.level} Level in this session.`);`
- L44: throws `conflict(`That faculty member is already the Level Advisor for ${other.programme.name} ${other.level} Level in this session.`)`
- L52: `existing` → `await syncFacultyAdvisorState(tx, existing.facultyUserId);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L36: `tx.levelAdvisorAssignment.findUnique({ where: { programmeId_level_academicSessionId: key } })`
- L40: `tx.levelAdvisorAssignment.findFirst({ where: { facultyUserId: faculty.userId, academicSessionId: p.academicSessionId, ...(existing ? { id: { not: existing.id } } : {}) }, include: { programme: { select: { name: true } } }, })`
- L44: `conflict(`That faculty member is already the Level Advisor for ${other.programme.name} ${other.level} Level in this session.`)`
- L47: `tx.levelAdvisorAssignment.update({ where: { id: existing.id }, data: { facultyUserId: faculty.userId } })`
- L48: `tx.levelAdvisorAssignment.create({ data: { ...key, facultyUserId: faculty.userId, createdByUserId: hod.userId } })`
- L49: `tx.levelAdvisorAssignmentChange.create({ data: { assignmentId: assignment.id, fromFacultyUserId: existing?.facultyUserId ?? null, toFacultyUserId: faculty.userId, changedByUserId: hod.userId }, })`
- L52: `syncFacultyAdvisorState(tx, existing.facultyUserId)`
- L53: `syncFacultyAdvisorState(tx, faculty.userId)`

Returns:

- L37: `{ assignmentId: existing.id, changed: false as const }`
- L54: `{ assignmentId: assignment.id, changed: true as const }`

### listAdvisorContexts

Source lines 65–136. Async function.

Inputs: `hod: HodProfile`, `sessionId?: string`, `filter: { programmeId?: string; level?: number } = {}`.

Source comment: Everything the HOD page needs, scoped to the HOD's own department, in a fixed number of queries.
A "context" is Programme + Level in one session. Levels come from what actually exists
(course structures, enrolled students, existing assignments) — no invented levels.

Direct database API call sites: **7** (`elearningDb.department.findUniqueOrThrow`, `elearningDb.academicSession.findMany`, `elearningDb.programme.findMany`, `elearningDb.levelAdvisorAssignment.findMany`, `elearningDb.curriculumCourse.findMany`, `elearningDb.studentProfile.groupBy`, `elearningDb.facultyProfile.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L73: `!session || programmeIds.length === 0` → `return { department, session, sessions, programmes, faculty: [], contexts: [], levels: [] as number[], totalContexts: 0 };`
- L89: `c.fromFacultyUserId` → `ids.add(c.fromFacultyUserId);`
- L101: `s.programmeId` → `touch(s.programmeId, s.level, "Has students");`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L66: `Promise.all([ elearningDb.department.findUniqueOrThrow({ where: { id: hod.departmentId }, select: { name: true } }), elearningDb.academicSession.findMany({ orderBy: { name: "desc" }, select: { id: true, name: true, isCurrent: true } }), elearningDb.programme.findMany({ where: { departmentId: hod.departmentId }, orderBy: { name: "asc" }, select: { id: true, name: true, code: true } }), ])`
- L67: `elearningDb.department.findUniqueOrThrow({ where: { id: hod.departmentId }, select: { name: true } })`
- L68: `elearningDb.academicSession.findMany({ orderBy: { name: "desc" }, select: { id: true, name: true, isCurrent: true } })`
- L69: `elearningDb.programme.findMany({ where: { departmentId: hod.departmentId }, orderBy: { name: "asc" }, select: { id: true, name: true, code: true } })`
- L71: `sessions.find((s) => s.id === sessionId)`
- L71: `sessions.find((s) => s.isCurrent)`
- L72: `programmes.map((p) => p.id)`
- L75: `Promise.all([ elearningDb.levelAdvisorAssignment.findMany({ where: { academicSessionId: session.id, programmeId: { in: programmeIds } }, include: { changes: { orderBy: { changedAt: "desc" }, take: 5 } }, }), elearningDb.curriculumCourse.findMany({ where: { curriculum: { academicSessionId: session.id, programmeId: { in: programmeIds }, status: { notIn: ["ARCHIVED", "DRAFT"] } } }, select: { level: `
- L76: `elearningDb.levelAdvisorAssignment.findMany({ where: { academicSessionId: session.id, programmeId: { in: programmeIds } }, include: { changes: { orderBy: { changedAt: "desc" }, take: 5 } }, })`
- L80: `elearningDb.curriculumCourse.findMany({ where: { curriculum: { academicSessionId: session.id, programmeId: { in: programmeIds }, status: { notIn: ["ARCHIVED", "DRAFT"] } } }, select: { level: true, curriculum: { select: { programmeId: true } } }, })`
- L84: `elearningDb.studentProfile.groupBy({ by: ["programmeId", "level"], where: { programmeId: { in: programmeIds } } })`
- L85: `elearningDb.facultyProfile.findMany({ where: { departmentId: hod.departmentId }, select: { userId: true } })`
- L88: `facultyProfiles.map((f) => f.userId)`
- L89: `ids.add(c.toFacultyUserId)`
- L89: `ids.add(c.fromFacultyUserId)`
- L90: `resolveIdentities([...ids])`
- L100: `touch(s.curriculum.programmeId, s.level, "Has a course structure")`
- L101: `touch(s.programmeId, s.level, "Has students")`
- L102: `touch(a.programmeId, a.level, "Has an assignment")`
- L104: `assignments.map((a) => [`${a.programmeId}\|${a.level}`, a])`
- L105: `programmes.map((p) => [p.id, p])`
- L106: `[...contexts.values()] .sort((a, b) => (progById.get(a.programmeId)!.name.localeCompare(progById.get(b.programmeId)!.name)) \|\| a.level - b.level) .map((c) => { const a = byKey.get(`${c.programmeId}\|${c.level}`); return { key: `${c.programmeId}\|${c.level}`, programme: progById.get(c.programmeId)!, level: c.level, sources: [...c.sources], assignment: a ? { id: a.id, facultyUserId: a.facultyUserId, f`
- L106: `[...contexts.values()] .sort((a, b) => (progById.get(a.programmeId)!.name.localeCompare(progById.get(b.programmeId)!.name)) \|\| a.level - b.level)`
- L106: `contexts.values()`
- L123: `[...new Set(rows.map((r) => r.level))].sort((a, b) => a - b)`
- L123: `rows.map((r) => r.level)`
- L124: `rows.filter((r) => (!filter.programmeId \|\| r.programme.id === filter.programmeId) && (!filter.level \|\| r.level === filter.level))`
- L131: `facultyProfiles.map((f) => ({ userId: f.userId, name: nameOf(f.userId) })).sort((a, b) => a.name.localeCompare(b.name))`
- L131: `facultyProfiles.map((f) => ({ userId: f.userId, name: nameOf(f.userId) }))`

Returns:

- L73: `{ department, session, sessions, programmes, faculty: [], contexts: [], levels: [] as number[], totalContexts: 0 }`
- L126: `{ department, session, sessions, programmes, faculty: facultyProfiles.map((f) => ({ userId: f.userId, name: nameOf(f.userId) })).sort((a, b) => a.name.localeCompare(b.name)), contexts: shown, levels, totalContexts: rows.length, }`

### anonymous@71:33

Source lines 71–71; nested in `listAdvisorContexts`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L71: `s.id === sessionId`

### anonymous@71:77

Source lines 71–71; nested in `listAdvisorContexts`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L71: `s.isCurrent`

### anonymous@72:39

Source lines 72–72; nested in `listAdvisorContexts`. Synchronous function; may return a Promise.

Inputs: `p`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L72: `p.id`

### anonymous@88:55

Source lines 88–88; nested in `listAdvisorContexts`. Synchronous function; may return a Promise.

Inputs: `f`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L88: `f.userId`

### nameOf

Source lines 91–91; nested in `listAdvisorContexts`. Synchronous function; may return a Promise.

Inputs: `id: string | null`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L91: `fullName(names.get(id))`
- L91: `names.get(id)`

Returns:

- L91: `(id ? fullName(names.get(id)) : "—")`

### touch

Source lines 94–99; nested in `listAdvisorContexts`. Synchronous function; may return a Promise.

Inputs: `programmeId: string`, `level: number`, `source: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L96: `contexts.get(k)`
- L97: `c.sources.add(source)`
- L98: `contexts.set(k, c)`

### anonymous@104:41

Source lines 104–104; nested in `listAdvisorContexts`. Synchronous function; may return a Promise.

Inputs: `a`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L104: `[`${a.programmeId}\|${a.level}`, a]`

### anonymous@105:43

Source lines 105–105; nested in `listAdvisorContexts`. Synchronous function; may return a Promise.

Inputs: `p`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L105: `[p.id, p]`

### anonymous@107:11

Source lines 107–107; nested in `listAdvisorContexts`. Synchronous function; may return a Promise.

Inputs: `a`, `b`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L107: `progById.get(a.programmeId)!.name.localeCompare(progById.get(b.programmeId)!.name)`
- L107: `progById.get(a.programmeId)`
- L107: `progById.get(b.programmeId)`

Returns:

- L107: `(progById.get(a.programmeId)!.name.localeCompare(progById.get(b.programmeId)!.name)) \|\| a.level - b.level`

### anonymous@108:10

Source lines 108–119; nested in `listAdvisorContexts`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L109: `byKey.get(`${c.programmeId}\|${c.level}`)`
- L112: `progById.get(c.programmeId)`
- L116: `nameOf(a.facultyUserId)`
- L116: `a.changes.map((h) => ({ from: nameOf(h.fromFacultyUserId), to: nameOf(h.toFacultyUserId), at: h.changedAt }))`

Returns:

- L110: `{ key: `${c.programmeId}\|${c.level}`, programme: progById.get(c.programmeId)!, level: c.level, sources: [...c.sources], assignment: a ? { id: a.id, facultyUserId: a.facultyUserId, facultyName: nameOf(a.facultyUserId), updatedAt: a.updatedAt, history: a.changes.map((h) => ({ from: nameOf(h.fromFacultyUserId), to: nameOf(h.toFacultyUserId), at: h.changedAt })) } : null, }`

### anonymous@116:142

Source lines 116–116; nested in `anonymous@108:10`. Synchronous function; may return a Promise.

Inputs: `h`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L116: `nameOf(h.fromFacultyUserId)`
- L116: `nameOf(h.toFacultyUserId)`

Returns:

- L116: `({ from: nameOf(h.fromFacultyUserId), to: nameOf(h.toFacultyUserId), at: h.changedAt })`

### anonymous@123:39

Source lines 123–123; nested in `listAdvisorContexts`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L123: `r.level`

### anonymous@123:62

Source lines 123–123; nested in `listAdvisorContexts`. Synchronous function; may return a Promise.

Inputs: `a`, `b`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L123: `a - b`

### anonymous@124:29

Source lines 124–124; nested in `listAdvisorContexts`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L124: `(!filter.programmeId \|\| r.programme.id === filter.programmeId) && (!filter.level \|\| r.level === filter.level)`

### anonymous@131:34

Source lines 131–131; nested in `listAdvisorContexts`. Synchronous function; may return a Promise.

Inputs: `f`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L131: `nameOf(f.userId)`

Returns:

- L131: `({ userId: f.userId, name: nameOf(f.userId) })`

### anonymous@131:94

Source lines 131–131; nested in `listAdvisorContexts`. Synchronous function; may return a Promise.

Inputs: `a`, `b`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L131: `a.name.localeCompare(b.name)`

Returns:

- L131: `a.name.localeCompare(b.name)`

### unassignLevelAdvisor

Source lines 139–150. Async function.

Inputs: `hod: HodProfile`, `assignmentId: string`, `expectedFacultyUserId: string`.

Source comment: Remove only this department-scoped adviser relationship. Lecturer identity/course roles stay intact.

Direct database API call sites: **1** (`elearningDb.$transaction`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L140: `elearningDb.$transaction(async tx => { await tx.$queryRaw`SELECT "id" FROM "LevelAdvisorAssignment" WHERE "id" = ${assignmentId} FOR UPDATE`; const assignment = await tx.levelAdvisorAssignment.findUnique({ where: { id: assignmentId }, include: { programme: true } }); if (!assignment \|\| assignment.programme.departmentId !== hod.departmentId) throw forbidden("That adviser assignment isn't in your de`

Returns:

- L140: `elearningDb.$transaction(async tx => { await tx.$queryRaw`SELECT "id" FROM "LevelAdvisorAssignment" WHERE "id" = ${assignmentId} FOR UPDATE`; const assignment = await tx.levelAdvisorAssignment.findUnique({ where: { id: assignmentId }, include: { programme: true } }); if (!assignment \|\| assignment.programme.departmentId !== hod.departmentId) throw forbidden("That adviser assignment isn't in your department."); if (assignment.facultyUserId !== expectedFacultyUserId) throw conflict("This adviser ch`

### anonymous@140:35

Source lines 140–149; nested in `unassignLevelAdvisor`. Async function.

Inputs: `tx`.

Direct database API call sites: **4** (`tx.$queryRaw`, `tx.levelAdvisorAssignment.findUnique`, `tx.facultyProfile.updateMany`, `tx.levelAdvisorAssignment.delete`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L143: `!assignment || assignment.programme.departmentId !== hod.departmentId` → `throw forbidden("That adviser assignment isn't in your department.");`
- L143: throws `forbidden("That adviser assignment isn't in your department.")`
- L144: `assignment.facultyUserId !== expectedFacultyUserId` → `throw conflict("This adviser changed since you opened the page. Refresh before unassigning.");`
- L144: throws `conflict("This adviser changed since you opened the page. Refresh before unassigning.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L141: `tx.$queryRaw`SELECT "id" FROM "LevelAdvisorAssignment" WHERE "id" = ${assignmentId} FOR UPDATE``
- L142: `tx.levelAdvisorAssignment.findUnique({ where: { id: assignmentId }, include: { programme: true } })`
- L143: `forbidden("That adviser assignment isn't in your department.")`
- L144: `conflict("This adviser changed since you opened the page. Refresh before unassigning.")`
- L145: `tx.facultyProfile.updateMany({ where: { levelAdvisorId: assignment.id }, data: { levelAdvisorId: null, isLevelAdviser: false, levelAdviserOf: null } })`
- L146: `tx.levelAdvisorAssignment.delete({ where: { id: assignment.id } })`
- L147: `syncFacultyAdvisorState(tx, assignment.facultyUserId)`

Returns:

- L148: `{ unassigned: true }`

## src/services/e-learning/course-registration/hod-approvals.service.ts

[Open source](../../../../../src/services/e-learning/course-registration/hod-approvals.service.ts) · 81 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/lib/service-error`, `@/services/e-learning/shared/identity`, `@/services/e-learning/shared/academic-calendar`, `@/generated/prisma-elearning`.

### departmentStudentUserIds

Source lines 16–19. Async function.

Inputs: `departmentId: string`.

Direct database API call sites: **1** (`elearningDb.studentProfile.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L17: `elearningDb.studentProfile.findMany({ where: { departmentId }, select: { userId: true, matricNumber: true } })`

Returns:

- L18: `students`

### getPendingRegistrationApprovals

Source lines 21–46. Async function.

Inputs: `hod: HodProfile`, `academicContext: CurrentAcademicContext | null`.

Direct database API call sites: **1** (`elearningDb.courseRegistration.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L22: `!academicContext?.session || !academicContext.semester` → `return [];`
- L26: `studentUserIds.length === 0` → `return [];`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L24: `departmentStudentUserIds(hod.departmentId)`
- L25: `students.map((s) => s.userId)`
- L28: `elearningDb.courseRegistration.findMany({ where: { studentUserId: { in: studentUserIds }, academicSessionId: academicContext.session.id, semesterId: academicContext.semester.id, status: "PENDING_HOD", }, include: { items: { include: { course: true } } }, })`
- L38: `resolveIdentities(registrations.map((r) => r.studentUserId))`
- L38: `registrations.map((r) => r.studentUserId)`
- L39: `students.map((s) => [s.userId, s.matricNumber])`
- L41: `registrations.map((r) => ({ ...r, studentName: fullName(identities.get(r.studentUserId)), matricNumber: matricByUserId.get(r.studentUserId) ?? null, }))`

Returns:

- L22: `[]`
- L26: `[]`
- L41: `registrations.map((r) => ({ ...r, studentName: fullName(identities.get(r.studentUserId)), matricNumber: matricByUserId.get(r.studentUserId) ?? null, }))`

### anonymous@25:39

Source lines 25–25; nested in `getPendingRegistrationApprovals`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L25: `s.userId`

### anonymous@38:64

Source lines 38–38; nested in `getPendingRegistrationApprovals`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L38: `r.studentUserId`

### anonymous@39:47

Source lines 39–39; nested in `getPendingRegistrationApprovals`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L39: `[s.userId, s.matricNumber]`

### anonymous@41:28

Source lines 41–45; nested in `getPendingRegistrationApprovals`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L43: `fullName(identities.get(r.studentUserId))`
- L43: `identities.get(r.studentUserId)`
- L44: `matricByUserId.get(r.studentUserId)`

Returns:

- L41: `({ ...r, studentName: fullName(identities.get(r.studentUserId)), matricNumber: matricByUserId.get(r.studentUserId) ?? null, })`

### assertRegistrationInScope

Source lines 48–56. Async function.

Inputs: `hod: HodProfile`, `registrationId: string`.

Direct database API call sites: **2** (`elearningDb.courseRegistration.findUnique`, `elearningDb.studentProfile.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L50: `!registration` → `throw notFound("Registration not found.");`
- L50: throws `notFound("Registration not found.")`
- L51: `registration.status !== "PENDING_HOD"` → `throw forbidden("This registration isn't awaiting HOD approval.");`
- L51: throws `forbidden("This registration isn't awaiting HOD approval.")`
- L54: `!student || student.departmentId !== hod.departmentId` → `throw forbidden("This student isn't in your department.");`
- L54: throws `forbidden("This student isn't in your department.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L49: `elearningDb.courseRegistration.findUnique({ where: { id: registrationId } })`
- L50: `notFound("Registration not found.")`
- L51: `forbidden("This registration isn't awaiting HOD approval.")`
- L53: `elearningDb.studentProfile.findUnique({ where: { userId: registration.studentUserId } })`
- L54: `forbidden("This student isn't in your department.")`

Returns:

- L55: `registration`

### approveRegistration

Source lines 58–68. Async function.

Inputs: `hod: HodProfile`, `registrationId: string`.

Direct database API call sites: **1** (`elearningDb.courseRegistration.updateMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L61: `count !== 1` → `throw forbidden("This registration was just updated by someone else.");`
- L61: throws `forbidden("This registration was just updated by someone else.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L59: `assertRegistrationInScope(hod, registrationId)`
- L60: `elearningDb.courseRegistration.updateMany({ where: { id: registrationId, status: "PENDING_HOD" }, data: { status: "APPROVED", decidedAt: new Date() } })`
- L61: `forbidden("This registration was just updated by someone else.")`
- L62: `notifyUsers([registration.studentUserId], { type: "REGISTRATION_APPROVED", title: "Course registration approved", message: "Your course registration has been approved. Your registered courses are now under My Courses.", link: "/e-learning/student/my-learning", })`

### rejectRegistration

Source lines 70–80. Async function.

Inputs: `hod: HodProfile`, `registrationId: string`, `note: string | null`.

Direct database API call sites: **1** (`elearningDb.courseRegistration.updateMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L73: `count !== 1` → `throw forbidden("This registration was just updated by someone else.");`
- L73: throws `forbidden("This registration was just updated by someone else.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L71: `assertRegistrationInScope(hod, registrationId)`
- L72: `elearningDb.courseRegistration.updateMany({ where: { id: registrationId, status: "PENDING_HOD" }, data: { status: "REJECTED", decidedAt: new Date(), decisionNote: note } })`
- L73: `forbidden("This registration was just updated by someone else.")`
- L74: `notifyUsers([registration.studentUserId], { type: "REGISTRATION_REJECTED", title: "Course registration rejected", message: `Your course registration was rejected by the HOD${note ? `: ${note}` : "."}`, link: "/e-learning/student/course-control/registration-status", })`

## src/services/e-learning/grading/hod-approvals.service.ts

[Open source](../../../../../src/services/e-learning/grading/hod-approvals.service.ts) · 49 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/lib/service-error`, `@/services/e-learning/shared/academic-calendar`, `@/generated/prisma-elearning`.

### getPendingResultApprovals

Source lines 17–36. Async function.

Inputs: `hod: HodProfile`, `academicContext: CurrentAcademicContext | null`.

Source comment: One row per course-with-SUBMITTED-results in the department — the HOD
approves a whole course's result sheet at once, not one student at a
time (matches how faculty submit — see
src/services/e-learning/grading/faculty-results.service.ts#submitCourseResults).

Direct database API call sites: **1** (`elearningDb.result.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L18: `!academicContext?.session || !academicContext.semester` → `return [];`
- L32: `!byCourse.has(result.courseId)` → `byCourse.set(result.courseId, { course: result.course, count: 0 });`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L20: `elearningDb.result.findMany({ where: { status: "SUBMITTED", academicSessionId: academicContext.session.id, semesterId: academicContext.semester.id, course: { departmentId: hod.departmentId }, }, include: { course: true }, })`
- L32: `byCourse.has(result.courseId)`
- L32: `byCourse.set(result.courseId, { course: result.course, count: 0 })`
- L33: `byCourse.get(result.courseId)`
- L35: `byCourse.values()`

Returns:

- L18: `[]`
- L35: `[...byCourse.values()]`

### approveResultUpload

Source lines 38–48. Async function.

Inputs: `hod: HodProfile`, `courseId: string`, `academicContext: CurrentAcademicContext | null`.

Direct database API call sites: **2** (`elearningDb.course.findUnique`, `elearningDb.result.updateMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L39: `!academicContext?.session || !academicContext.semester` → `throw forbidden("No current academic session/semester is set.");`
- L39: throws `forbidden("No current academic session/semester is set.")`
- L42: `!course || course.departmentId !== hod.departmentId` → `throw forbidden("That course isn't in your department.");`
- L42: throws `forbidden("That course isn't in your department.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L39: `forbidden("No current academic session/semester is set.")`
- L41: `elearningDb.course.findUnique({ where: { id: courseId } })`
- L42: `forbidden("That course isn't in your department.")`
- L44: `elearningDb.result.updateMany({ where: { courseId, academicSessionId: academicContext.session.id, semesterId: academicContext.semester.id, status: "SUBMITTED" }, data: { status: "PUBLISHED" }, })`

## src/services/e-learning/grading/department-results.service.ts

[Open source](../../../../../src/services/e-learning/grading/department-results.service.ts) · 77 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/services/e-learning/shared/identity`, `@/services/e-learning/shared/grading`.

### getResultsByLevel

Source lines 13–41. Async function.

Inputs: `departmentId: string`, `level: number`, `academicSessionId: string`, `semesterId: string`.

Direct database API call sites: **2** (`elearningDb.studentProfile.findMany`, `elearningDb.result.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L15: `students.length === 0` → `return { courses: [], rows: [] };`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L14: `elearningDb.studentProfile.findMany({ where: { departmentId, level } })`
- L17: `students.map((s) => s.userId)`
- L18: `elearningDb.result.findMany({ where: { studentUserId: { in: studentUserIds }, academicSessionId, semesterId }, include: { course: true }, })`
- L23: `results.map((r) => [r.courseId, r.course])`
- L24: `[...courseMap.values()].sort((a, b) => a.code.localeCompare(b.code))`
- L24: `courseMap.values()`
- L26: `resolveIdentities(studentUserIds)`
- L27: `students.map((student) => { const studentResults = results.filter((r) => r.studentUserId === student.userId); const scoresByCourseId = new Map(studentResults.map((r) => [r.courseId, r])); const gpa = computeGpa(studentResults.map((r) => ({ totalScore: r.totalScore, gradePoint: r.gradePoint, creditUnits: r.course.creditUnits }))); return { studentUserId: student.userId, name: fullName(identities.ge`

Returns:

- L15: `{ courses: [], rows: [] }`
- L40: `{ courses, rows }`

### anonymous@17:39

Source lines 17–17; nested in `getResultsByLevel`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L17: `s.userId`

### anonymous@23:41

Source lines 23–23; nested in `getResultsByLevel`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L23: `[r.courseId, r.course]`

### anonymous@24:48

Source lines 24–24; nested in `getResultsByLevel`. Synchronous function; may return a Promise.

Inputs: `a`, `b`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L24: `a.code.localeCompare(b.code)`

Returns:

- L24: `a.code.localeCompare(b.code)`

### anonymous@27:29

Source lines 27–38; nested in `getResultsByLevel`. Synchronous function; may return a Promise.

Inputs: `student`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L28: `results.filter((r) => r.studentUserId === student.userId)`
- L29: `studentResults.map((r) => [r.courseId, r])`
- L30: `computeGpa(studentResults.map((r) => ({ totalScore: r.totalScore, gradePoint: r.gradePoint, creditUnits: r.course.creditUnits })))`
- L30: `studentResults.map((r) => ({ totalScore: r.totalScore, gradePoint: r.gradePoint, creditUnits: r.course.creditUnits }))`
- L33: `fullName(identities.get(student.userId))`
- L33: `identities.get(student.userId)`

Returns:

- L31: `{ studentUserId: student.userId, name: fullName(identities.get(student.userId)), matricNumber: student.matricNumber, scoresByCourseId, gpa, }`

### anonymous@28:43

Source lines 28–28; nested in `anonymous@27:29`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L28: `r.studentUserId === student.userId`

### anonymous@29:57

Source lines 29–29; nested in `anonymous@27:29`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L29: `[r.courseId, r]`

### anonymous@30:47

Source lines 30–30; nested in `anonymous@27:29`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L30: `({ totalScore: r.totalScore, gradePoint: r.gradePoint, creditUnits: r.course.creditUnits })`

### getResultsByCourse

Source lines 43–57. Async function.

Inputs: `courseId: string`, `academicSessionId: string`, `semesterId: string`.

Direct database API call sites: **2** (`elearningDb.result.findMany`, `elearningDb.studentProfile.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L44: `elearningDb.result.findMany({ where: { courseId, academicSessionId, semesterId }, })`
- L47: `resolveIdentities(results.map((r) => r.studentUserId))`
- L47: `results.map((r) => r.studentUserId)`
- L49: `elearningDb.studentProfile.findMany({ where: { userId: { in: results.map((r) => r.studentUserId) } } })`
- L49: `results.map((r) => r.studentUserId)`
- L50: `profiles.map((p) => [p.userId, p])`
- L52: `results.map((r) => ({ ...r, studentName: fullName(identities.get(r.studentUserId)), matricNumber: profileByUserId.get(r.studentUserId)?.matricNumber ?? null, }))`

Returns:

- L52: `results.map((r) => ({ ...r, studentName: fullName(identities.get(r.studentUserId)), matricNumber: profileByUserId.get(r.studentUserId)?.matricNumber ?? null, }))`

### anonymous@47:58

Source lines 47–47; nested in `getResultsByCourse`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L47: `r.studentUserId`

### anonymous@49:99

Source lines 49–49; nested in `getResultsByCourse`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L49: `r.studentUserId`

### anonymous@50:48

Source lines 50–50; nested in `getResultsByCourse`. Synchronous function; may return a Promise.

Inputs: `p`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L50: `[p.userId, p]`

### anonymous@52:22

Source lines 52–56; nested in `getResultsByCourse`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L54: `fullName(identities.get(r.studentUserId))`
- L54: `identities.get(r.studentUserId)`
- L55: `profileByUserId.get(r.studentUserId)`

Returns:

- L52: `({ ...r, studentName: fullName(identities.get(r.studentUserId)), matricNumber: profileByUserId.get(r.studentUserId)?.matricNumber ?? null, })`

### findStudentsByQuery

Source lines 59–67. Async function.

Inputs: `departmentId: string`, `query: string`.

Direct database API call sites: **1** (`elearningDb.studentProfile.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L60: `!query.trim()` → `return [];`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L60: `query.trim()`
- L61: `elearningDb.studentProfile.findMany({ where: { departmentId, matricNumber: { contains: query, mode: "insensitive" } }, take: 10, })`
- L65: `resolveIdentities(profiles.map((p) => p.userId))`
- L65: `profiles.map((p) => p.userId)`
- L66: `profiles.map((p) => ({ userId: p.userId, name: fullName(identities.get(p.userId)), matricNumber: p.matricNumber }))`

Returns:

- L60: `[]`
- L66: `profiles.map((p) => ({ userId: p.userId, name: fullName(identities.get(p.userId)), matricNumber: p.matricNumber }))`

### anonymous@65:59

Source lines 65–65; nested in `findStudentsByQuery`. Synchronous function; may return a Promise.

Inputs: `p`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L65: `p.userId`

### anonymous@66:23

Source lines 66–66; nested in `findStudentsByQuery`. Synchronous function; may return a Promise.

Inputs: `p`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L66: `fullName(identities.get(p.userId))`
- L66: `identities.get(p.userId)`

Returns:

- L66: `({ userId: p.userId, name: fullName(identities.get(p.userId)), matricNumber: p.matricNumber })`

### getResultsByStudent

Source lines 69–76. Async function.

Inputs: `studentUserId: string`.

Direct database API call sites: **1** (`elearningDb.result.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L70: `elearningDb.result.findMany({ where: { studentUserId }, include: { course: true, academicSession: true, semester: true }, orderBy: [{ academicSession: { name: "asc" } }, { semester: { sequence: "asc" } }], })`

Returns:

- L75: `results`

