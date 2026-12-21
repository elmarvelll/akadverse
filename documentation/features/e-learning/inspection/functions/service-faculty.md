> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../../../README.md) and dated audit evidence for current paths and verification.

# E Learning service faculty function reference

[Inspection guide](../README.md) · [Source inventory](../source-inventory.md)

Generated from TypeScript syntax. Entries include private helpers, components, event handlers, effects, and anonymous callbacks. Calls and guards are lexical source order, **not an execution trace**. Each function owns its immediate body; nested callbacks have separate entries. A database call site is not an SQL count. Imported helpers can add work. Full source links provide uncropped expressions.

## src/services/e-learning/courses/assigned-courses.service.ts

[Open source](../../../../../src/services/e-learning/courses/assigned-courses.service.ts) · 33 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/lib/service-error`, `@/services/e-learning/shared/academic-calendar`.

### inSemester

Source lines 13–13. Synchronous function; may return a Promise.

Inputs: `sessionId: string`, `semesterId: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L13: `({ curriculumCourse: { curriculum: { academicSessionId: sessionId, semesterId } } })`

### getAssignedCourses

Source lines 15–22. Async function.

Inputs: `facultyUserId: string`, `academicContext: CurrentAcademicContext | null`.

Direct database API call sites: **1** (`elearningDb.courseOfferingLecturer.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L16: `!academicContext?.session || !academicContext.semester` → `return [];`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L17: `elearningDb.courseOfferingLecturer.findMany({ where: { facultyUserId, courseOffering: inSemester(academicContext.session.id, academicContext.semester.id) }, include: { courseOffering: { include: { curriculumCourse: { include: { course: { include: { department: true } } } } } } }, })`
- L18: `inSemester(academicContext.session.id, academicContext.semester.id)`
- L21: `rows.map((r) => r.courseOffering.curriculumCourse.course)`

Returns:

- L16: `[]`
- L21: `rows.map((r) => r.courseOffering.curriculumCourse.course)`

### anonymous@21:19

Source lines 21–21; nested in `getAssignedCourses`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L21: `r.courseOffering.curriculumCourse.course`

### assertAssignedToCourse

Source lines 26–32. Async function.

Inputs: `facultyUserId: string`, `courseId: string`, `academicSessionId: string`, `semesterId: string`.

Source comment: Throws unless `facultyUserId` is actually assigned (as lecturer or coordinator) to an offering of `courseId`
in the given session/semester.

Direct database API call sites: **1** (`elearningDb.courseOfferingLecturer.findFirst`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L31: `!row` → `throw forbidden("You're not assigned to teach this course this semester.");`
- L31: throws `forbidden("You're not assigned to teach this course this semester.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L27: `elearningDb.courseOfferingLecturer.findFirst({ where: { facultyUserId, courseOffering: { curriculumCourse: { courseId, curriculum: { academicSessionId, semesterId } } } }, select: { id: true }, })`
- L31: `forbidden("You're not assigned to teach this course this semester.")`

## src/services/e-learning/learning-materials/delete-material.ts

[Open source](../../../../../src/services/e-learning/learning-materials/delete-material.ts) · 22 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/lib/service-error`, `@/lib/storage/supabase-storage`, `@/services/e-learning/shared/course-materials/offering-access`, `@/services/e-learning/ai-ingest/ingest-material`.

### deleteMaterial

Source lines 12–21. Async function.

Inputs: `facultyUserId: string`, `materialId: string`.

Direct database API call sites: **3** (`elearningDb.courseMaterial.findUnique`, `elearningDb.courseMaterial.deleteMany`, `elearningDb.aiIngestTask.findUnique`). Recognized external service call sites: **1**. These are syntactic counts, not runtime totals.

Branches and failures:

- L14: `!m` → `throw notFound("That material doesn't exist.");`
- L14: throws `notFound("That material doesn't exist.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L13: `elearningDb.courseMaterial.findUnique({ where: { id: materialId } })`
- L14: `notFound("That material doesn't exist.")`
- L15: `requireLecturer(facultyUserId, m.courseOfferingId)`
- L16: `removeObject(m.storageBucket, m.storagePath)`
- L17: `removeMaterialFromAi(m)`
- L18: `elearningDb.courseMaterial.deleteMany({ where: { id: m.id } })`
- L19: `elearningDb.aiIngestTask.findUnique({ where: { documentId: m.id } })`

Returns:

- L20: `{ cleanupPending: cleanup?.operation === "DELETE" && cleanup.state !== "DONE" }`

## src/services/e-learning/learning-materials/list-materials.ts

[Open source](../../../../../src/services/e-learning/learning-materials/list-materials.ts) · 10 lines · server or shared module

Dependencies: `@/lib/database/elearning`.

### listMaterials

Source lines 7–9. Async function.

Inputs: `courseOfferingId: string`.

Direct database API call sites: **1** (`elearningDb.courseMaterial.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L8: `elearningDb.courseMaterial.findMany({ where: { courseOfferingId }, orderBy: [{ startWeek: "asc" }, { createdAt: "asc" }] })`

Returns:

- L8: `elearningDb.courseMaterial.findMany({ where: { courseOfferingId }, orderBy: [{ startWeek: "asc" }, { createdAt: "asc" }] })`

## src/services/e-learning/learning-materials/upload-material.ts

[Open source](../../../../../src/services/e-learning/learning-materials/upload-material.ts) · 104 lines · server or shared module

Dependencies: `@/services/e-learning/ai-ingest/policy`, `node:crypto`, `@/lib/database/elearning`, `@/lib/service-error`, `@/lib/course-materials/config`, `@/lib/storage/supabase-storage`, `@/services/e-learning/shared/course-materials/offering-access`.

### validate

Source lines 31–43. Synchronous function; may return a Promise.

Inputs: `meta: UploadMeta`, `totalWeeks: number`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L32: `!(MATERIAL_TYPES as readonly string[]).includes(meta.type)` → `throw badRequest("Choose a material type: Notes, Assignment or Quiz.");`
- L32: throws `badRequest("Choose a material type: Notes, Assignment or Quiz.")`
- L34: `!title` → `throw badRequest("Give the material a title.");`
- L34: throws `badRequest("Give the material a title.")`
- L35: `title.length > 200` → `throw badRequest("The title is too long (200 characters at most).");`
- L35: throws `badRequest("The title is too long (200 characters at most).")`
- L36: `(meta.description ?? "").length > 2000` → `throw badRequest("The description is too long (2000 characters at most).");`
- L36: throws `badRequest("The description is too long (2000 characters at most).")`
- L37: `!Number.isInteger(meta.startWeek) || !Number.isInteger(meta.endWeek)` → `throw badRequest("Choose valid weeks.");`
- L37: throws `badRequest("Choose valid weeks.")`
- L38: `meta.startWeek < 1 || meta.endWeek > totalWeeks` → `throw badRequest(`Weeks must be between 1 and ${totalWeeks} for this semester.`);`
- L38: throws `badRequest(`Weeks must be between 1 and ${totalWeeks} for this semester.`)`
- L39: `meta.endWeek < meta.startWeek` → `throw badRequest("The last week can't be before the first week.");`
- L39: throws `badRequest("The last week can't be before the first week.")`
- L41: `fileError` → `throw badRequest(fileError);`
- L41: throws `badRequest(fileError)`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L32: `(MATERIAL_TYPES as readonly string[]).includes(meta.type)`
- L32: `badRequest("Choose a material type: Notes, Assignment or Quiz.")`
- L33: `meta.title.trim()`
- L34: `badRequest("Give the material a title.")`
- L35: `badRequest("The title is too long (200 characters at most).")`
- L36: `badRequest("The description is too long (2000 characters at most).")`
- L37: `Number.isInteger(meta.startWeek)`
- L37: `Number.isInteger(meta.endWeek)`
- L37: `badRequest("Choose valid weeks.")`
- L38: `badRequest(`Weeks must be between 1 and ${totalWeeks} for this semester.`)`
- L39: `badRequest("The last week can't be before the first week.")`
- L40: `checkFileMeta(meta.fileName, meta.size, meta.mimeType)`
- L41: `badRequest(fileError)`

Returns:

- L42: `title`

### requestUpload

Source lines 45–54. Async function.

Inputs: `facultyUserId: string`, `meta: UploadMeta`.

Direct database API call sites: **0**. Recognized external service call sites: **1**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L46: `requireLecturer(facultyUserId, meta.courseOfferingId)`
- L47: `loadOffering(meta.courseOfferingId)`
- L49: `validate(meta, weeksInSemester(curriculum.semester.startDate, curriculum.semester.endDate))`
- L49: `weeksInSemester(curriculum.semester.startDate, curriculum.semester.endDate)`
- L50: `slug(curriculum.academicSession.name)`
- L50: `slug(curriculum.semester.name)`
- L51: `randomUUID()`
- L51: `safeFileName(meta.fileName)`
- L52: `createSignedUploadUrl(BUCKET(), path)`
- L52: `BUCKET()`

Returns:

- L53: `{ uploadUrl, path, maxBytes: MAX_MATERIAL_BYTES }`

### confirmUpload

Source lines 56–102. Async function.

Inputs: `facultyUserId: string`, `meta: UploadMeta & { path: string }`.

Direct database API call sites: **1** (`elearningDb.courseMaterial.create`). Recognized external service call sites: **5**. These are syntactic counts, not runtime totals.

Branches and failures:

- L64: `!meta.path.startsWith(folder) || meta.path.includes("..")` → `throw forbidden("That file doesn't belong to this course.");`
- L64: throws `forbidden("That file doesn't belong to this course.")`
- L67: `actual === null` → `throw badRequest("The upload didn't arrive. Please try again.");`
- L67: throws `badRequest("The upload didn't arrive. Please try again.")`
- L68: `actual > MAX_MATERIAL_BYTES || actual <= 0` → `{ await removeObject(BUCKET(), meta.path).catch(() => {}); // never keep an oversize/empty object throw badRequest(`That file is too large. The maximum is ${MAX_MATERIAL_MB} MB per file.`); }`
- L70: throws `badRequest(`That file is too large. The maximum is ${MAX_MATERIAL_MB} MB per file.`)`
- L99: `(e as { code?: string }).code === "P2002"` → `throw conflict("That upload was already saved.");`
- L99: throws `conflict("That upload was already saved.")`
- L100: throws `e`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L57: `requireLecturer(facultyUserId, meta.courseOfferingId)`
- L58: `loadOffering(meta.courseOfferingId)`
- L60: `validate(meta, weeksInSemester(curriculum.semester.startDate, curriculum.semester.endDate))`
- L60: `weeksInSemester(curriculum.semester.startDate, curriculum.semester.endDate)`
- L63: `slug(curriculum.academicSession.name)`
- L63: `slug(curriculum.semester.name)`
- L64: `meta.path.startsWith(folder)`
- L64: `meta.path.includes("..")`
- L64: `forbidden("That file doesn't belong to this course.")`
- L66: `getObjectSize(BUCKET(), meta.path)`
- L66: `BUCKET()`
- L67: `badRequest("The upload didn't arrive. Please try again.")`
- L69: `removeObject(BUCKET(), meta.path).catch(() => {})`
- L69: `removeObject(BUCKET(), meta.path)`
- L69: `BUCKET()`
- L70: `badRequest(`That file is too large. The maximum is ${MAX_MATERIAL_MB} MB per file.`)`
- L73: `randomUUID()`
- L75: `elearningDb.courseMaterial.create({ data: { id: materialId, courseOfferingId: o.id, uploadedByFacultyUserId: facultyUserId, title, description: meta.description?.trim() \|\| null, type: meta.type as MaterialType, startWeek: meta.startWeek, endWeek: meta.endWeek, fileName: safeFileName(meta.fileName), mimeType: CANONICAL_MIME[extensionOf(meta.fileName)], fileSize: actual, storageBucket: BUCKET(), sto`
- L81: `meta.description?.trim()`
- L85: `safeFileName(meta.fileName)`
- L86: `extensionOf(meta.fileName)`
- L88: `BUCKET()`
- L91: `eligibility({ type: meta.type, mimeType: CANONICAL_MIME[extensionOf(meta.fileName)], fileSize: actual })`
- L91: `extensionOf(meta.fileName)`
- L98: `removeObject(BUCKET(), meta.path).catch(() => {})`
- L98: `removeObject(BUCKET(), meta.path)`
- L98: `BUCKET()`
- L99: `conflict("That upload was already saved.")`

Returns:

- L75: `await elearningDb.courseMaterial.create({ data: { id: materialId, courseOfferingId: o.id, uploadedByFacultyUserId: facultyUserId, title, description: meta.description?.trim() \|\| null, type: meta.type as MaterialType, startWeek: meta.startWeek, endWeek: meta.endWeek, fileName: safeFileName(meta.fileName), mimeType: CANONICAL_MIME[extensionOf(meta.fileName)], fileSize: actual, storageBucket: BUCKET(), storagePath: meta.path, // Nested create is atomic with the material; no network call can fail th`

### anonymous@69:51

Source lines 69–69; nested in `confirmUpload`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

### anonymous@98:51

Source lines 98–98; nested in `confirmUpload`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

## src/services/e-learning/courses/faculty-subjects.service.ts

[Open source](../../../../../src/services/e-learning/courses/faculty-subjects.service.ts) · 39 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/lib/service-error`, `@/services/e-learning/shared/academic-calendar`.

### getMySubjects

Source lines 10–31. Async function.

Inputs: `facultyUserId: string`, `ctx: CurrentAcademicContext | null`.

Direct database API call sites: **1** (`elearningDb.courseOfferingLecturer.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L11: `!ctx?.session || !ctx.semester` → `return [];`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L12: `elearningDb.courseOfferingLecturer.findMany({ where: { facultyUserId, courseOffering: { curriculumCourse: { curriculum: { academicSessionId: ctx.session.id, semesterId: ctx.semester.id } } } }, include: { courseOffering: { include: { _count: { select: { materials: true } }, curriculumCourse: { include: { course: true, curriculum: { include: { programme: true } } } } } } }, })`
- L16: `rows .map((r) => { const cc = r.courseOffering.curriculumCourse; return { offeringId: r.courseOffering.id, role: r.role, code: cc.course.code, title: cc.course.title, creditUnits: cc.creditUnits, level: cc.level, programmeName: cc.curriculum.programme.name, materialCount: r.courseOffering._count.materials, }; }) .sort((a, b) => a.code.localeCompare(b.code))`
- L16: `rows .map((r) => { const cc = r.courseOffering.curriculumCourse; return { offeringId: r.courseOffering.id, role: r.role, code: cc.course.code, title: cc.course.title, creditUnits: cc.creditUnits, level: cc.level, programmeName: cc.curriculum.programme.name, materialCount: r.courseOffering._count.materials, }; })`

Returns:

- L11: `[]`
- L16: `rows .map((r) => { const cc = r.courseOffering.curriculumCourse; return { offeringId: r.courseOffering.id, role: r.role, code: cc.course.code, title: cc.course.title, creditUnits: cc.creditUnits, level: cc.level, programmeName: cc.curriculum.programme.name, materialCount: r.courseOffering._count.materials, }; }) .sort((a, b) => a.code.localeCompare(b.code))`

### anonymous@17:10

Source lines 17–29; nested in `getMySubjects`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L19: `{ offeringId: r.courseOffering.id, role: r.role, code: cc.course.code, title: cc.course.title, creditUnits: cc.creditUnits, level: cc.level, programmeName: cc.curriculum.programme.name, materialCount: r.courseOffering._count.materials, }`

### anonymous@30:11

Source lines 30–30; nested in `getMySubjects`. Synchronous function; may return a Promise.

Inputs: `a`, `b`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L30: `a.code.localeCompare(b.code)`

Returns:

- L30: `a.code.localeCompare(b.code)`

### requireMySubject

Source lines 34–38. Async function.

Inputs: `facultyUserId: string`, `offeringId: string`.

Source comment: Throws unless this faculty member is assigned to the offering; returns their role.

Direct database API call sites: **1** (`elearningDb.courseOfferingLecturer.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L36: `!row` → `throw forbidden("You're not assigned to this course.");`
- L36: throws `forbidden("You're not assigned to this course.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L35: `elearningDb.courseOfferingLecturer.findUnique({ where: { courseOfferingId_facultyUserId: { courseOfferingId: offeringId, facultyUserId } } })`
- L36: `forbidden("You're not assigned to this course.")`

Returns:

- L37: `row.role`

## src/services/e-learning/grading/faculty-results.service.ts

[Open source](../../../../../src/services/e-learning/grading/faculty-results.service.ts) · 89 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/lib/service-error`, `@/services/e-learning/shared/grading`, `@/services/e-learning/faculty/students`, `@/services/e-learning/shared/timeframes`.

### ensureResultRows

Source lines 23–44. Async function.

Inputs: `courseId: string`, `academicSessionId: string`, `semesterId: string`, `enteredByUserId: string`.

Source comment: Ensures every currently-registered (APPROVED) student for this course has
a Result row to edit, creating empty DRAFT ones for anyone missing —
safe to call every time the entry page loads (upsert, not overwrite).

Direct database API call sites: **1** (`elearningDb.result.upsert`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L29: `getStudentsForCourse(courseId, academicSessionId, semesterId)`
- L31: `elearningDb.result.upsert({ where: { studentUserId_courseId_academicSessionId_semesterId: { studentUserId: student.userId, courseId, academicSessionId, semesterId, }, }, update: {}, create: { studentUserId: student.userId, courseId, academicSessionId, semesterId, enteredByUserId }, })`

### getResultsForCourse

Source lines 46–50. Async function.

Inputs: `courseId: string`, `academicSessionId: string`, `semesterId: string`.

Direct database API call sites: **1** (`elearningDb.result.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L47: `elearningDb.result.findMany({ where: { courseId, academicSessionId, semesterId }, })`

Returns:

- L47: `elearningDb.result.findMany({ where: { courseId, academicSessionId, semesterId }, })`

### updateResultScores

Source lines 52–78. Async function.

Inputs: `resultId: string`, `facultyUserId: string`, `input: { test1: number | null; test2: number | null; exam: number | null; fullCAOverride: number | null }`.

Direct database API call sites: **2** (`elearningDb.result.findUnique`, `elearningDb.result.update`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L58: `!result` → `throw badRequest("Result not found.");`
- L58: throws `badRequest("Result not found.")`
- L59: `result.status !== "DRAFT"` → `throw forbidden("Only a draft result can be edited.");`
- L59: throws `forbidden("Only a draft result can be edited.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L57: `elearningDb.result.findUnique({ where: { id: resultId } })`
- L58: `badRequest("Result not found.")`
- L59: `forbidden("Only a draft result can be edited.")`
- L61: `computeFullCA(input.test1, input.test2, input.fullCAOverride)`
- L62: `computeTotalScore(fullCA, input.exam)`
- L63: `gradeForScore(totalScore)`
- L65: `elearningDb.result.update({ where: { id: resultId }, data: { test1: input.test1, test2: input.test2, exam: input.exam, fullCA, totalScore, grade, gradePoint, enteredByUserId: facultyUserId, }, })`

Returns:

- L65: `elearningDb.result.update({ where: { id: resultId }, data: { test1: input.test1, test2: input.test2, exam: input.exam, fullCA, totalScore, grade, gradePoint, enteredByUserId: facultyUserId, }, })`

### submitCourseResults

Source lines 80–88. Async function.

Inputs: `courseId: string`, `academicSessionId: string`, `semesterId: string`.

Direct database API call sites: **1** (`elearningDb.result.updateMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L82: `!open` → `throw forbidden("Result upload isn't open right now.");`
- L82: throws `forbidden("Result upload isn't open right now.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L81: `isTimeFrameOpen("RESULT_UPLOAD", academicSessionId, semesterId)`
- L82: `forbidden("Result upload isn't open right now.")`
- L84: `elearningDb.result.updateMany({ where: { courseId, academicSessionId, semesterId, status: "DRAFT" }, data: { status: "SUBMITTED" }, })`

## src/services/e-learning/student-management/course-students.service.ts

[Open source](../../../../../src/services/e-learning/student-management/course-students.service.ts) · 46 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/services/e-learning/shared/identity`.

### getStudentsForCourse

Source lines 17–45. Async function.

Inputs: `courseId: string`, `academicSessionId: string`, `semesterId: string`.

Direct database API call sites: **2** (`elearningDb.courseRegistrationItem.findMany`, `elearningDb.studentProfile.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L31: `studentUserIds.length === 0` → `return [];`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L18: `elearningDb.courseRegistrationItem.findMany({ where: { courseId, courseRegistration: { academicSessionId, semesterId, status: "APPROVED", }, }, include: { courseRegistration: true }, })`
- L30: `items.map((item) => item.courseRegistration.studentUserId)`
- L33: `Promise.all([ elearningDb.studentProfile.findMany({ where: { userId: { in: studentUserIds } } }), resolveIdentities(studentUserIds), ])`
- L34: `elearningDb.studentProfile.findMany({ where: { userId: { in: studentUserIds } } })`
- L35: `resolveIdentities(studentUserIds)`
- L37: `profiles.map((p) => [p.userId, p])`
- L39: `studentUserIds.map((userId) => ({ userId, name: fullName(identities.get(userId)), matricNumber: profileByUserId.get(userId)?.matricNumber ?? null, level: profileByUserId.get(userId)?.level ?? 0, }))`

Returns:

- L31: `[]`
- L39: `studentUserIds.map((userId) => ({ userId, name: fullName(identities.get(userId)), matricNumber: profileByUserId.get(userId)?.matricNumber ?? null, level: profileByUserId.get(userId)?.level ?? 0, }))`

### anonymous@30:36

Source lines 30–30; nested in `getStudentsForCourse`. Synchronous function; may return a Promise.

Inputs: `item`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L30: `item.courseRegistration.studentUserId`

### anonymous@37:48

Source lines 37–37; nested in `getStudentsForCourse`. Synchronous function; may return a Promise.

Inputs: `p`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L37: `[p.userId, p]`

### anonymous@39:29

Source lines 39–44; nested in `getStudentsForCourse`. Synchronous function; may return a Promise.

Inputs: `userId`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L41: `fullName(identities.get(userId))`
- L41: `identities.get(userId)`
- L42: `profileByUserId.get(userId)`
- L43: `profileByUserId.get(userId)`

Returns:

- L39: `({ userId, name: fullName(identities.get(userId)), matricNumber: profileByUserId.get(userId)?.matricNumber ?? null, level: profileByUserId.get(userId)?.level ?? 0, })`

## src/services/e-learning/academic-structure/faculty-timetable.service.ts

[Open source](../../../../../src/services/e-learning/academic-structure/faculty-timetable.service.ts) · 36 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/services/e-learning/faculty/assigned-courses`, `@/services/e-learning/shared/academic-calendar`.

### getFacultyTimetable

Source lines 16–35. Async function.

Inputs: `facultyUserId: string`, `academicContext: CurrentAcademicContext | null`.

Direct database API call sites: **1** (`elearningDb.timetableEntry.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L17: `!academicContext?.session || !academicContext.semester` → `return [];`
- L20: `courses.length === 0` → `return [];`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `getAssignedCourses(facultyUserId, academicContext)`
- L22: `elearningDb.timetableEntry.findMany({ where: { courseId: { in: courses.map((c) => c.id) }, academicSessionId: academicContext.session.id, semesterId: academicContext.semester.id, isApproved: true, }, include: { course: { include: { department: true } } }, })`
- L24: `courses.map((c) => c.id)`
- L32: `entries.sort( (a, b) => DAY_ORDER.indexOf(a.dayOfWeek) - DAY_ORDER.indexOf(b.dayOfWeek) \|\| a.startTime.localeCompare(b.startTime) )`

Returns:

- L17: `[]`
- L20: `[]`
- L32: `entries.sort( (a, b) => DAY_ORDER.indexOf(a.dayOfWeek) - DAY_ORDER.indexOf(b.dayOfWeek) \|\| a.startTime.localeCompare(b.startTime) )`

### anonymous@24:35

Source lines 24–24; nested in `getFacultyTimetable`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L24: `c.id`

### anonymous@33:5

Source lines 33–33; nested in `getFacultyTimetable`. Synchronous function; may return a Promise.

Inputs: `a`, `b`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L33: `DAY_ORDER.indexOf(a.dayOfWeek)`
- L33: `DAY_ORDER.indexOf(b.dayOfWeek)`
- L33: `a.startTime.localeCompare(b.startTime)`

Returns:

- L33: `DAY_ORDER.indexOf(a.dayOfWeek) - DAY_ORDER.indexOf(b.dayOfWeek) \|\| a.startTime.localeCompare(b.startTime)`

