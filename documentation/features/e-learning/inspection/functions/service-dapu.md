> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../../../README.md) and dated audit evidence for current paths and verification.

# E Learning service dapu function reference

[Inspection guide](../README.md) · [Source inventory](../source-inventory.md)

Generated from TypeScript syntax. Entries include private helpers, components, event handlers, effects, and anonymous callbacks. Calls and guards are lexical source order, **not an execution trace**. Each function owns its immediate body; nested callbacks have separate entries. A database call site is not an SQL count. Imported helpers can add work. Full source links provide uncropped expressions.

## src/services/e-learning/academic-structure/academic-calendar.service.ts

[Open source](../../../../../src/services/e-learning/academic-structure/academic-calendar.service.ts) · 62 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/lib/service-error`, `@/services/e-learning/shared/level-advisor-state`.

### listSessions

Source lines 12–17. Async function.

Inputs: none.

Direct database API call sites: **1** (`elearningDb.academicSession.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L13: `elearningDb.academicSession.findMany({ include: { semesters: true }, orderBy: { name: "desc" }, })`

Returns:

- L13: `elearningDb.academicSession.findMany({ include: { semesters: true }, orderBy: { name: "desc" }, })`

### createSession

Source lines 20–26. Async function.

Inputs: `name: string`.

Source comment: The session name is the academic year (YYYY/YYYY, consecutive years); no dates are required.

Direct database API call sites: **2** (`elearningDb.academicSession.findUnique`, `elearningDb.academicSession.create`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L23: `!m || Number(m[2]) !== Number(m[1]) + 1` → `throw badRequest("Session must look like 2026/2027 (two consecutive years).");`
- L23: throws `badRequest("Session must look like 2026/2027 (two consecutive years).")`
- L24: `await elearningDb.academicSession.findUnique({ where: { name: value } })` → `throw badRequest("That session already exists.");`
- L24: throws `badRequest("That session already exists.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L21: `name.trim()`
- L22: `/^(\d{4})\/(\d{4})$/.exec(value)`
- L23: `Number(m[2])`
- L23: `Number(m[1])`
- L23: `badRequest("Session must look like 2026/2027 (two consecutive years).")`
- L24: `elearningDb.academicSession.findUnique({ where: { name: value } })`
- L24: `badRequest("That session already exists.")`
- L25: `elearningDb.academicSession.create({ data: { name: value } })`

Returns:

- L25: `elearningDb.academicSession.create({ data: { name: value } })`

### setCurrentSession

Source lines 28–35. Async function.

Inputs: `sessionId: string`.

Direct database API call sites: **3** (`elearningDb.$transaction`, `elearningDb.academicSession.updateMany`, `elearningDb.academicSession.update`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L29: `elearningDb.$transaction([ elearningDb.academicSession.updateMany({ data: { isCurrent: false }, where: { NOT: { id: sessionId } } }), elearningDb.academicSession.update({ where: { id: sessionId }, data: { isCurrent: true } }), ])`
- L30: `elearningDb.academicSession.updateMany({ data: { isCurrent: false }, where: { NOT: { id: sessionId } } })`
- L31: `elearningDb.academicSession.update({ where: { id: sessionId }, data: { isCurrent: true } })`
- L34: `syncAllFacultyAdvisorState()`

### createSemester

Source lines 38–47. Async function.

Inputs: `sessionId: string`, `name: string`, `sequence: number`, `startDate: Date`, `endDate: Date`.

Source comment: Semester names are data (e.g. "Alpha"/"Omega"), never hard-coded; `sequence` orders them within the session.

Direct database API call sites: **2** (`elearningDb.semester.findFirst`, `elearningDb.semester.create`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L39: `!name.trim()` → `throw badRequest("Semester name is required.");`
- L39: throws `badRequest("Semester name is required.")`
- L40: `!Number.isInteger(sequence) || sequence < 1` → `throw badRequest("Sequence must be a positive whole number.");`
- L40: throws `badRequest("Sequence must be a positive whole number.")`
- L41: `endDate <= startDate` → `throw badRequest("End date must be after start date.");`
- L41: throws `badRequest("End date must be after start date.")`
- L45: `clash` → `throw badRequest("This session already has a semester with that name or sequence.");`
- L45: throws `badRequest("This session already has a semester with that name or sequence.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L39: `name.trim()`
- L39: `badRequest("Semester name is required.")`
- L40: `Number.isInteger(sequence)`
- L40: `badRequest("Sequence must be a positive whole number.")`
- L41: `badRequest("End date must be after start date.")`
- L42: `elearningDb.semester.findFirst({ where: { academicSessionId: sessionId, OR: [{ sequence }, { name: name.trim() }] }, })`
- L43: `name.trim()`
- L45: `badRequest("This session already has a semester with that name or sequence.")`
- L46: `elearningDb.semester.create({ data: { academicSessionId: sessionId, name: name.trim(), sequence, startDate, endDate } })`
- L46: `name.trim()`

Returns:

- L46: `elearningDb.semester.create({ data: { academicSessionId: sessionId, name: name.trim(), sequence, startDate, endDate } })`

### setCurrentSemester

Source lines 49–61. Async function.

Inputs: `semesterId: string`.

Direct database API call sites: **4** (`elearningDb.semester.findUnique`, `elearningDb.$transaction`, `elearningDb.semester.updateMany`, `elearningDb.semester.update`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L51: `!semester` → `throw badRequest("Semester not found.");`
- L51: throws `badRequest("Semester not found.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L50: `elearningDb.semester.findUnique({ where: { id: semesterId } })`
- L51: `badRequest("Semester not found.")`
- L53: `elearningDb.$transaction([ // Only one semester should be current at a time, department-wide — // clear every other one, not just siblings in the same session, since // "current" is a single global pointer (AcademicSession.isCurrent // works the same way). elearningDb.semester.updateMany({ data: { isCurrent: false }, where: { NOT: { id: semesterId } } }), elearningDb.semester.update({ where: { id:`
- L58: `elearningDb.semester.updateMany({ data: { isCurrent: false }, where: { NOT: { id: semesterId } } })`
- L59: `elearningDb.semester.update({ where: { id: semesterId }, data: { isCurrent: true } })`

## src/services/e-learning/academic-structure/ccmas-reference.service.ts

[Open source](../../../../../src/services/e-learning/academic-structure/ccmas-reference.service.ts) · 40 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/lib/service-error`.

### getAcademicTree

Source lines 10–21. Async function.

Inputs: none.

Direct database API call sites: **1** (`elearningDb.college.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L11: `elearningDb.college.findMany({ orderBy: { name: "asc" }, select: { id: true, code: true, name: true, departments: { orderBy: { name: "asc" }, select: { id: true, name: true, programmes: { orderBy: { name: "asc" }, select: { id: true, code: true, name: true, ccmasProgrammeId: true } } }, }, }, })`

Returns:

- L11: `elearningDb.college.findMany({ orderBy: { name: "asc" }, select: { id: true, code: true, name: true, departments: { orderBy: { name: "asc" }, select: { id: true, name: true, programmes: { orderBy: { name: "asc" }, select: { id: true, code: true, name: true, ccmasProgrammeId: true } } }, }, }, })`

### listCcmasProgrammes

Source lines 23–31. Async function.

Inputs: none.

Direct database API call sites: **1** (`elearningDb.cCMASProgramme.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L24: `elearningDb.cCMASProgramme.findMany({ // A completed import batch is the reference's publication checkpoint. // Keep partially staged editions out of DAPU's linking options. where: { discipline: { document: { batches: { some: {} } } } }, orderBy: { name: "asc" }, select: { id: true, name: true, code: true, discipline: { select: { document: { select: { version: true } } } } }, })`

Returns:

- L24: `elearningDb.cCMASProgramme.findMany({ // A completed import batch is the reference's publication checkpoint. // Keep partially staged editions out of DAPU's linking options. where: { discipline: { document: { batches: { some: {} } } } }, orderBy: { name: "asc" }, select: { id: true, name: true, code: true, discipline: { select: { document: { select: { version: true } } } } }, })`

### linkCcmasProgramme

Source lines 33–39. Async function.

Inputs: `programmeId: string`, `ccmasProgrammeId: string | null`.

Direct database API call sites: **3** (`elearningDb.cCMASProgramme.findFirst`, `elearningDb.programme.findUnique`, `elearningDb.programme.update`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L34: `ccmasProgrammeId && !(await elearningDb.cCMASProgramme.findFirst({ where: { id: ccmasProgrammeId, discipline: { document: { batches: { some: {} } } } } }))` → `{ throw badRequest("That CCMAS programme doesn't exist or its import hasn't completed."); }`
- L35: throws `badRequest("That CCMAS programme doesn't exist or its import hasn't completed.")`
- L37: `!(await elearningDb.programme.findUnique({ where: { id: programmeId } }))` → `throw notFound("Programme not found.");`
- L37: throws `notFound("Programme not found.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L34: `elearningDb.cCMASProgramme.findFirst({ where: { id: ccmasProgrammeId, discipline: { document: { batches: { some: {} } } } } })`
- L35: `badRequest("That CCMAS programme doesn't exist or its import hasn't completed.")`
- L37: `elearningDb.programme.findUnique({ where: { id: programmeId } })`
- L37: `notFound("Programme not found.")`
- L38: `elearningDb.programme.update({ where: { id: programmeId }, data: { ccmasProgrammeId } })`

Returns:

- L38: `elearningDb.programme.update({ where: { id: programmeId }, data: { ccmasProgrammeId } })`

## src/services/e-learning/courses/course-structure.service.ts

[Open source](../../../../../src/services/e-learning/courses/course-structure.service.ts) · 68 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/lib/service-error`.

### listAcademicFaculties

Source lines 23–25. Async function.

Inputs: none.

Direct database API call sites: **1** (`elearningDb.college.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L24: `elearningDb.college.findMany({ include: { departments: true }, orderBy: { name: "asc" } })`

Returns:

- L24: `elearningDb.college.findMany({ include: { departments: true }, orderBy: { name: "asc" } })`

### listCourses

Source lines 29–34. Async function.

Inputs: none.

Source comment: Add Course: creates ONLY the reusable Course record (spec: it must not create or touch
any curriculum). A course is used later from Course Structure (Select Elective Course).

Direct database API call sites: **1** (`elearningDb.course.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L30: `elearningDb.course.findMany({ include: { department: { select: { name: true } }, _count: { select: { curriculumCourses: true } } }, orderBy: { code: "asc" }, })`

Returns:

- L30: `elearningDb.course.findMany({ include: { department: { select: { name: true } }, _count: { select: { curriculumCourses: true } } }, orderBy: { code: "asc" }, })`

### createCourse

Source lines 36–67. Async function.

Inputs: `params: { code: string; title: string; creditUnits: number; // Optional: shared courses belong to no single department. departmentId?: string | null; description?: string | null; }`.

Direct database API call sites: **4** (`elearningDb.department.findUnique`, `elearningDb.course.findUnique`, `elearningDb.cCMASCourse.findFirst`, `elearningDb.course.create`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L46: `!code || !title` → `throw badRequest("Course code and title are required.");`
- L46: throws `badRequest("Course code and title are required.")`
- L47: `!Number.isInteger(params.creditUnits) || params.creditUnits <= 0 || params.creditUnits > 30` → `{ throw badRequest("Credit units must be a whole number from 1 to 30."); }`
- L48: throws `badRequest("Credit units must be a whole number from 1 to 30.")`
- L50: `params.departmentId && !(await elearningDb.department.findUnique({ where: { id: params.departmentId } }))` → `{ throw badRequest("That department doesn't exist."); }`
- L51: throws `badRequest("That department doesn't exist.")`
- L56: `existing` → `return { course: existing, created: false as const };`
- L59: `await elearningDb.cCMASCourse.findFirst({ where: { code }, select: { id: true } })` → `{ throw badRequest(`${code} is a CCMAS course code — select it from the CCMAS list on Course Structure instead.`); }`
- L60: throws `badRequest(`${code} is a CCMAS course code — select it from the CCMAS list on Course Structure instead.`)`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L44: `params.code.trim().replace(/\s+/g, " ").toUpperCase()`
- L44: `params.code.trim().replace(/\s+/g, " ")`
- L44: `params.code.trim()`
- L45: `params.title.trim()`
- L46: `badRequest("Course code and title are required.")`
- L47: `Number.isInteger(params.creditUnits)`
- L48: `badRequest("Credit units must be a whole number from 1 to 30.")`
- L50: `elearningDb.department.findUnique({ where: { id: params.departmentId } })`
- L51: `badRequest("That department doesn't exist.")`
- L55: `elearningDb.course.findUnique({ where: { code } })`
- L59: `elearningDb.cCMASCourse.findFirst({ where: { code }, select: { id: true } })`
- L60: `badRequest(`${code} is a CCMAS course code — select it from the CCMAS list on Course Structure instead.`)`
- L63: `elearningDb.course.create({ data: { code, title, creditUnits: params.creditUnits, departmentId: params.departmentId \|\| null, description: params.description?.trim() \|\| null }, })`
- L64: `params.description?.trim()`

Returns:

- L56: `{ course: existing, created: false as const }`
- L66: `{ course, created: true as const }`

## src/services/e-learning/courses/curriculum/context.ts

[Open source](../../../../../src/services/e-learning/courses/curriculum/context.ts) · 75 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/lib/service-error`, `@/generated/prisma-elearning`.

### resolveContext

Source lines 37–52. Async function.

Inputs: `ctx: StructureContext`.

Source comment: The chain College -> Department -> Programme and Session -> Semester must be
a real chain in the database, not just five independently valid ids.

Direct database API call sites: **2** (`elearningDb.programme.findUnique`, `elearningDb.semester.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L38: `!Number.isInteger(ctx.level) || ctx.level < 100 || ctx.level > 600 || ctx.level % 100 !== 0` → `{ throw badRequest("Level must be 100, 200, 300, 400, 500 or 600."); }`
- L39: throws `badRequest("Level must be 100, 200, 300, 400, 500 or 600.")`
- L45: `!programme || programme.departmentId !== ctx.departmentId || programme.department.collegeId !== ctx.collegeId` → `{ throw badRequest("The college, department and programme don't match."); }`
- L46: throws `badRequest("The college, department and programme don't match.")`
- L48: `!semester || semester.academicSessionId !== ctx.academicSessionId` → `{ throw badRequest("That semester doesn't belong to the selected academic session."); }`
- L49: throws `badRequest("That semester doesn't belong to the selected academic session.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L38: `Number.isInteger(ctx.level)`
- L39: `badRequest("Level must be 100, 200, 300, 400, 500 or 600.")`
- L41: `Promise.all([ elearningDb.programme.findUnique({ where: { id: ctx.programmeId }, include: { department: true, ccmasProgramme: { include: { discipline: { include: { document: true } } } } } }), elearningDb.semester.findUnique({ where: { id: ctx.semesterId }, include: { academicSession: true } }), ])`
- L42: `elearningDb.programme.findUnique({ where: { id: ctx.programmeId }, include: { department: true, ccmasProgramme: { include: { discipline: { include: { document: true } } } } } })`
- L43: `elearningDb.semester.findUnique({ where: { id: ctx.semesterId }, include: { academicSession: true } })`
- L46: `badRequest("The college, department and programme don't match.")`
- L49: `badRequest("That semester doesn't belong to the selected academic session.")`

Returns:

- L51: `{ programme, semester, session: semester.academicSession }`

### currentCurriculum

Source lines 61–66. Async function.

Inputs: `programmeId: string`, `academicSessionId: string`, `semesterId: string`, `db: Db = elearningDb`.

Direct database API call sites: **1** (`db.curriculum.findFirst`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L62: `db.curriculum.findFirst({ where: { programmeId, academicSessionId, semesterId, status: { not: "ARCHIVED" } }, orderBy: { version: "desc" }, })`

Returns:

- L62: `db.curriculum.findFirst({ where: { programmeId, academicSessionId, semesterId, status: { not: "ARCHIVED" } }, orderBy: { version: "desc" }, })`

### courseTypeFromLetter

Source lines 70–74. Synchronous function; may return a Promise.

Inputs: `letter: string`.

Source comment: CCMAS status letter -> the existing course-type enum. Values not in the
enum's vocabulary (e.g. "R" required) map to CORE; nothing else is guessed.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L71: `letter === "E"` → `return "ELECTIVE";`
- L72: `letter === "O"` → `return "OPTIONAL";`

Returns:

- L71: `"ELECTIVE"`
- L72: `"OPTIONAL"`
- L73: `"CORE"`

## src/services/e-learning/courses/curriculum/get-structure-view.ts

[Open source](../../../../../src/services/e-learning/courses/curriculum/get-structure-view.ts) · 73 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/lib/resources/ccmas/Engineering-CCMAS-2023-review.json`, `@/services/e-learning/dapu/curriculum/context`.

### getStructureView

Source lines 10–72. Async function.

Inputs: `ctx: StructureContext`.

Direct database API call sites: **3** (`elearningDb.cCMASProgrammeCourse.findMany`, `elearningDb.curriculumCourse.findMany`, `elearningDb.curriculumCourse.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L11: `resolveContext(ctx)`
- L12: `currentCurriculum(programme.id, session.id, semester.id)`
- L15: `elearningDb.cCMASProgrammeCourse.findMany({ where: { programmeId: programme.ccmasProgrammeId, level: ctx.level }, include: { course: { select: { code: true } } }, orderBy: { course: { code: "asc" } }, })`
- L23: `elearningDb.curriculumCourse.findMany({ where: { curriculumId: curriculum.id }, include: { course: true }, orderBy: [{ level: "asc" }, { course: { code: "asc" } }], })`
- L29: `selected.map((s) => s.course.code)`
- L33: `ccmasRows.map((r) => r.course.code)`
- L35: `elearningDb.curriculumCourse.findMany({ where: { course: { code: { in: codes } }, curriculum: { programmeId: programme.id, status: { not: "ARCHIVED" }, ...(curriculum ? { id: { not: curriculum.id } } : {}) }, }, select: { course: { select: { code: true } }, curriculum: { select: { status: true, academicSession: { select: { name: true } }, semester: { select: { name: true } } } } }, })`
- L45: `elsewhereByCode.get(e.course.code)`
- L46: `list.push(`${e.curriculum.academicSession.name} ${e.curriculum.semester.name} (${e.curriculum.status.replaceAll("_", " ").toLowerCase()})`)`
- L46: `e.curriculum.status.replaceAll("_", " ").toLowerCase()`
- L46: `e.curriculum.status.replaceAll("_", " ")`
- L47: `elsewhereByCode.set(e.course.code, list)`
- L55: `EDITABLE.includes(curriculum.status)`
- L56: `selected.filter((x) => x.source === "UNIVERSITY" && x.level === ctx.level).map((x) => x.courseId)`
- L56: `selected.filter((x) => x.source === "UNIVERSITY" && x.level === ctx.level)`
- L57: `ccmasRows.map((r) => ({ id: r.id, code: r.course.code, title: r.titleAsListed, creditUnits: r.creditUnits, level: r.level, statusLetter: r.statusLetter, courseType: r.courseType, lectureHours: r.lectureHours, practicalHours: r.practicalHours, duration: r.duration, prerequisites: r.prerequisites, description: r.description, sourcePage: r.sourcePage, sourceWarnings: programme.ccmasProgramme?.discipl`
- L67: `selected.map((s) => ({ id: s.id, code: s.course.code, title: s.course.title, creditUnits: s.creditUnits, level: s.level, courseType: s.courseType, source: s.source, }))`

Returns:

- L50: `{ programme, semester, session, curriculum, editable: !curriculum \|\| EDITABLE.includes(curriculum.status), selectedElectiveIds: selected.filter((x) => x.source === "UNIVERSITY" && x.level === ctx.level).map((x) => x.courseId), ccmasCourses: ccmasRows.map((r) => ({ id: r.id, code: r.course.code, title: r.titleAsListed, creditUnits: r.creditUnits, level: r.level, statusLetter: r.statusLetter, courseType: r.courseType, lectureHours: r.lectureHours, practicalHours: r.practicalHours, duration: r.dura`

### anonymous@29:46

Source lines 29–29; nested in `getStructureView`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L29: `s.course.code`

### anonymous@33:31

Source lines 33–33; nested in `getStructureView`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L33: `r.course.code`

### anonymous@56:42

Source lines 56–56; nested in `getStructureView`. Synchronous function; may return a Promise.

Inputs: `x`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L56: `x.source === "UNIVERSITY" && x.level === ctx.level`

### anonymous@56:105

Source lines 56–56; nested in `getStructureView`. Synchronous function; may return a Promise.

Inputs: `x`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L56: `x.courseId`

### anonymous@57:33

Source lines 57–66; nested in `getStructureView`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L64: `selectedCodes.has(r.course.code)`
- L65: `elsewhereByCode.get(r.course.code)`

Returns:

- L57: `({ id: r.id, code: r.course.code, title: r.titleAsListed, creditUnits: r.creditUnits, level: r.level, statusLetter: r.statusLetter, courseType: r.courseType, lectureHours: r.lectureHours, practicalHours: r.practicalHours, duration: r.duration, prerequisites: r.prerequisites, description: r.description, sourcePage: r.sourcePage, sourceWarnings: programme.ccmasProgramme?.discipline.document.sha256 === sourceReview.sourceSha256 ? (sourceReview.programmes as Record<string, Record<string, string[]>>)`

### anonymous@67:28

Source lines 67–70; nested in `getStructureView`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L67: `({ id: s.id, code: s.course.code, title: s.course.title, creditUnits: s.creditUnits, level: s.level, courseType: s.courseType, source: s.source, })`

## src/services/e-learning/courses/curriculum/list-elective-candidates.ts

[Open source](../../../../../src/services/e-learning/courses/curriculum/list-elective-candidates.ts) · 17 lines · server or shared module

Dependencies: `@/lib/database/elearning`.

### listElectiveCandidates

Source lines 9–16. Async function.

Inputs: none.

Source comment: University-created courses = operational Courses whose code is not a CCMAS course code
(created through Add Course). These are what Select Elective Course offers.

Direct database API call sites: **2** (`elearningDb.cCMASCourse.findMany`, `elearningDb.course.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L10: `(await elearningDb.cCMASCourse.findMany({ distinct: ["code"], select: { code: true } })).map((c) => c.code)`
- L10: `elearningDb.cCMASCourse.findMany({ distinct: ["code"], select: { code: true } })`
- L11: `elearningDb.course.findMany({ where: { isActive: true, code: { notIn: ccmasCodes } }, orderBy: { code: "asc" }, select: { id: true, code: true, title: true, creditUnits: true, description: true }, })`

Returns:

- L11: `elearningDb.course.findMany({ where: { isActive: true, code: { notIn: ccmasCodes } }, orderBy: { code: "asc" }, select: { id: true, code: true, title: true, creditUnits: true, description: true }, })`

### anonymous@10:115

Source lines 10–10; nested in `listElectiveCandidates`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L10: `c.code`

## src/services/e-learning/courses/curriculum/list-structures-for-review.ts

[Open source](../../../../../src/services/e-learning/courses/curriculum/list-structures-for-review.ts) · 39 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/generated/prisma-elearning`.

### listStructuresForReview

Source lines 10–38. Async function.

Inputs: `filter: { departmentId?: string; programmeId?: string; academicSessionId?: string; semesterId?: string; status?: CurriculumStatus } = {}`.

Source comment: Review Course: every non-archived structure (optionally filtered), complete with ALL its
courses, per-level subtotals and overall totals. Curriculum is the source of truth.

Direct database API call sites: **1** (`elearningDb.curriculum.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L11: `elearningDb.curriculum.findMany({ where: { status: filter.status ?? { notIn: ["ARCHIVED", "DRAFT"] }, ...(filter.academicSessionId ? { academicSessionId: filter.academicSessionId } : {}), ...(filter.semesterId ? { semesterId: filter.semesterId } : {}), programme: { ...(filter.programmeId ? { id: filter.programmeId } : {}), ...(filter.departmentId ? { departmentId: filter.departmentId } : {}) }, },`
- L26: `list.map((c) => { const levels = [...new Set(c.courses.map((x) => x.level))].sort((a, b) => a - b); return { ...c, totalCourses: c.courses.length, totalUnits: c.courses.reduce((n, x) => n + x.creditUnits, 0), byLevel: levels.map((level) => { const rows = c.courses.filter((x) => x.level === level); return { level, rows, units: rows.reduce((n, x) => n + x.creditUnits, 0) }; }), }; })`

Returns:

- L26: `list.map((c) => { const levels = [...new Set(c.courses.map((x) => x.level))].sort((a, b) => a - b); return { ...c, totalCourses: c.courses.length, totalUnits: c.courses.reduce((n, x) => n + x.creditUnits, 0), byLevel: levels.map((level) => { const rows = c.courses.filter((x) => x.level === level); return { level, rows, units: rows.reduce((n, x) => n + x.creditUnits, 0) }; }), }; })`

### anonymous@26:19

Source lines 26–37; nested in `listStructuresForReview`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L27: `[...new Set(c.courses.map((x) => x.level))].sort((a, b) => a - b)`
- L27: `c.courses.map((x) => x.level)`
- L31: `c.courses.reduce((n, x) => n + x.creditUnits, 0)`
- L32: `levels.map((level) => { const rows = c.courses.filter((x) => x.level === level); return { level, rows, units: rows.reduce((n, x) => n + x.creditUnits, 0) }; })`

Returns:

- L28: `{ ...c, totalCourses: c.courses.length, totalUnits: c.courses.reduce((n, x) => n + x.creditUnits, 0), byLevel: levels.map((level) => { const rows = c.courses.filter((x) => x.level === level); return { level, rows, units: rows.reduce((n, x) => n + x.creditUnits, 0) }; }), }`

### anonymous@27:46

Source lines 27–27; nested in `anonymous@26:19`. Synchronous function; may return a Promise.

Inputs: `x`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L27: `x.level`

### anonymous@27:69

Source lines 27–27; nested in `anonymous@26:19`. Synchronous function; may return a Promise.

Inputs: `a`, `b`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L27: `a - b`

### anonymous@31:36

Source lines 31–31; nested in `anonymous@26:19`. Synchronous function; may return a Promise.

Inputs: `n`, `x`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L31: `n + x.creditUnits`

### anonymous@32:27

Source lines 32–35; nested in `anonymous@26:19`. Synchronous function; may return a Promise.

Inputs: `level`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L33: `c.courses.filter((x) => x.level === level)`
- L34: `rows.reduce((n, x) => n + x.creditUnits, 0)`

Returns:

- L34: `{ level, rows, units: rows.reduce((n, x) => n + x.creditUnits, 0) }`

### anonymous@33:39

Source lines 33–33; nested in `anonymous@32:27`. Synchronous function; may return a Promise.

Inputs: `x`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L33: `x.level === level`

### anonymous@34:50

Source lines 34–34; nested in `anonymous@32:27`. Synchronous function; may return a Promise.

Inputs: `n`, `x`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L34: `n + x.creditUnits`

## src/services/e-learning/courses/curriculum/publish-structures.ts

[Open source](../../../../../src/services/e-learning/courses/curriculum/publish-structures.ts) · 80 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/lib/service-error`, `@/services/e-learning/shared/identity`, `@/services/e-learning/shared/curriculum/load-curriculum`, `@/services/e-learning/shared/curriculum/level-advisor-checklist`.

### publishStructuresToHods

Source lines 22–73. Async function.

Inputs: `curriculumIds: string[]`.

Source comment: "Publish to HOD(s)": SAVED -> PENDING_HOD for one or many structures. The HOD of
each structure is found through its programme's department (never chosen by the
caller). Only SAVED structures with a HOD are submitted; everything else is
skipped with a reason. All submissions commit in ONE transaction, each guarded
by a status check, so a repeat click / concurrent publish can't duplicate a
submission or notification. HODs are notified only after the commit.

Direct database API call sites: **3** (`elearningDb.curriculum.findMany`, `elearningDb.hodProfile.findMany`, `elearningDb.$transaction`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L24: `ids.length === 0` → `throw badRequest("Select at least one saved course structure.");`
- L24: throws `badRequest("Select at least one saved course structure.")`
- L29: `list.length !== ids.length` → `throw notFound("One or more course structures were not found.");`
- L29: throws `notFound("One or more course structures were not found.")`
- L37: `c.status !== "SAVED"` → `result.skipped.push({ id: c.id, label: l, reason: c.status === "RETURNED" ? "Returned by the HOD — edit and save it again first." : c.status === "PENDING_HOD" ? "Awaiting HOD review." : `Already ${c.status.replaceAll("_", " ").toLowerCase()}.` });`
- L38: `c.courses.length === 0` → `result.skipped.push({ id: c.id, label: l, reason: "It has no courses." });`
- L39: `!hodByDept.has(c.programme.departmentId)` → `result.skipped.push({ id: c.id, label: l, reason: "Its department has no HOD." });`
- L43: `eligible.length` → `{ await elearningDb.$transaction(async (tx) => { for (const c of eligible) { const { count } = await tx.curriculum.updateMany({ where: { id: c.id, status: "SAVED" }, data: { status: "PENDING_HOD", passedToHodAt: new Date(), hodNote: null } }); if (count !== 1) throw conflict(`${label(c)} was just changed by someone else — nothing was published.`); } }); for (const c of eligible) { const hod = hodB`
- L61: `missing.length` → `{ await notifyUsers([hod.userId], { type: "LEVEL_ADVISOR_MISSING", title: "Level Advisors not assigned", message: `No Level Advisor assigned for ${missing.map((m) => `${m.level} Level`).join(", ")} — ${label(c)}.`, link: `/e-learning/hod/curriculum/${c.id}`, }); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L24: `badRequest("Select at least one saved course structure.")`
- L25: `elearningDb.curriculum.findMany({ where: { id: { in: ids } }, include: { programme: true, semester: true, academicSession: true, courses: true }, })`
- L29: `notFound("One or more course structures were not found.")`
- L31: `elearningDb.hodProfile.findMany({ where: { departmentId: { in: [...new Set(list.map((c) => c.programme.departmentId))] } } })`
- L31: `list.map((c) => c.programme.departmentId)`
- L32: `hods.map((h) => [h.departmentId, h])`
- L36: `label(c)`
- L37: `result.skipped.push({ id: c.id, label: l, reason: c.status === "RETURNED" ? "Returned by the HOD — edit and save it again first." : c.status === "PENDING_HOD" ? "Awaiting HOD review." : `Already ${c.status.replaceAll("_", " ").toLowerCase()}.` })`
- L37: `c.status.replaceAll("_", " ").toLowerCase()`
- L37: `c.status.replaceAll("_", " ")`
- L38: `result.skipped.push({ id: c.id, label: l, reason: "It has no courses." })`
- L39: `hodByDept.has(c.programme.departmentId)`
- L39: `result.skipped.push({ id: c.id, label: l, reason: "Its department has no HOD." })`
- L40: `eligible.push(c)`
- L44: `elearningDb.$transaction(async (tx) => { for (const c of eligible) { const { count } = await tx.curriculum.updateMany({ where: { id: c.id, status: "SAVED" }, data: { status: "PENDING_HOD", passedToHodAt: new Date(), hodNote: null } }); if (count !== 1) throw conflict(`${label(c)} was just changed by someone else — nothing was published.`); } })`
- L51: `hodByDept.get(c.programme.departmentId)`
- L52: `c.courses.reduce((n, x) => n + x.creditUnits, 0)`
- L53: `[...new Set(c.courses.map((x) => x.level))].sort((a, b) => a - b).map((l) => `${l}L`).join(", ")`
- L53: `[...new Set(c.courses.map((x) => x.level))].sort((a, b) => a - b).map((l) => `${l}L`)`
- L53: `[...new Set(c.courses.map((x) => x.level))].sort((a, b) => a - b)`
- L53: `c.courses.map((x) => x.level)`
- L54: `notifyUsers([hod.userId], { type: "CURRICULUM_REVIEW", title: "New curriculum requires review", message: `New curriculum requires review — ${label(c)} (${levels}): ${c.courses.length} courses, ${units} credit units, submitted by DAPU. Open to review and approve or return.`, link: `/e-learning/hod/curriculum/${c.id}`, })`
- L57: `label(c)`
- L60: `(await levelAdvisorChecklist(c.id)).filter((x) => !x.assigned)`
- L60: `levelAdvisorChecklist(c.id)`
- L62: `notifyUsers([hod.userId], { type: "LEVEL_ADVISOR_MISSING", title: "Level Advisors not assigned", message: `No Level Advisor assigned for ${missing.map((m) => `${m.level} Level`).join(", ")} — ${label(c)}.`, link: `/e-learning/hod/curriculum/${c.id}`, })`
- L65: `missing.map((m) => `${m.level} Level`).join(", ")`
- L65: `missing.map((m) => `${m.level} Level`)`
- L65: `label(c)`
- L69: `result.published.push({ id: c.id, label: label(c) })`
- L69: `label(c)`

Returns:

- L72: `result`

### anonymous@31:106

Source lines 31–31; nested in `publishStructuresToHods`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L31: `c.programme.departmentId`

### anonymous@32:38

Source lines 32–32; nested in `publishStructuresToHods`. Synchronous function; may return a Promise.

Inputs: `h`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L32: `[h.departmentId, h]`

### anonymous@44:36

Source lines 44–49; nested in `publishStructuresToHods`. Async function.

Inputs: `tx`.

Direct database API call sites: **1** (`tx.curriculum.updateMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L47: `count !== 1` → `throw conflict(`${label(c)} was just changed by someone else — nothing was published.`);`
- L47: throws `conflict(`${label(c)} was just changed by someone else — nothing was published.`)`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L46: `tx.curriculum.updateMany({ where: { id: c.id, status: "SAVED" }, data: { status: "PENDING_HOD", passedToHodAt: new Date(), hodNote: null } })`
- L47: `conflict(`${label(c)} was just changed by someone else — nothing was published.`)`
- L47: `label(c)`

### anonymous@52:38

Source lines 52–52; nested in `publishStructuresToHods`. Synchronous function; may return a Promise.

Inputs: `n`, `x`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L52: `n + x.creditUnits`

### anonymous@53:48

Source lines 53–53; nested in `publishStructuresToHods`. Synchronous function; may return a Promise.

Inputs: `x`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L53: `x.level`

### anonymous@53:71

Source lines 53–53; nested in `publishStructuresToHods`. Synchronous function; may return a Promise.

Inputs: `a`, `b`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L53: `a - b`

### anonymous@53:92

Source lines 53–53; nested in `publishStructuresToHods`. Synchronous function; may return a Promise.

Inputs: `l`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L53: ``${l}L``

### anonymous@60:66

Source lines 60–60; nested in `publishStructuresToHods`. Synchronous function; may return a Promise.

Inputs: `x`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L60: `!x.assigned`

### anonymous@65:65

Source lines 65–65; nested in `publishStructuresToHods`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L65: ``${m.level} Level``

### submitCourseStructure

Source lines 76–79. Async function.

Inputs: `curriculumId: string`.

Source comment: Single-structure publish: same path as bulk; a skip is an error for the caller.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L78: `r.skipped.length` → `throw conflict(r.skipped[0].reason);`
- L78: throws `conflict(r.skipped[0].reason)`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L77: `publishStructuresToHods([curriculumId])`
- L78: `conflict(r.skipped[0].reason)`

## src/services/e-learning/courses/curriculum/save-course-selection.ts

[Open source](../../../../../src/services/e-learning/courses/curriculum/save-course-selection.ts) · 159 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/lib/service-error`, `@/services/e-learning/shared/identity`, `@/generated/prisma-elearning`, `@/services/e-learning/dapu/curriculum/context`.

### saveCourseSelection

Source lines 17–158. Async function.

Inputs: `dapuUserId: string`, `ctx: StructureContext`, `sel: { ccmasCourseIds: string[]; electiveCourseIds: string[] }`.

Source comment: "Save Courses": stores the COMPLETE selection for one level of a structure, in one
transaction. It creates the structure the first time and updates the same one every
time after (never a duplicate), replacing that level's courses with exactly what was
selected. Nothing is sent to the HOD or to students. Only SAVED/RETURNED structures
can be changed; saving a RETURNED one makes it SAVED again, ready to re-publish.

Direct database API call sites: **5** (`elearningDb.cCMASProgrammeCourse.findMany`, `elearningDb.course.findMany`, `elearningDb.cCMASCourse.findFirst`, `elearningDb.hodProfile.findUnique`, `elearningDb.$transaction`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L27: `ccmasIds.length && !resolved.programme.ccmasProgrammeId` → `throw badRequest("Link this programme to a CCMAS programme first.");`
- L27: throws `badRequest("Link this programme to a CCMAS programme first.")`
- L34: `ccmasRows.length !== ccmasIds.length` → `throw badRequest("One or more selected courses aren't part of this programme's CCMAS list at this level.");`
- L34: throws `badRequest("One or more selected courses aren't part of this programme's CCMAS list at this level.")`
- L37: `electives.length !== electiveIds.length` → `throw badRequest("One or more selected elective courses don't exist.");`
- L37: throws `badRequest("One or more selected elective courses don't exist.")`
- L38: `electives.length` → `{ const asCcmas = await elearningDb.cCMASCourse.findFirst({ where: { code: { in: electives.map((e) => e.code) } }, select: { code: true } }); if (asCcmas) throw badRequest(`${asCcmas.code} is a CCMAS course — select it from the CCMAS list, not as an elective.`); }`
- L40: `asCcmas` → `throw badRequest(`${asCcmas.code} is a CCMAS course — select it from the CCMAS list, not as an elective.`);`
- L40: throws `badRequest(`${asCcmas.code} is a CCMAS course — select it from the CCMAS list, not as an elective.`)`
- L42: `ccmasRows.length + electives.length === 0` → `{ const any = await currentCurriculum(resolved.programme.id, resolved.session.id, resolved.semester.id); if (!any) throw badRequest("Select at least one course before saving."); }`
- L44: `!any` → `throw badRequest("Select at least one course before saving.");`
- L44: throws `badRequest("Select at least one course before saving.")`
- L50: `before?.status === "PUBLISHED" && !hodForReopen` → `throw badRequest("This programme's department has no HOD to re-approve the change.");`
- L50: throws `badRequest("This programme's department has no HOD to re-approve the change.")`
- L142: `result.reopened && hodForReopen` → `{ const label = `${resolved.programme.name} — ${resolved.session.name} ${resolved.semester.name}`; await notifyUsers([hodForReopen.userId], { type: "CURRICULUM_REVIEW", title: "Published course structure changed — re-approval needed", message: `DAPU changed the published ${ctx.level} Level course structure for ${label}. Please review and re-approve it. Affected students' registrations were cleared`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L22: `resolveContext(ctx)`
- L27: `badRequest("Link this programme to a CCMAS programme first.")`
- L29: `elearningDb.cCMASProgrammeCourse.findMany({ where: { id: { in: ccmasIds }, programmeId: resolved.programme.ccmasProgrammeId!, level: ctx.level }, include: { course: { select: { code: true } } }, })`
- L34: `badRequest("One or more selected courses aren't part of this programme's CCMAS list at this level.")`
- L36: `elearningDb.course.findMany({ where: { id: { in: electiveIds }, isActive: true } })`
- L37: `badRequest("One or more selected elective courses don't exist.")`
- L39: `elearningDb.cCMASCourse.findFirst({ where: { code: { in: electives.map((e) => e.code) } }, select: { code: true } })`
- L39: `electives.map((e) => e.code)`
- L40: `badRequest(`${asCcmas.code} is a CCMAS course — select it from the CCMAS list, not as an elective.`)`
- L43: `currentCurriculum(resolved.programme.id, resolved.session.id, resolved.semester.id)`
- L44: `badRequest("Select at least one course before saving.")`
- L48: `currentCurriculum(resolved.programme.id, resolved.session.id, resolved.semester.id)`
- L49: `elearningDb.hodProfile.findUnique({ where: { departmentId: resolved.programme.departmentId } })`
- L50: `badRequest("This programme's department has no HOD to re-approve the change.")`
- L52: `elearningDb.$transaction(async (tx) => { const existing = await currentCurriculum(resolved.programme.id, resolved.session.id, resolved.semester.id, tx); if (existing && !EDITABLE.includes(existing.status)) { throw conflict(`This course structure is ${existing.status.replaceAll("_", " ").toLowerCase()} and can't be changed.`); } const now = new Date(); let created = false; const curriculum = existi`
- L144: `notifyUsers([hodForReopen.userId], { type: "CURRICULUM_REVIEW", title: "Published course structure changed — re-approval needed", message: `DAPU changed the published ${ctx.level} Level course structure for ${label}. Please review and re-approve it. Affected students' registrations were cleared.`, link: `/e-learning/hod/curriculum/${result.curriculumId}`, })`
- L150: `notifyUsers(result.clearedStudentUserIds, { type: "REGISTRATION_CLEARED", title: "Your course registration was cleared", message: `The ${ctx.level} Level course structure for ${resolved.session.name} ${resolved.semester.name} was changed, so your registration was cleared. Once the HOD re-approves it, please register your courses again.`, link: "/e-learning/student/course-control/registration", })`

Returns:

- L157: `result`

### anonymous@39:98

Source lines 39–39; nested in `saveCourseSelection`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L39: `e.code`

### anonymous@52:49

Source lines 52–139; nested in `saveCourseSelection`. Async function.

Inputs: `tx`.

Direct database API call sites: **16** (`tx.curriculum.create`, `tx.curriculum.findFirst`, `tx.course.findMany`, `tx.course.create`, `tx.curriculumCourse.findMany`, `tx.courseOffering.findMany`, `tx.courseOffering.deleteMany`, `tx.curriculumCourse.deleteMany`, `tx.curriculumCourse.create`, `tx.curriculumCourse.update`, `tx.curriculumCourse.count`, `tx.curriculum.update`, `tx.curriculum.update`, `tx.studentProfile.findMany`, `tx.courseRegistration.findMany`, `tx.courseRegistration.deleteMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L54: `existing && !EDITABLE.includes(existing.status)` → `{ throw conflict(`This course structure is ${existing.status.replaceAll("_", " ").toLowerCase()} and can't be changed.`); }`
- L55: throws `conflict(`This course structure is ${existing.status.replaceAll("_", " ").toLowerCase()} and can't be changed.`)`
- L77: `!course` → `course = await tx.course.create({ data: { code: row.course.code, title: row.titleAsListed, creditUnits: row.creditUnits, description: row.description } });`
- L86: `elsewhere.has(id)` → `throw conflict(`A selected course is already in this structure at ${elsewhere.get(id)} Level.`);`
- L86: throws `conflict(`A selected course is already in this structure at ${elsewhere.get(id)} Level.`)`
- L94: `reopening && !changed` → `return { curriculumId: curriculum.id, created: false, saved: desired.size, reopened: false as const, clearedRegistrations: 0, clearedStudentUserIds: [] as string[] };`
- L96: `remove.length` → `{ // A removed course's offering goes with it — unless lecturers have already shared materials there, // which are never destroyed silently. const offerings = await tx.courseOffering.findMany({ where: { curriculumCourseId: { in: remove.map((c) => c.id) } }, include: { _count: { select: { materials: true } }, curriculumCourse: { include: { course: { select: { code: true } } } } }, }); const withMat`
- L104: `withMaterials.length` → `throw conflict(`${withMaterials.map((o) => o.curriculumCourse.course.code).join(", ")} already ${withMaterials.length === 1 ? "has" : "have"} course materials, so ${withMaterials.length === 1 ? "it" : "they"} can't be removed from the structure.`);`
- L104: throws `conflict(`${withMaterials.map((o) => o.curriculumCourse.course.code).join(", ")} already ${withMaterials.length === 1 ? "has" : "have"} course materials, so ${withMaterials.length === 1 ? "it" : "they"} can't be removed from the structure.`)`
- L105: `offerings.length` → `await tx.courseOffering.deleteMany({ where: { id: { in: offerings.map((o) => o.id) } } });`
- L110: `!cur` → `{ await tx.curriculumCourse.create({ data: { curriculumId: curriculum.id, level: ctx.level, createdByUserId: dapuUserId, ...d } }); }`
- L112: `cur.creditUnits !== d.creditUnits || cur.courseType !== d.courseType || cur.source !== d.source` → `{ await tx.curriculumCourse.update({ where: { id: cur.id }, data: { creditUnits: d.creditUnits, courseType: d.courseType, source: d.source, ccmasProgrammeCourseId: d.ccmasProgrammeCourseId } }); }`
- L116: `(await tx.curriculumCourse.count({ where: { curriculumId: curriculum.id } })) === 0` → `throw badRequest("A saved course structure needs at least one course.");`
- L116: throws `badRequest("A saved course structure needs at least one course.")`
- L117: `!reopening` → `{ await tx.curriculum.update({ where: { id: curriculum.id }, data: { status: "SAVED", savedAt: now } }); return { curriculumId: curriculum.id, created, saved: desired.size, reopened: false as const, clearedRegistrations: 0, clearedStudentUserIds: [] as string[] }; }`
- L137: `regs.length` → `await tx.courseRegistration.deleteMany({ where: { id: { in: regs.map((r) => r.id) } } });`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L53: `currentCurriculum(resolved.programme.id, resolved.session.id, resolved.semester.id, tx)`
- L54: `EDITABLE.includes(existing.status)`
- L55: `conflict(`This course structure is ${existing.status.replaceAll("_", " ").toLowerCase()} and can't be changed.`)`
- L55: `existing.status.replaceAll("_", " ").toLowerCase()`
- L55: `existing.status.replaceAll("_", " ")`
- L62: `tx.curriculum.create({ data: { programmeId: resolved.programme.id, academicSessionId: resolved.session.id, semesterId: resolved.semester.id, version: ((await tx.curriculum.findFirst({ where: { programmeId: resolved.programme.id, academicSessionId: resolved.session.id, semesterId: resolved.semester.id }, orderBy: { version: "desc" } }))?.version ?? 0) + 1, name: `${resolved.programme.name} — ${reso`
- L65: `tx.curriculum.findFirst({ where: { programmeId: resolved.programme.id, academicSessionId: resolved.session.id, semesterId: resolved.semester.id }, orderBy: { version: "desc" } })`
- L72: `ccmasRows.map((r) => r.course.code)`
- L73: `(await tx.course.findMany({ where: { code: { in: codes } } })).map((c) => [c.code, c])`
- L73: `tx.course.findMany({ where: { code: { in: codes } } })`
- L76: `have.get(row.course.code)`
- L77: `tx.course.create({ data: { code: row.course.code, title: row.titleAsListed, creditUnits: row.creditUnits, description: row.description } })`
- L78: `desired.set(course.id, { courseId: course.id, creditUnits: row.creditUnits, courseType: courseTypeFromLetter(row.statusLetter), source: "CCMAS", ccmasProgrammeCourseId: row.id })`
- L78: `courseTypeFromLetter(row.statusLetter)`
- L80: `desired.set(e.id, { courseId: e.id, creditUnits: e.creditUnits, courseType: "ELECTIVE", source: "UNIVERSITY", ccmasProgrammeCourseId: null })`
- L82: `tx.curriculumCourse.findMany({ where: { curriculumId: curriculum.id } })`
- L83: `all.filter((c) => c.level === ctx.level)`
- L84: `all.filter((c) => c.level !== ctx.level).map((c) => [c.courseId, c.level])`
- L84: `all.filter((c) => c.level !== ctx.level)`
- L85: `desired.keys()`
- L86: `elsewhere.has(id)`
- L86: `conflict(`A selected course is already in this structure at ${elsewhere.get(id)} Level.`)`
- L86: `elsewhere.get(id)`
- L88: `atLevel.filter((c) => !desired.has(c.courseId))`
- L89: `atLevel.map((c) => [c.courseId, c])`
- L93: `[...desired.values()].some((d) => { const c = byCourse.get(d.courseId); return !c \|\| c.creditUnits !== d.creditUnits \|\| c.courseType !== d.courseType \|\| c.source !== d.source; })`
- L93: `desired.values()`
- L99: `tx.courseOffering.findMany({ where: { curriculumCourseId: { in: remove.map((c) => c.id) } }, include: { _count: { select: { materials: true } }, curriculumCourse: { include: { course: { select: { code: true } } } } }, })`
- L100: `remove.map((c) => c.id)`
- L103: `offerings.filter((o) => o._count.materials > 0)`
- L104: `conflict(`${withMaterials.map((o) => o.curriculumCourse.course.code).join(", ")} already ${withMaterials.length === 1 ? "has" : "have"} course materials, so ${withMaterials.length === 1 ? "it" : "they"} can't be removed from the structure.`)`
- L104: `withMaterials.map((o) => o.curriculumCourse.course.code).join(", ")`
- L104: `withMaterials.map((o) => o.curriculumCourse.course.code)`
- L105: `tx.courseOffering.deleteMany({ where: { id: { in: offerings.map((o) => o.id) } } })`
- L105: `offerings.map((o) => o.id)`
- L106: `tx.curriculumCourse.deleteMany({ where: { id: { in: remove.map((c) => c.id) } } })`
- L106: `remove.map((c) => c.id)`
- L108: `desired.values()`
- L109: `byCourse.get(d.courseId)`
- L111: `tx.curriculumCourse.create({ data: { curriculumId: curriculum.id, level: ctx.level, createdByUserId: dapuUserId, ...d } })`
- L113: `tx.curriculumCourse.update({ where: { id: cur.id }, data: { creditUnits: d.creditUnits, courseType: d.courseType, source: d.source, ccmasProgrammeCourseId: d.ccmasProgrammeCourseId } })`
- L116: `tx.curriculumCourse.count({ where: { curriculumId: curriculum.id } })`
- L116: `badRequest("A saved course structure needs at least one course.")`
- L118: `tx.curriculum.update({ where: { id: curriculum.id }, data: { status: "SAVED", savedAt: now } })`
- L125: `tx.curriculum.update({ where: { id: curriculum.id }, data: { status: "PENDING_HOD", savedAt: now, passedToHodAt: now, approvedByUserId: null, approvedAt: null, publishedAt: null, hodNote: "Revised by DAPU after publication — please re-approve. Affected students' registrations were cleared.", }, })`
- L132: `tx.studentProfile.findMany({ where: { programmeId: resolved.programme.id, level: ctx.level }, select: { userId: true } })`
- L133: `tx.courseRegistration.findMany({ where: { studentUserId: { in: students.map((x) => x.userId) }, academicSessionId: resolved.session.id, semesterId: resolved.semester.id }, select: { id: true, studentUserId: true }, })`
- L134: `students.map((x) => x.userId)`
- L137: `tx.courseRegistration.deleteMany({ where: { id: { in: regs.map((r) => r.id) } } })`
- L137: `regs.map((r) => r.id)`
- L138: `regs.map((r) => r.studentUserId)`

Returns:

- L94: `{ curriculumId: curriculum.id, created: false, saved: desired.size, reopened: false as const, clearedRegistrations: 0, clearedStudentUserIds: [] as string[] }`
- L119: `{ curriculumId: curriculum.id, created, saved: desired.size, reopened: false as const, clearedRegistrations: 0, clearedStudentUserIds: [] as string[] }`
- L138: `{ curriculumId: curriculum.id, created, saved: desired.size, reopened: true as const, clearedRegistrations: regs.length, clearedStudentUserIds: regs.map((r) => r.studentUserId) }`

### anonymous@72:33

Source lines 72–72; nested in `anonymous@52:49`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L72: `r.course.code`

### anonymous@73:93

Source lines 73–73; nested in `anonymous@52:49`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L73: `[c.code, c]`

### anonymous@83:32

Source lines 83–83; nested in `anonymous@52:49`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L83: `c.level === ctx.level`

### anonymous@84:42

Source lines 84–84; nested in `anonymous@52:49`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L84: `c.level !== ctx.level`

### anonymous@84:76

Source lines 84–84; nested in `anonymous@52:49`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L84: `[c.courseId, c.level]`

### anonymous@88:35

Source lines 88–88; nested in `anonymous@52:49`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L88: `desired.has(c.courseId)`

Returns:

- L88: `!desired.has(c.courseId)`

### anonymous@89:42

Source lines 89–89; nested in `anonymous@52:49`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L89: `[c.courseId, c]`

### anonymous@93:69

Source lines 93–93; nested in `anonymous@52:49`. Synchronous function; may return a Promise.

Inputs: `d`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L93: `byCourse.get(d.courseId)`

Returns:

- L93: `!c \|\| c.creditUnits !== d.creditUnits \|\| c.courseType !== d.courseType \|\| c.source !== d.source`

### anonymous@100:55

Source lines 100–100; nested in `anonymous@52:49`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L100: `c.id`

### anonymous@103:46

Source lines 103–103; nested in `anonymous@52:49`. Synchronous function; may return a Promise.

Inputs: `o`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L103: `o._count.materials > 0`

### anonymous@104:69

Source lines 104–104; nested in `anonymous@52:49`. Synchronous function; may return a Promise.

Inputs: `o`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L104: `o.curriculumCourse.course.code`

### anonymous@105:99

Source lines 105–105; nested in `anonymous@52:49`. Synchronous function; may return a Promise.

Inputs: `o`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L105: `o.id`

### anonymous@106:76

Source lines 106–106; nested in `anonymous@52:49`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L106: `c.id`

### anonymous@134:50

Source lines 134–134; nested in `anonymous@52:49`. Synchronous function; may return a Promise.

Inputs: `x`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L134: `x.userId`

### anonymous@137:91

Source lines 137–137; nested in `anonymous@52:49`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L137: `r.id`

### anonymous@138:165

Source lines 138–138; nested in `anonymous@52:49`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L138: `r.studentUserId`

## src/services/e-learning/courses/offerings.service.ts

[Open source](../../../../../src/services/e-learning/courses/offerings.service.ts) · 57 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/lib/service-error`, `@/generated/prisma-elearning`.

### createCourseOffering

Source lines 10–35. Async function.

Inputs: `p: { curriculumCourseId: string; lecturers: { facultyUserId: string; role: OfferingLecturerRole }[]; days: DayOfWeek[]; }`.

Direct database API call sites: **4** (`elearningDb.curriculumCourse.findUnique`, `elearningDb.courseOffering.findUnique`, `elearningDb.facultyProfile.findMany`, `elearningDb.courseOffering.create`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L16: `!cc` → `throw notFound("Curriculum course not found.");`
- L16: throws `notFound("Curriculum course not found.")`
- L17: `cc.curriculum.status !== "APPROVED" && cc.curriculum.status !== "PUBLISHED"` → `{ throw conflict("Offerings can only be created once the curriculum is HOD-approved."); }`
- L18: throws `conflict("Offerings can only be created once the curriculum is HOD-approved.")`
- L20: `await elearningDb.courseOffering.findUnique({ where: { curriculumCourseId: cc.id } })` → `throw conflict("This course already has an offering.");`
- L20: throws `conflict("This course already has an offering.")`
- L23: `new Set(ids).size !== ids.length` → `throw badRequest("A lecturer can only be listed once.");`
- L23: throws `badRequest("A lecturer can only be listed once.")`
- L24: `p.lecturers.filter((l) => l.role === "COORDINATOR").length !== 1` → `throw badRequest("Exactly one coordinator is required.");`
- L24: throws `badRequest("Exactly one coordinator is required.")`
- L26: `profiles.length !== ids.length` → `throw badRequest("Every lecturer must have a faculty profile.");`
- L26: throws `badRequest("Every lecturer must have a faculty profile.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L15: `elearningDb.curriculumCourse.findUnique({ where: { id: p.curriculumCourseId }, include: { curriculum: true } })`
- L16: `notFound("Curriculum course not found.")`
- L18: `conflict("Offerings can only be created once the curriculum is HOD-approved.")`
- L20: `elearningDb.courseOffering.findUnique({ where: { curriculumCourseId: cc.id } })`
- L20: `conflict("This course already has an offering.")`
- L22: `p.lecturers.map((l) => l.facultyUserId)`
- L23: `badRequest("A lecturer can only be listed once.")`
- L24: `p.lecturers.filter((l) => l.role === "COORDINATOR")`
- L24: `badRequest("Exactly one coordinator is required.")`
- L25: `elearningDb.facultyProfile.findMany({ where: { userId: { in: ids } }, select: { userId: true } })`
- L26: `badRequest("Every lecturer must have a faculty profile.")`
- L28: `elearningDb.courseOffering.create({ data: { curriculumCourseId: cc.id, lecturers: { create: p.lecturers }, days: { create: [...new Set(p.days)].map((dayOfWeek) => ({ dayOfWeek })) }, }, })`
- L32: `[...new Set(p.days)].map((dayOfWeek) => ({ dayOfWeek }))`

Returns:

- L28: `elearningDb.courseOffering.create({ data: { curriculumCourseId: cc.id, lecturers: { create: p.lecturers }, days: { create: [...new Set(p.days)].map((dayOfWeek) => ({ dayOfWeek })) }, }, })`

### anonymous@22:31

Source lines 22–22; nested in `createCourseOffering`. Synchronous function; may return a Promise.

Inputs: `l`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L22: `l.facultyUserId`

### anonymous@24:26

Source lines 24–24; nested in `createCourseOffering`. Synchronous function; may return a Promise.

Inputs: `l`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L24: `l.role === "COORDINATOR"`

### anonymous@32:48

Source lines 32–32; nested in `createCourseOffering`. Synchronous function; may return a Promise.

Inputs: `dayOfWeek`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L32: `({ dayOfWeek })`

### listMyOfferings

Source lines 38–48. Async function.

Inputs: `facultyUserId: string`.

Source comment: Lecturers only ever reach offerings they are assigned to (spec §31).

Direct database API call sites: **1** (`elearningDb.courseOffering.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L39: `elearningDb.courseOffering.findMany({ where: { lecturers: { some: { facultyUserId } } }, include: { lecturers: { where: { facultyUserId }, select: { role: true } }, days: true, curriculumCourse: { include: { course: true, curriculum: { include: { academicSession: true, semester: true, programme: true } } } }, }, orderBy: { createdAt: "desc" }, })`

Returns:

- L39: `elearningDb.courseOffering.findMany({ where: { lecturers: { some: { facultyUserId } } }, include: { lecturers: { where: { facultyUserId }, select: { role: true } }, days: true, curriculumCourse: { include: { course: true, curriculum: { include: { academicSession: true, semester: true, programme: true } } } }, }, orderBy: { createdAt: "desc" }, })`

### requireOfferingAccess

Source lines 50–56. Async function.

Inputs: `facultyUserId: string`, `courseOfferingId: string`.

Direct database API call sites: **1** (`elearningDb.courseOfferingLecturer.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L54: `!link` → `throw forbidden("You're not assigned to this course offering.");`
- L54: throws `forbidden("You're not assigned to this course offering.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L51: `elearningDb.courseOfferingLecturer.findUnique({ where: { courseOfferingId_facultyUserId: { courseOfferingId, facultyUserId } }, })`
- L54: `forbidden("You're not assigned to this course offering.")`

Returns:

- L55: `link`

## src/services/e-learning/academic-structure/timeframes.service.ts

[Open source](../../../../../src/services/e-learning/academic-structure/timeframes.service.ts) · 40 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/lib/service-error`, `@/generated/prisma-elearning`.

### listTimeFrames

Source lines 14–20. Async function.

Inputs: `academicSessionId: string`.

Direct database API call sites: **1** (`elearningDb.academicTimeFrame.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L15: `elearningDb.academicTimeFrame.findMany({ where: { academicSessionId }, include: { semester: true }, orderBy: { type: "asc" }, })`

Returns:

- L15: `elearningDb.academicTimeFrame.findMany({ where: { academicSessionId }, include: { semester: true }, orderBy: { type: "asc" }, })`

### upsertTimeFrame

Source lines 22–39. Async function.

Inputs: `type: TimeFrameType`, `academicSessionId: string`, `semesterId: string`, `startDate: Date`, `endDate: Date`.

Direct database API call sites: **2** (`elearningDb.semester.findUnique`, `elearningDb.academicTimeFrame.upsert`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L29: `endDate <= startDate` → `throw badRequest("The end must be after the start.");`
- L29: throws `badRequest("The end must be after the start.")`
- L32: `!sem || sem.academicSessionId !== academicSessionId` → `throw badRequest("That semester doesn't belong to the selected session.");`
- L32: throws `badRequest("That semester doesn't belong to the selected session.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L29: `badRequest("The end must be after the start.")`
- L31: `elearningDb.semester.findUnique({ where: { id: semesterId }, select: { academicSessionId: true } })`
- L32: `badRequest("That semester doesn't belong to the selected session.")`
- L34: `elearningDb.academicTimeFrame.upsert({ where: { type_academicSessionId_semesterId: { type, academicSessionId, semesterId } }, update: { startDate, endDate }, create: { type, academicSessionId, semesterId, startDate, endDate }, })`

Returns:

- L34: `elearningDb.academicTimeFrame.upsert({ where: { type_academicSessionId_semesterId: { type, academicSessionId, semesterId } }, update: { startDate, endDate }, create: { type, academicSessionId, semesterId, startDate, endDate }, })`

## src/services/e-learning/academic-structure/timetable.service.ts

[Open source](../../../../../src/services/e-learning/academic-structure/timetable.service.ts) · 47 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/lib/service-error`, `@/generated/prisma-elearning`.

### listPendingTimetableEntries

Source lines 15–21. Async function.

Inputs: `academicSessionId: string`, `semesterId: string`.

Direct database API call sites: **1** (`elearningDb.timetableEntry.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L16: `elearningDb.timetableEntry.findMany({ where: { academicSessionId, semesterId, isApproved: false }, include: { course: { include: { department: true } } }, orderBy: { dayOfWeek: "asc" }, })`

Returns:

- L16: `elearningDb.timetableEntry.findMany({ where: { academicSessionId, semesterId, isApproved: false }, include: { course: { include: { department: true } } }, orderBy: { dayOfWeek: "asc" }, })`

### listApprovedTimetableEntries

Source lines 23–29. Async function.

Inputs: `academicSessionId: string`, `semesterId: string`.

Direct database API call sites: **1** (`elearningDb.timetableEntry.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L24: `elearningDb.timetableEntry.findMany({ where: { academicSessionId, semesterId, isApproved: true }, include: { course: { include: { department: true } } }, orderBy: { dayOfWeek: "asc" }, })`

Returns:

- L24: `elearningDb.timetableEntry.findMany({ where: { academicSessionId, semesterId, isApproved: true }, include: { course: { include: { department: true } } }, orderBy: { dayOfWeek: "asc" }, })`

### createTimetableEntry

Source lines 31–42. Async function.

Inputs: `params: { courseId: string; academicSessionId: string; semesterId: string; dayOfWeek: DayOfWeek; startTime: string; endTime: string; venue: string; }`.

Direct database API call sites: **1** (`elearningDb.timetableEntry.create`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L40: `!params.venue.trim()` → `throw badRequest("Venue is required.");`
- L40: throws `badRequest("Venue is required.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L40: `params.venue.trim()`
- L40: `badRequest("Venue is required.")`
- L41: `elearningDb.timetableEntry.create({ data: params })`

Returns:

- L41: `elearningDb.timetableEntry.create({ data: params })`

### approveTimetableEntry

Source lines 44–46. Async function.

Inputs: `entryId: string`.

Direct database API call sites: **1** (`elearningDb.timetableEntry.update`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L45: `elearningDb.timetableEntry.update({ where: { id: entryId }, data: { isApproved: true } })`

Returns:

- L45: `elearningDb.timetableEntry.update({ where: { id: entryId }, data: { isApproved: true } })`

