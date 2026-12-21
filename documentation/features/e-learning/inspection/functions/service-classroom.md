> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../../../README.md) and dated audit evidence for current paths and verification.

# E Learning service classroom function reference

[Inspection guide](../README.md) · [Source inventory](../source-inventory.md)

Generated from TypeScript syntax. Entries include private helpers, components, event handlers, effects, and anonymous callbacks. Calls and guards are lexical source order, **not an execution trace**. Each function owns its immediate body; nested callbacks have separate entries. A database call site is not an SQL count. Imported helpers can add work. Full source links provide uncropped expressions.

## src/services/e-learning/classroom/access.ts

[Open source](../../../../../src/services/e-learning/classroom/access.ts) · 51 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/lib/service-error`, `@/services/e-learning/shared/course-materials/resolve-download`, `@/services/e-learning/shared/course-materials/offering-access`.

### loadClassroom

Source lines 18–22. Async function.

Inputs: `sessionId: string`.

Direct database API call sites: **1** (`elearningDb.classroomSession.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L20: `!classroom` → `throw notFound("That class doesn't exist.");`
- L20: throws `notFound("That class doesn't exist.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `elearningDb.classroomSession.findUnique({ where: { id: sessionId } })`
- L20: `notFound("That class doesn't exist.")`

Returns:

- L21: `classroom`

### requireClassroomRole

Source lines 26–37. Async function.

Inputs: `user: ClassroomParticipant`, `sessionId: string`.

Source comment: Resolves the caller's role in this class or throws. Faculty must be assigned to the
offering; students must be registered for it; every other role is refused.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L28: `user.role === "faculty"` → `{ await requireLecturer(user.id, classroom.courseOfferingId); return { classroom, role: "teacher" as const }; }`
- L32: `user.role === "student"` → `{ await assertStudentRegistered(user.id, await loadOffering(classroom.courseOfferingId)); return { classroom, role: "student" as const }; }`
- L36: throws `forbidden("Classroom is only available to students and faculty.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L27: `loadClassroom(sessionId)`
- L29: `requireLecturer(user.id, classroom.courseOfferingId)`
- L33: `assertStudentRegistered(user.id, await loadOffering(classroom.courseOfferingId))`
- L33: `loadOffering(classroom.courseOfferingId)`
- L36: `forbidden("Classroom is only available to students and faculty.")`

Returns:

- L30: `{ classroom, role: "teacher" as const }`
- L34: `{ classroom, role: "student" as const }`

### requireTeacher

Source lines 39–43. Async function.

Inputs: `user: ClassroomParticipant`, `sessionId: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L41: `res.role !== "teacher"` → `throw forbidden("Only the lecturer can do that.");`
- L41: throws `forbidden("Only the lecturer can do that.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L40: `requireClassroomRole(user, sessionId)`
- L41: `forbidden("Only the lecturer can do that.")`

Returns:

- L42: `res.classroom`

### requireLiveStudentClassroom

Source lines 46–50. Async function.

Inputs: `studentUserId: string`, `sessionId: string`.

Source comment: For actions students take: the class must exist, be one they belong to, and still be live.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L48: `res.classroom.status !== "LIVE"` → `throw forbidden("This class has ended.");`
- L48: throws `forbidden("This class has ended.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L47: `requireClassroomRole({ id: studentUserId, role: "student" }, sessionId)`
- L48: `forbidden("This class has ended.")`

Returns:

- L49: `res.classroom`

## src/services/e-learning/classroom/lesson.ts

[Open source](../../../../../src/services/e-learning/classroom/lesson.ts) · 35 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/lib/service-error`, `./access`, `@/services/e-learning/shared/course-materials/offering-access`, `@/lib/course-materials/config`.

### lessonView

Source lines 8–10. Synchronous function; may return a Promise.

Inputs: `c: { lessonTopic: string | null; lessonWeekNumber: number | null; lessonDocumentId: string | null; lessonVersion: number }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L9: `c.lessonTopic && c.lessonWeekNumber ? { topic: c.lessonTopic, week: c.lessonWeekNumber, documentId: c.lessonDocumentId, version: c.lessonVersion } : null`

### lessonOptions

Source lines 11–17. Async function.

Inputs: `userId: string`, `sessionId: string`.

Direct database API call sites: **1** (`elearningDb.courseMaterial.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L12: `requireTeacher({ id: userId, role: "faculty" }, sessionId)`
- L13: `loadOffering(c.courseOfferingId)`
- L15: `elearningDb.courseMaterial.findMany({ where: { courseOfferingId: c.courseOfferingId }, select: { id: true, title: true, startWeek: true, endWeek: true }, orderBy: { title: "asc" } })`
- L16: `lessonView(c)`
- L16: `Math.min(366, Math.max(weeksInSemester(semester.startDate, semester.endDate), ...materials.map(m => m.endWeek)))`
- L16: `Math.max(weeksInSemester(semester.startDate, semester.endDate), ...materials.map(m => m.endWeek))`
- L16: `weeksInSemester(semester.startDate, semester.endDate)`
- L16: `materials.map(m => m.endWeek)`

Returns:

- L16: `{ lesson: lessonView(c), totalWeeks: Math.min(366, Math.max(weeksInSemester(semester.startDate, semester.endDate), ...materials.map(m => m.endWeek))), materials }`

### anonymous@16:142

Source lines 16–16; nested in `lessonOptions`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L16: `m.endWeek`

### setLesson

Source lines 18–27. Async function.

Inputs: `userId: string`, `sessionId: string`, `input: { topic: unknown; week: unknown; documentId?: unknown; version: unknown }`.

Direct database API call sites: **1** (`elearningDb.classroomSession.updateMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L20: `typeof input.topic !== "string" || !input.topic.trim() || input.topic.trim().length > 200` → `throw badRequest("Enter a lesson topic of up to 200 characters.");`
- L20: throws `badRequest("Enter a lesson topic of up to 200 characters.")`
- L21: `!Number.isInteger(input.week) || Number(input.week) < 1 || Number(input.week) > options.totalWeeks` → `throw badRequest("Choose a week in this course.");`
- L21: throws `badRequest("Choose a week in this course.")`
- L23: `documentId !== null && (typeof documentId !== "string" || !options.materials.some(m => m.id === documentId && m.startWeek <= Number(input.week) && m.endWeek >= Number(input.week)))` → `throw badRequest("Choose a material belonging to this course and week.");`
- L23: throws `badRequest("Choose a material belonging to this course and week.")`
- L24: `!Number.isInteger(input.version)` → `throw badRequest("Reload the lesson before saving.");`
- L24: throws `badRequest("Reload the lesson before saving.")`
- L26: `!changed.count` → `throw conflict("This lesson changed or the class ended. Reload before saving.");`
- L26: throws `conflict("This lesson changed or the class ended. Reload before saving.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `lessonOptions(userId, sessionId)`
- L20: `input.topic.trim()`
- L20: `input.topic.trim()`
- L20: `badRequest("Enter a lesson topic of up to 200 characters.")`
- L21: `Number.isInteger(input.week)`
- L21: `Number(input.week)`
- L21: `Number(input.week)`
- L21: `badRequest("Choose a week in this course.")`
- L23: `options.materials.some(m => m.id === documentId && m.startWeek <= Number(input.week) && m.endWeek >= Number(input.week))`
- L23: `badRequest("Choose a material belonging to this course and week.")`
- L24: `Number.isInteger(input.version)`
- L24: `badRequest("Reload the lesson before saving.")`
- L25: `elearningDb.classroomSession.updateMany({ where: { id: sessionId, status: "LIVE", lessonVersion: Number(input.version) }, data: { lessonTopic: input.topic.trim(), lessonWeekNumber: Number(input.week), lessonDocumentId: documentId as string \| null, lessonVersion: { increment: 1 } } })`
- L25: `Number(input.version)`
- L25: `input.topic.trim()`
- L25: `Number(input.week)`
- L26: `conflict("This lesson changed or the class ended. Reload before saving.")`

### anonymous@23:89

Source lines 23–23; nested in `setLesson`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L23: `Number(input.week)`
- L23: `Number(input.week)`

Returns:

- L23: `m.id === documentId && m.startWeek <= Number(input.week) && m.endWeek >= Number(input.week)`

### studentLesson

Source lines 28–34. Async function.

Inputs: `userId: string`, `sessionId: string`.

Direct database API call sites: **1** (`elearningDb.courseMaterial.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L29: `requireLiveStudentClassroom(userId, sessionId)`
- L30: `lessonView(classroom)`
- L31: `loadOffering(classroom.courseOfferingId)`
- L32: `elearningDb.courseMaterial.findMany({ where: { courseOfferingId: classroom.courseOfferingId, startWeek: { lte: lesson.week }, endWeek: { gte: lesson.week } }, select: { id: true, title: true } })`

Returns:

- L33: `{ classroom, lesson, offering, materials }`

## src/services/e-learning/classroom/polls.ts

[Open source](../../../../../src/services/e-learning/classroom/polls.ts) · 39 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/lib/service-error`, `@/services/e-learning/classroom/access`.

### startPoll

Source lines 11–20. Async function.

Inputs: `facultyUserId: string`, `sessionId: string`.

Direct database API call sites: **3** (`elearningDb.$transaction`, `elearningDb.classroomPoll.updateMany`, `elearningDb.classroomPoll.create`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L13: `classroom.status !== "LIVE"` → `throw badRequest("This class has ended.");`
- L13: throws `badRequest("This class has ended.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L12: `requireTeacher({ id: facultyUserId, role: "faculty" }, sessionId)`
- L13: `badRequest("This class has ended.")`
- L16: `elearningDb.$transaction([ elearningDb.classroomPoll.updateMany({ where: { sessionId, status: "OPEN" }, data: { status: "CLOSED", closedAt: now } }), elearningDb.classroomPoll.create({ data: { sessionId } }), ])`
- L17: `elearningDb.classroomPoll.updateMany({ where: { sessionId, status: "OPEN" }, data: { status: "CLOSED", closedAt: now } })`
- L18: `elearningDb.classroomPoll.create({ data: { sessionId } })`

### closePoll

Source lines 22–25. Async function.

Inputs: `facultyUserId: string`, `sessionId: string`, `pollId: string`.

Direct database API call sites: **1** (`elearningDb.classroomPoll.updateMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L23: `requireTeacher({ id: facultyUserId, role: "faculty" }, sessionId)`
- L24: `elearningDb.classroomPoll.updateMany({ where: { id: pollId, sessionId, status: "OPEN" }, data: { status: "CLOSED", closedAt: new Date() } })`

### respondToPoll

Source lines 27–38. Async function.

Inputs: `studentUserId: string`, `sessionId: string`, `pollId: string`, `answer: "YES" | "NO"`.

Direct database API call sites: **2** (`elearningDb.classroomPoll.findFirst`, `elearningDb.classroomPollResponse.upsert`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L28: `answer !== "YES" && answer !== "NO"` → `throw badRequest("Pick Yes or No.");`
- L28: throws `badRequest("Pick Yes or No.")`
- L31: `!poll` → `throw badRequest("This poll has closed.");`
- L31: throws `badRequest("This poll has closed.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L28: `badRequest("Pick Yes or No.")`
- L29: `requireLiveStudentClassroom(studentUserId, sessionId)`
- L30: `elearningDb.classroomPoll.findFirst({ where: { id: pollId, sessionId, status: "OPEN" } })`
- L31: `badRequest("This poll has closed.")`
- L33: `elearningDb.classroomPollResponse.upsert({ where: { pollId_studentUserId: { pollId, studentUserId } }, create: { pollId, studentUserId, answer }, update: { answer }, })`

## src/services/e-learning/classroom/questions.ts

[Open source](../../../../../src/services/e-learning/classroom/questions.ts) · 43 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/lib/service-error`, `@/services/e-learning/classroom/access`.

### askQuestion

Source lines 14–23. Async function.

Inputs: `studentUserId: string`, `sessionId: string`, `rawBody: string`.

Direct database API call sites: **2** (`elearningDb.classroomQuestion.count`, `elearningDb.classroomQuestion.create`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L16: `!body` → `throw badRequest("Type your question first.");`
- L16: throws `badRequest("Type your question first.")`
- L17: `body.length > MAX_QUESTION_LENGTH` → `throw badRequest(`Keep your question under ${MAX_QUESTION_LENGTH} characters.`);`
- L17: throws `badRequest(`Keep your question under ${MAX_QUESTION_LENGTH} characters.`)`
- L21: `open >= MAX_OPEN_PER_STUDENT` → `throw tooManyRequests("You already have a few questions waiting. Let the lecturer answer those first.");`
- L21: throws `tooManyRequests("You already have a few questions waiting. Let the lecturer answer those first.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L15: `rawBody.trim()`
- L16: `badRequest("Type your question first.")`
- L17: `badRequest(`Keep your question under ${MAX_QUESTION_LENGTH} characters.`)`
- L18: `requireLiveStudentClassroom(studentUserId, sessionId)`
- L20: `elearningDb.classroomQuestion.count({ where: { sessionId, studentUserId, status: "OPEN" } })`
- L21: `tooManyRequests("You already have a few questions waiting. Let the lecturer answer those first.")`
- L22: `elearningDb.classroomQuestion.create({ data: { sessionId, studentUserId, body } })`

### toggleVote

Source lines 26–36. Async function.

Inputs: `studentUserId: string`, `sessionId: string`, `questionId: string`.

Source comment: Toggles the student's "me too". Not on your own question (it already counts as yours).

Direct database API call sites: **4** (`elearningDb.classroomQuestion.findFirst`, `elearningDb.classroomQuestionVote.findUnique`, `elearningDb.classroomQuestionVote.delete`, `elearningDb.classroomQuestionVote.create`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L29: `!question` → `throw badRequest("That question is no longer open.");`
- L29: throws `badRequest("That question is no longer open.")`
- L30: `question.studentUserId === studentUserId` → `throw badRequest("You can't vote on your own question.");`
- L30: throws `badRequest("You can't vote on your own question.")`
- L34: `existing` → `await elearningDb.classroomQuestionVote.delete({ where: key });`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L27: `requireLiveStudentClassroom(studentUserId, sessionId)`
- L28: `elearningDb.classroomQuestion.findFirst({ where: { id: questionId, sessionId, status: "OPEN" } })`
- L29: `badRequest("That question is no longer open.")`
- L30: `badRequest("You can't vote on your own question.")`
- L33: `elearningDb.classroomQuestionVote.findUnique({ where: key })`
- L34: `elearningDb.classroomQuestionVote.delete({ where: key })`
- L35: `elearningDb.classroomQuestionVote.create({ data: { questionId, studentUserId } })`

### resolveQuestion

Source lines 38–42. Async function.

Inputs: `facultyUserId: string`, `sessionId: string`, `questionId: string`, `status: "ANSWERED" | "DISMISSED"`.

Direct database API call sites: **1** (`elearningDb.classroomQuestion.updateMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L39: `requireTeacher({ id: facultyUserId, role: "faculty" }, sessionId)`
- L41: `elearningDb.classroomQuestion.updateMany({ where: { id: questionId, sessionId, status: "OPEN" }, data: { status, resolvedAt: new Date() } })`

## src/services/e-learning/classroom/sessions.ts

[Open source](../../../../../src/services/e-learning/classroom/sessions.ts) · 63 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/services/e-learning/shared/course-materials/offering-access`, `@/services/e-learning/faculty/my-subjects`, `@/services/e-learning/student/registered-courses`, `@/services/e-learning/classroom/access`, `@/services/e-learning/shared/academic-calendar`.

### startClass

Source lines 15–28. Async function.

Inputs: `facultyUserId: string`, `courseOfferingId: string`.

Direct database API call sites: **3** (`elearningDb.classroomSession.updateMany`, `elearningDb.classroomSession.findFirst`, `elearningDb.classroomSession.create`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L23: `live` → `{ // Starting again while it's already running (double click, second tab, co-lecturer) just joins it. return live; }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L16: `requireLecturer(facultyUserId, courseOfferingId)`
- L18: `elearningDb.classroomSession.updateMany({ where: { courseOfferingId, status: "LIVE", startedAt: { lt: new Date(Date.now() - STALE_AFTER_MS) } }, data: { status: "ENDED", endedAt: new Date() }, })`
- L19: `Date.now()`
- L22: `elearningDb.classroomSession.findFirst({ where: { courseOfferingId, status: "LIVE" } })`
- L27: `elearningDb.classroomSession.create({ data: { courseOfferingId, hostUserId: facultyUserId } })`

Returns:

- L25: `live`
- L27: `elearningDb.classroomSession.create({ data: { courseOfferingId, hostUserId: facultyUserId } })`

### endClass

Source lines 30–43. Async function.

Inputs: `facultyUserId: string`, `sessionId: string`.

Direct database API call sites: **3** (`elearningDb.$transaction`, `elearningDb.classroomSession.update`, `elearningDb.classroomPoll.updateMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L32: `classroom.status === "ENDED"` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L31: `requireTeacher({ id: facultyUserId, role: "faculty" }, sessionId)`
- L34: `elearningDb.$transaction([ elearningDb.classroomSession.update({ where: { id: sessionId }, data: { status: "ENDED", endedAt: now } }), // Anything still open when the class ends is closed with it. elearningDb.classroomPoll.updateMany({ where: { sessionId, status: "OPEN" }, data: { status: "CLOSED", closedAt: now } }), ])`
- L35: `elearningDb.classroomSession.update({ where: { id: sessionId }, data: { status: "ENDED", endedAt: now } })`
- L37: `elearningDb.classroomPoll.updateMany({ where: { sessionId, status: "OPEN" }, data: { status: "CLOSED", closedAt: now } })`

Returns:

- L32: `(void)`

### listTeacherClassrooms

Source lines 45–52. Async function.

Inputs: `facultyUserId: string`, `ctx: CurrentAcademicContext | null`.

Direct database API call sites: **1** (`elearningDb.classroomSession.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L46: `getMySubjects(facultyUserId, ctx)`
- L47: `elearningDb.classroomSession.findMany({ where: { status: "LIVE", courseOfferingId: { in: subjects.map((s) => s.offeringId) } }, })`
- L48: `subjects.map((s) => s.offeringId)`
- L50: `live.map((l) => [l.courseOfferingId, l])`
- L51: `subjects.map((s) => ({ ...s, liveSessionId: liveByOffering.get(s.offeringId)?.id ?? null }))`

Returns:

- L51: `subjects.map((s) => ({ ...s, liveSessionId: liveByOffering.get(s.offeringId)?.id ?? null }))`

### anonymous@48:67

Source lines 48–48; nested in `listTeacherClassrooms`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L48: `s.offeringId`

### anonymous@50:43

Source lines 50–50; nested in `listTeacherClassrooms`. Synchronous function; may return a Promise.

Inputs: `l`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L50: `[l.courseOfferingId, l]`

### anonymous@51:23

Source lines 51–51; nested in `listTeacherClassrooms`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L51: `liveByOffering.get(s.offeringId)`

Returns:

- L51: `({ ...s, liveSessionId: liveByOffering.get(s.offeringId)?.id ?? null })`

### listStudentClassrooms

Source lines 54–61. Async function.

Inputs: `studentUserId: string`, `ctx: CurrentAcademicContext`.

Direct database API call sites: **1** (`elearningDb.classroomSession.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L55: `(await getRegisteredCourses(studentUserId, ctx)).filter((c) => c.offeringId)`
- L55: `getRegisteredCourses(studentUserId, ctx)`
- L56: `elearningDb.classroomSession.findMany({ where: { status: "LIVE", courseOfferingId: { in: courses.map((c) => c.offeringId!) } }, })`
- L57: `courses.map((c) => c.offeringId!)`
- L59: `live.map((l) => [l.courseOfferingId, l])`
- L60: `courses.map((c) => ({ ...c, offeringId: c.offeringId!, liveSessionId: liveByOffering.get(c.offeringId!)?.id ?? null }))`

Returns:

- L60: `courses.map((c) => ({ ...c, offeringId: c.offeringId!, liveSessionId: liveByOffering.get(c.offeringId!)?.id ?? null }))`

### anonymous@55:75

Source lines 55–55; nested in `listStudentClassrooms`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L55: `c.offeringId`

### anonymous@57:66

Source lines 57–57; nested in `listStudentClassrooms`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L57: `c.offeringId!`

### anonymous@59:43

Source lines 59–59; nested in `listStudentClassrooms`. Synchronous function; may return a Promise.

Inputs: `l`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L59: `[l.courseOfferingId, l]`

### anonymous@60:22

Source lines 60–60; nested in `listStudentClassrooms`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L60: `liveByOffering.get(c.offeringId!)`

Returns:

- L60: `({ ...c, offeringId: c.offeringId!, liveSessionId: liveByOffering.get(c.offeringId!)?.id ?? null })`

## src/services/e-learning/classroom/state.ts

[Open source](../../../../../src/services/e-learning/classroom/state.ts) · 88 lines · server or shared module

Dependencies: `./lesson`, `@/lib/database/elearning`, `@/services/e-learning/classroom/access`, `@/services/e-learning/shared/identity`.

### getClassroomState

Source lines 42–87. Async function.

Inputs: `user: ClassroomParticipant`, `sessionId: string`.

Direct database API call sites: **2** (`elearningDb.classroomQuestion.findMany`, `elearningDb.classroomPoll.findFirst`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L44: `classroom.status !== "LIVE"` → `return { live: false, questions: [], poll: null };`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L43: `requireClassroomRole(user, sessionId)`
- L46: `Promise.all([ elearningDb.classroomQuestion.findMany({ where: { sessionId, status: "OPEN" }, include: { votes: { select: { studentUserId: true } } }, orderBy: { createdAt: "asc" }, }), elearningDb.classroomPoll.findFirst({ // The lecturer keeps seeing the latest result after closing it; students only ever see an open one. where: { sessionId, ...(role === "student" ? { status: "OPEN" as const } : {`
- L47: `elearningDb.classroomQuestion.findMany({ where: { sessionId, status: "OPEN" }, include: { votes: { select: { studentUserId: true } } }, orderBy: { createdAt: "asc" }, })`
- L52: `elearningDb.classroomPoll.findFirst({ // The lecturer keeps seeing the latest result after closing it; students only ever see an open one. where: { sessionId, ...(role === "student" ? { status: "OPEN" as const } : {}) }, include: { responses: { select: { studentUserId: true, answer: true } } }, orderBy: { createdAt: "desc" }, })`
- L60: `resolveIdentities(questions.map((q) => q.studentUserId))`
- L60: `questions.map((q) => q.studentUserId)`
- L64: `lessonView(classroom)`
- L65: `questions .map((q) => ({ id: q.id, body: q.body, votes: q.votes.length, mine: q.studentUserId === user.id, votedByMe: q.votes.some((v) => v.studentUserId === user.id), ...(names ? { askedBy: fullName(names.get(q.studentUserId)) } : {}), createdAt: q.createdAt.toISOString(), })) // Most "me too"s first so the lecturer tackles what the class is stuck on; ties keep arrival order. .sort((a, b) => b.vo`
- L65: `questions .map((q) => ({ id: q.id, body: q.body, votes: q.votes.length, mine: q.studentUserId === user.id, votedByMe: q.votes.some((v) => v.studentUserId === user.id), ...(names ? { askedBy: fullName(names.get(q.studentUserId)) } : {}), createdAt: q.createdAt.toISOString(), }))`
- L82: `poll.responses.find((r) => r.studentUserId === user.id)`
- L83: `poll.responses.filter((r) => r.answer === "YES")`
- L83: `poll.responses.filter((r) => r.answer === "NO")`

Returns:

- L44: `{ live: false, questions: [], poll: null }`
- L62: `{ live: true, lesson: lessonView(classroom), questions: questions .map((q) => ({ id: q.id, body: q.body, votes: q.votes.length, mine: q.studentUserId === user.id, votedByMe: q.votes.some((v) => v.studentUserId === user.id), ...(names ? { askedBy: fullName(names.get(q.studentUserId)) } : {}), createdAt: q.createdAt.toISOString(), })) // Most "me too"s first so the lecturer tackles what the class is stuck on; ties keep arrival order. .sort((a, b) => b.votes - a.votes \|\| a.createdAt.localeCompare(b`

### anonymous@60:76

Source lines 60–60; nested in `getClassroomState`. Synchronous function; may return a Promise.

Inputs: `q`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L60: `q.studentUserId`

### anonymous@66:12

Source lines 66–74; nested in `getClassroomState`. Synchronous function; may return a Promise.

Inputs: `q`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L71: `q.votes.some((v) => v.studentUserId === user.id)`
- L72: `fullName(names.get(q.studentUserId))`
- L72: `names.get(q.studentUserId)`
- L73: `q.createdAt.toISOString()`

Returns:

- L66: `({ id: q.id, body: q.body, votes: q.votes.length, mine: q.studentUserId === user.id, votedByMe: q.votes.some((v) => v.studentUserId === user.id), ...(names ? { askedBy: fullName(names.get(q.studentUserId)) } : {}), createdAt: q.createdAt.toISOString(), })`

### anonymous@71:33

Source lines 71–71; nested in `anonymous@66:12`. Synchronous function; may return a Promise.

Inputs: `v`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L71: `v.studentUserId === user.id`

### anonymous@76:13

Source lines 76–76; nested in `getClassroomState`. Synchronous function; may return a Promise.

Inputs: `a`, `b`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L76: `a.createdAt.localeCompare(b.createdAt)`

Returns:

- L76: `b.votes - a.votes \|\| a.createdAt.localeCompare(b.createdAt)`

### anonymous@82:47

Source lines 82–82; nested in `getClassroomState`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L82: `r.studentUserId === user.id`

### anonymous@83:44

Source lines 83–83; nested in `getClassroomState`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L83: `r.answer === "YES"`

### anonymous@83:105

Source lines 83–83; nested in `getClassroomState`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L83: `r.answer === "NO"`

## src/services/e-learning/classroom/stuwart.ts

[Open source](../../../../../src/services/e-learning/classroom/stuwart.ts) · 50 lines · server or shared module

Dependencies: `node:crypto`, `@/lib/database/elearning`, `@/lib/service-error`, `./lesson`, `@/services/e-learning/ai-ingest/client`, `@/services/e-learning/student/stewart/conversations`.

### classroomConversation

Source lines 8–20. Async function.

Inputs: `userId: string`, `sessionId: string`.

Direct database API call sites: **1** (`elearningDb.chatConversation.upsert`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L11: `!lesson` → `return { ...context, conversation: null };`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L9: `studentLesson(userId, sessionId)`
- L12: `materials.find(m => m.id === lesson.documentId)`
- L15: `elearningDb.chatConversation.upsert({ where: { userId_clientKey: { userId, clientKey } }, update: {}, create: { userId, clientKey, sessionId: randomUUID(), title: lesson.topic, courseId: offering.curriculumCourse.courseId, offeringId: offering.id, courseCode: offering.curriculumCourse.course.code, weekNumber: lesson.week, documentId: document?.id ?? null, documentTitle: document?.title ?? null, } `
- L16: `randomUUID()`

Returns:

- L11: `{ ...context, conversation: null }`
- L19: `{ ...context, conversation }`

### anonymous@12:35

Source lines 12–12; nested in `classroomConversation`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L12: `m.id === lesson.documentId`

### classroomHistory

Source lines 21–25. Async function.

Inputs: `userId: string`, `sessionId: string`.

Direct database API call sites: **1** (`elearningDb.chatMessage.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L22: `classroomConversation(userId, sessionId)`
- L23: `elearningDb.chatMessage.findMany({ where: { conversationId: context.conversation.id, status: "COMPLETE" }, orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: 50 })`
- L24: `context.materials.find(m => m.id === context.lesson?.documentId)`
- L24: `messages.reverse().map(m => ({ id: m.id, role: m.role, content: m.content, metadata: m.metadata }))`
- L24: `messages.reverse()`

Returns:

- L24: `{ lesson: context.lesson, documentTitle: context.materials.find(m => m.id === context.lesson?.documentId)?.title ?? null, messages: messages.reverse().map(m => ({ id: m.id, role: m.role, content: m.content, metadata: m.metadata })) }`

### anonymous@24:74

Source lines 24–24; nested in `classroomHistory`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L24: `m.id === context.lesson?.documentId`

### anonymous@24:165

Source lines 24–24; nested in `classroomHistory`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L24: `({ id: m.id, role: m.role, content: m.content, metadata: m.metadata })`

### askClassroomStuwart

Source lines 26–49. Async function.

Inputs: `userId: string`, `sessionId: string`, `body: { question?: unknown; requestId?: unknown; lessonVersion?: unknown }`.

Direct database API call sites: **0**. Recognized external service call sites: **1**. These are syntactic counts, not runtime totals.

Branches and failures:

- L27: `typeof body.question !== "string" || !body.question.trim() || body.question.trim().length > 2400` → `throw badRequest("Ask a question of up to 2,400 characters.");`
- L27: throws `badRequest("Ask a question of up to 2,400 characters.")`
- L28: `!isRequestId(body.requestId)` → `throw badRequest("A valid message request ID is required.");`
- L28: throws `badRequest("A valid message request ID is required.")`
- L31: `!lesson || !conversation` → `throw conflict("Your lecturer has not selected the current lesson yet. You can still watch and ask the lecturer a question.");`
- L31: throws `conflict("Your lecturer has not selected the current lesson yet. You can still watch and ask the lecturer a question.")`
- L32: `body.lessonVersion !== lesson.version` → `throw conflict("The lecturer changed the lesson. Reload Stuart before sending.");`
- L32: throws `conflict("The lecturer changed the lesson. Reload Stuart before sending.")`
- L35: `claim.cached` → `return { answer: claim.assistant.content, messageId: claim.assistant.id, sources: (claim.assistant.metadata as { sources?: unknown })?.sources ?? [] };`
- L41: `latest.lesson?.version !== lesson.version` → `throw conflict("The lesson changed while Stuart answered. Send your question in the new lesson.");`
- L41: throws `conflict("The lesson changed while Stuart answered. Send your question in the new lesson.")`
- L48: throws `e`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L27: `body.question.trim()`
- L27: `body.question.trim()`
- L27: `badRequest("Ask a question of up to 2,400 characters.")`
- L28: `isRequestId(body.requestId)`
- L28: `badRequest("A valid message request ID is required.")`
- L29: `classroomConversation(userId, sessionId)`
- L31: `conflict("Your lecturer has not selected the current lesson yet. You can still watch and ask the lecturer a question.")`
- L32: `conflict("The lecturer changed the lesson. Reload Stuart before sending.")`
- L33: `body.question.trim()`
- L34: `reserveMessage(userId, conversation.id, body.requestId, question, { grounded: false, classroomId: sessionId, lessonVersion: lesson.version })`
- L37: `materials.find(m => m.id === lesson.documentId)`
- L38: `documentTitle.slice(0, 200)`
- L39: `requestExplanation(prompt, classroom.courseOfferingId, lesson.week, false, { sessionId: conversation.sessionId, attachmentIds: [], history: claim.history })`
- L40: `studentLesson(userId, sessionId)`
- L41: `conflict("The lesson changed while Stuart answered. Send your question in the new lesson.")`
- L42: `reply.sources.flatMap(s => { const material = latest.materials.find(m => m.id === s.document_id); return material ? [{ title: material.title, document_id: material.id, source_type: "course_material" as const }] : []; })`
- L46: `completeMessage(userId, conversation.id, body.requestId, claim.token, question, reply.text, { sources, classroomId: sessionId, lessonVersion: lesson.version })`
- L48: `failMessage(userId, conversation.id, body.requestId, claim.token)`

Returns:

- L35: `{ answer: claim.assistant.content, messageId: claim.assistant.id, sources: (claim.assistant.metadata as { sources?: unknown })?.sources ?? [] }`
- L47: `{ answer: reply.text, messageId: saved.assistant.id, sources }`

### anonymous@37:42

Source lines 37–37; nested in `askClassroomStuwart`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L37: `m.id === lesson.documentId`

### anonymous@42:43

Source lines 42–45; nested in `askClassroomStuwart`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L43: `latest.materials.find(m => m.id === s.document_id)`

Returns:

- L44: `material ? [{ title: material.title, document_id: material.id, source_type: "course_material" as const }] : []`

### anonymous@43:46

Source lines 43–43; nested in `anonymous@42:43`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L43: `m.id === s.document_id`

## src/services/e-learning/classroom/token.ts

[Open source](../../../../../src/services/e-learning/classroom/token.ts) · 38 lines · server or shared module

Dependencies: `livekit-server-sdk`, `@/lib/service-error`, `@/services/e-learning/classroom/access`, `@/services/e-learning/shared/identity`.

### createJoinToken

Source lines 15–37. Async function.

Inputs: `user: ClassroomParticipant`, `sessionId: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L17: `!LIVEKIT_URL || !LIVEKIT_API_KEY || !LIVEKIT_API_SECRET` → `{ throw new ServiceError(503, "Live classes aren't set up on this server yet."); }`
- L18: throws `new ServiceError(503, "Live classes aren't set up on this server yet.")`
- L21: `classroom.status !== "LIVE"` → `throw new ServiceError(409, "This class has ended.");`
- L21: throws `new ServiceError(409, "This class has ended.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L20: `requireClassroomRole(user, sessionId)`
- L26: `fullName(await resolveIdentity(user.id))`
- L26: `resolveIdentity(user.id)`
- L29: `at.addGrant({ room: sessionId, roomJoin: true, canSubscribe: true, canPublish: isTeacher, canPublishData: false, })`
- L36: `at.toJwt()`

Returns:

- L36: `{ token: await at.toJwt(), url: LIVEKIT_URL, role }`

