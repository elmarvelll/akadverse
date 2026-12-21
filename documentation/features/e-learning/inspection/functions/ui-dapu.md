> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../../../README.md) and dated audit evidence for current paths and verification.

# E Learning ui dapu function reference

[Inspection guide](../README.md) · [Source inventory](../source-inventory.md)

Generated from TypeScript syntax. Entries include private helpers, components, event handlers, effects, and anonymous callbacks. Calls and guards are lexical source order, **not an execution trace**. Each function owns its immediate body; nested callbacks have separate entries. A database call site is not an SQL count. Imported helpers can add work. Full source links provide uncropped expressions.

## src/features/e-learning/dapu/components/DateTimeRange.tsx

[Open source](../../../../../src/features/e-learning/dapu/components/DateTimeRange.tsx) · 49 lines · client component module

Dependencies: `react`.

### toLocalValue

Source lines 8–12. Synchronous function; may return a Promise.

Inputs: `iso: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L11: `d.getFullYear()`
- L11: `p(d.getMonth() + 1)`
- L11: `d.getMonth()`
- L11: `p(d.getDate())`
- L11: `d.getDate()`
- L11: `p(d.getHours())`
- L11: `d.getHours()`
- L11: `p(d.getMinutes())`
- L11: `d.getMinutes()`

Returns:

- L11: ``${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}``

### p

Source lines 10–10; nested in `toLocalValue`. Synchronous function; may return a Promise.

Inputs: `n: number`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L10: `String(n).padStart(2, "0")`
- L10: `String(n)`

Returns:

- L10: `String(n).padStart(2, "0")`

### toIso

Source lines 13–13. Synchronous function; may return a Promise.

Inputs: `local: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L13: `new Date(local).toISOString()`

Returns:

- L13: `(local ? new Date(local).toISOString() : "")`

### noopSubscribe

Source lines 16–16. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L16: `() => {}`

### anonymous@16:29

Source lines 16–16; nested in `noopSubscribe`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

### fmt

Source lines 17–17. Synchronous function; may return a Promise.

Inputs: `iso: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L17: `new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso))`

Returns:

- L17: `new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso))`

### LocalTime

Source lines 20–23. Synchronous function; may return a Promise.

Inputs: `{ iso }: { iso: string }`.

Source comment: Rendered in the viewer's own timezone, only after hydration (server snapshot is empty).

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L21: `useSyncExternalStore(noopSubscribe, () => fmt(iso), () => "")`

Returns:

- L22: `<>{text \|\| "…"}</>`

### anonymous@21:52

Source lines 21–21; nested in `LocalTime`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L21: `fmt(iso)`

Returns:

- L21: `fmt(iso)`

### anonymous@21:68

Source lines 21–21; nested in `LocalTime`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L21: `""`

### DateTimeRange

Source lines 25–48. Synchronous function; may return a Promise.

Inputs: `{ start, end }: { start: string | null; end: string | null }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L27: `useSyncExternalStore(noopSubscribe, () => (start ? toLocalValue(start) : ""), () => "")`
- L28: `useSyncExternalStore(noopSubscribe, () => (end ? toLocalValue(end) : ""), () => "")`
- L29: `useState<string \| null>(null)`
- L30: `useState<string \| null>(null)`
- L36: `toIso(s)`
- L37: `toIso(e)`

Returns:

- L34: `( <> <input type="hidden" name="startDate" value={toIso(s)} /> <input type="hidden" name="endDate" value={toIso(e)} /> <div> <label className="block text-xs font-semibold text-gray-800 mb-1">Start date &amp; time</label> <input type="datetime-local" value={s} onChange={(ev) => setS(ev.target.value)} required className={input} /> </div> <div> <label className="block text-xs font-semibold text-gray-800 mb-1">End date &amp; time</label> <input type="datetime-local" value={e} onChange={(ev) => setE(`

### anonymous@27:60

Source lines 27–27; nested in `DateTimeRange`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L27: `toLocalValue(start)`

Returns:

- L27: `(start ? toLocalValue(start) : "")`

### anonymous@27:102

Source lines 27–27; nested in `DateTimeRange`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L27: `""`

### anonymous@28:58

Source lines 28–28; nested in `DateTimeRange`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L28: `toLocalValue(end)`

Returns:

- L28: `(end ? toLocalValue(end) : "")`

### anonymous@28:96

Source lines 28–28; nested in `DateTimeRange`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L28: `""`

### anonymous@40:58

Source lines 40–40; nested in `DateTimeRange`. Synchronous function; may return a Promise.

Inputs: `ev`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L40: `setS(ev.target.value)`

Returns:

- L40: `setS(ev.target.value)`

### anonymous@44:58

Source lines 44–44; nested in `DateTimeRange`. Synchronous function; may return a Promise.

Inputs: `ev`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L44: `setE(ev.target.value)`

Returns:

- L44: `setE(ev.target.value)`

## src/features/e-learning/dapu/components/TimeFrameEditor.tsx

[Open source](../../../../../src/features/e-learning/dapu/components/TimeFrameEditor.tsx) · 61 lines · server or shared module

Dependencies: `@/services/e-learning/shared/auth`, `@/services/e-learning/shared/academic-calendar`, `@/services/e-learning/shared/timeframes`, `../timeframes/actions`, `./DateTimeRange`, `@/generated/prisma-elearning`, `@/features/e-learning/shared/components/SubmitButton`.

### TimeFrameEditor

Source lines 23–60. Async function.

Inputs: `{ type, title, error }: { type: TimeFrameType; title: string; error?: string }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L27: `!academicContext?.session || !academicContext.semester` → `{ return <p className="text-sm text-gray-800">No current academic session and semester are set yet.</p>; }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L24: `requireElearningRole(["dapu"]).then(requireDapuProfile)`
- L24: `requireElearningRole(["dapu"])`
- L25: `getCurrentAcademicContext()`
- L30: `getTimeFrame(type, academicContext.session.id, academicContext.semester.id)`
- L45: `t.startAt.toISOString()`
- L45: `t.endAt.toISOString()`
- L55: `t.startAt?.toISOString()`
- L55: `t.endAt?.toISOString()`

Returns:

- L28: `<p className="text-sm text-gray-800">No current academic session and semester are set yet.</p>`
- L33: `( <div className="space-y-6"> <div> <h1 className="text-2xl font-bold text-gray-900">{title}</h1> <p className="text-gray-800 text-sm mt-1">{academicContext.session.name} · {academicContext.semester.name}</p> </div> {error && <div role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">{error}</div>} <div className="rounded-2xl border border-gray-200 bg-white p-5"> <p className="text-xs font-semibold uppercase tracking-wide text-gray-700 mb-1.5">Status<`

## src/features/e-learning/dapu/add-course/actions.ts

[Open source](../../../../../src/features/e-learning/dapu/add-course/actions.ts) · 31 lines · server or shared module

Dependencies: `next/navigation`, `next/cache`, `@/services/e-learning/shared/auth`, `@/lib/service-error`, `@/services/e-learning/dapu/course-structure`.

### addCourseAction

Source lines 10–30. Async function.

Inputs: `fd: FormData`.

Source comment: Creates a reusable Course only — no curriculum is created or changed.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L25: `!(e instanceof ServiceError)` → `throw e;`
- L25: throws `e`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L11: `requireElearningRole(["dapu"]).then(requireDapuProfile)`
- L11: `requireElearningRole(["dapu"])`
- L14: `createCourse({ code: String(fd.get("code") ?? ""), title: String(fd.get("title") ?? ""), creditUnits: Number(fd.get("creditUnits") ?? "0"), departmentId: String(fd.get("departmentId") ?? "") \|\| null, description: String(fd.get("description") ?? ""), })`
- L15: `String(fd.get("code") ?? "")`
- L15: `fd.get("code")`
- L16: `String(fd.get("title") ?? "")`
- L16: `fd.get("title")`
- L17: `Number(fd.get("creditUnits") ?? "0")`
- L17: `fd.get("creditUnits")`
- L18: `String(fd.get("departmentId") ?? "")`
- L18: `fd.get("departmentId")`
- L19: `String(fd.get("description") ?? "")`
- L19: `fd.get("description")`
- L22: `encodeURIComponent(`${r.course.code} created. Select it from Course Structure → Select Elective Course.`)`
- L23: `encodeURIComponent(`${r.course.code} already exists ("${r.course.title}") — it was reused, nothing was duplicated.`)`
- L26: `encodeURIComponent(e.message)`
- L28: `revalidatePath("/e-learning/dapu/add-course")`
- L29: `redirect(`/e-learning/dapu/add-course?${outcome}`)`

## src/features/e-learning/dapu/add-course/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/dapu/add-course/views/PageView.tsx) · 68 lines · server or shared module

Dependencies: `@/services/e-learning/shared/auth`, `@/services/e-learning/dapu/ccmas-reference`, `@/services/e-learning/dapu/course-structure`, `@/features/e-learning/shared/components/CourseMeta`, `./actions`, `@/features/e-learning/shared/components/SubmitButton`.

### AddCoursePage

Source lines 14–67. Async function.

Inputs: `{ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L15: `requireElearningRole(["dapu"]).then(requireDapuProfile)`
- L15: `requireElearningRole(["dapu"])`
- L17: `Promise.all([getAcademicTree(), listCourses()])`
- L17: `getAcademicTree()`
- L17: `listCourses()`
- L18: `tree.flatMap((c) => c.departments.map((d) => ({ id: d.id, name: d.name, college: c.code })))`
- L34: `departments.map((d) => <option key={d.id} value={d.id}>{d.name} ({d.college})</option>)`
- L51: `courses.map((c) => ( <tr key={c.id}> <td className="px-4 py-2.5 font-semibold text-gray-900 whitespace-nowrap">{c.code}</td> <td className="px-4 py-2.5 text-gray-900">{c.title}</td> <td className="px-4 py-2.5"><CourseMeta units={c.creditUnits} /></td> <td className="px-4 py-2.5 text-gray-900">{c.department?.name ?? "—"}</td> <td className="px-4 py-2.5 text-gray-900">{c._count.curriculumCourses}</t`

Returns:

- L20: `( <div className="space-y-6"> <div> <h1 className="text-2xl font-bold text-gray-900">Add Course</h1> <p className="text-sm text-gray-700 mt-1">Create a reusable university course. It isn&apos;t added to any course structure until you select it on Course Structure.</p> </div> {q.ok && <div role="status" className="rounded-xl border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-900">{q.ok}</div>} {q.error && <div role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 p`

### anonymous@18:36

Source lines 18–18; nested in `AddCoursePage`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L18: `c.departments.map((d) => ({ id: d.id, name: d.name, college: c.code }))`

Returns:

- L18: `c.departments.map((d) => ({ id: d.id, name: d.name, college: c.code }))`

### anonymous@18:61

Source lines 18–18; nested in `anonymous@18:36`. Synchronous function; may return a Promise.

Inputs: `d`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L18: `({ id: d.id, name: d.name, college: c.code })`

### anonymous@34:150

Source lines 34–34; nested in `AddCoursePage`. Synchronous function; may return a Promise.

Inputs: `d`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L34: `<option key={d.id} value={d.id}>{d.name} ({d.college})</option>`

### anonymous@51:30

Source lines 51–59; nested in `AddCoursePage`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L51: `( <tr key={c.id}> <td className="px-4 py-2.5 font-semibold text-gray-900 whitespace-nowrap">{c.code}</td> <td className="px-4 py-2.5 text-gray-900">{c.title}</td> <td className="px-4 py-2.5"><CourseMeta units={c.creditUnits} /></td> <td className="px-4 py-2.5 text-gray-900">{c.department?.name ?? "—"}</td> <td className="px-4 py-2.5 text-gray-900">{c._count.curriculumCourses}</td> </tr> )`

## src/features/e-learning/dapu/ai-ingestion/actions.ts

[Open source](../../../../../src/features/e-learning/dapu/ai-ingestion/actions.ts) · 12 lines · server or shared module

Dependencies: `next/cache`, `@/services/e-learning/shared/auth`, `@/services/e-learning/ai-ingest/worker`.

### retryTaskAction

Source lines 5–11. Async function.

Inputs: `data: FormData`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L8: `typeof id !== "string" || !id || id.length > 100` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L6: `requireElearningRole(["dapu"])`
- L7: `data.get("taskId")`
- L9: `retryReviewedTask(id)`
- L10: `revalidatePath("/e-learning/dapu/ai-ingestion")`

Returns:

- L8: `(void)`

## src/features/e-learning/dapu/ai-ingestion/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/dapu/ai-ingestion/views/PageView.tsx) · 34 lines · server or shared module

Dependencies: `@/services/e-learning/shared/auth`, `@/lib/database/elearning`, `./actions`, `@/services/e-learning/ai-ingest/client`.

### AiIngestionPage

Source lines 5–33. Async function.

Inputs: none.

Direct database API call sites: **4** (`elearningDb.aiIngestTask.groupBy`, `elearningDb.aiIngestTask.findMany`, `elearningDb.courseMaterial.count`, `elearningDb.courseMaterial.count`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L6: `requireElearningRole(["dapu"])`
- L7: `requestHealth().catch(() => null)`
- L7: `requestHealth()`
- L8: `Promise.all([ elearningDb.aiIngestTask.groupBy({ by: ["operation", "state"], _count: true }), elearningDb.aiIngestTask.findMany({ where: { state: { not: "DONE" } }, orderBy: { updatedAt: "desc" }, take: 100, include: { material: { select: { title: true } } } }), elearningDb.courseMaterial.count({ where: { type: "NOTES" } }), elearningDb.courseMaterial.count({ where: { aiIngestStatus: "UNSUPPORTED_`
- L9: `elearningDb.aiIngestTask.groupBy({ by: ["operation", "state"], _count: true })`
- L10: `elearningDb.aiIngestTask.findMany({ where: { state: { not: "DONE" } }, orderBy: { updatedAt: "desc" }, take: 100, include: { material: { select: { title: true } } } })`
- L11: `elearningDb.courseMaterial.count({ where: { type: "NOTES" } })`
- L12: `elearningDb.courseMaterial.count({ where: { aiIngestStatus: "UNSUPPORTED_FORMAT" } })`
- L16: `String(health?.ingest_status ?? "unknown")`
- L16: `String(health?.worker_status ?? "unknown")`
- L16: `String(health?.worker_count ?? "unknown")`
- L19: `counts.map((c) => <li key={`${c.operation}-${c.state}`}>{c.operation === "DELETE" ? "Cleanup" : "Ingestion"} · {c.state}: {c._count}</li>)`
- L24: `tasks.map((t) => <tr key={t.id} className="border-t"> <td className="p-2">{t.material?.title ?? "Deleted material"}<br /><span className="text-xs text-gray-500">{t.documentId}</span></td> <td>{t.operation} · {t.state}</td><td>{t.attempts}</td><td>{t.lastAttemptAt?.toISOString() ?? "—"}</td><td>{["READY", "RETRY"].includes(t.state) ? t.nextAttemptAt.toISOString() : "—"}</td><td>{t.lastError ?? "—"}`

Returns:

- L14: `<div className="space-y-6"> <h1 className="text-2xl font-bold">Lecture note AI processing</h1> <p>AI service: {health ? "reachable" : "unavailable"}. Ingestion: {String(health?.ingest_status ?? "unknown")}. Worker: {String(health?.worker_status ?? "unknown")}. Configured workers: {String(health?.worker_count ?? "unknown")}.</p> <p className="text-sm text-gray-600">Health reports configuration and reported state; it does not verify generation, quota, billing, or individual worker health.</p> <p>L`

### anonymous@7:46

Source lines 7–7; nested in `AiIngestionPage`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L7: `null`

### anonymous@19:21

Source lines 19–19; nested in `AiIngestionPage`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L19: `<li key={`${c.operation}-${c.state}`}>{c.operation === "DELETE" ? "Cleanup" : "Ingestion"} · {c.state}: {c._count}</li>`

### anonymous@24:25

Source lines 24–30; nested in `AiIngestionPage`. Synchronous function; may return a Promise.

Inputs: `t`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L26: `t.lastAttemptAt?.toISOString()`
- L26: `["READY", "RETRY"].includes(t.state)`
- L26: `t.nextAttemptAt.toISOString()`

Returns:

- L24: `<tr key={t.id} className="border-t"> <td className="p-2">{t.material?.title ?? "Deleted material"}<br /><span className="text-xs text-gray-500">{t.documentId}</span></td> <td>{t.operation} · {t.state}</td><td>{t.attempts}</td><td>{t.lastAttemptAt?.toISOString() ?? "—"}</td><td>{["READY", "RETRY"].includes(t.state) ? t.nextAttemptAt.toISOString() : "—"}</td><td>{t.lastError ?? "—"}</td> <td>{t.state === "ATTENTION" && (t.operation === "DELETE" \|\| (!t.submittedAt && !t.callbackAt)) ? <form action=`

## src/features/e-learning/dapu/course-structure/StructureEditor.tsx

[Open source](../../../../../src/features/e-learning/dapu/course-structure/StructureEditor.tsx) · 189 lines · client component module

Dependencies: `react`, `@/features/e-learning/shared/components/SubmitButton`.

### StructureEditor

Source lines 21–188. Synchronous function; may return a Promise.

Inputs: `{ courses, electives, initialElectiveIds, editable, action, context, reopensPublished = false, }: { courses: CcmasCourse[]; electives: ElectiveCandidate[]; initialElectiveIds: string[]; editable: boolean; action: (fd: FormData) => void; context: Record<string, string>; reopensPublished?: boolean }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L24: `useState<Set<string>>(new Set(courses.filter((c) => c.alreadySelected).map((c) => c.id)))`
- L24: `courses.filter((c) => c.alreadySelected).map((c) => c.id)`
- L24: `courses.filter((c) => c.alreadySelected)`
- L25: `useState<Set<string>>(new Set(initialElectiveIds))`
- L26: `useState<"all" \| "required">("all")`
- L27: `useState(false)`
- L28: `useState(false)`
- L29: `useState<Set<string>>(new Set())`
- L30: `useState("")`
- L32: `useMemo(() => courses.filter((c) => filter === "all" \|\| c.statusLetter === "C"), [courses, filter])`
- L33: `electives.filter((e) => electivePicked.has(e.id))`
- L34: `courses.filter((c) => ccmasPicked.has(c.id)).reduce((n, c) => n + c.creditUnits, 0)`
- L34: `courses.filter((c) => ccmasPicked.has(c.id))`
- L35: `chosenElectives.reduce((n, e) => n + e.creditUnits, 0)`
- L38: `courses.filter((c) => c.statusLetter === "C").map((c) => c.id)`
- L38: `courses.filter((c) => c.statusLetter === "C")`
- L39: `electives.filter((e) => !electivePicked.has(e.id) && `${e.code} ${e.title}`.toLowerCase().includes(search.toLowerCase()))`
- L43: `Object.entries(context).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)`
- L43: `Object.entries(context)`
- L44: `[...ccmasPicked].map((id) => <input key={id} type="hidden" name="ccmasCourseId" value={id} />)`
- L45: `[...electivePicked].map((id) => <input key={id} type="hidden" name="electiveCourseId" value={id} />)`
- L52: `(["all", "required"] as const).map((f) => ( <button key={f} type="button" onClick={() => setFilter(f)} className={`px-3 py-1.5 ${filter === f ? "bg-blue-700 text-white" : "bg-white text-gray-900"}`}>{f === "all" ? "All CCMAS courses" : "Required only"}</button> ))`
- L67: `["Code", "Title", "Level", "Units", "Type", "LH / PH", "PDF p.", "In this structure"].map((h) => <th key={h} className="text-left font-semibold px-3 py-2.5">{h}</th>)`
- L71: `shown.map((c) => ( <tr key={c.id} className={c.alreadySelected ? "bg-green-50" : ""}> <td className="px-3 py-2.5 align-top"><input type="checkbox" className="h-4 w-4" disabled={!editable} checked={ccmasPicked.has(c.id)} onChange={() => setCcmasPicked((s) => flip(s, c.id))} aria-label={`Select ${c.code}`} /></td> <td className="px-3 py-2.5 font-semibold text-gray-900 whitespace-nowrap align-top">{c`
- L118: `chosenElectives.map((e) => ( <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-sm"> <span className="text-gray-900"><strong>{e.code}</strong> — {e.title}</span> <span className="flex items-center gap-2"> <span className={`${chip} bg-gray-100 text-gray-900 border-gray-400`}>{e.creditUnits} {e.creditUnits === 1 ? "Unit" : "Units"}</span> <span className={`$`
- L175: `candidates.map((e) => ( <li key={e.id}><label className="flex items-start gap-2 px-3 py-2.5 text-sm cursor-pointer"><input type="checkbox" className="mt-1 h-4 w-4" checked={dialogPick.has(e.id)} onChange={() => setDialogPick((s) => flip(s, e.id))} /><span><strong>{e.code}</strong> — {e.title} <span className="text-gray-800">({e.creditUnits} {e.creditUnits === 1 ? "unit" : "units"})</span></span></`

Returns:

- L41: `( <form action={action} className="space-y-6"> {Object.entries(context).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)} {[...ccmasPicked].map((id) => <input key={id} type="hidden" name="ccmasCourseId" value={id} />)} {[...electivePicked].map((id) => <input key={id} type="hidden" name="electiveCourseId" value={id} />)} {/* CCMAS courses */} <section className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5 space-y-3"> <h2 className="text-sm font-semibold text-gray-900`

### anonymous@24:86

Source lines 24–24; nested in `StructureEditor`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L24: `c.alreadySelected`

### anonymous@24:116

Source lines 24–24; nested in `StructureEditor`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L24: `c.id`

### anonymous@32:25

Source lines 32–32; nested in `StructureEditor`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L32: `courses.filter((c) => filter === "all" \|\| c.statusLetter === "C")`

Returns:

- L32: `courses.filter((c) => filter === "all" \|\| c.statusLetter === "C")`

### anonymous@32:46

Source lines 32–32; nested in `anonymous@32:25`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L32: `filter === "all" \|\| c.statusLetter === "C"`

### anonymous@33:44

Source lines 33–33; nested in `StructureEditor`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L33: `electivePicked.has(e.id)`

Returns:

- L33: `electivePicked.has(e.id)`

### anonymous@34:37

Source lines 34–34; nested in `StructureEditor`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L34: `ccmasPicked.has(c.id)`

Returns:

- L34: `ccmasPicked.has(c.id)`

### anonymous@34:74

Source lines 34–34; nested in `StructureEditor`. Synchronous function; may return a Promise.

Inputs: `n`, `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L34: `n + c.creditUnits`

### anonymous@35:48

Source lines 35–35; nested in `StructureEditor`. Synchronous function; may return a Promise.

Inputs: `n`, `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L35: `n + e.creditUnits`

### flip

Source lines 37–37; nested in `StructureEditor`. Synchronous function; may return a Promise.

Inputs: `set: Set<string>`, `id: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L37: `n.has(id)` → `n.delete(id);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L37: `n.has(id)`
- L37: `n.delete(id)`
- L37: `n.add(id)`

Returns:

- L37: `n`

### anonymous@38:38

Source lines 38–38; nested in `StructureEditor`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L38: `c.statusLetter === "C"`

### anonymous@38:73

Source lines 38–38; nested in `StructureEditor`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L38: `c.id`

### anonymous@39:39

Source lines 39–39; nested in `StructureEditor`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L39: `electivePicked.has(e.id)`
- L39: ``${e.code} ${e.title}`.toLowerCase().includes(search.toLowerCase())`
- L39: ``${e.code} ${e.title}`.toLowerCase()`
- L39: `search.toLowerCase()`

Returns:

- L39: `!electivePicked.has(e.id) && `${e.code} ${e.title}`.toLowerCase().includes(search.toLowerCase())`

### anonymous@43:36

Source lines 43–43; nested in `StructureEditor`. Synchronous function; may return a Promise.

Inputs: `[k, v]`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L43: `<input key={k} type="hidden" name={k} value={v} />`

### anonymous@44:29

Source lines 44–44; nested in `StructureEditor`. Synchronous function; may return a Promise.

Inputs: `id`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L44: `<input key={id} type="hidden" name="ccmasCourseId" value={id} />`

### anonymous@45:32

Source lines 45–45; nested in `StructureEditor`. Synchronous function; may return a Promise.

Inputs: `id`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L45: `<input key={id} type="hidden" name="electiveCourseId" value={id} />`

### anonymous@52:49

Source lines 52–54; nested in `StructureEditor`. Synchronous function; may return a Promise.

Inputs: `f`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L52: `( <button key={f} type="button" onClick={() => setFilter(f)} className={`px-3 py-1.5 ${filter === f ? "bg-blue-700 text-white" : "bg-white text-gray-900"}`}>{f === "all" ? "All CCMAS courses" : "Required only"}</button> )`

### anonymous@53:54

Source lines 53–53; nested in `anonymous@52:49`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L53: `setFilter(f)`

Returns:

- L53: `setFilter(f)`

### anonymous@56:55

Source lines 56–56; nested in `StructureEditor`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L56: `setCcmasPicked((s) => new Set([...s, ...requiredIds]))`

Returns:

- L56: `setCcmasPicked((s) => new Set([...s, ...requiredIds]))`

### anonymous@56:76

Source lines 56–56; nested in `anonymous@56:55`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L56: `new Set([...s, ...requiredIds])`

### anonymous@57:79

Source lines 57–57; nested in `StructureEditor`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L57: `setCcmasPicked(new Set())`

Returns:

- L57: `setCcmasPicked(new Set())`

### anonymous@67:110

Source lines 67–67; nested in `StructureEditor`. Synchronous function; may return a Promise.

Inputs: `h`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L67: `<th key={h} className="text-left font-semibold px-3 py-2.5">{h}</th>`

### anonymous@71:28

Source lines 71–101; nested in `StructureEditor`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L73: `ccmasPicked.has(c.id)`
- L81: `c.sourceWarnings.map(warning => <li key={warning}>{warning}</li>)`
- L93: `c.courseType.slice(1).toLowerCase()`
- L93: `c.courseType.slice(1)`
- L98: `c.elsewhere.map((e) => <span key={e} className="block text-gray-800">Also: {e}</span>)`

Returns:

- L71: `( <tr key={c.id} className={c.alreadySelected ? "bg-green-50" : ""}> <td className="px-3 py-2.5 align-top"><input type="checkbox" className="h-4 w-4" disabled={!editable} checked={ccmasPicked.has(c.id)} onChange={() => setCcmasPicked((s) => flip(s, c.id))} aria-label={`Select ${c.code}`} /></td> <td className="px-3 py-2.5 font-semibold text-gray-900 whitespace-nowrap align-top">{c.code}</td> <td className="px-3 py-2.5 align-top text-gray-900"> {c.title} {!!c.sourceWarnings?.length && ( <details `

### anonymous@73:165

Source lines 73–73; nested in `anonymous@71:28`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L73: `setCcmasPicked((s) => flip(s, c.id))`

Returns:

- L73: `setCcmasPicked((s) => flip(s, c.id))`

### anonymous@73:186

Source lines 73–73; nested in `anonymous@73:165`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L73: `flip(s, c.id)`

Returns:

- L73: `flip(s, c.id)`

### anonymous@81:95

Source lines 81–81; nested in `anonymous@71:28`. Synchronous function; may return a Promise.

Inputs: `warning`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L81: `<li key={warning}>{warning}</li>`

### anonymous@98:40

Source lines 98–98; nested in `anonymous@71:28`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L98: `<span key={e} className="block text-gray-800">Also: {e}</span>`

### anonymous@112:55

Source lines 112–112; nested in `StructureEditor`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L112: `setDialogPick(new Set())`
- L112: `setSearch("")`
- L112: `setDialog(true)`

### anonymous@118:34

Source lines 118–128; nested in `StructureEditor`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L118: `( <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-sm"> <span className="text-gray-900"><strong>{e.code}</strong> — {e.title}</span> <span className="flex items-center gap-2"> <span className={`${chip} bg-gray-100 text-gray-900 border-gray-400`}>{e.creditUnits} {e.creditUnits === 1 ? "Unit" : "Units"}</span> <span className={`${chip} bg-purple-100 text-purple-900 border-purple-300`}>Elective</span> <span className={`${chip} bg-emerald-100 text-emerald-`

### anonymous@125:63

Source lines 125–125; nested in `anonymous@118:34`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L125: `setElectivePicked((s) => flip(s, e.id))`

Returns:

- L125: `setElectivePicked((s) => flip(s, e.id))`

### anonymous@125:87

Source lines 125–125; nested in `anonymous@125:63`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L125: `flip(s, e.id)`

Returns:

- L125: `flip(s, e.id)`

### anonymous@140:69

Source lines 140–140; nested in `StructureEditor`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L140: `setConfirmSave(true)`

Returns:

- L140: `setConfirmSave(true)`

### anonymous@159:46

Source lines 159–159; nested in `StructureEditor`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L159: `setConfirmSave(false)`

Returns:

- L159: `setConfirmSave(false)`

### anonymous@171:45

Source lines 171–171; nested in `StructureEditor`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L171: `setSearch(e.target.value)`

Returns:

- L171: `setSearch(e.target.value)`

### anonymous@175:34

Source lines 175–177; nested in `StructureEditor`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L176: `dialogPick.has(e.id)`

Returns:

- L175: `( <li key={e.id}><label className="flex items-start gap-2 px-3 py-2.5 text-sm cursor-pointer"><input type="checkbox" className="mt-1 h-4 w-4" checked={dialogPick.has(e.id)} onChange={() => setDialogPick((s) => flip(s, e.id))} /><span><strong>{e.code}</strong> — {e.title} <span className="text-gray-800">({e.creditUnits} {e.creditUnits === 1 ? "unit" : "units"})</span></span></label></li> )`

### anonymous@176:198

Source lines 176–176; nested in `anonymous@175:34`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L176: `setDialogPick((s) => flip(s, e.id))`

Returns:

- L176: `setDialogPick((s) => flip(s, e.id))`

### anonymous@176:218

Source lines 176–176; nested in `anonymous@176:198`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L176: `flip(s, e.id)`

Returns:

- L176: `flip(s, e.id)`

### anonymous@180:46

Source lines 180–180; nested in `StructureEditor`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L180: `setDialog(false)`

Returns:

- L180: `setDialog(false)`

### anonymous@181:79

Source lines 181–181; nested in `StructureEditor`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L181: `setElectivePicked((s) => new Set([...s, ...dialogPick]))`
- L181: `setDialog(false)`

### anonymous@181:105

Source lines 181–181; nested in `anonymous@181:79`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L181: `new Set([...s, ...dialogPick])`

## src/features/e-learning/dapu/course-structure/StructurePicker.tsx

[Open source](../../../../../src/features/e-learning/dapu/course-structure/StructurePicker.tsx) · 85 lines · client component module

Dependencies: `next/navigation`, `react`.

### Field

Source lines 17–25. Synchronous function; may return a Promise.

Inputs: `{ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L18: `( <label className="block text-xs font-semibold text-gray-700 space-y-1"> {label} {children} {hint && <span className="block font-normal text-gray-500">{hint}</span>} </label> )`

### StructurePicker

Source lines 27–84. Synchronous function; may return a Promise.

Inputs: `{ tree, sessions, initial }: { tree: Tree; sessions: Sessions; initial: Ctx }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L28: `useRouter()`
- L29: `useState<Ctx>(initial)`
- L30: `tree.find((x) => x.id === c.collegeId)`
- L31: `college?.departments.find((x) => x.id === c.departmentId)`
- L32: `sessions.find((x) => x.id === c.sessionId)`
- L49: `tree.map((x) => <option key={x.id} value={x.id}>{x.name} ({x.code})</option>)`
- L55: `college?.departments.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)`
- L61: `department?.programmes.map((x) => <option key={x.id} value={x.id}>{x.name} ({x.code})</option>)`
- L67: `LEVELS.map((l) => <option key={l} value={l}>{l} Level</option>)`
- L73: `sessions.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)`
- L79: `[...(session?.semesters ?? [])].sort((a, b) => a.sequence - b.sequence).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)`
- L79: `[...(session?.semesters ?? [])].sort((a, b) => a.sequence - b.sequence)`

Returns:

- L44: `( <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3"> <Field label="College"> <select className={sel} value={c.collegeId} onChange={(e) => go({ ...c, collegeId: e.target.value, departmentId: "", programmeId: "" })}> <option value="">Select a college…</option> {tree.map((x) => <option key={x.id} value={x.id}>{x.name} ({x.code})</option>)} </select> </Field> <Field label="Department" hint={college && college.departments.length === 0 ? "No departments available yet." : undefined}`

### anonymous@30:29

Source lines 30–30; nested in `StructurePicker`. Synchronous function; may return a Promise.

Inputs: `x`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L30: `x.id === c.collegeId`

### anonymous@31:48

Source lines 31–31; nested in `StructurePicker`. Synchronous function; may return a Promise.

Inputs: `x`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L31: `x.id === c.departmentId`

### anonymous@32:33

Source lines 32–32; nested in `StructurePicker`. Synchronous function; may return a Promise.

Inputs: `x`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L32: `x.id === c.sessionId`

### go

Source lines 34–42; nested in `StructurePicker`. Synchronous function; may return a Promise.

Inputs: `next: Ctx`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L35: `setC(next)`
- L37: `router.push( done ? `/e-learning/dapu/course-structure?college=${next.collegeId}&department=${next.departmentId}&programme=${next.programmeId}&level=${next.level}&session=${next.sessionId}&semester=${next.semesterId}` : "/e-learning/dapu/course-structure" )`

### anonymous@47:63

Source lines 47–47; nested in `StructurePicker`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L47: `go({ ...c, collegeId: e.target.value, departmentId: "", programmeId: "" })`

Returns:

- L47: `go({ ...c, collegeId: e.target.value, departmentId: "", programmeId: "" })`

### anonymous@49:21

Source lines 49–49; nested in `StructurePicker`. Synchronous function; may return a Promise.

Inputs: `x`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L49: `<option key={x.id} value={x.id}>{x.name} ({x.code})</option>`

### anonymous@53:86

Source lines 53–53; nested in `StructurePicker`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L53: `go({ ...c, departmentId: e.target.value, programmeId: "" })`

Returns:

- L53: `go({ ...c, departmentId: e.target.value, programmeId: "" })`

### anonymous@55:37

Source lines 55–55; nested in `StructurePicker`. Synchronous function; may return a Promise.

Inputs: `x`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L55: `<option key={x.id} value={x.id}>{x.name}</option>`

### anonymous@59:88

Source lines 59–59; nested in `StructurePicker`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L59: `go({ ...c, programmeId: e.target.value })`

Returns:

- L59: `go({ ...c, programmeId: e.target.value })`

### anonymous@61:39

Source lines 61–61; nested in `StructurePicker`. Synchronous function; may return a Promise.

Inputs: `x`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L61: `<option key={x.id} value={x.id}>{x.name} ({x.code})</option>`

### anonymous@65:59

Source lines 65–65; nested in `StructurePicker`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L65: `go({ ...c, level: e.target.value })`

Returns:

- L65: `go({ ...c, level: e.target.value })`

### anonymous@67:23

Source lines 67–67; nested in `StructurePicker`. Synchronous function; may return a Promise.

Inputs: `l`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L67: `<option key={l} value={l}>{l} Level</option>`

### anonymous@71:63

Source lines 71–71; nested in `StructurePicker`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L71: `go({ ...c, sessionId: e.target.value, semesterId: "" })`

Returns:

- L71: `go({ ...c, sessionId: e.target.value, semesterId: "" })`

### anonymous@73:25

Source lines 73–73; nested in `StructurePicker`. Synchronous function; may return a Promise.

Inputs: `x`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L73: `<option key={x.id} value={x.id}>{x.name}</option>`

### anonymous@77:84

Source lines 77–77; nested in `StructurePicker`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L77: `go({ ...c, semesterId: e.target.value })`

Returns:

- L77: `go({ ...c, semesterId: e.target.value })`

### anonymous@79:49

Source lines 79–79; nested in `StructurePicker`. Synchronous function; may return a Promise.

Inputs: `a`, `b`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L79: `a.sequence - b.sequence`

### anonymous@79:88

Source lines 79–79; nested in `StructurePicker`. Synchronous function; may return a Promise.

Inputs: `x`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L79: `<option key={x.id} value={x.id}>{x.name}</option>`

## src/features/e-learning/dapu/course-structure/actions.ts

[Open source](../../../../../src/features/e-learning/dapu/course-structure/actions.ts) · 76 lines · server or shared module

Dependencies: `next/navigation`, `next/cache`, `@/services/e-learning/shared/auth`, `@/lib/service-error`, `@/services/e-learning/dapu/curriculum/save-course-selection`, `@/services/e-learning/dapu/curriculum/context`, `@/services/e-learning/dapu/ccmas-reference`.

### field

Source lines 18–18. Synchronous function; may return a Promise.

Inputs: `fd: FormData`, `k: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L18: `String(fd.get(k) ?? "")`
- L18: `fd.get(k)`

Returns:

- L18: `String(fd.get(k) ?? "")`

### contextFrom

Source lines 20–25. Synchronous function; may return a Promise.

Inputs: `fd: FormData`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L22: `field(fd, "college")`
- L22: `field(fd, "department")`
- L22: `field(fd, "programme")`
- L23: `Number(field(fd, "level"))`
- L23: `field(fd, "level")`
- L23: `field(fd, "session")`
- L23: `field(fd, "semester")`

Returns:

- L21: `{ collegeId: field(fd, "college"), departmentId: field(fd, "department"), programmeId: field(fd, "programme"), level: Number(field(fd, "level")), academicSessionId: field(fd, "session"), semesterId: field(fd, "semester"), }`

### urlFor

Source lines 27–32. Synchronous function; may return a Promise.

Inputs: `fd: FormData`, `extra: Record<string, string>`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L29: `field(fd, k)` → `q.set(k, field(fd, k));`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L29: `field(fd, k)`
- L29: `q.set(k, field(fd, k))`
- L29: `field(fd, k)`
- L30: `Object.entries(extra)`
- L30: `q.set(k, v)`
- L31: `q.toString()`

Returns:

- L31: ``${BASE}?${q.toString()}``

### dapuOnly

Source lines 34–38. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L35: `requireElearningRole(["dapu"])`
- L36: `requireDapuProfile(session)`

Returns:

- L37: `session.user.id`

### saveCoursesAction

Source lines 43–61. Async function.

Inputs: `fd: FormData`.

Source comment: "Save Courses": stores the complete selection (creating or updating the one saved
structure for this programme + session + semester) and opens Review Saved Courses.
Nothing is sent to the HOD or students.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L53: `r.reopened` → `message = `Changes saved. The structure went back to the HOD for re-approval, and ${r.clearedRegistrations} student registration${r.clearedRegistrations === 1 ? " was" : "s were"} cleared — students will register again once the HOD re-approves.`;`
- L55: `!(e instanceof ServiceError)` → `throw e;`
- L55: throws `e`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L44: `dapuOnly()`
- L48: `saveCourseSelection(userId, contextFrom(fd), { ccmasCourseIds: fd.getAll("ccmasCourseId").map(String), electiveCourseIds: fd.getAll("electiveCourseId").map(String), })`
- L48: `contextFrom(fd)`
- L49: `fd.getAll("ccmasCourseId").map(String)`
- L49: `fd.getAll("ccmasCourseId")`
- L50: `fd.getAll("electiveCourseId").map(String)`
- L50: `fd.getAll("electiveCourseId")`
- L56: `redirect(urlFor(fd, { error: e.message }))`
- L56: `urlFor(fd, { error: e.message })`
- L58: `revalidatePath(BASE)`
- L59: `revalidatePath(`${BASE}/review`)`
- L60: `redirect(`${BASE}/review?curriculum=${id}&ok=${encodeURIComponent(message)}`)`
- L60: `encodeURIComponent(message)`

### linkProgrammeAction

Source lines 63–75. Async function.

Inputs: `fd: FormData`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L70: `!(e instanceof ServiceError)` → `throw e;`
- L70: throws `e`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L64: `dapuOnly()`
- L67: `linkCcmasProgramme(field(fd, "programme"), field(fd, "ccmasProgrammeId") \|\| null)`
- L67: `field(fd, "programme")`
- L67: `field(fd, "ccmasProgrammeId")`
- L73: `revalidatePath(BASE)`
- L74: `redirect(urlFor(fd, extra))`
- L74: `urlFor(fd, extra)`

## src/features/e-learning/dapu/course-structure/views/Loading.tsx

[Open source](../../../../../src/features/e-learning/dapu/course-structure/views/Loading.tsx) · 3 lines · server or shared module

Dependencies: `../../_components/Skeletons`.

### Loading

Source lines 2–2. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L2: `<LoadingRegion label="Loading course structure"><HeaderBones /><FiltersBones /><TableBones rows={8} cols={6} /></LoadingRegion>`

## src/features/e-learning/dapu/course-structure/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/dapu/course-structure/views/PageView.tsx) · 125 lines · server or shared module

Dependencies: `next/link`, `@/services/e-learning/shared/auth`, `@/services/e-learning/dapu/ccmas-reference`, `@/services/e-learning/dapu/academic-calendar`, `@/services/e-learning/dapu/curriculum/get-structure-view`, `@/services/e-learning/dapu/curriculum/list-elective-candidates`, `@/lib/service-error`, `./StructurePicker`, `./StructureEditor`, `./actions`, `@/features/e-learning/shared/components/SubmitButton`.

### CourseStructurePage

Source lines 26–124. Async function.

Inputs: `{ searchParams }: { searchParams: Promise<Params> }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L36: `complete` → `{ try { view = await getStructureView({ collegeId: initial.collegeId, departmentId: initial.departmentId, programmeId: initial.programmeId, level: Number(initial.level), academicSessionId: initial.sessionId, semesterId: initial.semesterId }); } catch (e) { if (!(e instanceof ServiceError)) throw e; contextError = e.message; } }`
- L40: `!(e instanceof ServiceError)` → `throw e;`
- L40: throws `e`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L27: `requireElearningRole(["dapu"]).then(requireDapuProfile)`
- L27: `requireElearningRole(["dapu"])`
- L29: `Promise.all([getAcademicTree(), listSessions()])`
- L29: `getAcademicTree()`
- L29: `listSessions()`
- L31: `Object.values(initial).every(Boolean)`
- L31: `Object.values(initial)`
- L38: `getStructureView({ collegeId: initial.collegeId, departmentId: initial.departmentId, programmeId: initial.programmeId, level: Number(initial.level), academicSessionId: initial.sessionId, semesterId: initial.semesterId })`
- L38: `Number(initial.level)`
- L45: `listCcmasProgrammes()`
- L46: `listElectiveCandidates()`
- L48: `Object.entries(context).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)`
- L48: `Object.entries(context)`
- L63: `sessions.map((s) => ({ id: s.id, name: s.name, semesters: s.semesters.map((m) => ({ id: m.id, name: m.name, sequence: m.sequence })) }))`
- L101: `ccmasProgrammes.map((c) => <option key={c.id} value={c.id}>{c.name}{c.code ? ` (${c.code})` : ""}</option>)`
- L111: `view.curriculum?.savedAt?.toISOString()`

Returns:

- L51: `( <div className="space-y-6"> <div> <h1 className="text-2xl font-bold text-gray-900">Course Structure</h1> <p className="text-sm text-gray-800 mt-1">Choose the academic context, select the courses students will offer, then Save Courses.</p> </div> {q.ok && <div role="status" className="rounded-xl border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-900">{q.ok}</div>} {(q.error \|\| contextError) && <div role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-s`

### anonymous@48:46

Source lines 48–48; nested in `CourseStructurePage`. Synchronous function; may return a Promise.

Inputs: `[k, v]`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L48: `<input key={k} type="hidden" name={k} value={v} />`

### anonymous@63:61

Source lines 63–63; nested in `CourseStructurePage`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L63: `s.semesters.map((m) => ({ id: m.id, name: m.name, sequence: m.sequence }))`

Returns:

- L63: `({ id: s.id, name: s.name, semesters: s.semesters.map((m) => ({ id: m.id, name: m.name, sequence: m.sequence })) })`

### anonymous@63:122

Source lines 63–63; nested in `anonymous@63:61`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L63: `({ id: m.id, name: m.name, sequence: m.sequence })`

### anonymous@101:42

Source lines 101–101; nested in `CourseStructurePage`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L101: `<option key={c.id} value={c.id}>{c.name}{c.code ? ` (${c.code})` : ""}</option>`

## src/features/e-learning/dapu/course-structure/receive/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/dapu/course-structure/receive/views/PageView.tsx) · 7 lines · server or shared module

Dependencies: `next/navigation`.

### Legacy

Source lines 4–6. Synchronous function; may return a Promise.

Inputs: none.

Source comment: Add Course now has its own page.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L5: `redirect("/e-learning/dapu/add-course")`

## src/features/e-learning/dapu/course-structure/review/PublishPanel.tsx

[Open source](../../../../../src/features/e-learning/dapu/course-structure/review/PublishPanel.tsx) · 92 lines · client component module

Dependencies: `react`, `@/features/e-learning/shared/components/SubmitButton`.

### PublishPanel

Source lines 11–59. Synchronous function; may return a Promise.

Inputs: `{ items, action }: { items: Item[]; action: (fd: FormData) => void }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L17: `items.length === 0` → `return <p className="text-sm text-gray-700">No saved course structures are waiting to be published.</p>;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L12: `useState<Set<string>>(new Set())`
- L13: `useState<null \| { mode: "selected" \| "all"; ids: string[] }>(null)`
- L15: `items.map((i) => [i.id, i])`
- L22: `items.map((i) => ( <li key={i.id}> <label className="flex items-start gap-2 text-sm text-gray-900"> <input type="checkbox" className="mt-1 h-4 w-4" checked={picked.has(i.id)} onChange={() => toggle(i.id)} /> <span><strong>{i.label}</strong> <span className="text-gray-700">— {i.detail}</span></span> </label> </li> ))`
- L46: `confirm.ids.map((id) => <li key={id}>{byId.get(id)?.label} <span className="text-gray-700">— {byId.get(id)?.detail}</span></li>)`
- L50: `confirm.ids.map((id) => <input key={id} type="hidden" name="curriculumId" value={id} />)`

Returns:

- L17: `<p className="text-sm text-gray-700">No saved course structures are waiting to be published.</p>`
- L19: `( <div className="space-y-3"> <ul className="space-y-1.5"> {items.map((i) => ( <li key={i.id}> <label className="flex items-start gap-2 text-sm text-gray-900"> <input type="checkbox" className="mt-1 h-4 w-4" checked={picked.has(i.id)} onChange={() => toggle(i.id)} /> <span><strong>{i.label}</strong> <span className="text-gray-700">— {i.detail}</span></span> </label> </li> ))} </ul> <div className="flex flex-wrap gap-2"> <button type="button" disabled={picked.size === 0} onClick={() => setConfirm`

### toggle

Source lines 14–14; nested in `PublishPanel`. Synchronous function; may return a Promise.

Inputs: `id: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L14: `setPicked((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; })`

Returns:

- L14: `setPicked((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; })`

### anonymous@14:44

Source lines 14–14; nested in `toggle`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L14: `n.has(id)` → `n.delete(id);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L14: `n.has(id)`
- L14: `n.delete(id)`
- L14: `n.add(id)`

Returns:

- L14: `n`

### anonymous@15:34

Source lines 15–15; nested in `PublishPanel`. Synchronous function; may return a Promise.

Inputs: `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L15: `[i.id, i]`

### anonymous@22:20

Source lines 22–29; nested in `PublishPanel`. Synchronous function; may return a Promise.

Inputs: `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L25: `picked.has(i.id)`

Returns:

- L22: `( <li key={i.id}> <label className="flex items-start gap-2 text-sm text-gray-900"> <input type="checkbox" className="mt-1 h-4 w-4" checked={picked.has(i.id)} onChange={() => toggle(i.id)} /> <span><strong>{i.label}</strong> <span className="text-gray-700">— {i.detail}</span></span> </label> </li> )`

### anonymous@25:100

Source lines 25–25; nested in `anonymous@22:20`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L25: `toggle(i.id)`

Returns:

- L25: `toggle(i.id)`

### anonymous@32:69

Source lines 32–32; nested in `PublishPanel`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L32: `setConfirm({ mode: "selected", ids: [...picked] })`

Returns:

- L32: `setConfirm({ mode: "selected", ids: [...picked] })`

### anonymous@35:40

Source lines 35–35; nested in `PublishPanel`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L35: `setConfirm({ mode: "all", ids: items.map((i) => i.id) })`
- L35: `items.map((i) => i.id)`

Returns:

- L35: `setConfirm({ mode: "all", ids: items.map((i) => i.id) })`

### anonymous@35:87

Source lines 35–35; nested in `anonymous@35:40`. Synchronous function; may return a Promise.

Inputs: `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L35: `i.id`

### anonymous@46:32

Source lines 46–46; nested in `PublishPanel`. Synchronous function; may return a Promise.

Inputs: `id`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L46: `byId.get(id)`
- L46: `byId.get(id)`

Returns:

- L46: `<li key={id}>{byId.get(id)?.label} <span className="text-gray-700">— {byId.get(id)?.detail}</span></li>`

### anonymous@50:32

Source lines 50–50; nested in `PublishPanel`. Synchronous function; may return a Promise.

Inputs: `id`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L50: `<input key={id} type="hidden" name="curriculumId" value={id} />`

### anonymous@51:46

Source lines 51–51; nested in `PublishPanel`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L51: `setConfirm(null)`

Returns:

- L51: `setConfirm(null)`

### PublishOne

Source lines 62–91. Synchronous function; may return a Promise.

Inputs: `{ item, action }: { item: { id: string; programme: string; levels: string; session: string; semester: string; courses: number; units: number; department: string }; action: (fd: FormData) => void }`.

Source comment: Single-structure "Publish to HOD(s)" with the same confirm-first behaviour as the bulk buttons.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L63: `useState(false)`

Returns:

- L64: `( <> <button type="button" onClick={() => setOpen(true)} className="px-4 py-2 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800">Publish to HOD(s)</button> {open && ( <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-labelledby={`pub-${item.id}`}> <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl text-gray-900"> <h2 id={`pub-${item.id}`} className="text-lg font-bold">Publish Course St`

### anonymous@66:38

Source lines 66–66; nested in `PublishOne`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L66: `setOpen(true)`

Returns:

- L66: `setOpen(true)`

### anonymous@83:46

Source lines 83–83; nested in `PublishOne`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L83: `setOpen(false)`

Returns:

- L83: `setOpen(false)`

## src/features/e-learning/dapu/course-structure/review/actions.ts

[Open source](../../../../../src/features/e-learning/dapu/course-structure/review/actions.ts) · 42 lines · server or shared module

Dependencies: `next/navigation`, `next/cache`, `@/services/e-learning/shared/auth`, `@/lib/service-error`, `@/services/e-learning/dapu/curriculum/publish-structures`.

### dapuOnly

Source lines 14–17. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L15: `requireElearningRole(["dapu"])`
- L16: `requireDapuProfile(session)`

### done

Source lines 19–23. Synchronous function; may return a Promise.

Inputs: `kind: "ok" | "error"`, `message: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L20: `revalidatePath(BASE)`
- L21: `revalidatePath("/e-learning/dapu/course-structure")`
- L22: `redirect(`${BASE}?${kind}=${encodeURIComponent(message)}`)`
- L22: `encodeURIComponent(message)`

### publishStructuresAction

Source lines 27–41. Async function.

Inputs: `fd: FormData`.

Source comment: One or many structures ("Publish to HOD(s)" / "Publish to All HODs"). The server
decides which are eligible; the rest are reported back, not silently dropped.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L34: `r.skipped.length` → `text += ` Skipped ${r.skipped.length}: ${r.skipped.map((s) => `${s.label} (${s.reason})`).join("; ")}`;`
- L35: `r.published.length === 0` → `done("error", text);`
- L37: `!(e instanceof ServiceError)` → `throw e;`
- L37: throws `e`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L28: `dapuOnly()`
- L29: `fd.getAll("curriculumId").map(String).filter(Boolean)`
- L29: `fd.getAll("curriculumId").map(String)`
- L29: `fd.getAll("curriculumId")`
- L32: `publishStructuresToHods(ids)`
- L34: `r.skipped.map((s) => `${s.label} (${s.reason})`).join("; ")`
- L34: `r.skipped.map((s) => `${s.label} (${s.reason})`)`
- L35: `done("error", text)`
- L38: `done("error", e.message)`
- L40: `done("ok", text)`

### anonymous@34:82

Source lines 34–34; nested in `publishStructuresAction`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L34: ``${s.label} (${s.reason})``

## src/features/e-learning/dapu/course-structure/review/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/dapu/course-structure/review/views/PageView.tsx) · 150 lines · server or shared module

Dependencies: `next/link`, `@/services/e-learning/shared/auth`, `@/services/e-learning/dapu/ccmas-reference`, `@/services/e-learning/dapu/academic-calendar`, `@/services/e-learning/dapu/curriculum/list-structures-for-review`, `@/features/e-learning/shared/components/CourseMeta`, `./PublishPanel`, `./actions`.

### editHref

Source lines 28–31. Synchronous function; may return a Promise.

Inputs: `s: { programme: { department: { collegeId: string }; departmentId?: string }; programmeId: string; academicSessionId: string; semesterId: string; byLevel: { level: number }[] }`, `level?: number`.

Source comment: Continue Editing target: the exact saved structure (same programme, session, semester) at the given level.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L30: ``/e-learning/dapu/course-structure?college=${s.programme.department.collegeId}&department=${(s.programme as { departmentId: string }).departmentId}&programme=${s.programmeId}&level=${lv}&session=${s.academicSessionId}&semester=${s.semesterId}``

### ReviewSavedCoursesPage

Source lines 33–149. Async function.

Inputs: `{ searchParams }: { searchParams: Promise<Params> }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L34: `requireElearningRole(["dapu"]).then(requireDapuProfile)`
- L34: `requireElearningRole(["dapu"])`
- L36: `Promise.all([getAcademicTree(), listSessions()])`
- L36: `getAcademicTree()`
- L36: `listSessions()`
- L37: `tree.flatMap((c) => c.departments.map((d) => ({ ...d, college: c.code })))`
- L38: `departments.flatMap((d) => d.programmes.map((p) => ({ ...p, departmentId: d.id })))`
- L39: `listStructuresForReview({ departmentId: q.department \|\| undefined, programmeId: q.programme \|\| undefined, academicSessionId: q.session \|\| undefined, semesterId: q.semester \|\| undefined })`
- L40: `structures.filter((s) => s.id === q.curriculum)`
- L41: `structures.filter((s) => s.status === "SAVED")`
- L55: `departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)`
- L58: `programmes.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.code})</option>)`
- L61: `sessions.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)`
- L64: `sessions.flatMap((s) => s.semesters.map((m) => <option key={m.id} value={m.id}>{s.name} · {m.name}</option>))`
- L73: `saved.map((s) => ({ id: s.id, label: `${s.programme.code} — ${s.academicSession.name} ${s.semester.name}`, detail: `${s.totalCourses} courses · ${s.totalUnits} units · ${s.programme.department.name}` }))`
- L82: `shown.map((s) => { const st = STATUS[s.status] ?? { label: s.status, cls: "bg-gray-200 text-gray-900" }; return ( <article key={s.id} className="rounded-2xl border border-gray-200 bg-white overflow-hidden"> <header className="p-4 sm:p-5 border-b border-gray-200 flex flex-wrap items-start justify-between gap-3"> <div className="space-y-0.5"> <p className="text-xs font-semibold uppercase tracking-wi`

Returns:

- L43: `( <div className="space-y-6"> <div> <h1 className="text-2xl font-bold text-gray-900">Review Saved Courses</h1> <p className="text-sm text-gray-700 mt-1">Every saved course structure, exactly as it will go to the HOD. Continue Editing to change one; Publish to HOD(s) sends it for approval.</p> </div> {q.ok && <div role="status" className="rounded-xl border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-900">{q.ok}</div>} {q.error && <div role="alert" className="rounded-xl border border`

### anonymous@37:36

Source lines 37–37; nested in `ReviewSavedCoursesPage`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L37: `c.departments.map((d) => ({ ...d, college: c.code }))`

Returns:

- L37: `c.departments.map((d) => ({ ...d, college: c.code }))`

### anonymous@37:61

Source lines 37–37; nested in `anonymous@37:36`. Synchronous function; may return a Promise.

Inputs: `d`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L37: `({ ...d, college: c.code })`

### anonymous@38:42

Source lines 38–38; nested in `ReviewSavedCoursesPage`. Synchronous function; may return a Promise.

Inputs: `d`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L38: `d.programmes.map((p) => ({ ...p, departmentId: d.id }))`

Returns:

- L38: `d.programmes.map((p) => ({ ...p, departmentId: d.id }))`

### anonymous@38:66

Source lines 38–38; nested in `anonymous@38:42`. Synchronous function; may return a Promise.

Inputs: `p`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L38: `({ ...p, departmentId: d.id })`

### anonymous@40:50

Source lines 40–40; nested in `ReviewSavedCoursesPage`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L40: `s.id === q.curriculum`

### anonymous@41:35

Source lines 41–41; nested in `ReviewSavedCoursesPage`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L41: `s.status === "SAVED"`

### anonymous@55:160

Source lines 55–55; nested in `ReviewSavedCoursesPage`. Synchronous function; may return a Promise.

Inputs: `d`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L55: `<option key={d.id} value={d.id}>{d.name}</option>`

### anonymous@58:156

Source lines 58–58; nested in `ReviewSavedCoursesPage`. Synchronous function; may return a Promise.

Inputs: `p`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L58: `<option key={p.id} value={p.id}>{p.name} ({p.code})</option>`

### anonymous@61:148

Source lines 61–61; nested in `ReviewSavedCoursesPage`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L61: `<option key={s.id} value={s.id}>{s.name}</option>`

### anonymous@64:155

Source lines 64–64; nested in `ReviewSavedCoursesPage`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L64: `s.semesters.map((m) => <option key={m.id} value={m.id}>{s.name} · {m.name}</option>)`

Returns:

- L64: `s.semesters.map((m) => <option key={m.id} value={m.id}>{s.name} · {m.name}</option>)`

### anonymous@64:178

Source lines 64–64; nested in `anonymous@64:155`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L64: `<option key={m.id} value={m.id}>{s.name} · {m.name}</option>`

### anonymous@73:28

Source lines 73–73; nested in `ReviewSavedCoursesPage`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L73: `({ id: s.id, label: `${s.programme.code} — ${s.academicSession.name} ${s.semester.name}`, detail: `${s.totalCourses} courses · ${s.totalUnits} units · ${s.programme.department.name}` })`

### anonymous@82:19

Source lines 82–145; nested in `ReviewSavedCoursesPage`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L90: `s.byLevel.map((l) => l.level).join(", ")`
- L90: `s.byLevel.map((l) => l.level)`
- L100: `s.byLevel.map((lv) => ( <div key={lv.level} className="p-4 sm:p-5 pb-0"> <div className="mb-2 flex flex-wrap items-center justify-between gap-2"> <h3 className="text-sm font-bold text-gray-900">{lv.level} Level <span className="font-semibold text-gray-800">· {lv.rows.length} course{lv.rows.length === 1 ? "" : "s"} · {lv.units} units</span></h3> {(s.status === "SAVED" \|\| s.status === "RETURNED" \|\| `
- L131: `editHref(s)`
- L135: `s.byLevel.map((l) => l.level).join(", ")`
- L135: `s.byLevel.map((l) => l.level)`

Returns:

- L84: `( <article key={s.id} className="rounded-2xl border border-gray-200 bg-white overflow-hidden"> <header className="p-4 sm:p-5 border-b border-gray-200 flex flex-wrap items-start justify-between gap-3"> <div className="space-y-0.5"> <p className="text-xs font-semibold uppercase tracking-wide text-gray-700">{s.programme.department.college.name} · {s.programme.department.name}</p> <h2 className="text-lg font-bold text-gray-900">{s.programme.name} ({s.programme.code})</h2> <p className="text-sm text-`

### anonymous@90:185

Source lines 90–90; nested in `anonymous@82:19`. Synchronous function; may return a Promise.

Inputs: `l`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L90: `l.level`

### anonymous@100:31

Source lines 100–125; nested in `anonymous@82:19`. Synchronous function; may return a Promise.

Inputs: `lv`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L104: `editHref(s, lv.level)`
- L112: `lv.rows.map((r) => ( <tr key={r.id}> <td className="px-3 py-2 font-semibold text-gray-900 whitespace-nowrap">{r.course.code}</td> <td className="px-3 py-2 text-gray-900">{r.course.title}</td> <td className="px-3 py-2"><CourseMeta units={r.creditUnits} /></td> <td className="px-3 py-2"><CourseMeta type={r.courseType} /></td> <td className="px-3 py-2"><span className={`inline-flex rounded-md border `

Returns:

- L100: `( <div key={lv.level} className="p-4 sm:p-5 pb-0"> <div className="mb-2 flex flex-wrap items-center justify-between gap-2"> <h3 className="text-sm font-bold text-gray-900">{lv.level} Level <span className="font-semibold text-gray-800">· {lv.rows.length} course{lv.rows.length === 1 ? "" : "s"} · {lv.units} units</span></h3> {(s.status === "SAVED" \|\| s.status === "RETURNED" \|\| s.status === "PUBLISHED") && <Link href={editHref(s, lv.level)} className="text-xs font-semibold text-blue-800 underline">`

### anonymous@112:40

Source lines 112–120; nested in `anonymous@100:31`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L112: `( <tr key={r.id}> <td className="px-3 py-2 font-semibold text-gray-900 whitespace-nowrap">{r.course.code}</td> <td className="px-3 py-2 text-gray-900">{r.course.title}</td> <td className="px-3 py-2"><CourseMeta units={r.creditUnits} /></td> <td className="px-3 py-2"><CourseMeta type={r.courseType} /></td> <td className="px-3 py-2"><span className={`inline-flex rounded-md border px-2 py-0.5 text-xs font-bold ${r.source === "CCMAS" ? "bg-indigo-100 text-indigo-900 border-indigo-300" : "bg-emerald-`

### anonymous@135:119

Source lines 135–135; nested in `anonymous@82:19`. Synchronous function; may return a Promise.

Inputs: `l`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L135: `l.level`

## src/features/e-learning/dapu/course-structure/send-to-hod/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/dapu/course-structure/send-to-hod/views/PageView.tsx) · 7 lines · server or shared module

Dependencies: `next/navigation`.

### Legacy

Source lines 4–6. Synchronous function; may return a Promise.

Inputs: none.

Source comment: Course Structure is now one workflow (select -> add -> review -> submit).

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L5: `redirect("/e-learning/dapu/course-structure")`

## src/features/e-learning/dapu/dashboard/actions.ts

[Open source](../../../../../src/features/e-learning/dapu/dashboard/actions.ts) · 48 lines · server or shared module

Dependencies: `next/cache`, `@/services/e-learning/shared/auth`, `@/services/e-learning/dapu/academic-calendar`, `@/lib/service-error`.

### createSessionAction

Source lines 13–19. Async function.

Inputs: `formData: FormData`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L14: `requireElearningRole(["dapu"]).then(requireDapuProfile)`
- L14: `requireElearningRole(["dapu"])`
- L16: `String(formData.get("name") ?? "")`
- L16: `formData.get("name")`
- L17: `createSession(name)`
- L18: `revalidatePath("/e-learning/dapu/dashboard")`

### setCurrentSessionAction

Source lines 21–25. Async function.

Inputs: `formData: FormData`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L22: `requireElearningRole(["dapu"]).then(requireDapuProfile)`
- L22: `requireElearningRole(["dapu"])`
- L23: `setCurrentSession(String(formData.get("sessionId") ?? ""))`
- L23: `String(formData.get("sessionId") ?? "")`
- L23: `formData.get("sessionId")`
- L24: `revalidatePath("/e-learning/dapu/dashboard")`

### createSemesterAction

Source lines 27–41. Async function.

Inputs: `formData: FormData`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L35: `!academicSessionId || Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())` → `{ throw badRequest("All fields are required."); }`
- L36: throws `badRequest("All fields are required.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L28: `requireElearningRole(["dapu"]).then(requireDapuProfile)`
- L28: `requireElearningRole(["dapu"])`
- L30: `String(formData.get("academicSessionId") ?? "")`
- L30: `formData.get("academicSessionId")`
- L31: `String(formData.get("name") ?? "")`
- L31: `formData.get("name")`
- L32: `Number(formData.get("sequence") ?? "0")`
- L32: `formData.get("sequence")`
- L33: `String(formData.get("startDate") ?? "")`
- L33: `formData.get("startDate")`
- L34: `String(formData.get("endDate") ?? "")`
- L34: `formData.get("endDate")`
- L35: `Number.isNaN(startDate.getTime())`
- L35: `startDate.getTime()`
- L35: `Number.isNaN(endDate.getTime())`
- L35: `endDate.getTime()`
- L36: `badRequest("All fields are required.")`
- L39: `createSemester(academicSessionId, name, sequence, startDate, endDate)`
- L40: `revalidatePath("/e-learning/dapu/dashboard")`

### setCurrentSemesterAction

Source lines 43–47. Async function.

Inputs: `formData: FormData`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L44: `requireElearningRole(["dapu"]).then(requireDapuProfile)`
- L44: `requireElearningRole(["dapu"])`
- L45: `setCurrentSemester(String(formData.get("semesterId") ?? ""))`
- L45: `String(formData.get("semesterId") ?? "")`
- L45: `formData.get("semesterId")`
- L46: `revalidatePath("/e-learning/dapu/dashboard")`

## src/features/e-learning/dapu/dashboard/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/dapu/dashboard/views/PageView.tsx) · 116 lines · server or shared module

Dependencies: `next/link`, `@/services/e-learning/shared/auth`, `@/services/e-learning/shared/academic-calendar`, `@/services/e-learning/dapu/academic-calendar`, `./actions`, `@/features/e-learning/shared/components/SubmitButton`.

### DapuDashboardPage

Source lines 16–115. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L17: `requireElearningRole(["dapu"])`
- L18: `Promise.all([getCurrentAcademicContext(), listSessions()])`
- L18: `getCurrentAcademicContext()`
- L18: `listSessions()`
- L19: `sessions.find((s) => s.isCurrent)`
- L47: `sessions.map((s) => ( <li key={s.id} className="py-2.5 flex flex-wrap items-center justify-between gap-3 text-sm"> <span className="text-gray-800"> {s.name} {s.isCurrent && <span className="text-xs text-green-700 font-medium ml-1">(current)</span>} </span> {!s.isCurrent && ( <form action={setCurrentSessionAction}> <input type="hidden" name="sessionId" value={s.id} /> <SubmitButton className="text-`
- L82: `currentSession.semesters.map((sem) => ( <li key={sem.id} className="py-2.5 flex flex-wrap items-center justify-between gap-3 text-sm"> <span className="text-gray-800"> {sem.name}{" "} {sem.isCurrent && <span className="text-xs text-green-700 font-medium ml-1">(current)</span>} </span> {!sem.isCurrent && ( <form action={setCurrentSemesterAction}> <input type="hidden" name="semesterId" value={sem.id`

Returns:

- L21: `( <div className="space-y-6"> <div> <h1 className="text-2xl font-bold text-gray-900">Welcome, {session.user.firstName}</h1> <p className="text-gray-500 text-sm mt-1">Academic-wide administration.</p> <Link href="/e-learning/dapu/ai-ingestion" className="text-sm text-blue-700 underline">Lecture note AI processing</Link> </div> <div className="rounded-2xl border border-gray-100 bg-white p-5"> <p className="text-xs font-medium uppercase tracking-wide text-gray-400 mb-1.5">Current Academic Session</`

### anonymous@19:40

Source lines 19–19; nested in `DapuDashboardPage`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L19: `s.isCurrent`

### anonymous@47:27

Source lines 47–61; nested in `DapuDashboardPage`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L47: `( <li key={s.id} className="py-2.5 flex flex-wrap items-center justify-between gap-3 text-sm"> <span className="text-gray-800"> {s.name} {s.isCurrent && <span className="text-xs text-green-700 font-medium ml-1">(current)</span>} </span> {!s.isCurrent && ( <form action={setCurrentSessionAction}> <input type="hidden" name="sessionId" value={s.id} /> <SubmitButton className="text-xs font-medium text-blue-600 hover:underline"> Make current </SubmitButton> </form> )} </li> )`

### anonymous@82:45

Source lines 82–97; nested in `DapuDashboardPage`. Synchronous function; may return a Promise.

Inputs: `sem`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L82: `( <li key={sem.id} className="py-2.5 flex flex-wrap items-center justify-between gap-3 text-sm"> <span className="text-gray-800"> {sem.name}{" "} {sem.isCurrent && <span className="text-xs text-green-700 font-medium ml-1">(current)</span>} </span> {!sem.isCurrent && ( <form action={setCurrentSemesterAction}> <input type="hidden" name="semesterId" value={sem.id} /> <SubmitButton className="text-xs font-medium text-blue-600 hover:underline"> Make current </SubmitButton> </form> )} </li> )`

## src/features/e-learning/dapu/views/Loading.tsx

[Open source](../../../../../src/features/e-learning/dapu/views/Loading.tsx) · 3 lines · server or shared module

Dependencies: `../_components/Skeletons`.

### Loading

Source lines 2–2. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L2: `<LoadingRegion label="Loading"><HeaderBones /><FormBones fields={2} /><ListBones rows={4} /></LoadingRegion>`

## src/features/e-learning/dapu/timeframes/actions.ts

[Open source](../../../../../src/features/e-learning/dapu/timeframes/actions.ts) · 50 lines · server or shared module

Dependencies: `next/navigation`, `next/cache`, `@/services/e-learning/shared/auth`, `@/services/e-learning/dapu/timeframes`, `@/lib/service-error`, `@/generated/prisma-elearning`.

### saveTimeFrameAction

Source lines 26–49. Async function.

Inputs: `formData: FormData`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L35: `!PATH_BY_TYPE[type]` → `throw badRequest("Unknown period type.");`
- L35: throws `badRequest("Unknown period type.")`
- L39: `!academicSessionId || !semesterId || Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())` → `{ throw badRequest("Start and end date & time are required — is a current semester set?"); }`
- L40: throws `badRequest("Start and end date & time are required — is a current semester set?")`
- L44: `!(e instanceof ServiceError)` → `throw e;`
- L44: throws `e`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L27: `requireElearningRole(["dapu"]).then(requireDapuProfile)`
- L27: `requireElearningRole(["dapu"])`
- L29: `String(formData.get("type") ?? "")`
- L29: `formData.get("type")`
- L30: `String(formData.get("academicSessionId") ?? "")`
- L30: `formData.get("academicSessionId")`
- L31: `String(formData.get("semesterId") ?? "")`
- L31: `formData.get("semesterId")`
- L33: `String(formData.get("startDate") ?? "")`
- L33: `formData.get("startDate")`
- L34: `String(formData.get("endDate") ?? "")`
- L34: `formData.get("endDate")`
- L35: `badRequest("Unknown period type.")`
- L39: `Number.isNaN(startDate.getTime())`
- L39: `startDate.getTime()`
- L39: `Number.isNaN(endDate.getTime())`
- L39: `endDate.getTime()`
- L40: `badRequest("Start and end date & time are required — is a current semester set?")`
- L42: `upsertTimeFrame(type, academicSessionId, semesterId, startDate, endDate)`
- L47: `revalidatePath(PATH_BY_TYPE[type])`
- L48: `redirect(error ? `${PATH_BY_TYPE[type]}?error=${encodeURIComponent(error)}` : PATH_BY_TYPE[type])`
- L48: `encodeURIComponent(error)`

## src/features/e-learning/dapu/timeframes/change-of-course/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/dapu/timeframes/change-of-course/views/PageView.tsx) · 7 lines · server or shared module

Dependencies: `../../_components/TimeFrameEditor`.

### Page

Source lines 3–6. Async function.

Inputs: `{ searchParams }: { searchParams: Promise<{ error?: string }> }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L5: `<TimeFrameEditor type="CHANGE_OF_COURSE" title="Change of Course Timeframe" error={q.error} />`

## src/features/e-learning/dapu/timeframes/course-registration/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/dapu/timeframes/course-registration/views/PageView.tsx) · 7 lines · server or shared module

Dependencies: `../../_components/TimeFrameEditor`.

### Page

Source lines 3–6. Async function.

Inputs: `{ searchParams }: { searchParams: Promise<{ error?: string }> }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L5: `<TimeFrameEditor type="COURSE_REGISTRATION" title="Course Registration Timeframe" error={q.error} />`

## src/features/e-learning/dapu/timeframes/makeup-application/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/dapu/timeframes/makeup-application/views/PageView.tsx) · 7 lines · server or shared module

Dependencies: `../../_components/TimeFrameEditor`.

### Page

Source lines 3–6. Async function.

Inputs: `{ searchParams }: { searchParams: Promise<{ error?: string }> }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L5: `<TimeFrameEditor type="MAKEUP_APPLICATION" title="Make-up Application Timeframe" error={q.error} />`

## src/features/e-learning/dapu/timeframes/result-revalidation/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/dapu/timeframes/result-revalidation/views/PageView.tsx) · 7 lines · server or shared module

Dependencies: `../../_components/TimeFrameEditor`.

### Page

Source lines 3–6. Async function.

Inputs: `{ searchParams }: { searchParams: Promise<{ error?: string }> }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L5: `<TimeFrameEditor type="RESULT_REVALIDATION" title="Result Revalidation Timeframe" error={q.error} />`

## src/features/e-learning/dapu/timeframes/result-upload/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/dapu/timeframes/result-upload/views/PageView.tsx) · 7 lines · server or shared module

Dependencies: `../../_components/TimeFrameEditor`.

### Page

Source lines 3–6. Async function.

Inputs: `{ searchParams }: { searchParams: Promise<{ error?: string }> }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L5: `<TimeFrameEditor type="RESULT_UPLOAD" title="Result Upload Timeframe" error={q.error} />`

## src/features/e-learning/dapu/timetable/actions.ts

[Open source](../../../../../src/features/e-learning/dapu/timetable/actions.ts) · 42 lines · server or shared module

Dependencies: `next/cache`, `@/services/e-learning/shared/auth`, `@/services/e-learning/shared/academic-calendar`, `@/services/e-learning/dapu/timetable`, `@/lib/service-error`, `@/generated/prisma-elearning`.

### revalidateAll

Source lines 12–16. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L13: `revalidatePath("/e-learning/dapu/timetable/review")`
- L14: `revalidatePath("/e-learning/dapu/timetable/approve")`
- L15: `revalidatePath("/e-learning/dapu/timetable/send-to-hods")`

### createTimetableEntryAction

Source lines 18–34. Async function.

Inputs: `formData: FormData`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L21: `!academicContext?.session || !academicContext.semester` → `throw badRequest("No current academic session/semester is set.");`
- L21: throws `badRequest("No current academic session/semester is set.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `requireElearningRole(["dapu"]).then(requireDapuProfile)`
- L19: `requireElearningRole(["dapu"])`
- L20: `getCurrentAcademicContext()`
- L21: `badRequest("No current academic session/semester is set.")`
- L23: `createTimetableEntry({ courseId: String(formData.get("courseId") ?? ""), academicSessionId: academicContext.session.id, semesterId: academicContext.semester.id, dayOfWeek: String(formData.get("dayOfWeek") ?? "MONDAY") as DayOfWeek, startTime: String(formData.get("startTime") ?? ""), endTime: String(formData.get("endTime") ?? ""), venue: String(formData.get("venue") ?? ""), })`
- L24: `String(formData.get("courseId") ?? "")`
- L24: `formData.get("courseId")`
- L27: `String(formData.get("dayOfWeek") ?? "MONDAY")`
- L27: `formData.get("dayOfWeek")`
- L28: `String(formData.get("startTime") ?? "")`
- L28: `formData.get("startTime")`
- L29: `String(formData.get("endTime") ?? "")`
- L29: `formData.get("endTime")`
- L30: `String(formData.get("venue") ?? "")`
- L30: `formData.get("venue")`
- L33: `revalidateAll()`

### approveTimetableEntryAction

Source lines 36–41. Async function.

Inputs: `formData: FormData`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L37: `requireElearningRole(["dapu"]).then(requireDapuProfile)`
- L37: `requireElearningRole(["dapu"])`
- L38: `String(formData.get("entryId") ?? "")`
- L38: `formData.get("entryId")`
- L39: `approveTimetableEntry(entryId)`
- L40: `revalidateAll()`

## src/features/e-learning/dapu/timetable/approve/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/dapu/timetable/approve/views/PageView.tsx) · 51 lines · server or shared module

Dependencies: `@/services/e-learning/shared/auth`, `@/services/e-learning/shared/academic-calendar`, `@/services/e-learning/dapu/timetable`, `../actions`, `@/features/e-learning/shared/components/SubmitButton`.

### TimetableApprovePage

Source lines 12–50. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L16: `!academicContext?.session || !academicContext.semester` → `{ return <p className="text-sm text-gray-500">No current academic session/semester is set yet.</p>; }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L13: `requireElearningRole(["dapu"]).then(requireDapuProfile)`
- L13: `requireElearningRole(["dapu"])`
- L14: `getCurrentAcademicContext()`
- L20: `listPendingTimetableEntries(academicContext.session.id, academicContext.semester.id)`
- L32: `pending.map((entry) => ( <div key={entry.id} className="px-5 py-4 flex flex-wrap items-center justify-between gap-3"> <p className="text-sm text-gray-800"> <span className="font-medium">{entry.course.code}</span> · {entry.dayOfWeek} {entry.startTime}– {entry.endTime} · {entry.venue} · {entry.course.department?.name ?? "Shared"} </p> <form action={approveTimetableEntryAction}> <input type="hidden" `

Returns:

- L17: `<p className="text-sm text-gray-500">No current academic session/semester is set yet.</p>`
- L22: `( <div className="space-y-6"> <h1 className="text-2xl font-bold text-gray-900">Approve Timetable</h1> {pending.length === 0 ? ( <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center text-sm text-gray-500"> Nothing waiting on approval. </div> ) : ( <div className="rounded-2xl border border-gray-100 bg-white overflow-hidden divide-y divide-gray-100"> {pending.map((entry) => ( <div key={entry.id} className="px-5 py-4 flex flex-wrap items-center justify-between gap-3"> <p class`

### anonymous@32:24

Source lines 32–45; nested in `TimetableApprovePage`. Synchronous function; may return a Promise.

Inputs: `entry`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L32: `( <div key={entry.id} className="px-5 py-4 flex flex-wrap items-center justify-between gap-3"> <p className="text-sm text-gray-800"> <span className="font-medium">{entry.course.code}</span> · {entry.dayOfWeek} {entry.startTime}– {entry.endTime} · {entry.venue} · {entry.course.department?.name ?? "Shared"} </p> <form action={approveTimetableEntryAction}> <input type="hidden" name="entryId" value={entry.id} /> <SubmitButton className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium`

## src/features/e-learning/dapu/timetable/review/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/dapu/timetable/review/views/PageView.tsx) · 75 lines · server or shared module

Dependencies: `@/services/e-learning/shared/auth`, `@/services/e-learning/shared/academic-calendar`, `@/services/e-learning/dapu/timetable`, `@/services/e-learning/dapu/course-structure`, `../actions`, `@/features/e-learning/shared/components/SubmitButton`.

### TimetableReviewPage

Source lines 17–74. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L21: `!academicContext?.session || !academicContext.semester` → `{ return <p className="text-sm text-gray-500">No current academic session/semester is set yet.</p>; }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L18: `requireElearningRole(["dapu"]).then(requireDapuProfile)`
- L18: `requireElearningRole(["dapu"])`
- L19: `getCurrentAcademicContext()`
- L25: `Promise.all([ listPendingTimetableEntries(academicContext.session.id, academicContext.semester.id), listCourses(), ])`
- L26: `listPendingTimetableEntries(academicContext.session.id, academicContext.semester.id)`
- L27: `listCourses()`
- L37: `courses.map((c) => ( <option key={c.id} value={c.id}> {c.code} — {c.title} </option> ))`
- L44: `DAYS.map((d) => ( <option key={d} value={d}> {d[0] + d.slice(1).toLowerCase()} </option> ))`
- L64: `pending.map((entry) => ( <li key={entry.id} className="px-5 py-3 text-sm text-gray-700"> {entry.dayOfWeek} {entry.startTime}–{entry.endTime} · {entry.course.code} · {entry.venue} </li> ))`

Returns:

- L22: `<p className="text-sm text-gray-500">No current academic session/semester is set yet.</p>`
- L30: `( <div className="space-y-6"> <h1 className="text-2xl font-bold text-gray-900">Review Timetable</h1> <form action={createTimetableEntryAction} className="rounded-2xl border border-gray-100 bg-white p-5 grid grid-cols-1 sm:grid-cols-3 gap-3"> <select name="courseId" required className="border border-gray-200 rounded-lg px-3 py-2 text-sm sm:col-span-2"> <option value="">Course…</option> {courses.map((c) => ( <option key={c.id} value={c.id}> {c.code} — {c.title} </option> ))} </select> <select name`

### anonymous@37:24

Source lines 37–41; nested in `TimetableReviewPage`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L37: `( <option key={c.id} value={c.id}> {c.code} — {c.title} </option> )`

### anonymous@44:21

Source lines 44–48; nested in `TimetableReviewPage`. Synchronous function; may return a Promise.

Inputs: `d`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L46: `d.slice(1).toLowerCase()`
- L46: `d.slice(1)`

Returns:

- L44: `( <option key={d} value={d}> {d[0] + d.slice(1).toLowerCase()} </option> )`

### anonymous@64:26

Source lines 64–68; nested in `TimetableReviewPage`. Synchronous function; may return a Promise.

Inputs: `entry`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L64: `( <li key={entry.id} className="px-5 py-3 text-sm text-gray-700"> {entry.dayOfWeek} {entry.startTime}–{entry.endTime} · {entry.course.code} · {entry.venue} </li> )`

## src/features/e-learning/dapu/timetable/send-to-hods/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/dapu/timetable/send-to-hods/views/PageView.tsx) · 51 lines · server or shared module

Dependencies: `@/services/e-learning/shared/auth`, `@/services/e-learning/shared/academic-calendar`, `@/services/e-learning/dapu/timetable`.

### SendTimetableToHodsPage

Source lines 14–50. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L18: `!academicContext?.session || !academicContext.semester` → `{ return <p className="text-sm text-gray-500">No current academic session/semester is set yet.</p>; }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L15: `requireElearningRole(["dapu"]).then(requireDapuProfile)`
- L15: `requireElearningRole(["dapu"])`
- L16: `getCurrentAcademicContext()`
- L22: `listApprovedTimetableEntries(academicContext.session.id, academicContext.semester.id)`
- L40: `approved.map((entry) => ( <li key={entry.id} className="px-5 py-3 text-sm text-gray-700"> {entry.course.department?.name ?? "Shared"} · {entry.course.code} · {entry.dayOfWeek} {entry.startTime}–{entry.endTime} ·{" "} {entry.venue} </li> ))`

Returns:

- L19: `<p className="text-sm text-gray-500">No current academic session/semester is set yet.</p>`
- L24: `( <div className="space-y-6"> <div> <h1 className="text-2xl font-bold text-gray-900">Send to HODs</h1> <p className="text-gray-500 text-sm mt-1"> Every approved entry below is already visible to its department&apos;s faculty — approval is what makes it available, so there&apos;s nothing further to send. </p> </div> {approved.length === 0 ? ( <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center text-sm text-gray-500"> No approved timetable entries yet. </div> ) : ( <ul clas`

### anonymous@40:25

Source lines 40–45; nested in `SendTimetableToHodsPage`. Synchronous function; may return a Promise.

Inputs: `entry`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L40: `( <li key={entry.id} className="px-5 py-3 text-sm text-gray-700"> {entry.course.department?.name ?? "Shared"} · {entry.course.code} · {entry.dayOfWeek} {entry.startTime}–{entry.endTime} ·{" "} {entry.venue} </li> )`

