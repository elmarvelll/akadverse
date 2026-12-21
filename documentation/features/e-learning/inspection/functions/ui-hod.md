> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../../../README.md) and dated audit evidence for current paths and verification.

# E Learning ui hod function reference

[Inspection guide](../README.md) · [Source inventory](../source-inventory.md)

Generated from TypeScript syntax. Entries include private helpers, components, event handlers, effects, and anonymous callbacks. Calls and guards are lexical source order, **not an execution trace**. Each function owns its immediate body; nested callbacks have separate entries. A database call site is not an SQL count. Imported helpers can add work. Full source links provide uncropped expressions.

## src/features/e-learning/hod/approvals/actions.ts

[Open source](../../../../../src/features/e-learning/hod/approvals/actions.ts) · 46 lines · server or shared module

Dependencies: `next/cache`, `@/services/e-learning/shared/auth`, `@/services/e-learning/shared/academic-calendar`, `@/services/e-learning/hod/registration-approvals`, `@/services/e-learning/hod/result-approvals`.

### approveRegistrationAction

Source lines 15–23. Async function.

Inputs: `formData: FormData`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L16: `requireElearningRole(["hod"])`
- L17: `requireHodProfile(session)`
- L19: `String(formData.get("registrationId") ?? "")`
- L19: `formData.get("registrationId")`
- L20: `approveRegistration(hod, registrationId)`
- L22: `revalidatePath("/e-learning/hod/approvals/course-registration")`

### rejectRegistrationAction

Source lines 25–34. Async function.

Inputs: `formData: FormData`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L26: `requireElearningRole(["hod"])`
- L27: `requireHodProfile(session)`
- L29: `String(formData.get("registrationId") ?? "")`
- L29: `formData.get("registrationId")`
- L30: `String(formData.get("note") ?? "").trim()`
- L30: `String(formData.get("note") ?? "")`
- L30: `formData.get("note")`
- L31: `rejectRegistration(hod, registrationId, note)`
- L33: `revalidatePath("/e-learning/hod/approvals/course-registration")`

### approveResultUploadAction

Source lines 36–45. Async function.

Inputs: `formData: FormData`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L37: `requireElearningRole(["hod"])`
- L38: `requireHodProfile(session)`
- L39: `getCurrentAcademicContext()`
- L41: `String(formData.get("courseId") ?? "")`
- L41: `formData.get("courseId")`
- L42: `approveResultUpload(hod, courseId, academicContext)`
- L44: `revalidatePath("/e-learning/hod/approvals/result-upload")`

## src/features/e-learning/hod/approvals/course-registration/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/hod/approvals/course-registration/views/PageView.tsx) · 69 lines · server or shared module

Dependencies: `@/services/e-learning/shared/auth`, `@/services/e-learning/shared/academic-calendar`, `@/services/e-learning/hod/registration-approvals`, `../actions`, `@/features/e-learning/shared/components/SubmitButton`.

### HodCourseRegistrationApprovalsPage

Source lines 12–68. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L13: `requireElearningRole(["hod"])`
- L14: `requireHodProfile(session)`
- L15: `getCurrentAcademicContext()`
- L17: `getPendingRegistrationApprovals(hod, academicContext)`
- L29: `pending.map((registration) => ( <div key={registration.id} className="rounded-2xl border border-gray-100 bg-white p-5"> <div className="flex flex-wrap items-start justify-between gap-4 mb-3"> <div> <p className="text-sm font-semibold text-gray-900">{registration.studentName}</p> <p className="text-xs text-gray-500">{registration.matricNumber ?? "—"}</p> </div> <span className="text-xs font-medium `

Returns:

- L19: `( <div className="space-y-6"> <h1 className="text-2xl font-bold text-gray-900">Course Registration Approvals</h1> {pending.length === 0 ? ( <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center text-sm text-gray-500"> Nothing waiting on your approval right now. </div> ) : ( <div className="space-y-4"> {pending.map((registration) => ( <div key={registration.id} className="rounded-2xl border border-gray-100 bg-white p-5"> <div className="flex flex-wrap items-start justify-bet`

### anonymous@29:24

Source lines 29–63; nested in `HodCourseRegistrationApprovalsPage`. Synchronous function; may return a Promise.

Inputs: `registration`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L40: `registration.items.map((item) => ( <li key={item.id}> {item.course.code} — {item.course.title} ({item.course.creditUnits} CU) </li> ))`

Returns:

- L29: `( <div key={registration.id} className="rounded-2xl border border-gray-100 bg-white p-5"> <div className="flex flex-wrap items-start justify-between gap-4 mb-3"> <div> <p className="text-sm font-semibold text-gray-900">{registration.studentName}</p> <p className="text-xs text-gray-500">{registration.matricNumber ?? "—"}</p> </div> <span className="text-xs font-medium text-amber-700 bg-amber-50 rounded-full px-2.5 py-1">Pending HOD Approval</span> </div> <ul className="text-sm text-gray-700 mb-4 `

### anonymous@40:41

Source lines 40–44; nested in `anonymous@29:24`. Synchronous function; may return a Promise.

Inputs: `item`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L40: `( <li key={item.id}> {item.course.code} — {item.course.title} ({item.course.creditUnits} CU) </li> )`

## src/features/e-learning/hod/approvals/result-upload/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/hod/approvals/result-upload/views/PageView.tsx) · 52 lines · server or shared module

Dependencies: `@/services/e-learning/shared/auth`, `@/services/e-learning/shared/academic-calendar`, `@/services/e-learning/hod/result-approvals`, `../actions`, `@/features/e-learning/shared/components/SubmitButton`.

### HodResultUploadApprovalsPage

Source lines 14–51. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L15: `requireElearningRole(["hod"])`
- L16: `requireHodProfile(session)`
- L17: `getCurrentAcademicContext()`
- L19: `getPendingResultApprovals(hod, academicContext)`
- L31: `pending.map(({ course, count }) => ( <div key={course.id} className="px-5 py-4 flex flex-wrap items-center justify-between gap-3"> <div> <p className="text-sm font-medium text-gray-900"> {course.code} — {course.title} </p> <p className="text-xs text-gray-500 mt-0.5">{count} student result{count === 1 ? "" : "s"} submitted</p> </div> <form action={approveResultUploadAction}> <input type="hidden" na`

Returns:

- L21: `( <div className="space-y-6"> <h1 className="text-2xl font-bold text-gray-900">Result Upload Approvals</h1> {pending.length === 0 ? ( <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center text-sm text-gray-500"> No submitted results waiting on your approval right now. </div> ) : ( <div className="rounded-2xl border border-gray-100 bg-white overflow-hidden divide-y divide-gray-100"> {pending.map(({ course, count }) => ( <div key={course.id} className="px-5 py-4 flex flex-wra`

### anonymous@31:24

Source lines 31–46; nested in `HodResultUploadApprovalsPage`. Synchronous function; may return a Promise.

Inputs: `{ course, count }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L31: `( <div key={course.id} className="px-5 py-4 flex flex-wrap items-center justify-between gap-3"> <div> <p className="text-sm font-medium text-gray-900"> {course.code} — {course.title} </p> <p className="text-xs text-gray-500 mt-0.5">{count} student result{count === 1 ? "" : "s"} submitted</p> </div> <form action={approveResultUploadAction}> <input type="hidden" name="courseId" value={course.id} /> <SubmitButton className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-bl`

## src/features/e-learning/hod/assignments/actions.ts

[Open source](../../../../../src/features/e-learning/hod/assignments/actions.ts) · 39 lines · server or shared module

Dependencies: `next/navigation`, `next/cache`, `@/services/e-learning/shared/auth`, `@/lib/service-error`, `@/services/e-learning/hod/course-offerings`.

### field

Source lines 16–16. Synchronous function; may return a Promise.

Inputs: `fd: FormData`, `k: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L16: `String(fd.get(k) ?? "")`
- L16: `fd.get(k)`

Returns:

- L16: `String(fd.get(k) ?? "")`

### run

Source lines 18–28. Async function.

Inputs: `fd: FormData`, `work: (hod: Awaited<ReturnType<typeof requireHodProfile>>) => Promise<string>`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L22: `!(e instanceof ServiceError)` → `throw e;`
- L22: throws `e`
- L25: `field(fd, `f_${k}`)` → `q.set(k, field(fd, `f_${k}`));`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `requireElearningRole(["hod"]).then(requireHodProfile)`
- L19: `requireElearningRole(["hod"])`
- L21: `encodeURIComponent(await work(hod))`
- L21: `work(hod)`
- L22: `encodeURIComponent(e.message)`
- L25: `field(fd, `f_${k}`)`
- L25: `q.set(k, field(fd, `f_${k}`))`
- L25: `field(fd, `f_${k}`)`
- L26: `revalidatePath(PAGE)`
- L27: `redirect(`${PAGE}?${q.toString()}${q.size ? "&" : ""}${outcome}`)`
- L27: `q.toString()`

### assignLecturerAction

Source lines 30–32. Async function.

Inputs: `fd: FormData`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L31: `run(fd, async (hod) => { await assignLecturer(hod, field(fd, "curriculumCourseId"), field(fd, "facultyUserId")); return "Lecturer assigned."; })`

### anonymous@31:17

Source lines 31–31; nested in `assignLecturerAction`. Async function.

Inputs: `hod`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L31: `assignLecturer(hod, field(fd, "curriculumCourseId"), field(fd, "facultyUserId"))`
- L31: `field(fd, "curriculumCourseId")`
- L31: `field(fd, "facultyUserId")`

Returns:

- L31: `"Lecturer assigned."`

### setCoordinatorAction

Source lines 33–35. Async function.

Inputs: `fd: FormData`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L34: `run(fd, async (hod) => { await setCoordinator(hod, field(fd, "curriculumCourseId"), field(fd, "facultyUserId")); return "Course coordinator set."; })`

### anonymous@34:17

Source lines 34–34; nested in `setCoordinatorAction`. Async function.

Inputs: `hod`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L34: `setCoordinator(hod, field(fd, "curriculumCourseId"), field(fd, "facultyUserId"))`
- L34: `field(fd, "curriculumCourseId")`
- L34: `field(fd, "facultyUserId")`

Returns:

- L34: `"Course coordinator set."`

### removeLecturerAction

Source lines 36–38. Async function.

Inputs: `fd: FormData`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L37: `run(fd, async (hod) => { await removeLecturer(hod, field(fd, "lecturerId")); return "Lecturer removed."; })`

### anonymous@37:17

Source lines 37–37; nested in `removeLecturerAction`. Async function.

Inputs: `hod`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L37: `removeLecturer(hod, field(fd, "lecturerId"))`
- L37: `field(fd, "lecturerId")`

Returns:

- L37: `"Lecturer removed."`

## src/features/e-learning/hod/assignments/history/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/hod/assignments/history/views/PageView.tsx) · 56 lines · server or shared module

Dependencies: `@/services/e-learning/shared/auth`, `@/services/e-learning/hod/assignments`.

### AssignmentHistoryPage

Source lines 11–55. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L12: `requireElearningRole(["hod"])`
- L13: `requireHodProfile(session)`
- L15: `getAssignmentHistory(hod.departmentId)`
- L39: `history.map((a) => ( <tr key={a.id}> <td className="px-4 py-3 font-medium text-gray-900">{a.course.code}</td> <td className="px-4 py-3 text-gray-900">{a.programme.code} · {a.level}L</td> <td className="px-4 py-3 text-gray-900">{a.facultyName}</td> <td className="px-4 py-3 text-gray-900">{a.role === "COORDINATOR" ? "Coordinator" : "Lecturer"}</td> <td className="px-4 py-3 text-gray-700">{a.academic`

Returns:

- L17: `( <div className="space-y-6"> <h1 className="text-2xl font-bold text-gray-900">Assignment History</h1> {history.length === 0 ? ( <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center text-sm text-gray-500"> No lecturer assignments recorded yet. </div> ) : ( <div className="rounded-2xl border border-gray-100 bg-white overflow-x-auto"> <table className="w-full text-sm min-w-[560px]"> <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wide"> <tr> <th classNa`

### anonymous@39:28

Source lines 39–48; nested in `AssignmentHistoryPage`. Synchronous function; may return a Promise.

Inputs: `a`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L39: `( <tr key={a.id}> <td className="px-4 py-3 font-medium text-gray-900">{a.course.code}</td> <td className="px-4 py-3 text-gray-900">{a.programme.code} · {a.level}L</td> <td className="px-4 py-3 text-gray-900">{a.facultyName}</td> <td className="px-4 py-3 text-gray-900">{a.role === "COORDINATOR" ? "Coordinator" : "Lecturer"}</td> <td className="px-4 py-3 text-gray-700">{a.academicSession.name}</td> <td className="px-4 py-3 text-gray-700">{a.semester.name}</td> </tr> )`

## src/features/e-learning/hod/assignments/lecturers/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/hod/assignments/lecturers/views/PageView.tsx) · 101 lines · server or shared module

Dependencies: `@/features/e-learning/shared/components/CourseMeta`, `@/services/e-learning/shared/auth`, `@/services/e-learning/hod/course-offerings`, `../actions`, `@/features/e-learning/shared/components/SubmitButton`.

### AssignLecturersPage

Source lines 16–100. Async function.

Inputs: `{ searchParams }: { searchParams: Promise<{ session?: string; semester?: string; programme?: string; level?: string; ok?: string; error?: string }> }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L17: `requireElearningRole(["hod"]).then(requireHodProfile)`
- L17: `requireElearningRole(["hod"])`
- L19: `Number(q.level)`
- L20: `listAssignableCourses(hod, { sessionId: q.session, semesterId: q.semester, programmeId: q.programme \|\| undefined, level: Number.isInteger(level) && level > 0 ? level : undefined })`
- L20: `Number.isInteger(level)`
- L41: `d.sessions.map((s) => <option key={s.id} value={s.id}>{s.name}{s.isCurrent ? " (current)" : ""}</option>)`
- L44: `(d.session?.semesters ?? []).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)`
- L47: `d.programmes.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.code})</option>)`
- L50: `d.levels.map((l) => <option key={l} value={l}>{l} Level</option>)`
- L61: `d.courses.map((c) => { const coordinator = c.lecturers.find((l) => l.role === "COORDINATOR"); return ( <li key={c.curriculumCourseId} className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5" data-course={c.code}> <p className="text-sm font-bold uppercase tracking-wide text-blue-800">{c.code}</p> <h2 className="text-base font-bold text-gray-900">{c.title}</h2> <div className="mt-2"><Cours`

Returns:

- L30: `( <div className="space-y-6"> <div> <h1 className="text-2xl font-bold text-gray-900">Assign Lecturers</h1> <p className="text-sm text-gray-800 mt-1">Courses from approved course structures. Each course can have several lecturers and one coordinator (who is also a lecturer).</p> </div> {q.ok && <div role="status" className="rounded-xl border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-900">{q.ok}</div>} {q.error && <div role="alert" className="rounded-xl border border-red-300 bg-red`

### anonymous@41:117

Source lines 41–41; nested in `AssignLecturersPage`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L41: `<option key={s.id} value={s.id}>{s.name}{s.isCurrent ? " (current)" : ""}</option>`

### anonymous@44:176

Source lines 44–44; nested in `AssignLecturersPage`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L44: `<option key={s.id} value={s.id}>{s.name}</option>`

### anonymous@47:159

Source lines 47–47; nested in `AssignLecturersPage`. Synchronous function; may return a Promise.

Inputs: `p`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L47: `<option key={p.id} value={p.id}>{p.name} ({p.code})</option>`

### anonymous@50:143

Source lines 50–50; nested in `AssignLecturersPage`. Synchronous function; may return a Promise.

Inputs: `l`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L50: `<option key={l} value={l}>{l} Level</option>`

### anonymous@61:26

Source lines 61–95; nested in `AssignLecturersPage`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L62: `c.lecturers.find((l) => l.role === "COORDINATOR")`
- L72: `c.lecturers.map((l) => ( <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-sm"> <span className="text-gray-900"><strong>{l.name}</strong>{l.role === "COORDINATOR" && <span className="ml-2 rounded-md border border-indigo-300 bg-indigo-100 px-2 py-0.5 text-xs font-bold text-indigo-900">Coordinator</span>}</span> <span className="flex items-center gap-3"> {l.r`
- L89: `d.faculty.filter((f) => !c.lecturers.some((l) => l.facultyUserId === f.userId)).map((f) => <option key={f.userId} value={f.userId}>{f.name}</option>)`
- L89: `d.faculty.filter((f) => !c.lecturers.some((l) => l.facultyUserId === f.userId))`

Returns:

- L63: `( <li key={c.curriculumCourseId} className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5" data-course={c.code}> <p className="text-sm font-bold uppercase tracking-wide text-blue-800">{c.code}</p> <h2 className="text-base font-bold text-gray-900">{c.title}</h2> <div className="mt-2"><CourseMeta level={c.level} units={c.creditUnits} type={c.courseType} /></div> <p className="mt-2 text-sm text-gray-900">{c.programme} · {c.semester} · {c.session}</p> <p className="mt-3 text-sm text-gray-90`

### anonymous@62:50

Source lines 62–62; nested in `anonymous@61:26`. Synchronous function; may return a Promise.

Inputs: `l`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L62: `l.role === "COORDINATOR"`

### anonymous@72:145

Source lines 72–82; nested in `anonymous@61:26`. Synchronous function; may return a Promise.

Inputs: `l`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L72: `( <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-sm"> <span className="text-gray-900"><strong>{l.name}</strong>{l.role === "COORDINATOR" && <span className="ml-2 rounded-md border border-indigo-300 bg-indigo-100 px-2 py-0.5 text-xs font-bold text-indigo-900">Coordinator</span>}</span> <span className="flex items-center gap-3"> {l.role !== "COORDINATOR" && ( <form action={setCoordinatorAction}>{filters}<input type="hidden" name="curriculumCourseId" valu`

### anonymous@89:39

Source lines 89–89; nested in `anonymous@61:26`. Synchronous function; may return a Promise.

Inputs: `f`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L89: `c.lecturers.some((l) => l.facultyUserId === f.userId)`

Returns:

- L89: `!c.lecturers.some((l) => l.facultyUserId === f.userId)`

### anonymous@89:64

Source lines 89–89; nested in `anonymous@89:39`. Synchronous function; may return a Promise.

Inputs: `l`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L89: `l.facultyUserId === f.userId`

### anonymous@89:106

Source lines 89–89; nested in `anonymous@61:26`. Synchronous function; may return a Promise.

Inputs: `f`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L89: `<option key={f.userId} value={f.userId}>{f.name}</option>`

## src/features/e-learning/hod/assignments/level-advisers/UnassignAdviser.tsx

[Open source](../../../../../src/features/e-learning/hod/assignments/level-advisers/UnassignAdviser.tsx) · 10 lines · client component module

Dependencies: `./actions`, `@/features/e-learning/shared/components/SubmitButton`.

### UnassignAdviser

Source lines 4–9. Synchronous function; may return a Promise.

Inputs: `{ assignmentId, facultyUserId, facultyName, sessionId, programmeFilter, levelFilter }: { assignmentId: string; facultyUserId: string; facultyName: string; sessionId: string; programmeFilter: string; levelFilter: string }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L5: `<form action={unassignLevelAdvisorAction} onSubmit={event => { if (!window.confirm(`Unassign ${facultyName} as Level Adviser? Their lecturer account and course assignments will remain unchanged.`)) event.preventDefault(); }} className="mt-3"> <input type="hidden" name="assignmentId" value={assignmentId}/><input type="hidden" name="expectedFacultyUserId" value={facultyUserId}/><input type="hidden" name="session" value={sessionId}/><input type="hidden" name="fProgramme" value={programmeFilter}/><i`

### anonymous@5:61

Source lines 5–5; nested in `UnassignAdviser`. Synchronous function; may return a Promise.

Inputs: `event`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L5: `!window.confirm(`Unassign ${facultyName} as Level Adviser? Their lecturer account and course assignments will remain unchanged.`)` → `event.preventDefault();`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L5: `window.confirm(`Unassign ${facultyName} as Level Adviser? Their lecturer account and course assignments will remain unchanged.`)`
- L5: `event.preventDefault()`

## src/features/e-learning/hod/assignments/level-advisers/actions.ts

[Open source](../../../../../src/features/e-learning/hod/assignments/level-advisers/actions.ts) · 57 lines · server or shared module

Dependencies: `next/navigation`, `next/cache`, `@/services/e-learning/shared/auth`, `@/lib/service-error`, `@/services/e-learning/hod/level-advisors`.

### field

Source lines 14–14. Synchronous function; may return a Promise.

Inputs: `fd: FormData`, `k: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L14: `String(fd.get(k) ?? "")`
- L14: `fd.get(k)`

Returns:

- L14: `String(fd.get(k) ?? "")`

### assignLevelAdvisorAction

Source lines 16–38. Async function.

Inputs: `fd: FormData`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L29: `!(e instanceof ServiceError)` → `throw e;`
- L29: throws `e`
- L35: `field(fd, "fProgramme")` → `q.set("programme", field(fd, "fProgramme"));`
- L36: `field(fd, "fLevel")` → `q.set("level", field(fd, "fLevel"));`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L17: `requireElearningRole(["hod"]).then(requireHodProfile)`
- L17: `requireElearningRole(["hod"])`
- L18: `field(fd, "session")`
- L21: `assignOrChangeLevelAdvisor(hod, { programmeId: field(fd, "programme"), level: Number(field(fd, "level")), academicSessionId: sessionId, facultyUserId: field(fd, "facultyUserId"), })`
- L22: `field(fd, "programme")`
- L23: `Number(field(fd, "level"))`
- L23: `field(fd, "level")`
- L25: `field(fd, "facultyUserId")`
- L27: `encodeURIComponent(r.changed ? "Level Advisor saved." : "No change — that person is already the Level Advisor.")`
- L30: `encodeURIComponent(e.message)`
- L32: `revalidatePath(PAGE)`
- L35: `field(fd, "fProgramme")`
- L35: `q.set("programme", field(fd, "fProgramme"))`
- L35: `field(fd, "fProgramme")`
- L36: `field(fd, "fLevel")`
- L36: `q.set("level", field(fd, "fLevel"))`
- L36: `field(fd, "fLevel")`
- L37: `redirect(`${PAGE}?${q.toString()}&${outcome}`)`
- L37: `q.toString()`

### unassignLevelAdvisorAction

Source lines 40–56. Async function.

Inputs: `fd: FormData`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L47: `!(e instanceof ServiceError)` → `throw e;`
- L47: throws `e`
- L53: `field(fd, "fProgramme")` → `q.set("programme", field(fd, "fProgramme"));`
- L54: `field(fd, "fLevel")` → `q.set("level", field(fd, "fLevel"));`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L41: `requireElearningRole(["hod"]).then(requireHodProfile)`
- L41: `requireElearningRole(["hod"])`
- L44: `unassignLevelAdvisor(hod, field(fd, "assignmentId"), field(fd, "expectedFacultyUserId"))`
- L44: `field(fd, "assignmentId")`
- L44: `field(fd, "expectedFacultyUserId")`
- L45: `encodeURIComponent("Level Advisor unassigned. The lecturer account and course assignments are unchanged.")`
- L48: `encodeURIComponent(e.message)`
- L50: `revalidatePath(PAGE)`
- L51: `revalidatePath("/e-learning/faculty")`
- L52: `field(fd, "session")`
- L53: `field(fd, "fProgramme")`
- L53: `q.set("programme", field(fd, "fProgramme"))`
- L53: `field(fd, "fProgramme")`
- L54: `field(fd, "fLevel")`
- L54: `q.set("level", field(fd, "fLevel"))`
- L54: `field(fd, "fLevel")`
- L55: `redirect(`${PAGE}?${q.toString()}&${outcome}`)`
- L55: `q.toString()`

## src/features/e-learning/hod/assignments/level-advisers/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/hod/assignments/level-advisers/views/PageView.tsx) · 136 lines · server or shared module

Dependencies: `next/link`, `@/services/e-learning/shared/auth`, `@/services/e-learning/hod/level-advisors`, `./actions`, `./UnassignAdviser`, `@/features/e-learning/shared/components/SubmitButton`.

### LevelAdvisorsPage

Source lines 17–135. Async function.

Inputs: `{ searchParams }: { searchParams: Promise<{ session?: string; programme?: string; level?: string; ok?: string; error?: string }> }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L18: `requireElearningRole(["hod"]).then(requireHodProfile)`
- L18: `requireElearningRole(["hod"])`
- L20: `Number(q.level)`
- L21: `listAdvisorContexts(hod, q.session, { programmeId: q.programme \|\| undefined, level: Number.isInteger(levelFilter) && levelFilter > 0 ? levelFilter : undefined, })`
- L23: `Number.isInteger(levelFilter)`
- L41: `sessions.map((s) => <option key={s.id} value={s.id}>{s.name}{s.isCurrent ? " (current)" : ""}</option>)`
- L47: `programmes.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.code})</option>)`
- L53: `levels.map((l) => <option key={l} value={l}>{l} Level</option>)`
- L75: `contexts.map((c) => ( <li key={c.key} className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5"> <div className="flex flex-wrap items-start justify-between gap-3"> <div className="space-y-0.5"> <p className="text-xs font-semibold uppercase tracking-wide text-gray-700">{department.name}</p> <h2 className="text-base font-bold text-gray-900">{c.programme.name} ({c.programme.code})</h2> <p cl`
- L124: `programmes.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.code})</option>)`
- L125: `LEVELS.map((l) => <option key={l} value={l}>{l} Level</option>)`
- L126: `faculty.map((f) => <option key={f.userId} value={f.userId}>{f.name}</option>)`

Returns:

- L28: `( <div className="space-y-6"> <div> <h1 className="text-2xl font-bold text-gray-900">Level Advisors</h1> <p className="text-sm text-gray-800 mt-1">Assign a Level Advisor for each programme and level, per academic session. Faculty who also lecture can be Level Advisors.</p> </div> {q.ok && <div role="status" className="rounded-xl border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-900">{q.ok}</div>} {q.error && <div role="alert" className="rounded-xl border border-red-300 bg-red-50 p`

### fmt

Source lines 26–26; nested in `LevelAdvisorsPage`. Synchronous function; may return a Promise.

Inputs: `d: Date`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L26: `new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" }).format(d)`

Returns:

- L26: `new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" }).format(d)`

### anonymous@41:27

Source lines 41–41; nested in `LevelAdvisorsPage`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L41: `<option key={s.id} value={s.id}>{s.name}{s.isCurrent ? " (current)" : ""}</option>`

### anonymous@47:29

Source lines 47–47; nested in `LevelAdvisorsPage`. Synchronous function; may return a Promise.

Inputs: `p`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L47: `<option key={p.id} value={p.id}>{p.name} ({p.code})</option>`

### anonymous@53:25

Source lines 53–53; nested in `LevelAdvisorsPage`. Synchronous function; may return a Promise.

Inputs: `l`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L53: `<option key={l} value={l}>{l} Level</option>`

### anonymous@75:29

Source lines 75–113; nested in `LevelAdvisorsPage`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L82: `c.sources.join(" · ")`
- L97: `faculty.map((f) => <option key={f.userId} value={f.userId}>{f.name}</option>)`
- L108: `c.assignment.history.map((h, i) => <li key={i}>{fmt(h.at)} — {h.from === "—" ? "assigned" : `changed from ${h.from} to`} <strong>{h.to}</strong></li>)`

Returns:

- L75: `( <li key={c.key} className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5"> <div className="flex flex-wrap items-start justify-between gap-3"> <div className="space-y-0.5"> <p className="text-xs font-semibold uppercase tracking-wide text-gray-700">{department.name}</p> <h2 className="text-base font-bold text-gray-900">{c.programme.name} ({c.programme.code})</h2> <p className="text-sm text-gray-900"><strong>{c.level} Level</strong> · Session <strong>{session.name}</strong></p> <p classN`

### anonymous@97:36

Source lines 97–97; nested in `anonymous@75:29`. Synchronous function; may return a Promise.

Inputs: `f`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L97: `<option key={f.userId} value={f.userId}>{f.name}</option>`

### anonymous@108:51

Source lines 108–108; nested in `anonymous@75:29`. Synchronous function; may return a Promise.

Inputs: `h`, `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L108: `fmt(h.at)`

Returns:

- L108: `<li key={i}>{fmt(h.at)} — {h.from === "—" ? "assigned" : `changed from ${h.from} to`} <strong>{h.to}</strong></li>`

### anonymous@124:146

Source lines 124–124; nested in `LevelAdvisorsPage`. Synchronous function; may return a Promise.

Inputs: `p`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L124: `<option key={p.id} value={p.id}>{p.name} ({p.code})</option>`

### anonymous@125:134

Source lines 125–125; nested in `LevelAdvisorsPage`. Synchronous function; may return a Promise.

Inputs: `l`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L125: `<option key={l} value={l}>{l} Level</option>`

### anonymous@126:152

Source lines 126–126; nested in `LevelAdvisorsPage`. Synchronous function; may return a Promise.

Inputs: `f`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L126: `<option key={f.userId} value={f.userId}>{f.name}</option>`

## src/features/e-learning/hod/curriculum/[id]/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/hod/curriculum/[id]/views/PageView.tsx) · 97 lines · server or shared module

Dependencies: `@/features/e-learning/shared/components/CourseMeta`, `@/services/e-learning/shared/auth`, `@/services/e-learning/hod/curriculum-review`, `@/services/e-learning/shared/curriculum/level-advisor-checklist`, `@/lib/database/elearning`, `@/services/e-learning/shared/identity`, `@/lib/service-error`, `../actions`, `@/features/e-learning/shared/components/SubmitButton`.

### HodCurriculumPage

Source lines 15–96. Async function.

Inputs: `{ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; error?: string }> }`.

Direct database API call sites: **1** (`elearningDb.facultyProfile.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L23: `!(e instanceof ServiceError)` → `throw e;`
- L23: throws `e`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L16: `requireElearningRole(["hod"]).then(requireHodProfile)`
- L16: `requireElearningRole(["hod"])`
- L21: `getCurriculumForHod(hod, id)`
- L26: `levelAdvisorChecklist(c.id)`
- L27: `elearningDb.facultyProfile.findMany({ where: { departmentId: hod.departmentId }, select: { userId: true } })`
- L28: `resolveIdentities([...faculty.map((f) => f.userId), ...checklist.flatMap((x) => (x.facultyUserId ? [x.facultyUserId] : []))])`
- L28: `faculty.map((f) => f.userId)`
- L28: `checklist.flatMap((x) => (x.facultyUserId ? [x.facultyUserId] : []))`
- L29: `c.courses.reduce((n, x) => n + x.creditUnits, 0)`
- L37: `c.status.replaceAll("_", " ")`
- L51: `c.courses.map((x) => ( <tr key={x.id}> <td className="px-3 py-2.5 font-semibold text-gray-900 whitespace-nowrap">{x.course.code}</td><td className="px-3 py-2.5 text-gray-800">{x.course.title}</td> <td className="px-3 py-2.5" colSpan={3}><CourseMeta level={x.level} units={x.creditUnits} type={x.courseType} /></td> <td className="px-3 py-2.5"><span className={`inline-flex rounded-md border px-2 py-0`
- L64: `checklist.map((row) => ( <form key={row.level} action={assignLevelAdvisorAction} className="flex flex-col sm:flex-row sm:items-center gap-2"> <input type="hidden" name="curriculumId" value={c.id} /><input type="hidden" name="level" value={row.level} /> <span className="w-28 text-sm font-medium text-gray-800">{row.level} Level</span> <span className={`w-32 text-xs font-semibold ${row.assigned ? "te`

Returns:

- L24: `<div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">{e.message}</div>`
- L32: `( <div className="space-y-6"> <div> <h1 className="text-2xl font-bold text-gray-900">{c.programme.name} ({c.programme.code})</h1> <p className="text-sm text-gray-900">Session <strong>{c.academicSession.name}</strong> · Semester <strong>{c.semester.name}</strong> · {c.programme.department.name}</p> <p className="mt-1 text-sm font-bold text-gray-900">Total Courses: {c.courses.length} <span className="mx-2 text-gray-400">\|</span> Total Units: {units} <span className="mx-2 text-gray-400">\|</span> St`

### anonymous@28:57

Source lines 28–28; nested in `HodCurriculumPage`. Synchronous function; may return a Promise.

Inputs: `f`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L28: `f.userId`

### anonymous@28:96

Source lines 28–28; nested in `HodCurriculumPage`. Synchronous function; may return a Promise.

Inputs: `x`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L28: `(x.facultyUserId ? [x.facultyUserId] : [])`

### anonymous@29:34

Source lines 29–29; nested in `HodCurriculumPage`. Synchronous function; may return a Promise.

Inputs: `n`, `x`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L29: `n + x.creditUnits`

### anonymous@51:28

Source lines 51–57; nested in `HodCurriculumPage`. Synchronous function; may return a Promise.

Inputs: `x`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L51: `( <tr key={x.id}> <td className="px-3 py-2.5 font-semibold text-gray-900 whitespace-nowrap">{x.course.code}</td><td className="px-3 py-2.5 text-gray-800">{x.course.title}</td> <td className="px-3 py-2.5" colSpan={3}><CourseMeta level={x.level} units={x.creditUnits} type={x.courseType} /></td> <td className="px-3 py-2.5"><span className={`inline-flex rounded-md border px-2 py-0.5 text-xs font-bold ${x.source === "CCMAS" ? "bg-indigo-100 text-indigo-900 border-indigo-300" : "bg-emerald-100 text-em`

### anonymous@64:24

Source lines 64–75; nested in `HodCurriculumPage`. Synchronous function; may return a Promise.

Inputs: `row`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L71: `faculty.map((f) => <option key={f.userId} value={f.userId}>{fullName(names.get(f.userId))}</option>)`

Returns:

- L64: `( <form key={row.level} action={assignLevelAdvisorAction} className="flex flex-col sm:flex-row sm:items-center gap-2"> <input type="hidden" name="curriculumId" value={c.id} /><input type="hidden" name="level" value={row.level} /> <span className="w-28 text-sm font-medium text-gray-800">{row.level} Level</span> <span className={`w-32 text-xs font-semibold ${row.assigned ? "text-green-700" : "text-red-700"}`}>{row.assigned ? "Assigned" : "Not Assigned"}</span> <select name="facultyUserId" required`

### anonymous@71:28

Source lines 71–71; nested in `anonymous@64:24`. Synchronous function; may return a Promise.

Inputs: `f`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L71: `fullName(names.get(f.userId))`
- L71: `names.get(f.userId)`

Returns:

- L71: `<option key={f.userId} value={f.userId}>{fullName(names.get(f.userId))}</option>`

## src/features/e-learning/hod/curriculum/actions.ts

[Open source](../../../../../src/features/e-learning/hod/curriculum/actions.ts) · 50 lines · server or shared module

Dependencies: `next/navigation`, `next/cache`, `@/services/e-learning/shared/auth`, `@/lib/service-error`, `@/services/e-learning/hod/curriculum-review`, `@/services/e-learning/hod/level-advisors`.

### field

Source lines 10–10. Synchronous function; may return a Promise.

Inputs: `fd: FormData`, `k: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L10: `String(fd.get(k) ?? "")`
- L10: `fd.get(k)`

Returns:

- L10: `String(fd.get(k) ?? "")`

### run

Source lines 12–23. Async function.

Inputs: `fd: FormData`, `work: () => Promise<string>`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L18: `!(e instanceof ServiceError)` → `throw e;`
- L18: throws `e`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L13: `field(fd, "curriculumId")`
- L16: `encodeURIComponent(await work())`
- L16: `work()`
- L19: `encodeURIComponent(e.message)`
- L21: `revalidatePath(`/e-learning/hod/curriculum/${id}`)`
- L22: `redirect(`/e-learning/hod/curriculum/${id}?${outcome}`)`

### assignLevelAdvisorAction

Source lines 25–33. Async function.

Inputs: `fd: FormData`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L26: `requireElearningRole(["hod"]).then(requireHodProfile)`
- L26: `requireElearningRole(["hod"])`
- L27: `run(fd, async () => { // Programme and session come from the curriculum itself (department-checked), not from the form. const c = await getCurriculumForHod(hod, field(fd, "curriculumId")); await assignOrChangeLevelAdvisor(hod, { facultyUserId: field(fd, "facultyUserId"), programmeId: c.programmeId, level: Number(field(fd, "level")), academicSessionId: c.academicSessionId }); return "Level Advisor `

### anonymous@27:17

Source lines 27–32; nested in `assignLevelAdvisorAction`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L29: `getCurriculumForHod(hod, field(fd, "curriculumId"))`
- L29: `field(fd, "curriculumId")`
- L30: `assignOrChangeLevelAdvisor(hod, { facultyUserId: field(fd, "facultyUserId"), programmeId: c.programmeId, level: Number(field(fd, "level")), academicSessionId: c.academicSessionId })`
- L30: `field(fd, "facultyUserId")`
- L30: `Number(field(fd, "level"))`
- L30: `field(fd, "level")`

Returns:

- L31: `"Level Advisor assigned."`

### returnCurriculumAction

Source lines 35–41. Async function.

Inputs: `fd: FormData`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L36: `requireElearningRole(["hod"]).then(requireHodProfile)`
- L36: `requireElearningRole(["hod"])`
- L37: `run(fd, async () => { await hodReturnCurriculum(hod, field(fd, "curriculumId"), field(fd, "note")); return "Returned to DAPU with your note."; })`

### anonymous@37:17

Source lines 37–40; nested in `returnCurriculumAction`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L38: `hodReturnCurriculum(hod, field(fd, "curriculumId"), field(fd, "note"))`
- L38: `field(fd, "curriculumId")`
- L38: `field(fd, "note")`

Returns:

- L39: `"Returned to DAPU with your note."`

### approveCurriculumAction

Source lines 43–49. Async function.

Inputs: `fd: FormData`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L44: `requireElearningRole(["hod"]).then(requireHodProfile)`
- L44: `requireElearningRole(["hod"])`
- L45: `run(fd, async () => { await hodApproveCurriculum(hod, field(fd, "curriculumId")); return "Course structure approved and published — students can now see it."; })`

### anonymous@45:17

Source lines 45–48; nested in `approveCurriculumAction`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L46: `hodApproveCurriculum(hod, field(fd, "curriculumId"))`
- L46: `field(fd, "curriculumId")`

Returns:

- L47: `"Course structure approved and published — students can now see it."`

## src/features/e-learning/hod/curriculum/views/Loading.tsx

[Open source](../../../../../src/features/e-learning/hod/curriculum/views/Loading.tsx) · 3 lines · server or shared module

Dependencies: `../../_components/Skeletons`.

### Loading

Source lines 2–2. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L2: `<LoadingRegion label="Loading course structures"><HeaderBones /><FiltersBones /><TableBones rows={5} cols={5} /></LoadingRegion>`

## src/features/e-learning/hod/curriculum/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/hod/curriculum/views/PageView.tsx) · 87 lines · server or shared module

Dependencies: `next/link`, `@/services/e-learning/shared/auth`, `@/services/e-learning/hod/curriculum-review`.

### ViewCourseStructuresPage

Source lines 16–86. Async function.

Inputs: `{ searchParams }: { searchParams: Promise<{ programme?: string; level?: string }> }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L17: `requireElearningRole(["hod"]).then(requireHodProfile)`
- L17: `requireElearningRole(["hod"])`
- L19: `Number(q.level)`
- L20: `listCurriculaForHod(hod, { programmeId: q.programme \|\| undefined, level: Number.isInteger(level) && level > 0 ? level : undefined, })`
- L22: `Number.isInteger(level)`
- L37: `programmes.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.code})</option>)`
- L43: `levels.map((l) => <option key={l} value={l}>{l} Level</option>)`
- L58: `structures.map((c) => { const st = STATUS[c.status] ?? { label: c.status, cls: "bg-gray-200 text-gray-900" }; return ( <li key={c.id}> <Link href={`/e-learning/hod/curriculum/${c.id}`} className="block rounded-2xl border border-gray-200 bg-white p-4 sm:p-5 hover:border-blue-400"> <div className="flex flex-wrap items-start justify-between gap-3"> <div> <p className="text-base font-bold text-gray-90`

Returns:

- L26: `( <div className="space-y-6"> <div> <h1 className="text-2xl font-bold text-gray-900">View Course Structures</h1> <p className="text-sm text-gray-800 mt-1">Course structures submitted to your department by DAPU. Open one to review, assign Level Advisors, and approve or return it.</p> </div> <form method="get" className="rounded-2xl border border-gray-200 bg-white p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"> <label className="block text-xs font-semibold text-gray-800 space-y-1">Programme `

### anonymous@37:29

Source lines 37–37; nested in `ViewCourseStructuresPage`. Synchronous function; may return a Promise.

Inputs: `p`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L37: `<option key={p.id} value={p.id}>{p.name} ({p.code})</option>`

### anonymous@43:25

Source lines 43–43; nested in `ViewCourseStructuresPage`. Synchronous function; may return a Promise.

Inputs: `l`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L43: `<option key={l} value={l}>{l} Level</option>`

### anonymous@58:27

Source lines 58–81; nested in `ViewCourseStructuresPage`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L71: `c.byLevel.map((lv) => ( <span key={lv.level} className={`rounded-md border px-2.5 py-1 text-xs font-bold ${lv.level === level ? "bg-blue-100 text-blue-900 border-blue-400" : "bg-gray-100 text-gray-900 border-gray-400"}`}> {lv.level} Level · {lv.courses} course{lv.courses === 1 ? "" : "s"} · {lv.units} units </span> ))`

Returns:

- L60: `( <li key={c.id}> <Link href={`/e-learning/hod/curriculum/${c.id}`} className="block rounded-2xl border border-gray-200 bg-white p-4 sm:p-5 hover:border-blue-400"> <div className="flex flex-wrap items-start justify-between gap-3"> <div> <p className="text-base font-bold text-gray-900">{c.programme.name} ({c.programme.code})</p> <p className="text-sm text-gray-900">Session <strong>{c.academicSession.name}</strong> · Semester <strong>{c.semester.name}</strong></p> </div> <span className={`rounded-`

### anonymous@71:36

Source lines 71–75; nested in `anonymous@58:27`. Synchronous function; may return a Promise.

Inputs: `lv`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L71: `( <span key={lv.level} className={`rounded-md border px-2.5 py-1 text-xs font-bold ${lv.level === level ? "bg-blue-100 text-blue-900 border-blue-400" : "bg-gray-100 text-gray-900 border-gray-400"}`}> {lv.level} Level · {lv.courses} course{lv.courses === 1 ? "" : "s"} · {lv.units} units </span> )`

## src/features/e-learning/hod/dashboard/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/hod/dashboard/views/PageView.tsx) · 57 lines · server or shared module

Dependencies: `next/link`, `@/services/e-learning/shared/auth`, `@/services/e-learning/shared/academic-calendar`, `@/lib/database/elearning`, `@/services/e-learning/hod/registration-approvals`, `@/services/e-learning/hod/result-approvals`.

### HodDashboardPage

Source lines 14–56. Async function.

Inputs: none.

Direct database API call sites: **1** (`elearningDb.hodProfile.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L15: `requireElearningRole(["hod"])`
- L16: `Promise.all([ getCurrentAcademicContext(), elearningDb.hodProfile.findUnique({ where: { userId: session.user.id }, include: { department: true } }), ])`
- L17: `getCurrentAcademicContext()`
- L18: `elearningDb.hodProfile.findUnique({ where: { userId: session.user.id }, include: { department: true } })`
- L22: `Promise.all([getPendingRegistrationApprovals(profile, academicContext), getPendingResultApprovals(profile, academicContext)])`
- L22: `getPendingRegistrationApprovals(profile, academicContext)`
- L22: `getPendingResultApprovals(profile, academicContext)`

Returns:

- L25: `( <div className="space-y-6"> <div> <h1 className="text-2xl font-bold text-gray-900">Welcome, {session.user.firstName}</h1> <p className="text-gray-500 text-sm mt-1"> {profile ? `Head of Department — ${profile.department.name}` : "No HOD profile set up for this account yet"} </p> </div> <div className="rounded-2xl border border-gray-100 bg-white p-5"> <p className="text-xs font-medium uppercase tracking-wide text-gray-400 mb-1.5">Academic Session</p> <p className="text-lg font-semibold text-gray`

## src/features/e-learning/hod/views/Loading.tsx

[Open source](../../../../../src/features/e-learning/hod/views/Loading.tsx) · 3 lines · server or shared module

Dependencies: `../_components/Skeletons`.

### Loading

Source lines 2–2. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L2: `<LoadingRegion label="Loading"><HeaderBones /><FiltersBones /><ListBones rows={5} /></LoadingRegion>`

## src/features/e-learning/hod/results/by-course/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/hod/results/by-course/views/PageView.tsx) · 79 lines · server or shared module

Dependencies: `@/services/e-learning/shared/auth`, `@/services/e-learning/shared/academic-calendar`, `@/services/e-learning/hod/results`, `@/services/e-learning/hod/assignments`.

### ResultsByCoursePage

Source lines 11–78. Async function.

Inputs: `{ searchParams }: { searchParams: Promise<{ courseId?: string }> }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L17: `!academicContext?.session || !academicContext.semester` → `{ return <p className="text-sm text-gray-500">No current academic session/semester is set yet.</p>; }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L13: `requireElearningRole(["hod"])`
- L14: `requireHodProfile(session)`
- L15: `getCurrentAcademicContext()`
- L21: `getDepartmentCourses(hod.departmentId)`
- L24: `getResultsByCourse(selectedCourseId, academicContext.session.id, academicContext.semester.id)`
- L34: `courses.map((c) => ( <option key={c.id} value={c.id}> {c.code} — {c.title} </option> ))`
- L61: `results.map((r) => ( <tr key={r.id}> <td className="px-4 py-2.5"> <p className="font-medium text-gray-900">{r.studentName}</p> <p className="text-xs text-gray-500">{r.matricNumber ?? "—"}</p> </td> <td className="px-4 py-2.5 text-gray-700">{r.totalScore ?? "—"}</td> <td className="px-4 py-2.5 text-gray-700">{r.grade ?? "—"}</td> <td className="px-4 py-2.5 text-xs text-gray-400">{r.status}</td> </t`

Returns:

- L18: `<p className="text-sm text-gray-500">No current academic session/semester is set yet.</p>`
- L27: `( <div className="space-y-6"> <h1 className="text-2xl font-bold text-gray-900">Results by Course</h1> <form className="flex items-center gap-2"> <label className="text-sm text-gray-600">Course</label> <select name="courseId" defaultValue={selectedCourseId} className="border border-gray-200 rounded-lg px-3 py-2 text-sm"> {courses.map((c) => ( <option key={c.id} value={c.id}> {c.code} — {c.title} </option> ))} </select> <button type="submit" className="px-3 py-2 rounded-lg bg-gray-900 text-white t`

### anonymous@34:24

Source lines 34–38; nested in `ResultsByCoursePage`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L34: `( <option key={c.id} value={c.id}> {c.code} — {c.title} </option> )`

### anonymous@61:28

Source lines 61–71; nested in `ResultsByCoursePage`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L61: `( <tr key={r.id}> <td className="px-4 py-2.5"> <p className="font-medium text-gray-900">{r.studentName}</p> <p className="text-xs text-gray-500">{r.matricNumber ?? "—"}</p> </td> <td className="px-4 py-2.5 text-gray-700">{r.totalScore ?? "—"}</td> <td className="px-4 py-2.5 text-gray-700">{r.grade ?? "—"}</td> <td className="px-4 py-2.5 text-xs text-gray-400">{r.status}</td> </tr> )`

## src/features/e-learning/hod/results/by-level/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/hod/results/by-level/views/PageView.tsx) · 91 lines · server or shared module

Dependencies: `@/services/e-learning/shared/auth`, `@/services/e-learning/shared/academic-calendar`, `@/services/e-learning/hod/results`.

### ResultsByLevelPage

Source lines 12–90. Async function.

Inputs: `{ searchParams }: { searchParams: Promise<{ level?: string }> }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L19: `!academicContext?.session || !academicContext.semester` → `{ return <p className="text-sm text-gray-500">No current academic session/semester is set yet.</p>; }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L14: `requireElearningRole(["hod"])`
- L15: `requireHodProfile(session)`
- L16: `getCurrentAcademicContext()`
- L17: `Number(levelParam ?? "300")`
- L23: `getResultsByLevel(hod.departmentId, level, academicContext.session.id, academicContext.semester.id)`
- L37: `LEVELS.map((l) => ( <option key={l} value={l}> {l} Level </option> ))`
- L58: `courses.map((c) => ( <th key={c.id} className="text-left font-medium px-3 py-3"> {c.code} </th> ))`
- L67: `rows.map((row) => ( <tr key={row.studentUserId}> <td className="px-4 py-2.5 text-gray-900 font-medium"> {row.name} <div className="text-xs text-gray-400 font-normal">{row.matricNumber ?? "—"}</div> </td> {courses.map((c) => { const result = row.scoresByCourseId.get(c.id); return ( <td key={c.id} className="px-3 py-2.5 text-gray-700"> {result?.totalScore ?? "—"} </td> ); })} <td className="px-4 py-`

Returns:

- L20: `<p className="text-sm text-gray-500">No current academic session/semester is set yet.</p>`
- L25: `( <div className="space-y-6"> <div> <h1 className="text-2xl font-bold text-gray-900">Results by Level</h1> <p className="text-gray-500 text-sm mt-1"> {academicContext.session.name} · {academicContext.semester.name} </p> </div> <form className="flex items-center gap-2"> <label className="text-sm text-gray-600">Level</label> <select name="level" defaultValue={level} className="border border-gray-200 rounded-lg px-3 py-2 text-sm"> {LEVELS.map((l) => ( <option key={l} value={l}> {l} Level </option> `

### anonymous@37:23

Source lines 37–41; nested in `ResultsByLevelPage`. Synchronous function; may return a Promise.

Inputs: `l`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L37: `( <option key={l} value={l}> {l} Level </option> )`

### anonymous@58:30

Source lines 58–62; nested in `ResultsByLevelPage`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L58: `( <th key={c.id} className="text-left font-medium px-3 py-3"> {c.code} </th> )`

### anonymous@67:25

Source lines 67–83; nested in `ResultsByLevelPage`. Synchronous function; may return a Promise.

Inputs: `row`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L73: `courses.map((c) => { const result = row.scoresByCourseId.get(c.id); return ( <td key={c.id} className="px-3 py-2.5 text-gray-700"> {result?.totalScore ?? "—"} </td> ); })`
- L81: `row.gpa?.toFixed(2)`

Returns:

- L67: `( <tr key={row.studentUserId}> <td className="px-4 py-2.5 text-gray-900 font-medium"> {row.name} <div className="text-xs text-gray-400 font-normal">{row.matricNumber ?? "—"}</div> </td> {courses.map((c) => { const result = row.scoresByCourseId.get(c.id); return ( <td key={c.id} className="px-3 py-2.5 text-gray-700"> {result?.totalScore ?? "—"} </td> ); })} <td className="px-4 py-2.5 text-gray-900 font-medium">{row.gpa?.toFixed(2) ?? "—"}</td> </tr> )`

### anonymous@73:32

Source lines 73–80; nested in `anonymous@67:25`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L74: `row.scoresByCourseId.get(c.id)`

Returns:

- L75: `( <td key={c.id} className="px-3 py-2.5 text-gray-700"> {result?.totalScore ?? "—"} </td> )`

## src/features/e-learning/hod/results/by-student/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/hod/results/by-student/views/PageView.tsx) · 95 lines · server or shared module

Dependencies: `@/services/e-learning/shared/auth`, `@/services/e-learning/hod/results`.

### ResultsByStudentPage

Source lines 9–94. Async function.

Inputs: `{ searchParams, }: { searchParams: Promise<{ q?: string; studentUserId?: string }>; }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L15: `requireElearningRole(["hod"])`
- L16: `requireHodProfile(session)`
- L18: `findStudentsByQuery(hod.departmentId, q)`
- L19: `getResultsByStudent(studentUserId)`
- L20: `matches.find((m) => m.userId === studentUserId)`
- L42: `matches.map((m) => ( <a key={m.userId} href={`?q=${encodeURIComponent(q ?? "")}&studentUserId=${m.userId}`} className="block px-5 py-3 text-sm hover:bg-gray-50 transition" > <span className="font-medium text-gray-900">{m.name}</span>{" "} <span className="text-gray-500">{m.matricNumber}</span> </a> ))`
- L75: `results.map((r) => ( <tr key={r.id}> <td className="px-4 py-2.5 text-gray-700"> {r.academicSession.name} · {r.semester.name} </td> <td className="px-4 py-2.5 font-medium text-gray-900">{r.course.code}</td> <td className="px-4 py-2.5 text-gray-700">{r.totalScore ?? "—"}</td> <td className="px-4 py-2.5 text-gray-700">{r.grade ?? "—"}</td> <td className="px-4 py-2.5 text-xs text-gray-400">{r.status}<`

Returns:

- L22: `( <div className="space-y-6"> <h1 className="text-2xl font-bold text-gray-900">Results by Student</h1> <form className="flex items-center gap-2"> <input name="q" defaultValue={q} placeholder="Search by matric number…" className="flex-1 max-w-sm border border-gray-200 rounded-lg px-3 py-2 text-sm" /> <button type="submit" className="px-3 py-2 rounded-lg bg-gray-900 text-white text-xs font-medium"> Search </button> </form> {q && matches.length === 0 && <p className="text-sm text-gray-400">No match`

### anonymous@20:40

Source lines 20–20; nested in `ResultsByStudentPage`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L20: `m.userId === studentUserId`

### anonymous@42:24

Source lines 42–51; nested in `ResultsByStudentPage`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L45: `encodeURIComponent(q ?? "")`

Returns:

- L42: `( <a key={m.userId} href={`?q=${encodeURIComponent(q ?? "")}&studentUserId=${m.userId}`} className="block px-5 py-3 text-sm hover:bg-gray-50 transition" > <span className="font-medium text-gray-900">{m.name}</span>{" "} <span className="text-gray-500">{m.matricNumber}</span> </a> )`

### anonymous@75:32

Source lines 75–85; nested in `ResultsByStudentPage`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L75: `( <tr key={r.id}> <td className="px-4 py-2.5 text-gray-700"> {r.academicSession.name} · {r.semester.name} </td> <td className="px-4 py-2.5 font-medium text-gray-900">{r.course.code}</td> <td className="px-4 py-2.5 text-gray-700">{r.totalScore ?? "—"}</td> <td className="px-4 py-2.5 text-gray-700">{r.grade ?? "—"}</td> <td className="px-4 py-2.5 text-xs text-gray-400">{r.status}</td> </tr> )`

## src/features/e-learning/hod/results/views/Loading.tsx

[Open source](../../../../../src/features/e-learning/hod/results/views/Loading.tsx) · 3 lines · server or shared module

Dependencies: `../../_components/Skeletons`.

### Loading

Source lines 2–2. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L2: `<LoadingRegion label="Loading results"><HeaderBones /><Bone className="h-10 w-full max-w-md" /><TableBones rows={7} cols={5} /></LoadingRegion>`

