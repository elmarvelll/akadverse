> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../../../README.md) and dated audit evidence for current paths and verification.

# E Learning ui faculty function reference

[Inspection guide](../README.md) · [Source inventory](../source-inventory.md)

Generated from TypeScript syntax. Entries include private helpers, components, event handlers, effects, and anonymous callbacks. Calls and guards are lexical source order, **not an execution trace**. Each function owns its immediate body; nested callbacks have separate entries. A database call site is not an SQL count. Imported helpers can add work. Full source links provide uncropped expressions.

## src/features/e-learning/faculty/components/ConfirmSubmitButton.tsx

[Open source](../../../../../src/features/e-learning/faculty/components/ConfirmSubmitButton.tsx) · 23 lines · client component module

Dependencies: `react-dom`, `lucide-react`.

### ConfirmSubmitButton

Source lines 9–22. Synchronous function; may return a Promise.

Inputs: `{ message, className = "", disabled, children }: { message: string; className?: string; disabled?: boolean; children: React.ReactNode }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L10: `useFormStatus()`

Returns:

- L11: `( <button type="submit" disabled={disabled \|\| pending} aria-busy={pending} className={`${className} ${pending ? "cursor-wait opacity-70" : ""}`} onClick={(e) => { if (!window.confirm(message)) e.preventDefault(); }} > {pending ? <span className="inline-flex items-center justify-center gap-1.5"><Loader2 size={14} className="animate-spin shrink-0" aria-hidden /><span>{children}</span></span> : children} </button> )`

### anonymous@17:16

Source lines 17–17; nested in `ConfirmSubmitButton`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L17: `!window.confirm(message)` → `e.preventDefault();`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L17: `window.confirm(message)`
- L17: `e.preventDefault()`

## src/features/e-learning/faculty/classroom/[sessionId]/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/faculty/classroom/[sessionId]/views/PageView.tsx) · 21 lines · server or shared module

Dependencies: `@/services/e-learning/shared/auth`, `@/services/e-learning/classroom/access`, `@/services/e-learning/shared/course-materials/offering-access`, `@/features/e-learning/shared/components/classroom/TeacherRoom`.

### FacultyClassroomRoomPage

Source lines 11–20. Async function.

Inputs: `{ params }: { params: Promise<{ sessionId: string }> }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L16: `classroom.status !== "LIVE"` → `return <Ended backHref={backHref} message="This class has ended." />;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L13: `requireElearningRole(["faculty"])`
- L14: `requireClassroomRole({ id: session.user.id, role: "faculty" }, sessionId)`
- L18: `loadOffering(classroom.courseOfferingId)`

Returns:

- L16: `<Ended backHref={backHref} message="This class has ended." />`
- L19: `<TeacherRoom sessionId={sessionId} courseLabel={`${course.code} · ${course.title}`} backHref={backHref} />`

## src/features/e-learning/faculty/classroom/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/faculty/classroom/views/PageView.tsx) · 50 lines · server or shared module

Dependencies: `next/link`, `@/services/e-learning/shared/auth`, `@/services/e-learning/shared/academic-calendar`, `@/services/e-learning/classroom/sessions`, `@/features/e-learning/shared/components/classroom/StartClassButton`.

### FacultyClassroomPage

Source lines 12–49. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L15: `!ctx?.session || !ctx.semester` → `return <p className="text-sm text-gray-800">No current academic session/semester is set yet.</p>;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L13: `requireElearningRole(["faculty"])`
- L14: `getCurrentAcademicContext()`
- L16: `listTeacherClassrooms(session.user.id, ctx)`
- L28: `subjects.map((s) => ( <li key={s.offeringId} className="rounded-2xl border border-gray-200 bg-white p-5"> <div className="flex items-start justify-between gap-2"> <p className="text-xs font-medium uppercase tracking-wide text-blue-700">{s.code}</p> {s.liveSessionId && <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-800">Live now</span>} </div> <p className="mt-1`

Returns:

- L15: `<p className="text-sm text-gray-800">No current academic session/semester is set yet.</p>`
- L18: `( <div className="space-y-6"> <div> <h1 className="text-2xl font-bold text-gray-900">Classroom</h1> <p className="mt-1 text-sm text-gray-800">Teach a live class for one of your subjects. {ctx.session.name} · {ctx.semester.name}</p> </div> {subjects.length === 0 ? ( <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-800">No subjects have been assigned to you this semester yet.</div> ) : ( <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2"> {subjects.m`

### anonymous@28:25

Source lines 28–44; nested in `FacultyClassroomPage`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L28: `( <li key={s.offeringId} className="rounded-2xl border border-gray-200 bg-white p-5"> <div className="flex items-start justify-between gap-2"> <p className="text-xs font-medium uppercase tracking-wide text-blue-700">{s.code}</p> {s.liveSessionId && <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-800">Live now</span>} </div> <p className="mt-1 text-sm font-semibold text-gray-900">{s.title}</p> <p className="mt-1 text-xs text-gray-700">{s.programmeName} · {s.lev`

## src/features/e-learning/faculty/dashboard/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/faculty/dashboard/views/PageView.tsx) · 91 lines · server or shared module

Dependencies: `next/link`, `@/services/e-learning/shared/auth`, `@/services/e-learning/shared/academic-calendar`, `@/lib/database/elearning`, `@/services/e-learning/faculty/assigned-courses`, `@/services/e-learning/faculty/timetable`.

### FacultyDashboardPage

Source lines 24–90. Async function.

Inputs: none.

Direct database API call sites: **1** (`elearningDb.facultyProfile.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L25: `requireElearningRole(["faculty"])`
- L26: `Promise.all([ getCurrentAcademicContext(), elearningDb.facultyProfile.findUnique({ where: { userId: session.user.id }, include: { department: true } }), ])`
- L27: `getCurrentAcademicContext()`
- L28: `elearningDb.facultyProfile.findUnique({ where: { userId: session.user.id }, include: { department: true } })`
- L31: `Promise.all([ getAssignedCourses(session.user.id, academicContext), getFacultyTimetable(session.user.id, academicContext), ])`
- L32: `getAssignedCourses(session.user.id, academicContext)`
- L33: `getFacultyTimetable(session.user.id, academicContext)`
- L76: `timetable.map((entry) => ( <li key={entry.id} className="py-2.5 flex flex-wrap items-center justify-between text-sm gap-2"> <span className="text-gray-800"> <span className="font-medium">{DAY_LABELS[entry.dayOfWeek]}</span> {entry.startTime}–{entry.endTime} ·{" "} {entry.course.code} · {entry.course.department?.name ?? "Shared"} </span> <span className="text-gray-500">{entry.venue}</span> </li> ))`

Returns:

- L36: `( <div className="space-y-6"> <div> <h1 className="text-2xl font-bold text-gray-900">Welcome, {session.user.firstName}</h1> <p className="text-gray-500 text-sm mt-1"> {academicContext?.session?.name ?? "No current academic session set"} {academicContext?.semester ? ` · ${academicContext.semester.name}` : ""} </p> </div> {profile?.isLevelAdviser && ( <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-800"> You are the Level Adviser for {profile.levelAdviserOf} Lev`

### anonymous@76:28

Source lines 76–84; nested in `FacultyDashboardPage`. Synchronous function; may return a Promise.

Inputs: `entry`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L76: `( <li key={entry.id} className="py-2.5 flex flex-wrap items-center justify-between text-sm gap-2"> <span className="text-gray-800"> <span className="font-medium">{DAY_LABELS[entry.dayOfWeek]}</span> {entry.startTime}–{entry.endTime} ·{" "} {entry.course.code} · {entry.course.department?.name ?? "Shared"} </span> <span className="text-gray-500">{entry.venue}</span> </li> )`

## src/features/e-learning/faculty/level-adviser/actions.ts

[Open source](../../../../../src/features/e-learning/faculty/level-adviser/actions.ts) · 49 lines · server or shared module

Dependencies: `next/navigation`, `next/cache`, `@/services/e-learning/shared/auth`, `@/services/e-learning/shared/academic-calendar`, `@/lib/service-error`, `@/services/e-learning/level-adviser/registrations`.

### run

Source lines 20–33. Async function.

Inputs: `work: (adviser: Awaited<ReturnType<typeof requireLevelAdviserProfile>>) => Promise<string>`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L27: `!(e instanceof ServiceError)` → `throw e;`
- L27: throws `e`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L21: `requireElearningRole(["faculty"])`
- L22: `requireLevelAdviserProfile(session)`
- L25: `encodeURIComponent(await work(adviser))`
- L25: `work(adviser)`
- L28: `encodeURIComponent(e.message)`
- L30: `revalidatePath(PAGE)`
- L31: `revalidatePath("/e-learning/faculty/level-adviser/registrations")`
- L32: `redirect(`${PAGE}?${outcome}`)`

### approveRegistrationAction

Source lines 35–37. Async function.

Inputs: `fd: FormData`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L36: `run(async (adviser) => { await approveRegistration(adviser, String(fd.get("registrationId") ?? "")); return "Registration approved and sent to the HOD."; })`

### anonymous@36:13

Source lines 36–36; nested in `approveRegistrationAction`. Async function.

Inputs: `adviser`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L36: `approveRegistration(adviser, String(fd.get("registrationId") ?? ""))`
- L36: `String(fd.get("registrationId") ?? "")`
- L36: `fd.get("registrationId")`

Returns:

- L36: `"Registration approved and sent to the HOD."`

### approveAllAction

Source lines 39–44. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L40: `run(async (adviser) => { const r = await approveAll(adviser, await getCurrentAcademicContext()); return r.approved === 0 ? "There were no registrations waiting for you." : `Approved ${r.approved} registration${r.approved === 1 ? "" : "s"} and sent ${r.approved === 1 ? "it" : "them"} to the HOD.`; })`

### anonymous@40:13

Source lines 40–43; nested in `approveAllAction`. Async function.

Inputs: `adviser`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L41: `approveAll(adviser, await getCurrentAcademicContext())`
- L41: `getCurrentAcademicContext()`

Returns:

- L42: `r.approved === 0 ? "There were no registrations waiting for you." : `Approved ${r.approved} registration${r.approved === 1 ? "" : "s"} and sent ${r.approved === 1 ? "it" : "them"} to the HOD.``

### rejectRegistrationAction

Source lines 46–48. Async function.

Inputs: `fd: FormData`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L47: `run(async (adviser) => { await rejectRegistration(adviser, String(fd.get("registrationId") ?? ""), String(fd.get("note") ?? "").trim() \|\| null); return "Registration rejected."; })`

### anonymous@47:13

Source lines 47–47; nested in `rejectRegistrationAction`. Async function.

Inputs: `adviser`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L47: `rejectRegistration(adviser, String(fd.get("registrationId") ?? ""), String(fd.get("note") ?? "").trim() \|\| null)`
- L47: `String(fd.get("registrationId") ?? "")`
- L47: `fd.get("registrationId")`
- L47: `String(fd.get("note") ?? "").trim()`
- L47: `String(fd.get("note") ?? "")`
- L47: `fd.get("note")`

Returns:

- L47: `"Registration rejected."`

## src/features/e-learning/faculty/level-adviser/approvals/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/faculty/level-adviser/approvals/views/PageView.tsx) · 130 lines · server or shared module

Dependencies: `@/services/e-learning/shared/auth`, `@/services/e-learning/shared/academic-calendar`, `@/services/e-learning/level-adviser/registrations`, `@/features/e-learning/shared/components/CourseMeta`, `../../_components/ConfirmSubmitButton`, `../actions`, `@/features/e-learning/shared/components/SubmitButton`.

### LevelAdviserApprovalsPage

Source lines 23–129. Async function.

Inputs: `{ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L29: `review.state === "NO_CONTEXT"` → `return <p className="text-sm text-gray-800">No current academic session and semester are set yet.</p>;`
- L30: `review.state === "NO_SCOPE"` → `return <p className="text-sm text-gray-800">You have no Level Advisor assignment for the current session.</p>;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L24: `requireElearningRole(["faculty"])`
- L25: `requireLevelAdviserProfile(session)`
- L27: `getReviewQueue(adviser, await getCurrentAcademicContext())`
- L27: `getCurrentAcademicContext()`
- L63: `registrations.map((r) => ( <article key={r.id} className="rounded-2xl border border-gray-200 bg-white overflow-hidden"> <header className="p-4 sm:p-5 border-b border-gray-200 space-y-0.5"> <h2 className="text-base font-bold text-gray-900">{r.studentName}</h2> <p className="text-sm text-gray-900">Matric no: <strong>{r.matricNumber ?? "—"}</strong> · {context.department}</p> <p className="text-sm te`

Returns:

- L29: `<p className="text-sm text-gray-800">No current academic session and semester are set yet.</p>`
- L30: `<p className="text-sm text-gray-800">You have no Level Advisor assignment for the current session.</p>`
- L35: `( <div className="space-y-6"> <div> <h1 className="text-2xl font-bold text-gray-900">Level Advisor Approvals</h1> <p className="text-sm text-gray-900 mt-1">{context.programme} · <strong>{context.level} Level</strong> · {context.department}</p> <p className="text-sm text-gray-800">{context.session} · {context.semester}{rule ? ` · Credit units ${rule.min}–${rule.max}` : ""}</p> </div> {q.ok && <div role="status" className="rounded-xl border border-green-300 bg-green-50 px-4 py-3 text-sm text-green`

### anonymous@63:32

Source lines 63–123; nested in `LevelAdviserApprovalsPage`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L72: `[ ["Applicable courses", r.summary.applicableCourses], ["Submitted", r.summary.submittedCourses], ["Not selected", r.summary.notSelectedCourses], ["Required (core) units", r.summary.requiredCoreUnits], ["Curriculum units", r.summary.curriculumUnits], ["Submitted units", r.summary.submittedUnits], ].map(([label, value]) => ( <div key={String(label)} className="rounded-xl border border-gray-200 bg-g`
- L88: `r.summary.missingCore.join(", ")`
- L98: `r.rows.map((row) => ( <tr key={row.courseId} className={row.status === "Not Selected" ? "bg-gray-50" : ""}> <td className="px-3 py-2 font-semibold text-gray-900 whitespace-nowrap">{row.code}</td> <td className="px-3 py-2 text-gray-900">{row.title}</td> <td className="px-3 py-2"><CourseMeta units={row.creditUnits} /></td> <td className="px-3 py-2">{row.courseType ? <CourseMeta type={row.courseType}`

Returns:

- L63: `( <article key={r.id} className="rounded-2xl border border-gray-200 bg-white overflow-hidden"> <header className="p-4 sm:p-5 border-b border-gray-200 space-y-0.5"> <h2 className="text-base font-bold text-gray-900">{r.studentName}</h2> <p className="text-sm text-gray-900">Matric no: <strong>{r.matricNumber ?? "—"}</strong> · {context.department}</p> <p className="text-sm text-gray-900">{context.programme} · <strong>{r.level} Level</strong> · {context.session} · {context.semester}</p> </header> <d`

### anonymous@79:25

Source lines 79–84; nested in `anonymous@63:32`. Synchronous function; may return a Promise.

Inputs: `[label, value]`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L80: `String(label)`

Returns:

- L79: `( <div key={String(label)} className="rounded-xl border border-gray-200 bg-gray-50 p-3"> <p className="text-xl font-bold text-gray-900">{value}</p> <p className="text-xs font-semibold text-gray-800">{label}</p> </div> )`

### anonymous@98:35

Source lines 98–106; nested in `anonymous@63:32`. Synchronous function; may return a Promise.

Inputs: `row`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L98: `( <tr key={row.courseId} className={row.status === "Not Selected" ? "bg-gray-50" : ""}> <td className="px-3 py-2 font-semibold text-gray-900 whitespace-nowrap">{row.code}</td> <td className="px-3 py-2 text-gray-900">{row.title}</td> <td className="px-3 py-2"><CourseMeta units={row.creditUnits} /></td> <td className="px-3 py-2">{row.courseType ? <CourseMeta type={row.courseType} /> : <span className="text-gray-800">—</span>}</td> <td className="px-3 py-2"><span className={`inline-flex rounded-md `

## src/features/e-learning/faculty/level-adviser/views/Loading.tsx

[Open source](../../../../../src/features/e-learning/faculty/level-adviser/views/Loading.tsx) · 3 lines · server or shared module

Dependencies: `../../_components/Skeletons`.

### Loading

Source lines 2–2. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L2: `<LoadingRegion label="Loading registrations"><HeaderBones /><TableBones rows={6} cols={4} /></LoadingRegion>`

## src/features/e-learning/faculty/level-adviser/registrations/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/faculty/level-adviser/registrations/views/PageView.tsx) · 64 lines · server or shared module

Dependencies: `@/services/e-learning/shared/auth`, `@/services/e-learning/shared/academic-calendar`, `@/services/e-learning/level-adviser/registrations`.

### LevelAdviserRegistrationsPage

Source lines 18–63. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `requireElearningRole(["faculty"])`
- L20: `requireLevelAdviserProfile(session)`
- L21: `getCurrentAcademicContext()`
- L23: `getRegistrationsInScope(adviser, academicContext)`
- L47: `registrations.map((registration) => ( <tr key={registration.id}> <td className="px-4 py-3"> <p className="font-medium text-gray-900">{registration.studentName}</p> <p className="text-xs text-gray-500">{registration.matricNumber ?? "—"}</p> </td> <td className="px-4 py-3 text-gray-700">{registration.items.map((i) => i.course.code).join(", ")}</td> <td className="px-4 py-3 text-gray-700">{STATUS_LAB`

Returns:

- L25: `( <div className="space-y-6"> <div> <h1 className="text-2xl font-bold text-gray-900">Course Registrations</h1> <p className="text-gray-500 text-sm mt-1">{adviser.levelAdviserOf} Level</p> </div> {registrations.length === 0 ? ( <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center text-sm text-gray-500"> No registrations submitted yet this semester. </div> ) : ( <div className="rounded-2xl border border-gray-100 bg-white overflow-x-auto"> <table className="w-full text-sm min`

### anonymous@47:34

Source lines 47–56; nested in `LevelAdviserRegistrationsPage`. Synchronous function; may return a Promise.

Inputs: `registration`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L53: `registration.items.map((i) => i.course.code).join(", ")`
- L53: `registration.items.map((i) => i.course.code)`

Returns:

- L47: `( <tr key={registration.id}> <td className="px-4 py-3"> <p className="font-medium text-gray-900">{registration.studentName}</p> <p className="text-xs text-gray-500">{registration.matricNumber ?? "—"}</p> </td> <td className="px-4 py-3 text-gray-700">{registration.items.map((i) => i.course.code).join(", ")}</td> <td className="px-4 py-3 text-gray-700">{STATUS_LABELS[registration.status] ?? registration.status}</td> </tr> )`

### anonymous@53:83

Source lines 53–53; nested in `anonymous@47:34`. Synchronous function; may return a Promise.

Inputs: `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L53: `i.course.code`

## src/features/e-learning/faculty/my-subjects/[offeringId]/AiIngestBadge.tsx

[Open source](../../../../../src/features/e-learning/faculty/my-subjects/[offeringId]/AiIngestBadge.tsx) · 53 lines · client component module

Dependencies: `react`, `next/navigation`, `./actions`.

### AiIngestBadge

Source lines 23–52. Synchronous function; may return a Promise.

Inputs: `{ offeringId, materialId, state, detail }: { offeringId: string; materialId: string; state: AiBadgeState; detail: string | null }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L24: `useRouter()`
- L25: `useTransition()`
- L26: `useState<string \| null>(null)`

Returns:

- L29: `( <span className="inline-flex flex-wrap items-center gap-2"> <span title={detail ?? undefined} className={`rounded-full border px-2 py-0.5 text-xs font-medium ${look.className}`}>{look.text}</span> {canSend && ( <button type="button" disabled={pending} onClick={() => { setError(null); start(async () => { const r = await retryIngestAction(offeringId, materialId); if (!r.ok) setError(r.error); router.refresh(); }); }} className="text-xs font-semibold text-blue-700 underline disabled:opacity-60" >`

### anonymous@36:20

Source lines 36–43; nested in `AiIngestBadge`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L37: `setError(null)`
- L38: `start(async () => { const r = await retryIngestAction(offeringId, materialId); if (!r.ok) setError(r.error); router.refresh(); })`

### anonymous@38:19

Source lines 38–42; nested in `anonymous@36:20`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L40: `!r.ok` → `setError(r.error);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L39: `retryIngestAction(offeringId, materialId)`
- L40: `setError(r.error)`
- L41: `router.refresh()`

## src/features/e-learning/faculty/my-subjects/[offeringId]/DeleteMaterialButton.tsx

[Open source](../../../../../src/features/e-learning/faculty/my-subjects/[offeringId]/DeleteMaterialButton.tsx) · 35 lines · client component module

Dependencies: `react`, `next/navigation`, `./actions`.

### DeleteMaterialButton

Source lines 7–34. Synchronous function; may return a Promise.

Inputs: `{ offeringId, materialId }: { offeringId: string; materialId: string }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L8: `useRouter()`
- L9: `useTransition()`
- L10: `useState<string \| null>(null)`

Returns:

- L11: `( <span> <button type="button" disabled={pending} onClick={() => { if (!confirm("Delete this material? Students will no longer be able to open it.")) return; start(async () => { const r = await deleteMaterialAction(offeringId, materialId); if (!r.ok) setError(r.error); else { if (r.cleanupPending) setError("Original file removed. AI index cleanup is pending and will be retried by the scheduler."); router.refresh(); } }); }} className="text-xs font-semibold text-red-700 underline disabled:opacity`

### anonymous@16:18

Source lines 16–26; nested in `DeleteMaterialButton`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L17: `!confirm("Delete this material? Students will no longer be able to open it.")` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L17: `confirm("Delete this material? Students will no longer be able to open it.")`
- L18: `start(async () => { const r = await deleteMaterialAction(offeringId, materialId); if (!r.ok) setError(r.error); else { if (r.cleanupPending) setError("Original file removed. AI index cleanup is pending and will be retried by the scheduler."); router.refresh(); } })`

Returns:

- L17: `(void)`

### anonymous@18:17

Source lines 18–25; nested in `anonymous@16:18`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L20: `!r.ok` → `setError(r.error);`
- L22: `r.cleanupPending` → `setError("Original file removed. AI index cleanup is pending and will be retried by the scheduler.");`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `deleteMaterialAction(offeringId, materialId)`
- L20: `setError(r.error)`
- L22: `setError("Original file removed. AI index cleanup is pending and will be retried by the scheduler.")`
- L23: `router.refresh()`

## src/features/e-learning/faculty/my-subjects/[offeringId]/UploadMaterial.tsx

[Open source](../../../../../src/features/e-learning/faculty/my-subjects/[offeringId]/UploadMaterial.tsx) · 180 lines · client component module

Dependencies: `react`, `next/navigation`, `lucide-react`, `@/lib/course-materials/config`, `./actions`.

### putWithProgress

Source lines 25–37. Synchronous function; may return a Promise.

Inputs: `url: string`, `file: File`, `mime: string`, `onProgress: (percent: number) => void`.

Source comment: PUT the file to the signed URL, reporting real upload progress (fetch can't).

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L26: `new Promise((resolve) => { const xhr = new XMLHttpRequest(); xhr.open("PUT", url); xhr.setRequestHeader("Content-Type", mime); xhr.setRequestHeader("x-upsert", "false"); xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100)); }; xhr.onload = () => resolve(xhr.status >= 200 && xhr.status < 300 ? "ok" : "rejected"); xhr.onerror = () => resolve("network"); xhr.onabort = () => resolve("network"); xhr.send(file); })`

### anonymous@26:22

Source lines 26–36; nested in `putWithProgress`. Synchronous function; may return a Promise.

Inputs: `resolve`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L28: `xhr.open("PUT", url)`
- L29: `xhr.setRequestHeader("Content-Type", mime)`
- L30: `xhr.setRequestHeader("x-upsert", "false")`
- L35: `xhr.send(file)`

### anonymous@31:29

Source lines 31–31; nested in `anonymous@26:22`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L31: `e.lengthComputable` → `onProgress(Math.round((e.loaded / e.total) * 100));`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L31: `onProgress(Math.round((e.loaded / e.total) * 100))`
- L31: `Math.round((e.loaded / e.total) * 100)`

### anonymous@32:18

Source lines 32–32; nested in `anonymous@26:22`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L32: `resolve(xhr.status >= 200 && xhr.status < 300 ? "ok" : "rejected")`

Returns:

- L32: `resolve(xhr.status >= 200 && xhr.status < 300 ? "ok" : "rejected")`

### anonymous@33:19

Source lines 33–33; nested in `anonymous@26:22`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L33: `resolve("network")`

Returns:

- L33: `resolve("network")`

### anonymous@34:19

Source lines 34–34; nested in `anonymous@26:22`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L34: `resolve("network")`

Returns:

- L34: `resolve("network")`

### UploadMaterial

Source lines 39–179. Synchronous function; may return a Promise.

Inputs: `{ offeringId, totalWeeks, initialWeek = 1, documentsPerWeek = {}, }: { offeringId: string; totalWeeks: number; // Preselected week (the "Add document" link on a week passes it). initialWeek?: number; // How many documents each week already has (week number -> count), to show next to the week field. documentsPerWeek?: Record<number, number>; }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L52: `useRouter()`
- L53: `useRef<HTMLFormElement>(null)`
- L54: `useTransition()`
- L55: `useState<Stage>("idle")`
- L56: `useState(0)`
- L57: `useState<string \| null>(null)`
- L58: `useState(false)`
- L59: `useState(false)`
- L60: `useState(() => Math.min(Math.max(1, Math.trunc(initialWeek) \|\| 1), Math.max(1, totalWeeks)))`
- L61: `useState("")`
- L111: `Math.max(percent, 3)`
- L119: `MATERIAL_TYPES.map((t) => <option key={t} value={t}>{MATERIAL_LABELS[t].singular}</option>)`
- L175: `stageText.replace(/….*/, "…")`

Returns:

- L112: `( <form ref={formRef} action={submit} aria-busy={pending} className="rounded-2xl border border-gray-200 bg-white p-5"> {/* Locked while an upload runs: nothing to edit, nothing to resubmit. */} <fieldset disabled={pending} className="min-w-0 space-y-4"> <div className="grid gap-4 sm:grid-cols-2"> <label className="text-sm font-medium text-gray-900">Material type <select name="type" required className={`${field} mt-1`}> {MATERIAL_TYPES.map((t) => <option key={t} value={t}>{MATERIAL_LABELS[t].sing`

### anonymous@60:36

Source lines 60–60; nested in `UploadMaterial`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L60: `Math.min(Math.max(1, Math.trunc(initialWeek) \|\| 1), Math.max(1, totalWeeks))`
- L60: `Math.max(1, Math.trunc(initialWeek) \|\| 1)`
- L60: `Math.trunc(initialWeek)`
- L60: `Math.max(1, totalWeeks)`

Returns:

- L60: `Math.min(Math.max(1, Math.trunc(initialWeek) \|\| 1), Math.max(1, totalWeeks))`

### submit

Source lines 64–107; nested in `UploadMaterial`. Synchronous function; may return a Promise.

Inputs: `formData: FormData`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L65: `pending` → `return;`
- L83: `bad` → `return setError(bad);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L66: `setError(null)`
- L67: `setDone(false)`
- L68: `formData.get("file")`
- L70: `Number(formData.get("endWeek"))`
- L70: `formData.get("endWeek")`
- L73: `String(formData.get("type") ?? "")`
- L73: `formData.get("type")`
- L74: `String(formData.get("title") ?? "")`
- L74: `formData.get("title")`
- L75: `String(formData.get("description") ?? "")`
- L75: `formData.get("description")`
- L82: `checkFileMeta(meta.fileName, meta.size, meta.mimeType)`
- L83: `setError(bad)`
- L85: `start(async () => { const fail = (message: string) => { setError(message); setStage("idle"); }; setStage("preparing"); setPercent(0); const signed = await requestUploadAction(meta); if (!signed.ok) return fail(signed.error); setStage("uploading"); const put = await putWithProgress(signed.uploadUrl, file!, CANONICAL_MIME[extensionOf(meta.fileName)], setPercent); if (put === "rejected") return fail(`

Returns:

- L65: `(void)`
- L83: `setError(bad)`

### anonymous@85:11

Source lines 85–106; nested in `submit`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L90: `!signed.ok` → `return fail(signed.error);`
- L93: `put === "rejected"` → `return fail("The file couldn't be uploaded. Please try again.");`
- L94: `put === "network"` → `return fail("The upload was interrupted. Check your connection and try again.");`
- L97: `!saved.ok` → `return fail(saved.error);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L87: `setStage("preparing")`
- L88: `setPercent(0)`
- L89: `requestUploadAction(meta)`
- L90: `fail(signed.error)`
- L91: `setStage("uploading")`
- L92: `putWithProgress(signed.uploadUrl, file!, CANONICAL_MIME[extensionOf(meta.fileName)], setPercent)`
- L92: `extensionOf(meta.fileName)`
- L93: `fail("The file couldn't be uploaded. Please try again.")`
- L94: `fail("The upload was interrupted. Check your connection and try again.")`
- L95: `setStage("saving")`
- L96: `confirmUploadAction({ ...meta, path: signed.path })`
- L97: `fail(saved.error)`
- L100: `formRef.current?.reset()`
- L101: `setRange(false)`
- L102: `setUploadedTitle(meta.title.trim())`
- L102: `meta.title.trim()`
- L103: `setDone(true)`
- L104: `setStage("idle")`
- L105: `router.refresh()`

Returns:

- L90: `fail(signed.error)`
- L93: `fail("The file couldn't be uploaded. Please try again.")`
- L94: `fail("The upload was interrupted. Check your connection and try again.")`
- L97: `fail(saved.error)`

### fail

Source lines 86–86; nested in `anonymous@85:11`. Synchronous function; may return a Promise.

Inputs: `message: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L86: `setError(message)`
- L86: `setStage("idle")`

### anonymous@119:35

Source lines 119–119; nested in `UploadMaterial`. Synchronous function; may return a Promise.

Inputs: `t`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L119: `<option key={t} value={t}>{MATERIAL_LABELS[t].singular}</option>`

### anonymous@137:25

Source lines 137–137; nested in `UploadMaterial`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L137: `setWeek(Math.min(Math.max(1, Math.trunc(Number(e.target.value)) \|\| 1), Math.max(1, totalWeeks)))`
- L137: `Math.min(Math.max(1, Math.trunc(Number(e.target.value)) \|\| 1), Math.max(1, totalWeeks))`
- L137: `Math.max(1, Math.trunc(Number(e.target.value)) \|\| 1)`
- L137: `Math.trunc(Number(e.target.value))`
- L137: `Number(e.target.value)`
- L137: `Math.max(1, totalWeeks)`

Returns:

- L137: `setWeek(Math.min(Math.max(1, Math.trunc(Number(e.target.value)) \|\| 1), Math.max(1, totalWeeks)))`

### anonymous@155:60

Source lines 155–155; nested in `UploadMaterial`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L155: `setRange(e.target.checked)`

Returns:

- L155: `setRange(e.target.checked)`

## src/features/e-learning/faculty/my-subjects/[offeringId]/actions.ts

[Open source](../../../../../src/features/e-learning/faculty/my-subjects/[offeringId]/actions.ts) · 56 lines · server or shared module

Dependencies: `next/cache`, `@/services/e-learning/shared/auth`, `@/services/e-learning/faculty/materials/upload-material`, `@/services/e-learning/faculty/materials/delete-material`, `@/services/e-learning/ai-ingest/ingest-material`, `@/lib/service-error`.

### guard

Source lines 19–28. Async function.

Inputs: `fn: (userId: string) => Promise<T>`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L24: `e instanceof ServiceError` → `return { ok: false, error: e.message };`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L21: `requireElearningRole(["faculty"])`
- L22: `fn(session.user.id)`
- L25: `console.error("[materials]", e)`

Returns:

- L22: `{ ok: true, ...((await fn(session.user.id)) as object) } as never`
- L24: `{ ok: false, error: e.message }`
- L26: `{ ok: false, error: "Something went wrong. Please try again." }`

### requestUploadAction

Source lines 30–32. Async function.

Inputs: `meta: UploadMeta`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L31: `guard((id) => requestUpload(id, meta))`

Returns:

- L31: `guard((id) => requestUpload(id, meta))`

### anonymous@31:16

Source lines 31–31; nested in `requestUploadAction`. Synchronous function; may return a Promise.

Inputs: `id`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L31: `requestUpload(id, meta)`

Returns:

- L31: `requestUpload(id, meta)`

### confirmUploadAction

Source lines 34–41. Async function.

Inputs: `meta: UploadMeta & { path: string }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L39: `res.ok` → `revalidatePath(`/e-learning/faculty/my-subjects/${meta.courseOfferingId}`);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L35: `guard(async (id) => { await confirmUpload(id, meta); return {}; })`
- L39: `revalidatePath(`/e-learning/faculty/my-subjects/${meta.courseOfferingId}`)`

Returns:

- L40: `res`

### anonymous@35:27

Source lines 35–38; nested in `confirmUploadAction`. Async function.

Inputs: `id`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L36: `confirmUpload(id, meta)`

Returns:

- L37: `{}`

### retryIngestAction

Source lines 43–47. Async function.

Inputs: `offeringId: string`, `materialId: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L45: `res.ok` → `revalidatePath(`/e-learning/faculty/my-subjects/${offeringId}`);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L44: `guard(async (id) => ({ status: await retryMaterialIngestion(id, materialId) }))`
- L45: `revalidatePath(`/e-learning/faculty/my-subjects/${offeringId}`)`

Returns:

- L46: `res`

### anonymous@44:27

Source lines 44–44; nested in `retryIngestAction`. Async function.

Inputs: `id`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L44: `retryMaterialIngestion(id, materialId)`

Returns:

- L44: `({ status: await retryMaterialIngestion(id, materialId) })`

### deleteMaterialAction

Source lines 49–55. Async function.

Inputs: `offeringId: string`, `materialId: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L53: `res.ok` → `revalidatePath(`/e-learning/faculty/my-subjects/${offeringId}`);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L50: `guard(async (id) => { return deleteMaterial(id, materialId); })`
- L53: `revalidatePath(`/e-learning/faculty/my-subjects/${offeringId}`)`

Returns:

- L54: `res`

### anonymous@50:27

Source lines 50–52; nested in `deleteMaterialAction`. Async function.

Inputs: `id`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L51: `deleteMaterial(id, materialId)`

Returns:

- L51: `deleteMaterial(id, materialId)`

## src/features/e-learning/faculty/my-subjects/[offeringId]/views/Loading.tsx

[Open source](../../../../../src/features/e-learning/faculty/my-subjects/[offeringId]/views/Loading.tsx) · 3 lines · server or shared module

Dependencies: `../../../_components/Skeletons`.

### Loading

Source lines 2–2. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L2: `<LoadingRegion label="Loading subject"><DetailBones /><FormBones fields={3} /></LoadingRegion>`

## src/features/e-learning/faculty/my-subjects/[offeringId]/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/faculty/my-subjects/[offeringId]/views/PageView.tsx) · 128 lines · server or shared module

Dependencies: `next/link`, `next/navigation`, `@/services/e-learning/shared/auth`, `@/services/e-learning/faculty/my-subjects`, `@/services/e-learning/shared/offering-detail`, `@/lib/course-materials/config`, `@/lib/service-error`, `@/features/e-learning/shared/components/DocumentLink`, `@/services/e-learning/ai-ingest/client`, `@/services/e-learning/ai-ingest/ingest-material`, `./UploadMaterial`, `./DeleteMaterialButton`, `./AiIngestBadge`.

### aiBadge

Source lines 20–35. Synchronous function; may return a Promise.

Inputs: `m: { aiIngestStatus: string | null; aiIngestUpdatedAt: Date | null; aiIngestError: string | null; aiChunkCount: number | null }`, `now: number`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L31: `m.aiIngestUpdatedAt?.getTime()`

Returns:

- L23: `{ state: "ingested", detail: m.aiChunkCount != null ? `Indexed in ${m.aiChunkCount} chunks` : null }`
- L25: `{ state: "unsupported", detail: "AI supports PDF, DOCX and PPTX lecture notes." }`
- L27: `{ state: "retry", detail: null }`
- L29: `{ state: "failed", detail: "Administrator review required." }`
- L31: `now - (m.aiIngestUpdatedAt?.getTime() ?? 0) > AI_INGEST_STALE_MS ? { state: "stuck", detail: "No reply from the AI service yet" } : { state: "pending", detail: null }`
- L33: `{ state: "none", detail: null }`

### SubjectPage

Source lines 37–127. Async function.

Inputs: `{ params, searchParams }: { params: Promise<{ offeringId: string }>; searchParams: Promise<{ week?: string }> }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L46: `e instanceof ServiceError` → `notFound();`
- L47: throws `e`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L40: `Number((await searchParams).week)`
- L41: `requireElearningRole(["faculty"])`
- L44: `requireMySubject(session.user.id, offeringId)`
- L46: `notFound()`
- L49: `getOfferingDetail(offeringId)`
- L50: `Array.from({ length: d.totalWeeks }, (_, i) => i + 1)`
- L51: `Number.isInteger(requestedWeek)`
- L52: `Object.fromEntries(weeks.map((w) => [w, d.materials.filter((m) => m.startWeek <= w && w <= m.endWeek).length]))`
- L52: `weeks.map((w) => [w, d.materials.filter((m) => m.startWeek <= w && w <= m.endWeek).length])`
- L54: `isAiIngestConfigured()`
- L56: `Date.now()`
- L77: `d.lecturers.map((l) => <li key={l.userId}>{l.name}{l.role === "COORDINATOR" ? " (Coordinator)" : ""}</li>)`
- L92: `weeks.map((w) => { const items = d.materials.filter((m) => m.startWeek <= w && w <= m.endWeek); return ( <div key={w} className="rounded-xl border border-gray-200 bg-white p-4"> <div className="flex flex-wrap items-center justify-between gap-2"> <p className="text-sm font-semibold text-gray-900"> Week {w} {items.length > 0 && <span className="ml-2 font-normal text-gray-700">{items.length} document`

Returns:

- L58: `( <div className="space-y-8"> <div> <Link href="/e-learning/faculty/my-subjects" className="text-sm text-blue-700 underline">← My Subjects</Link> <h1 className="mt-2 text-2xl font-bold text-gray-900">{d.course.code} — {d.course.title}</h1> <p className="text-sm text-gray-800 mt-1">{d.programme.name} · {d.level} Level · {d.sessionName} · {d.semesterName}</p> </div> <section className="rounded-2xl border border-gray-200 bg-white p-5 space-y-3"> <h2 className="text-lg font-semibold text-gray-900">O`

### anonymous@50:54

Source lines 50–50; nested in `SubjectPage`. Synchronous function; may return a Promise.

Inputs: `_`, `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L50: `i + 1`

### anonymous@52:57

Source lines 52–52; nested in `SubjectPage`. Synchronous function; may return a Promise.

Inputs: `w`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L52: `d.materials.filter((m) => m.startWeek <= w && w <= m.endWeek)`

Returns:

- L52: `[w, d.materials.filter((m) => m.startWeek <= w && w <= m.endWeek).length]`

### anonymous@52:87

Source lines 52–52; nested in `anonymous@52:57`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L52: `m.startWeek <= w && w <= m.endWeek`

### anonymous@77:30

Source lines 77–77; nested in `SubjectPage`. Synchronous function; may return a Promise.

Inputs: `l`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L77: `<li key={l.userId}>{l.name}{l.role === "COORDINATOR" ? " (Coordinator)" : ""}</li>`

### anonymous@92:22

Source lines 92–122; nested in `SubjectPage`. Synchronous function; may return a Promise.

Inputs: `w`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L93: `d.materials.filter((m) => m.startWeek <= w && w <= m.endWeek)`
- L109: `items.map((m) => ( <li key={m.id} className="flex flex-wrap items-start gap-2 text-sm"> <div className="min-w-0 flex-1"> <DocumentLink id={m.id} title={`${MATERIAL_LABELS[m.type as MaterialType].singular}: ${m.title}`} mimeType={m.mimeType} fileSize={m.fileSize} detail={weekRangeLabel(m.startWeek, m.endWeek)} /> {aiEnabled && m.type === "NOTES" && <div className="mt-1"><AiIngestBadge offeringId={d`

Returns:

- L94: `( <div key={w} className="rounded-xl border border-gray-200 bg-white p-4"> <div className="flex flex-wrap items-center justify-between gap-2"> <p className="text-sm font-semibold text-gray-900"> Week {w} {items.length > 0 && <span className="ml-2 font-normal text-gray-700">{items.length} document{items.length === 1 ? "" : "s"}</span>} </p> <Link href={`?week=${w}#upload-material`} className="text-sm font-medium text-blue-700 underline"> {items.length === 0 ? "Add a document" : "Add another docum`

### anonymous@93:46

Source lines 93–93; nested in `anonymous@92:22`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L93: `m.startWeek <= w && w <= m.endWeek`

### anonymous@109:32

Source lines 109–117; nested in `anonymous@92:22`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L112: `weekRangeLabel(m.startWeek, m.endWeek)`
- L113: `aiBadge(m, now)`

Returns:

- L109: `( <li key={m.id} className="flex flex-wrap items-start gap-2 text-sm"> <div className="min-w-0 flex-1"> <DocumentLink id={m.id} title={`${MATERIAL_LABELS[m.type as MaterialType].singular}: ${m.title}`} mimeType={m.mimeType} fileSize={m.fileSize} detail={weekRangeLabel(m.startWeek, m.endWeek)} /> {aiEnabled && m.type === "NOTES" && <div className="mt-1"><AiIngestBadge offeringId={d.id} materialId={m.id} {...aiBadge(m, now)} /></div>} </div> <DeleteMaterialButton offeringId={d.id} materialId={m.id`

## src/features/e-learning/faculty/my-subjects/views/Loading.tsx

[Open source](../../../../../src/features/e-learning/faculty/my-subjects/views/Loading.tsx) · 3 lines · server or shared module

Dependencies: `../../_components/Skeletons`.

### Loading

Source lines 2–2. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L2: `<LoadingRegion label="Loading your subjects"><HeaderBones /><CardGridBones count={4} /></LoadingRegion>`

## src/features/e-learning/faculty/my-subjects/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/faculty/my-subjects/views/PageView.tsx) · 45 lines · server or shared module

Dependencies: `next/link`, `@/services/e-learning/shared/auth`, `@/services/e-learning/shared/academic-calendar`, `@/services/e-learning/faculty/my-subjects`.

### MySubjectsPage

Source lines 11–44. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L14: `!ctx?.session || !ctx.semester` → `return <p className="text-sm text-gray-800">No current academic session/semester is set yet.</p>;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L12: `requireElearningRole(["faculty"])`
- L13: `getCurrentAcademicContext()`
- L15: `getMySubjects(session.user.id, ctx)`
- L27: `subjects.map((s) => ( <Link key={s.offeringId} href={`/e-learning/faculty/my-subjects/${s.offeringId}`} className="rounded-2xl border border-gray-200 bg-white p-5 hover:border-blue-300 transition"> <div className="flex items-start justify-between gap-2"> <p className="text-xs font-medium text-blue-700 uppercase tracking-wide">{s.code}</p> <span className={`rounded-full px-2 py-0.5 text-xs font-sem`

Returns:

- L14: `<p className="text-sm text-gray-800">No current academic session/semester is set yet.</p>`
- L17: `( <div className="space-y-6"> <div> <h1 className="text-2xl font-bold text-gray-900">My Subjects</h1> <p className="text-gray-800 text-sm mt-1">{ctx.session.name} · {ctx.semester.name}</p> </div> {subjects.length === 0 ? ( <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-800">No subjects have been assigned to you this semester yet.</div> ) : ( <div className="grid grid-cols-1 sm:grid-cols-2 gap-4"> {subjects.map((s) => ( <Link key={s.offeringId} href=`

### anonymous@27:25

Source lines 27–39; nested in `MySubjectsPage`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L27: `( <Link key={s.offeringId} href={`/e-learning/faculty/my-subjects/${s.offeringId}`} className="rounded-2xl border border-gray-200 bg-white p-5 hover:border-blue-300 transition"> <div className="flex items-start justify-between gap-2"> <p className="text-xs font-medium text-blue-700 uppercase tracking-wide">{s.code}</p> <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${s.role === "COORDINATOR" ? "bg-amber-100 text-amber-900" : "bg-gray-100 text-gray-900"}`}> {s.role === "COORDINA`

## src/features/e-learning/faculty/results/[courseId]/actions.ts

[Open source](../../../../../src/features/e-learning/faculty/results/[courseId]/actions.ts) · 54 lines · server or shared module

Dependencies: `next/cache`, `@/services/e-learning/shared/auth`, `@/services/e-learning/shared/academic-calendar`, `@/services/e-learning/faculty/assigned-courses`, `@/services/e-learning/faculty/results`, `@/lib/service-error`.

### parseScore

Source lines 18–23. Synchronous function; may return a Promise.

Inputs: `value: FormDataEntryValue | null`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L20: `str === ""` → `return null;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `String(value ?? "").trim()`
- L19: `String(value ?? "")`
- L21: `Number(str)`
- L22: `Number.isFinite(num)`

Returns:

- L20: `null`
- L22: `Number.isFinite(num) ? num : null`

### updateResultAction

Source lines 25–41. Async function.

Inputs: `formData: FormData`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L29: `!academicContext?.session || !academicContext.semester` → `throw badRequest("No current academic session/semester is set.");`
- L29: throws `badRequest("No current academic session/semester is set.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L26: `String(formData.get("courseId") ?? "")`
- L26: `formData.get("courseId")`
- L27: `requireElearningRole(["faculty"])`
- L28: `getCurrentAcademicContext()`
- L29: `badRequest("No current academic session/semester is set.")`
- L30: `assertAssignedToCourse(session.user.id, courseId, academicContext.session.id, academicContext.semester.id)`
- L32: `String(formData.get("resultId") ?? "")`
- L32: `formData.get("resultId")`
- L33: `updateResultScores(resultId, session.user.id, { test1: parseScore(formData.get("test1")), test2: parseScore(formData.get("test2")), exam: parseScore(formData.get("exam")), fullCAOverride: parseScore(formData.get("fullCAOverride")), })`
- L34: `parseScore(formData.get("test1"))`
- L34: `formData.get("test1")`
- L35: `parseScore(formData.get("test2"))`
- L35: `formData.get("test2")`
- L36: `parseScore(formData.get("exam"))`
- L36: `formData.get("exam")`
- L37: `parseScore(formData.get("fullCAOverride"))`
- L37: `formData.get("fullCAOverride")`
- L40: `revalidatePath(`/e-learning/faculty/results/${courseId}`)`

### submitResultsAction

Source lines 43–53. Async function.

Inputs: `formData: FormData`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L47: `!academicContext?.session || !academicContext.semester` → `throw badRequest("No current academic session/semester is set.");`
- L47: throws `badRequest("No current academic session/semester is set.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L44: `String(formData.get("courseId") ?? "")`
- L44: `formData.get("courseId")`
- L45: `requireElearningRole(["faculty"])`
- L46: `getCurrentAcademicContext()`
- L47: `badRequest("No current academic session/semester is set.")`
- L48: `assertAssignedToCourse(session.user.id, courseId, academicContext.session.id, academicContext.semester.id)`
- L50: `submitCourseResults(courseId, academicContext.session.id, academicContext.semester.id)`
- L52: `revalidatePath(`/e-learning/faculty/results/${courseId}`)`

## src/features/e-learning/faculty/results/[courseId]/views/Loading.tsx

[Open source](../../../../../src/features/e-learning/faculty/results/[courseId]/views/Loading.tsx) · 3 lines · server or shared module

Dependencies: `../../../_components/Skeletons`.

### Loading

Source lines 2–2. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L2: `<LoadingRegion label="Loading result sheet"><HeaderBones /><TableBones rows={8} cols={6} /></LoadingRegion>`

## src/features/e-learning/faculty/results/[courseId]/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/faculty/results/[courseId]/views/PageView.tsx) · 152 lines · server or shared module

Dependencies: `next/navigation`, `@/services/e-learning/shared/auth`, `@/services/e-learning/shared/academic-calendar`, `@/services/e-learning/faculty/assigned-courses`, `@/services/e-learning/faculty/students`, `@/services/e-learning/faculty/results`, `@/lib/database/elearning`, `./actions`, `@/features/e-learning/shared/components/SubmitButton`.

### FacultyResultsEntryPage

Source lines 18–151. Async function.

Inputs: `{ params }: { params: Promise<{ courseId: string }> }`.

Direct database API call sites: **1** (`elearningDb.course.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L23: `!academicContext?.session || !academicContext.semester` → `{ return <p className="text-sm text-gray-500">No current academic session/semester is set yet.</p>; }`
- L28: `!course` → `notFoundPage();`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L20: `requireElearningRole(["faculty"])`
- L21: `getCurrentAcademicContext()`
- L27: `elearningDb.course.findUnique({ where: { id: courseId } })`
- L28: `notFoundPage()`
- L30: `assertAssignedToCourse(session.user.id, courseId, academicContext.session.id, academicContext.semester.id)`
- L31: `ensureResultRows(courseId, academicContext.session.id, academicContext.semester.id, session.user.id)`
- L33: `Promise.all([ getStudentsForCourse(courseId, academicContext.session.id, academicContext.semester.id), getResultsForCourse(courseId, academicContext.session.id, academicContext.semester.id), ])`
- L34: `getStudentsForCourse(courseId, academicContext.session.id, academicContext.semester.id)`
- L35: `getResultsForCourse(courseId, academicContext.session.id, academicContext.semester.id)`
- L37: `results.map((r) => [r.studentUserId, r])`
- L38: `results.some((r) => r.status === "DRAFT")`
- L39: `results.some((r) => r.status !== "DRAFT")`
- L73: `students.map((student) => { const result = resultByStudent.get(student.userId); const editable = result?.status === "DRAFT"; return ( <tr key={student.userId}> <td className="px-4 py-2.5 text-gray-800"> {student.name} <div className="text-xs text-gray-400">{student.matricNumber ?? "—"}</div> </td> <td className="px-2 py-2.5" colSpan={4}> <form action={updateResultAction} className="flex flex-wrap `

Returns:

- L24: `<p className="text-sm text-gray-500">No current academic session/semester is set yet.</p>`
- L41: `( <div className="space-y-6"> <div> <p className="text-xs font-medium text-blue-600 uppercase tracking-wide mb-1">{course!.code}</p> <h1 className="text-2xl font-bold text-gray-900">{course!.title} — Results</h1> </div> {anySubmittedOrLater && !anyDraft && ( <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-800"> All results for this course have been submitted and are no longer editable here. </div> )} {students.length === 0 ? ( <div className="rounded-2xl borde`

### anonymous@37:47

Source lines 37–37; nested in `FacultyResultsEntryPage`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L37: `[r.studentUserId, r]`

### anonymous@38:33

Source lines 38–38; nested in `FacultyResultsEntryPage`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L38: `r.status === "DRAFT"`

### anonymous@39:44

Source lines 39–39; nested in `FacultyResultsEntryPage`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L39: `r.status !== "DRAFT"`

### anonymous@73:29

Source lines 73–132; nested in `FacultyResultsEntryPage`. Synchronous function; may return a Promise.

Inputs: `student`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L74: `resultByStudent.get(student.userId)`

Returns:

- L76: `( <tr key={student.userId}> <td className="px-4 py-2.5 text-gray-800"> {student.name} <div className="text-xs text-gray-400">{student.matricNumber ?? "—"}</div> </td> <td className="px-2 py-2.5" colSpan={4}> <form action={updateResultAction} className="flex flex-wrap items-center gap-2"> <input type="hidden" name="courseId" value={courseId} /> <input type="hidden" name="resultId" value={result?.id ?? ""} /> <input type="number" name="test1" defaultValue={result?.test1 ?? ""} disabled={!editable}`

## src/features/e-learning/faculty/results/views/Loading.tsx

[Open source](../../../../../src/features/e-learning/faculty/results/views/Loading.tsx) · 3 lines · server or shared module

Dependencies: `../../_components/Skeletons`.

### Loading

Source lines 2–2. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L2: `<LoadingRegion label="Loading results"><HeaderBones /><ListBones rows={5} /></LoadingRegion>`

## src/features/e-learning/faculty/results/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/faculty/results/views/PageView.tsx) · 53 lines · server or shared module

Dependencies: `next/link`, `@/services/e-learning/shared/auth`, `@/services/e-learning/shared/academic-calendar`, `@/services/e-learning/faculty/assigned-courses`.

### FacultyResultsPage

Source lines 11–52. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L15: `!academicContext?.session || !academicContext.semester` → `{ return <p className="text-sm text-gray-500">No current academic session/semester is set yet.</p>; }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L12: `requireElearningRole(["faculty"])`
- L13: `getCurrentAcademicContext()`
- L19: `getAssignedCourses(session.user.id, academicContext)`
- L36: `courses.map((course) => ( <Link key={course.id} href={`/e-learning/faculty/results/${course.id}`} className="flex flex-wrap items-center justify-between px-5 py-4 hover:bg-gray-50 transition gap-2" > <span className="text-sm text-gray-800"> <span className="font-medium">{course.code}</span> — {course.title} </span> <span className="text-xs text-blue-600 font-medium">Enter Results →</span> </Link> `

Returns:

- L16: `<p className="text-sm text-gray-500">No current academic session/semester is set yet.</p>`
- L21: `( <div className="space-y-6"> <div> <h1 className="text-2xl font-bold text-gray-900">Results Record</h1> <p className="text-gray-500 text-sm mt-1"> {academicContext.session.name} · {academicContext.semester.name} </p> </div> {courses.length === 0 ? ( <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center text-sm text-gray-500"> No courses assigned to you this semester yet. </div> ) : ( <div className="rounded-2xl border border-gray-100 bg-white overflow-hidden divide-y divid`

### anonymous@36:24

Source lines 36–47; nested in `FacultyResultsPage`. Synchronous function; may return a Promise.

Inputs: `course`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L36: `( <Link key={course.id} href={`/e-learning/faculty/results/${course.id}`} className="flex flex-wrap items-center justify-between px-5 py-4 hover:bg-gray-50 transition gap-2" > <span className="text-sm text-gray-800"> <span className="font-medium">{course.code}</span> — {course.title} </span> <span className="text-xs text-blue-600 font-medium">Enter Results →</span> </Link> )`

