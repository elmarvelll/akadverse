> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../../../README.md) and dated audit evidence for current paths and verification.

# E Learning ui student function reference

[Inspection guide](../README.md) · [Source inventory](../source-inventory.md)

Generated from TypeScript syntax. Entries include private helpers, components, event handlers, effects, and anonymous callbacks. Calls and guards are lexical source order, **not an execution trace**. Each function owns its immediate body; nested callbacks have separate entries. A database call site is not an SQL count. Imported helpers can add work. Full source links provide uncropped expressions.

## src/features/e-learning/student/components/RegistrationPeriod.tsx

[Open source](../../../../../src/features/e-learning/student/components/RegistrationPeriod.tsx) · 86 lines · client component module

Dependencies: `react`, `next/navigation`.

### parts

Source lines 14–17. Synchronous function; may return a Promise.

Inputs: `ms: number`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L15: `Math.max(0, Math.floor(ms / 1000))`
- L15: `Math.floor(ms / 1000)`
- L16: `Math.floor(s / 86400)`
- L16: `Math.floor((s % 86400) / 3600)`
- L16: `Math.floor((s % 3600) / 60)`

Returns:

- L16: `{ d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 }`

### when

Source lines 18–18. Synchronous function; may return a Promise.

Inputs: `iso: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L18: `new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso))`

Returns:

- L18: `new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso))`

### subscribe

Source lines 30–40. Synchronous function; may return a Promise.

Inputs: `cb: () => void`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L32: `!timer` → `{ clock = Date.now(); timer = setInterval(() => { clock = Date.now(); listeners.forEach((l) => l()); }, 1000); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L31: `listeners.add(cb)`
- L33: `Date.now()`
- L34: `setInterval(() => { clock = Date.now(); listeners.forEach((l) => l()); }, 1000)`

Returns:

- L36: `() => { listeners.delete(cb); if (listeners.size === 0 && timer) { clearInterval(timer); timer = null; } }`

### anonymous@34:25

Source lines 34–34; nested in `subscribe`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L34: `Date.now()`
- L34: `listeners.forEach((l) => l())`

### anonymous@34:71

Source lines 34–34; nested in `anonymous@34:25`. Synchronous function; may return a Promise.

Inputs: `l`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L34: `l()`

Returns:

- L34: `l()`

### anonymous@36:10

Source lines 36–39; nested in `subscribe`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L38: `listeners.size === 0 && timer` → `{ clearInterval(timer); timer = null; }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L37: `listeners.delete(cb)`
- L38: `clearInterval(timer)`

### useNow

Source lines 41–41. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L41: `useSyncExternalStore(subscribe, () => clock \|\| (clock = Date.now()), () => 0)`

Returns:

- L41: `useSyncExternalStore(subscribe, () => clock \|\| (clock = Date.now()), () => 0)`

### anonymous@41:54

Source lines 41–41; nested in `useNow`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L41: `Date.now()`

Returns:

- L41: `clock \|\| (clock = Date.now())`

### anonymous@41:91

Source lines 41–41; nested in `useNow`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L41: `0`

### RegistrationPeriod

Source lines 43–85. Synchronous function; may return a Promise.

Inputs: `{ phase, startAt, endAt }: { phase: Phase; startAt: string | null; endAt: string | null }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L59: `phase === "NOT_CONFIGURED"` → `{ return <div role="status" className="rounded-2xl border border-gray-300 bg-gray-50 p-4 text-sm font-medium text-gray-900">Course registration is not currently available.</div>; }`
- L62: `phase === "ENDED"` → `{ return ( <div role="status" className="rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-900"> <p className="font-semibold">Course registration is closed.</p> {endAt && <p className="mt-0.5">It closed on {fmt(endAt)}. You can still view your courses and registration status.</p>} </div> ); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L44: `useRouter()`
- L46: `useNow()`
- L47: `new Date(target).getTime()`
- L51: `useRef(false)`
- L52: `useEffect(() => { if (remaining !== null && remaining <= 0 && !refreshed.current) { refreshed.current = true; router.refresh(); } }, [remaining, router])`
- L66: `fmt(endAt)`
- L71: `parts(remaining)`
- L80: `fmt(startAt)`
- L80: `fmt(endAt)`

Returns:

- L60: `<div role="status" className="rounded-2xl border border-gray-300 bg-gray-50 p-4 text-sm font-medium text-gray-900">Course registration is not currently available.</div>`
- L63: `( <div role="status" className="rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-900"> <p className="font-semibold">Course registration is closed.</p> {endAt && <p className="mt-0.5">It closed on {fmt(endAt)}. You can still view your courses and registration status.</p>} </div> )`
- L73: `( <div role="status" className={`rounded-2xl border p-4 ${upcoming ? "border-amber-300 bg-amber-50 text-amber-950" : "border-green-300 bg-green-50 text-green-950"}`}> <p className="text-sm font-semibold">{upcoming ? "Registration opens in" : "Registration closes in"}</p> <p className="mt-1 text-2xl font-bold tabular-nums" aria-live="off"> {t ? `${t.d} Days ${t.h} Hours ${t.m} Minutes ${t.s} Seconds` : "…"} </p> <p className="mt-1 text-xs"> {startAt && <>Opens {fmt(startAt)}</>}{startAt && endAt `

### fmt

Source lines 48–48; nested in `RegistrationPeriod`. Synchronous function; may return a Promise.

Inputs: `iso: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L48: `when(iso)`

Returns:

- L48: `(now ? when(iso) : DATE_PLACEHOLDER)`

### anonymous@52:13

Source lines 52–57; nested in `RegistrationPeriod`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L53: `remaining !== null && remaining <= 0 && !refreshed.current` → `{ refreshed.current = true; router.refresh(); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L55: `router.refresh()`

## src/features/e-learning/student/components/RegistrationWorkspace.tsx

[Open source](../../../../../src/features/e-learning/student/components/RegistrationWorkspace.tsx) · 119 lines · client component module

Dependencies: `react`, `next/navigation`, `@/features/e-learning/shared/components/CourseMeta`, `../course-control/actions`.

### RegistrationWorkspace

Source lines 17–118. Synchronous function; may return a Promise.

Inputs: `{ courses, registered, level, canSelect, unitsMin, unitsMax, statusLabel, initialSelectedIds, }: { courses: WorkspaceCourse[]; registered: WorkspaceCourse[]; // a registration that already exists (read-only) level: number; canSelect: boolean; // period ACTIVE and no registration in progress unitsMin: number | null; unitsMax: number | null; statusLabel: string | null; initialSelectedIds: string[]; // e.g. a rejected registration's courses, so they can be adjusted }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L53: `registered.length > 0` → `{ return ( <div className="rounded-2xl border border-gray-200 bg-white p-5"> <h2 className="text-sm font-semibold text-gray-900 mb-1">Registered Courses ({registered.length})</h2> {statusLabel && <p className="text-xs font-semibold text-blue-900 mb-3">{statusLabel}</p>} <ul className="divide-y divide-gray-100"> {registered.map((c) => ( <li key={c.id} className="py-2.5 text-sm text-gray-900"><span `

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L29: `useRouter()`
- L30: `useState<string[]>(() => initialSelectedIds.filter((id) => courses.some((c) => c.id === id)))`
- L31: `useState<string \| null>(null)`
- L32: `useTransition()`
- L34: `courses.filter((c) => selectedIds.includes(c.id))`
- L35: `courses.filter((c) => !selectedIds.includes(c.id))`
- L36: `selected.reduce((n, c) => n + c.creditUnits, 0)`
- L59: `registered.map((c) => ( <li key={c.id} className="py-2.5 text-sm text-gray-900"><span className="font-semibold">{c.code}</span> — {c.title} <CourseMeta level={level} units={c.creditUnits} type={c.courseType} /></li> ))`
- L76: `selected.map((c) => ( <li key={c.id} className="py-2.5 flex flex-wrap items-center justify-between gap-3" data-course={c.code}> <span className="text-sm text-gray-900"><span className="font-semibold">{c.code}</span> — {c.title} <CourseMeta level={level} units={c.creditUnits} type={c.courseType} /></span> <button type="button" data-action="remove" disabled={!canSelect \|\| pending} onClick={() => rem`
- L90: `Math.max(0, unitsMax - units)`
- L107: `available.map((c) => ( <li key={c.id} className="py-2.5 flex flex-wrap items-center justify-between gap-3" data-course={c.code}> <span className="text-sm text-gray-900"><span className="font-semibold">{c.code}</span> — {c.title} <CourseMeta level={level} units={c.creditUnits} type={c.courseType} /></span> <button type="button" data-action="select" disabled={!canSelect \|\| pending} onClick={() => se`

Returns:

- L54: `( <div className="rounded-2xl border border-gray-200 bg-white p-5"> <h2 className="text-sm font-semibold text-gray-900 mb-1">Registered Courses ({registered.length})</h2> {statusLabel && <p className="text-xs font-semibold text-blue-900 mb-3">{statusLabel}</p>} <ul className="divide-y divide-gray-100"> {registered.map((c) => ( <li key={c.id} className="py-2.5 text-sm text-gray-900"><span className="font-semibold">{c.code}</span> — {c.title} <CourseMeta level={level} units={c.creditUnits} type={c`
- L67: `( <> <div className="rounded-2xl border border-gray-200 bg-white p-5" data-testid="selected-courses"> <h2 className="text-sm font-semibold text-gray-900 mb-1">Selected Courses ({selected.length})</h2> <p className="text-xs text-gray-700 mb-3">Selecting a course does not register it. Review your selection, then press Register Courses.</p> {selected.length === 0 ? ( <p className="text-sm text-gray-800">No courses selected yet.</p> ) : ( <ul className="divide-y divide-gray-100"> {selected.map((c) =`

### anonymous@30:60

Source lines 30–30; nested in `RegistrationWorkspace`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L30: `initialSelectedIds.filter((id) => courses.some((c) => c.id === id))`

Returns:

- L30: `initialSelectedIds.filter((id) => courses.some((c) => c.id === id))`

### anonymous@30:92

Source lines 30–30; nested in `anonymous@30:60`. Synchronous function; may return a Promise.

Inputs: `id`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L30: `courses.some((c) => c.id === id)`

Returns:

- L30: `courses.some((c) => c.id === id)`

### anonymous@30:113

Source lines 30–30; nested in `anonymous@30:92`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L30: `c.id === id`

### anonymous@34:35

Source lines 34–34; nested in `RegistrationWorkspace`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L34: `selectedIds.includes(c.id)`

Returns:

- L34: `selectedIds.includes(c.id)`

### anonymous@35:36

Source lines 35–35; nested in `RegistrationWorkspace`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L35: `selectedIds.includes(c.id)`

Returns:

- L35: `!selectedIds.includes(c.id)`

### anonymous@36:33

Source lines 36–36; nested in `RegistrationWorkspace`. Synchronous function; may return a Promise.

Inputs: `n`, `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L36: `n + c.creditUnits`

### select

Source lines 40–40; nested in `RegistrationWorkspace`. Synchronous function; may return a Promise.

Inputs: `id: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L40: `canSelect` → `setSelectedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L40: `setSelectedIds((prev) => (prev.includes(id) ? prev : [...prev, id]))`

### anonymous@40:66

Source lines 40–40; nested in `select`. Synchronous function; may return a Promise.

Inputs: `prev`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L40: `prev.includes(id)`

Returns:

- L40: `(prev.includes(id) ? prev : [...prev, id])`

### remove

Source lines 41–41; nested in `RegistrationWorkspace`. Synchronous function; may return a Promise.

Inputs: `id: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L41: `canSelect` → `setSelectedIds((prev) => prev.filter((x) => x !== id));`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L41: `setSelectedIds((prev) => prev.filter((x) => x !== id))`

### anonymous@41:66

Source lines 41–41; nested in `remove`. Synchronous function; may return a Promise.

Inputs: `prev`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L41: `prev.filter((x) => x !== id)`

Returns:

- L41: `prev.filter((x) => x !== id)`

### anonymous@41:88

Source lines 41–41; nested in `anonymous@41:66`. Synchronous function; may return a Promise.

Inputs: `x`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L41: `x !== id`

### register

Source lines 43–51; nested in `RegistrationWorkspace`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L44: `setError(null)`
- L45: `startTransition(async () => { const result = await registerCoursesAction(selectedIds); if (!result.ok) { setError(result.error); return; } // keep the selection so the student can retry setSelectedIds([]); router.refresh(); })`

### anonymous@45:21

Source lines 45–50; nested in `register`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L47: `!result.ok` → `{ setError(result.error); return; }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L46: `registerCoursesAction(selectedIds)`
- L47: `setError(result.error)`
- L48: `setSelectedIds([])`
- L49: `router.refresh()`

Returns:

- L47: `(void)`

### anonymous@59:27

Source lines 59–61; nested in `RegistrationWorkspace`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L59: `( <li key={c.id} className="py-2.5 text-sm text-gray-900"><span className="font-semibold">{c.code}</span> — {c.title} <CourseMeta level={level} units={c.creditUnits} type={c.courseType} /></li> )`

### anonymous@76:27

Source lines 76–81; nested in `RegistrationWorkspace`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L76: `( <li key={c.id} className="py-2.5 flex flex-wrap items-center justify-between gap-3" data-course={c.code}> <span className="text-sm text-gray-900"><span className="font-semibold">{c.code}</span> — {c.title} <CourseMeta level={level} units={c.creditUnits} type={c.courseType} /></span> <button type="button" data-action="remove" disabled={!canSelect \|\| pending} onClick={() => remove(c.id)} className="text-xs font-semibold text-red-700 hover:underline disabled:opacity-40 disabled:no-underline">Remo`

### anonymous@79:102

Source lines 79–79; nested in `anonymous@76:27`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L79: `remove(c.id)`

Returns:

- L79: `remove(c.id)`

### anonymous@107:28

Source lines 107–112; nested in `RegistrationWorkspace`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L107: `( <li key={c.id} className="py-2.5 flex flex-wrap items-center justify-between gap-3" data-course={c.code}> <span className="text-sm text-gray-900"><span className="font-semibold">{c.code}</span> — {c.title} <CourseMeta level={level} units={c.creditUnits} type={c.courseType} /></span> <button type="button" data-action="select" disabled={!canSelect \|\| pending} onClick={() => select(c.id)} className="text-xs font-semibold text-blue-800 hover:underline disabled:opacity-40 disabled:no-underline">Sel`

### anonymous@110:102

Source lines 110–110; nested in `anonymous@107:28`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L110: `select(c.id)`

Returns:

- L110: `select(c.id)`

## src/features/e-learning/student/academic-records/academic-history/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/student/academic-records/academic-history/views/PageView.tsx) · 9 lines · server or shared module

Dependencies: `next/navigation`, `@/services/e-learning/shared/auth`.

### Page

Source lines 5–8. Async function.

Inputs: none.

Source comment: Student result views are hidden until the portal exposes them again.
Result models, staff workflows and services remain intact.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L6: `requireElearningRole(["student"])`
- L7: `redirect("/e-learning/student/dashboard")`

## src/features/e-learning/student/academic-records/gpa-cgpa/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/student/academic-records/gpa-cgpa/views/PageView.tsx) · 9 lines · server or shared module

Dependencies: `next/navigation`, `@/services/e-learning/shared/auth`.

### Page

Source lines 5–8. Async function.

Inputs: none.

Source comment: Student result views are hidden until the portal exposes them again.
Result models, staff workflows and services remain intact.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L6: `requireElearningRole(["student"])`
- L7: `redirect("/e-learning/student/dashboard")`

## src/features/e-learning/student/academic-records/views/Loading.tsx

[Open source](../../../../../src/features/e-learning/student/academic-records/views/Loading.tsx) · 3 lines · server or shared module

Dependencies: `../../_components/Skeletons`.

### Loading

Source lines 2–2. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L2: `<LoadingRegion label="Loading records"><HeaderBones /><TableBones rows={6} cols={5} /></LoadingRegion>`

## src/features/e-learning/student/academic-records/results/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/student/academic-records/results/views/PageView.tsx) · 9 lines · server or shared module

Dependencies: `next/navigation`, `@/services/e-learning/shared/auth`.

### Page

Source lines 5–8. Async function.

Inputs: none.

Source comment: Student result views are hidden until the portal exposes them again.
Result models, staff workflows and services remain intact.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L6: `requireElearningRole(["student"])`
- L7: `redirect("/e-learning/student/dashboard")`

## src/features/e-learning/student/classroom/[sessionId]/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/student/classroom/[sessionId]/views/PageView.tsx) · 22 lines · server or shared module

Dependencies: `@/services/e-learning/shared/auth`, `@/services/e-learning/classroom/access`, `@/services/e-learning/shared/course-materials/offering-access`, `@/features/e-learning/shared/components/classroom/StudentRoom`, `@/features/e-learning/shared/components/classroom/TeacherRoom`.

### StudentClassroomRoomPage

Source lines 12–21. Async function.

Inputs: `{ params }: { params: Promise<{ sessionId: string }> }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L17: `classroom.status !== "LIVE"` → `return <Ended backHref={backHref} message="This class has ended." />;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L14: `requireElearningRole(["student"])`
- L15: `requireClassroomRole({ id: session.user.id, role: "student" }, sessionId)`
- L19: `loadOffering(classroom.courseOfferingId)`

Returns:

- L17: `<Ended backHref={backHref} message="This class has ended." />`
- L20: `<StudentRoom sessionId={sessionId} courseLabel={`${course.code} · ${course.title}`} backHref={backHref} />`

## src/features/e-learning/student/classroom/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/student/classroom/views/PageView.tsx) · 54 lines · server or shared module

Dependencies: `next/link`, `@/services/e-learning/shared/auth`, `@/services/e-learning/shared/academic-calendar`, `@/services/e-learning/classroom/sessions`.

### StudentClassroomPage

Source lines 10–53. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L14: `!ctx?.session || !ctx.semester` → `return <p className="text-sm text-gray-800">Your academic information is not available yet.</p>;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L11: `requireElearningRole(["student"])`
- L12: `requireStudentProfile(session)`
- L13: `getCurrentAcademicContext()`
- L15: `listStudentClassrooms(session.user.id, ctx)`
- L17: `courses.sort((a, b) => Number(!!b.liveSessionId) - Number(!!a.liveSessionId) \|\| a.code.localeCompare(b.code))`
- L32: `courses.map((c) => ( <li key={c.id} className="rounded-2xl border border-gray-200 bg-white p-5"> <div className="flex items-start justify-between gap-2"> <p className="text-sm font-bold uppercase tracking-wide text-blue-800">{c.code}</p> {c.liveSessionId && <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-800">Live now</span>} </div> <p className="mt-1 text-base `

Returns:

- L14: `<p className="text-sm text-gray-800">Your academic information is not available yet.</p>`
- L19: `( <div className="space-y-6"> <div> <h1 className="text-2xl font-bold text-gray-900">Classroom</h1> <p className="mt-1 text-sm text-gray-800">Join your lecturers&apos; live classes. {ctx.session.name} · {ctx.semester.name}</p> </div> {courses.length === 0 ? ( <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-800"> You don&apos;t have any registered courses with a lecturer yet. <div className="mt-2"><Link href="/e-learning/student/course-control/registr`

### anonymous@17:16

Source lines 17–17; nested in `StudentClassroomPage`. Synchronous function; may return a Promise.

Inputs: `a`, `b`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L17: `Number(!!b.liveSessionId)`
- L17: `Number(!!a.liveSessionId)`
- L17: `a.code.localeCompare(b.code)`

Returns:

- L17: `Number(!!b.liveSessionId) - Number(!!a.liveSessionId) \|\| a.code.localeCompare(b.code)`

### anonymous@32:24

Source lines 32–48; nested in `StudentClassroomPage`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L32: `( <li key={c.id} className="rounded-2xl border border-gray-200 bg-white p-5"> <div className="flex items-start justify-between gap-2"> <p className="text-sm font-bold uppercase tracking-wide text-blue-800">{c.code}</p> {c.liveSessionId && <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-800">Live now</span>} </div> <p className="mt-1 text-base font-bold text-gray-900">{c.title}</p> <p className="mt-1 text-sm text-gray-900">Lecturer: {c.lecturerName ?? "Not yet `

## src/features/e-learning/student/course-control/actions.ts

[Open source](../../../../../src/features/e-learning/student/course-control/actions.ts) · 67 lines · server or shared module

Dependencies: `next/navigation`, `next/cache`, `@/services/e-learning/shared/auth`, `@/services/e-learning/shared/academic-calendar`, `@/services/e-learning/student/registration`, `@/lib/service-error`.

### field

Source lines 23–23. Synchronous function; may return a Promise.

Inputs: `fd: FormData`, `k: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L23: `String(fd.get(k) ?? "")`
- L23: `fd.get(k)`

Returns:

- L23: `String(fd.get(k) ?? "")`

### registerCoursesAction

Source lines 29–41. Async function.

Inputs: `courseIds: string[]`.

Source comment: "Register Courses" — ONE request carrying the whole selection. Returns a result instead of
redirecting, so on failure the page keeps the student's selection and lets them retry.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L38: `e instanceof ServiceError` → `return { ok: false, error: e.message };`
- L39: throws `e`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L30: `requireElearningRole(["student"])`
- L31: `requireStudentProfile(session)`
- L32: `getCurrentAcademicContext()`
- L34: `registerCourses(profile, ctx, Array.isArray(courseIds) ? courseIds.map(String) : [])`
- L34: `Array.isArray(courseIds)`
- L34: `courseIds.map(String)`
- L35: `revalidatePath(p)`

Returns:

- L36: `{ ok: true, ...r }`
- L38: `{ ok: false, error: e.message }`

### dropRun

Source lines 44–58. Async function.

Inputs: `work: (s: { userId: string; profile: Awaited<ReturnType<typeof requireStudentProfile>>; ctx: Awaited<ReturnType<typeof getCurrentAcademicContext>> }) => Promise<void>`.

Source comment: ---- Add/Drop (separate feature: an APPROVED registration, DAPU change-of-course window) ----

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L52: `!(e instanceof ServiceError)` → `throw e;`
- L52: throws `e`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L45: `requireElearningRole(["student"])`
- L46: `requireStudentProfile(session)`
- L47: `getCurrentAcademicContext()`
- L50: `work({ userId: session.user.id, profile, ctx })`
- L53: `encodeURIComponent(e.message)`
- L55: `revalidatePath(DROP)`
- L56: `revalidatePath("/e-learning/student/my-learning")`
- L57: `redirect(`${DROP}${outcome}`)`

### addCourseAction

Source lines 60–62. Async function.

Inputs: `fd: FormData`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L61: `dropRun(async ({ profile, ctx }) => addCourse(profile, ctx, field(fd, "courseId")))`

### anonymous@61:17

Source lines 61–61; nested in `addCourseAction`. Async function.

Inputs: `{ profile, ctx }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L61: `addCourse(profile, ctx, field(fd, "courseId"))`
- L61: `field(fd, "courseId")`

Returns:

- L61: `addCourse(profile, ctx, field(fd, "courseId"))`

### removeCourseAction

Source lines 64–66. Async function.

Inputs: `fd: FormData`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L65: `dropRun(async ({ userId, ctx }) => removeCourse(userId, ctx, field(fd, "itemId")))`

### anonymous@65:17

Source lines 65–65; nested in `removeCourseAction`. Async function.

Inputs: `{ userId, ctx }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L65: `removeCourse(userId, ctx, field(fd, "itemId"))`
- L65: `field(fd, "itemId")`

Returns:

- L65: `removeCourse(userId, ctx, field(fd, "itemId"))`

## src/features/e-learning/student/course-control/add-drop/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/student/course-control/add-drop/views/PageView.tsx) · 113 lines · server or shared module

Dependencies: `@/features/e-learning/shared/components/CourseMeta`, `@/services/e-learning/shared/auth`, `@/services/e-learning/shared/academic-calendar`, `@/services/e-learning/student/registration`, `@/services/e-learning/shared/timeframes`, `../actions`, `@/features/e-learning/shared/components/SubmitButton`.

### AddDropPage

Source lines 15–112. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L20: `!academicContext?.session || !academicContext.semester` → `{ return <p className="text-sm text-gray-500">No current academic session/semester is set yet.</p>; }`
- L26: `!registration || registration.status !== "APPROVED"` → `{ return ( <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center text-sm text-gray-500"> Add/Drop is only available once your registration for this semester has been approved (currently{" "} <strong>{registration ? registration.status.replaceAll("_", " ") : "not registered yet"}</strong>). </div> ); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L16: `requireElearningRole(["student"])`
- L17: `requireStudentProfile(session)`
- L18: `getCurrentAcademicContext()`
- L24: `findRegistration(session.user.id, academicContext)`
- L30: `registration.status.replaceAll("_", " ")`
- L35: `isTimeFrameOpen("CHANGE_OF_COURSE", academicContext.session.id, academicContext.semester.id)`
- L36: `registration.items.map((item) => item.courseId)`
- L37: `getEligibleCourses(profile, academicContext, addedCourseIds)`
- L61: `registration.items.map((item) => ( <li key={item.id} className="py-2.5 flex flex-wrap items-center justify-between gap-3"> <span className="text-sm text-gray-800"> <span className="font-medium">{item.course.code}</span> — {item.course.title} <CourseMeta level={profile.level} units={item.course.creditUnits} /> </span> <form action={removeCourseAction}> <input type="hidden" name="from" value="add-dr`
- L89: `eligibleCourses.map((course) => ( <li key={course.id} className="py-2.5 flex flex-wrap items-center justify-between gap-3"> <span className="text-sm text-gray-800"> <span className="font-medium">{course.code}</span> — {course.title} <CourseMeta level={profile.level} units={course.creditUnits} type={course.courseType} /> </span> <form action={addCourseAction}> <input type="hidden" name="from" value`

Returns:

- L21: `<p className="text-sm text-gray-500">No current academic session/semester is set yet.</p>`
- L27: `( <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center text-sm text-gray-500"> Add/Drop is only available once your registration for this semester has been approved (currently{" "} <strong>{registration ? registration.status.replaceAll("_", " ") : "not registered yet"}</strong>). </div> )`
- L39: `( <div className="space-y-6"> <div> <h1 className="text-2xl font-bold text-gray-900">Add / Drop Course</h1> <p className="text-gray-500 text-sm mt-1"> {academicContext.session.name} · {academicContext.semester.name} </p> </div> {!changeWindowOpen && ( <div className="rounded-2xl border border-amber-100 bg-amber-50 p-4 text-sm text-amber-800"> The change-of-course window isn&apos;t open right now — you can review your current courses below, but adding or dropping is disabled until DAPU opens it. `

### anonymous@36:49

Source lines 36–36; nested in `AddDropPage`. Synchronous function; may return a Promise.

Inputs: `item`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L36: `item.courseId`

### anonymous@61:37

Source lines 61–78; nested in `AddDropPage`. Synchronous function; may return a Promise.

Inputs: `item`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L61: `( <li key={item.id} className="py-2.5 flex flex-wrap items-center justify-between gap-3"> <span className="text-sm text-gray-800"> <span className="font-medium">{item.course.code}</span> — {item.course.title} <CourseMeta level={profile.level} units={item.course.creditUnits} /> </span> <form action={removeCourseAction}> <input type="hidden" name="from" value="add-drop" /> <input type="hidden" name="itemId" value={item.id} /> <SubmitButton disabled={!changeWindowOpen} className="text-xs font-mediu`

### anonymous@89:34

Source lines 89–106; nested in `AddDropPage`. Synchronous function; may return a Promise.

Inputs: `course`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L89: `( <li key={course.id} className="py-2.5 flex flex-wrap items-center justify-between gap-3"> <span className="text-sm text-gray-800"> <span className="font-medium">{course.code}</span> — {course.title} <CourseMeta level={profile.level} units={course.creditUnits} type={course.courseType} /> </span> <form action={addCourseAction}> <input type="hidden" name="from" value="add-drop" /> <input type="hidden" name="courseId" value={course.id} /> <SubmitButton disabled={!changeWindowOpen} className="text-`

## src/features/e-learning/student/course-control/views/Loading.tsx

[Open source](../../../../../src/features/e-learning/student/course-control/views/Loading.tsx) · 11 lines · server or shared module

Dependencies: `../../_components/Skeletons`.

### Loading

Source lines 2–10. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L3: `( <LoadingRegion label="Loading course registration"> <HeaderBones /> <Bone className="h-20 w-full rounded-2xl" /> <ListBones rows={6} /> </LoadingRegion> )`

## src/features/e-learning/student/course-control/registration-status/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/student/course-control/registration-status/views/PageView.tsx) · 105 lines · server or shared module

Dependencies: `next/link`, `@/services/e-learning/shared/auth`, `@/services/e-learning/shared/academic-calendar`, `@/services/e-learning/student/registration`, `@/features/e-learning/shared/components/CourseMeta`.

### RegistrationStatusPage

Source lines 32–104. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L37: `!academicContext?.session || !academicContext.semester` → `{ return <p className="text-sm text-gray-800">Your academic information is not available yet.</p>; }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L33: `requireElearningRole(["student"])`
- L34: `requireStudentProfile(session)`
- L35: `getCurrentAcademicContext()`
- L41: `Promise.all([findRegistration(session.user.id, academicContext), getRegistrationHistory(session.user.id)])`
- L41: `findRegistration(session.user.id, academicContext)`
- L41: `getRegistrationHistory(session.user.id)`
- L42: `history.filter((h) => h.id !== registration?.id)`
- L60: `STEPS.map((s) => ( <li key={s.label} className={`rounded-md border px-2.5 py-1 ${s.reached.includes(registration.status) ? "border-green-400 bg-green-100 text-green-900" : "border-gray-400 bg-gray-100 text-gray-900"}`}> {s.reached.includes(registration.status) ? "✓ " : ""}{s.label} </li> ))`
- L69: `registration.submittedAt.toLocaleDateString()`
- L70: `registration.decidedAt.toLocaleDateString()`
- L75: `registration.items.map((i) => ( <li key={i.id} className="py-2 text-sm text-gray-900"><span className="font-semibold">{i.course.code}</span> — {i.course.title} <CourseMeta level={profile.level} units={i.course.creditUnits} /></li> ))`
- L90: `past.map((h) => ( <li key={h.id} className="rounded-xl border border-gray-200 p-4"> <div className="flex flex-wrap items-center justify-between gap-2"> <p className="text-sm font-bold text-gray-900">{h.academicSession.name} · {h.semester.name}</p> <span className={`rounded-full px-3 py-1 text-xs font-bold ${STATUS_COLORS[h.status] ?? "bg-gray-200 text-gray-900"}`}>{STATUS_LABELS[h.status] ?? h.sta`

Returns:

- L38: `<p className="text-sm text-gray-800">Your academic information is not available yet.</p>`
- L44: `( <div className="space-y-6"> <h1 className="text-2xl font-bold text-gray-900">Registration Status</h1> <div className="rounded-2xl border border-gray-200 bg-white p-6"> <p className="text-xs font-semibold uppercase tracking-wide text-gray-700 mb-2">{academicContext.session.name} · {academicContext.semester.name}</p> {!registration ? ( <> <p className="text-sm text-gray-900">You haven&apos;t registered any courses for this semester yet.</p> <Link href="/e-learning/student/course-control/registra`

### anonymous@42:31

Source lines 42–42; nested in `RegistrationStatusPage`. Synchronous function; may return a Promise.

Inputs: `h`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L42: `h.id !== registration?.id`

### anonymous@60:28

Source lines 60–64; nested in `RegistrationStatusPage`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L61: `s.reached.includes(registration.status)`
- L62: `s.reached.includes(registration.status)`

Returns:

- L60: `( <li key={s.label} className={`rounded-md border px-2.5 py-1 ${s.reached.includes(registration.status) ? "border-green-400 bg-green-100 text-green-900" : "border-gray-400 bg-gray-100 text-gray-900"}`}> {s.reached.includes(registration.status) ? "✓ " : ""}{s.label} </li> )`

### anonymous@75:41

Source lines 75–77; nested in `RegistrationStatusPage`. Synchronous function; may return a Promise.

Inputs: `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L75: `( <li key={i.id} className="py-2 text-sm text-gray-900"><span className="font-semibold">{i.course.code}</span> — {i.course.title} <CourseMeta level={profile.level} units={i.course.creditUnits} /></li> )`

### anonymous@90:23

Source lines 90–98; nested in `RegistrationStatusPage`. Synchronous function; may return a Promise.

Inputs: `h`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L96: `h.items.map((i) => i.course.code).join(", ")`
- L96: `h.items.map((i) => i.course.code)`

Returns:

- L90: `( <li key={h.id} className="rounded-xl border border-gray-200 p-4"> <div className="flex flex-wrap items-center justify-between gap-2"> <p className="text-sm font-bold text-gray-900">{h.academicSession.name} · {h.semester.name}</p> <span className={`rounded-full px-3 py-1 text-xs font-bold ${STATUS_COLORS[h.status] ?? "bg-gray-200 text-gray-900"}`}>{STATUS_LABELS[h.status] ?? h.status}</span> </div> <p className="mt-1 text-sm text-gray-900">{h.items.length} course{h.items.length === 1 ? "" : "s"`

### anonymous@96:130

Source lines 96–96; nested in `anonymous@90:23`. Synchronous function; may return a Promise.

Inputs: `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L96: `i.course.code`

## src/features/e-learning/student/course-control/registration/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/student/course-control/registration/views/PageView.tsx) · 81 lines · server or shared module

Dependencies: `next/link`, `@/services/e-learning/shared/auth`, `@/services/e-learning/shared/academic-calendar`, `@/services/e-learning/student/registration`, `../../_components/RegistrationPeriod`, `../../_components/RegistrationWorkspace`.

### CourseRegistrationPage

Source lines 25–80. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L31: `view.state === "NO_CONTEXT"` → `{ return <p className="text-sm text-gray-800">Your academic information is not available yet.</p>; }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L26: `requireElearningRole(["student"])`
- L27: `requireStudentProfile(session)`
- L28: `getCurrentAcademicContext()`
- L29: `getRegistrationView(profile, academicContext)`
- L47: `period.startAt?.toISOString()`
- L47: `period.endAt?.toISOString()`
- L67: `registration?.submittedAt?.toISOString()`
- L69: `registered.map((r) => ({ id: r.courseId, code: r.code, title: r.title, creditUnits: r.creditUnits, courseType: r.courseType }))`
- L75: `registered.map((r) => r.courseId)`

Returns:

- L32: `<p className="text-sm text-gray-800">Your academic information is not available yet.</p>`
- L40: `( <div className="space-y-6"> <div> <h1 className="text-2xl font-bold text-gray-900">Course Registration</h1> <p className="text-gray-800 text-sm mt-1">{academicContext!.session!.name} · {academicContext!.semester!.name}</p> </div> <RegistrationPeriod phase={period.phase} startAt={period.startAt?.toISOString() ?? null} endAt={period.endAt?.toISOString() ?? null} /> {inProgress && ( <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-950"> You have registered for t`

### anonymous@69:51

Source lines 69–69; nested in `CourseRegistrationPage`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L69: `({ id: r.courseId, code: r.code, title: r.title, creditUnits: r.creditUnits, courseType: r.courseType })`

### anonymous@75:70

Source lines 75–75; nested in `CourseRegistrationPage`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L75: `r.courseId`

## src/features/e-learning/student/dashboard/views/Loading.tsx

[Open source](../../../../../src/features/e-learning/student/dashboard/views/Loading.tsx) · 11 lines · server or shared module

Dependencies: `../../_components/Skeletons`.

### Loading

Source lines 2–10. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L3: `( <LoadingRegion label="Loading dashboard"> <HeaderBones /> <div className="grid grid-cols-1 sm:grid-cols-3 gap-4"><Bone className="h-24 rounded-2xl" /><Bone className="h-24 rounded-2xl" /><Bone className="h-24 rounded-2xl" /></div> <CardGridBones count={3} /> </LoadingRegion> )`

## src/features/e-learning/student/dashboard/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/student/dashboard/views/PageView.tsx) · 108 lines · server or shared module

Dependencies: `next/link`, `@/services/e-learning/shared/auth`, `@/services/e-learning/shared/academic-calendar`, `@/lib/database/elearning`, `@/services/e-learning/student/registration`, `@/services/e-learning/student/registered-courses`.

### StudentDashboardPage

Source lines 25–91. Async function.

Inputs: none.

Direct database API call sites: **1** (`elearningDb.studentProfile.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L26: `requireElearningRole(["student"])`
- L27: `Promise.all([ getCurrentAcademicContext(), elearningDb.studentProfile.findUnique({ where: { userId: session.user.id }, include: { department: true, programme: true }, }), ])`
- L28: `getCurrentAcademicContext()`
- L29: `elearningDb.studentProfile.findUnique({ where: { userId: session.user.id }, include: { department: true, programme: true }, })`
- L36: `Promise.all([ findRegistration(session.user.id, academicContext), academicContext ? getRegisteredCourses(session.user.id, academicContext, { includeLecturerNames: false }) : Promise.resolve([]), ])`
- L37: `findRegistration(session.user.id, academicContext)`
- L38: `getRegisteredCourses(session.user.id, academicContext, { includeLecturerNames: false })`
- L38: `Promise.resolve([])`
- L79: `String(registeredCourses.length)`

Returns:

- L42: `( <div className="space-y-6"> <div> <h1 className="text-2xl font-bold text-gray-900">Welcome, {session.user.firstName}</h1> <p className="text-gray-500 text-sm mt-1">Your academic overview.</p> </div> <div className="grid grid-cols-1 sm:grid-cols-3 gap-4"> <SummaryCard label="Academic Session" value={academicContext?.session?.name ?? "Not set"} /> <SummaryCard label="Semester" value={academicContext?.semester ? academicContext.semester.name : "Not set"} /> <SummaryCard label="Level" value={profi`

### SummaryCard

Source lines 93–107. Synchronous function; may return a Promise.

Inputs: `{ label, value, href }: { label: string; value: string; href?: string }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L100: `href ? ( <Link href={href} className="block hover:border-blue-200 rounded-2xl transition"> {card} </Link> ) : ( card )`

## src/features/e-learning/student/my-learning/WeekSlider.tsx

[Open source](../../../../../src/features/e-learning/student/my-learning/WeekSlider.tsx) · 75 lines · client component module

Dependencies: `react`, `lucide-react`, `@/features/e-learning/shared/components/DocumentLink`.

### WeekSlider

Source lines 15–74. Synchronous function; may return a Promise.

Inputs: `{ weeks }: { weeks: WeekData[] }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L26: `!current` → `return null;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L16: `weeks.find((w) => w.groups.length > 0)`
- L17: `useState(firstWithContent)`
- L18: `useRef<HTMLDivElement>(null)`
- L19: `weeks.find((w) => w.week === selected)`
- L22: `useEffect(() => { stripRef.current?.querySelector<HTMLElement>(`[data-week="${selected}"]`)?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); }, [selected])`
- L34: `weeks.map((w) => ( <button key={w.week} type="button" data-week={w.week} aria-pressed={w.week === selected} onClick={() => setSelected(w.week)} className={`snap-center shrink-0 rounded-full border px-4 py-1.5 text-sm font-semibold whitespace-nowrap ${w.week === selected ? "border-blue-700 bg-blue-700 text-white" : w.groups.length ? "border-blue-300 bg-blue-50 text-blue-900" : "border-gray-300 bg-w`
- L56: `current.groups.map((g) => ( <div key={g.type}> <h4 className="text-sm font-semibold text-gray-900"><span aria-hidden>{g.icon}</span> {g.label}</h4> <ul className="mt-2 space-y-2"> {g.items.map((m) => ( <li key={m.id}> <DocumentLink id={m.id} title={m.title} mimeType={m.mimeType} fileSize={m.fileSize} detail={m.rangeLabel} /> {m.description && <p className="mt-1 px-1 text-xs text-gray-800">{m.descr`

Returns:

- L26: `null`
- L29: `( <div className="space-y-4"> <div className="flex items-center gap-2"> <button type="button" aria-label="Previous week" onClick={() => go(-1)} disabled={selected <= 1} className="shrink-0 rounded-full border border-gray-300 bg-white p-2 text-gray-900 disabled:opacity-40"><ChevronLeft size={16} /></button> <div ref={stripRef} data-testid="week-slider" className="flex flex-1 snap-x snap-mandatory gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: "thin" }}> {weeks.map((w) => ( <button key={w.we`

### anonymous@16:39

Source lines 16–16; nested in `WeekSlider`. Synchronous function; may return a Promise.

Inputs: `w`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L16: `w.groups.length > 0`

### anonymous@19:30

Source lines 19–19; nested in `WeekSlider`. Synchronous function; may return a Promise.

Inputs: `w`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L19: `w.week === selected`

### anonymous@22:13

Source lines 22–24; nested in `WeekSlider`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L23: `stripRef.current?.querySelector<HTMLElement>(`[data-week="${selected}"]`)?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" })`
- L23: `stripRef.current?.querySelector<HTMLElement>(`[data-week="${selected}"]`)`

### go

Source lines 27–27; nested in `WeekSlider`. Synchronous function; may return a Promise.

Inputs: `delta: number`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L27: `setSelected((w) => Math.min(weeks.length, Math.max(1, w + delta)))`

Returns:

- L27: `setSelected((w) => Math.min(weeks.length, Math.max(1, w + delta)))`

### anonymous@27:45

Source lines 27–27; nested in `go`. Synchronous function; may return a Promise.

Inputs: `w`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L27: `Math.min(weeks.length, Math.max(1, w + delta))`
- L27: `Math.max(1, w + delta)`

Returns:

- L27: `Math.min(weeks.length, Math.max(1, w + delta))`

### anonymous@32:67

Source lines 32–32; nested in `WeekSlider`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L32: `go(-1)`

Returns:

- L32: `go(-1)`

### anonymous@34:22

Source lines 34–45; nested in `WeekSlider`. Synchronous function; may return a Promise.

Inputs: `w`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L34: `( <button key={w.week} type="button" data-week={w.week} aria-pressed={w.week === selected} onClick={() => setSelected(w.week)} className={`snap-center shrink-0 rounded-full border px-4 py-1.5 text-sm font-semibold whitespace-nowrap ${w.week === selected ? "border-blue-700 bg-blue-700 text-white" : w.groups.length ? "border-blue-300 bg-blue-50 text-blue-900" : "border-gray-300 bg-white text-gray-900"}`} > Week {w.week} </button> )`

### anonymous@40:24

Source lines 40–40; nested in `anonymous@34:22`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L40: `setSelected(w.week)`

Returns:

- L40: `setSelected(w.week)`

### anonymous@47:63

Source lines 47–47; nested in `WeekSlider`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L47: `go(1)`

Returns:

- L47: `go(1)`

### anonymous@56:33

Source lines 56–68; nested in `WeekSlider`. Synchronous function; may return a Promise.

Inputs: `g`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L60: `g.items.map((m) => ( <li key={m.id}> <DocumentLink id={m.id} title={m.title} mimeType={m.mimeType} fileSize={m.fileSize} detail={m.rangeLabel} /> {m.description && <p className="mt-1 px-1 text-xs text-gray-800">{m.description}</p>} </li> ))`

Returns:

- L56: `( <div key={g.type}> <h4 className="text-sm font-semibold text-gray-900"><span aria-hidden>{g.icon}</span> {g.label}</h4> <ul className="mt-2 space-y-2"> {g.items.map((m) => ( <li key={m.id}> <DocumentLink id={m.id} title={m.title} mimeType={m.mimeType} fileSize={m.fileSize} detail={m.rangeLabel} /> {m.description && <p className="mt-1 px-1 text-xs text-gray-800">{m.description}</p>} </li> ))} </ul> </div> )`

### anonymous@60:32

Source lines 60–65; nested in `anonymous@56:33`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L60: `( <li key={m.id}> <DocumentLink id={m.id} title={m.title} mimeType={m.mimeType} fileSize={m.fileSize} detail={m.rangeLabel} /> {m.description && <p className="mt-1 px-1 text-xs text-gray-800">{m.description}</p>} </li> )`

## src/features/e-learning/student/my-learning/[courseId]/views/Loading.tsx

[Open source](../../../../../src/features/e-learning/student/my-learning/[courseId]/views/Loading.tsx) · 3 lines · server or shared module

Dependencies: `../../../_components/Skeletons`.

### Loading

Source lines 2–2. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L2: `<LoadingRegion label="Loading course"><DetailBones /></LoadingRegion>`

## src/features/e-learning/student/my-learning/[courseId]/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/student/my-learning/[courseId]/views/PageView.tsx) · 95 lines · server or shared module

Dependencies: `next/link`, `next/navigation`, `@/features/e-learning/shared/components/CourseMeta`, `@/services/e-learning/shared/auth`, `@/services/e-learning/shared/academic-calendar`, `@/services/e-learning/student/registered-courses`, `@/services/e-learning/shared/offering-detail`, `@/lib/course-materials/config`, `../WeekSlider`.

### MyLearningCoursePage

Source lines 18–94. Async function.

Inputs: `{ params }: { params: Promise<{ courseId: string }> }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L23: `!ctx?.session || !ctx.semester` → `notFound();`
- L26: `!course` → `notFound();`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L20: `requireElearningRole(["student"])`
- L21: `requireStudentProfile(session)`
- L22: `getCurrentAcademicContext()`
- L23: `notFound()`
- L25: `(await getRegisteredCourses(session.user.id, ctx)).find((c) => c.id === courseId)`
- L25: `getRegisteredCourses(session.user.id, ctx)`
- L26: `notFound()`
- L28: `getOfferingDetail(course.offeringId)`
- L30: `Array.from({ length: d.totalWeeks }, (_, i) => { const week = i + 1; const inWeek = d.materials.filter((m) => m.startWeek <= week && week <= m.endWeek); return { week, groups: MATERIAL_TYPES.map((type) => ({ type, label: MATERIAL_LABELS[type].plural, icon: MATERIAL_LABELS[type].icon, items: inWeek.filter((m) => m.type === type).map((m) => ({ id: m.id, title: m.title, description: m.description, fi`
- L65: `d.lecturers.map((l) => <li key={l.userId}>{l.name}{l.role === "COORDINATOR" ? " (Course Coordinator)" : ""}</li>)`
- L83: `ccmas.outcomes.map((o, i) => <li key={i}>{o}</li>)`

Returns:

- L46: `( <div className="space-y-8"> <div> <Link href="/e-learning/student/my-learning" className="text-sm text-blue-800 underline">← My Learning</Link> <h1 className="mt-2 text-2xl font-bold text-gray-900">{course.code} — {course.title}</h1> <div className="mt-2"><CourseMeta level={course.level} units={course.creditUnits} type={course.courseType} /></div> </div> <section className="rounded-2xl border border-gray-200 bg-white p-5 space-y-3"> <h2 className="text-lg font-semibold text-gray-900">Overview<`

### anonymous@25:74

Source lines 25–25; nested in `MyLearningCoursePage`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L25: `c.id === courseId`

### anonymous@30:44

Source lines 30–42; nested in `MyLearningCoursePage`. Synchronous function; may return a Promise.

Inputs: `_`, `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L32: `d.materials.filter((m) => m.startWeek <= week && week <= m.endWeek)`
- L35: `MATERIAL_TYPES.map((type) => ({ type, label: MATERIAL_LABELS[type].plural, icon: MATERIAL_LABELS[type].icon, items: inWeek.filter((m) => m.type === type).map((m) => ({ id: m.id, title: m.title, description: m.description, fileName: m.fileName, mimeType: m.mimeType, fileSize: m.fileSize, rangeLabel: weekRangeLabel(m.startWeek, m.endWeek) })), })).filter((g) => g.items.length > 0)`
- L35: `MATERIAL_TYPES.map((type) => ({ type, label: MATERIAL_LABELS[type].plural, icon: MATERIAL_LABELS[type].icon, items: inWeek.filter((m) => m.type === type).map((m) => ({ id: m.id, title: m.title, description: m.description, fileName: m.fileName, mimeType: m.mimeType, fileSize: m.fileSize, rangeLabel: weekRangeLabel(m.startWeek, m.endWeek) })), }))`

Returns:

- L33: `{ week, groups: MATERIAL_TYPES.map((type) => ({ type, label: MATERIAL_LABELS[type].plural, icon: MATERIAL_LABELS[type].icon, items: inWeek.filter((m) => m.type === type).map((m) => ({ id: m.id, title: m.title, description: m.description, fileName: m.fileName, mimeType: m.mimeType, fileSize: m.fileSize, rangeLabel: weekRangeLabel(m.startWeek, m.endWeek) })), })).filter((g) => g.items.length > 0), }`

### anonymous@32:43

Source lines 32–32; nested in `anonymous@30:44`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L32: `m.startWeek <= week && week <= m.endWeek`

### anonymous@35:38

Source lines 35–40; nested in `anonymous@30:44`. Synchronous function; may return a Promise.

Inputs: `type`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L39: `inWeek.filter((m) => m.type === type).map((m) => ({ id: m.id, title: m.title, description: m.description, fileName: m.fileName, mimeType: m.mimeType, fileSize: m.fileSize, rangeLabel: weekRangeLabel(m.startWeek, m.endWeek) }))`
- L39: `inWeek.filter((m) => m.type === type)`

Returns:

- L35: `({ type, label: MATERIAL_LABELS[type].plural, icon: MATERIAL_LABELS[type].icon, items: inWeek.filter((m) => m.type === type).map((m) => ({ id: m.id, title: m.title, description: m.description, fileName: m.fileName, mimeType: m.mimeType, fileSize: m.fileSize, rangeLabel: weekRangeLabel(m.startWeek, m.endWeek) })), })`

### anonymous@39:34

Source lines 39–39; nested in `anonymous@35:38`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L39: `m.type === type`

### anonymous@39:62

Source lines 39–39; nested in `anonymous@35:38`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L39: `weekRangeLabel(m.startWeek, m.endWeek)`

Returns:

- L39: `({ id: m.id, title: m.title, description: m.description, fileName: m.fileName, mimeType: m.mimeType, fileSize: m.fileSize, rangeLabel: weekRangeLabel(m.startWeek, m.endWeek) })`

### anonymous@40:22

Source lines 40–40; nested in `anonymous@30:44`. Synchronous function; may return a Promise.

Inputs: `g`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L40: `g.items.length > 0`

### anonymous@65:68

Source lines 65–65; nested in `MyLearningCoursePage`. Synchronous function; may return a Promise.

Inputs: `l`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L65: `<li key={l.userId}>{l.name}{l.role === "COORDINATOR" ? " (Course Coordinator)" : ""}</li>`

### anonymous@83:94

Source lines 83–83; nested in `MyLearningCoursePage`. Synchronous function; may return a Promise.

Inputs: `o`, `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L83: `<li key={i}>{o}</li>`

## src/features/e-learning/student/my-learning/views/Loading.tsx

[Open source](../../../../../src/features/e-learning/student/my-learning/views/Loading.tsx) · 3 lines · server or shared module

Dependencies: `../../_components/Skeletons`.

### Loading

Source lines 2–2. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L2: `<LoadingRegion label="Loading your courses"><HeaderBones /><CardGridBones count={6} /></LoadingRegion>`

## src/features/e-learning/student/my-learning/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/student/my-learning/views/PageView.tsx) · 59 lines · server or shared module

Dependencies: `next/link`, `@/features/e-learning/shared/components/CourseMeta`, `@/services/e-learning/shared/auth`, `@/services/e-learning/shared/academic-calendar`, `@/services/e-learning/student/registered-courses`.

### MyLearningPage

Source lines 12–49. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L17: `!academicContext?.session || !academicContext.semester` → `{ return <EmptyState message="Your academic information is not available yet." />; }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L13: `requireElearningRole(["student"])`
- L14: `requireStudentProfile(session)`
- L15: `getCurrentAcademicContext()`
- L20: `getRegisteredCourses(session.user.id, academicContext)`
- L34: `courses.map((course) => ( <li key={course.id}> <Link href={`/e-learning/student/my-learning/${course.id}`} data-testid="course-card" className="block h-full rounded-2xl border border-gray-200 bg-white p-5 hover:border-blue-400 hover:shadow-sm transition"> <p className="text-sm font-bold uppercase tracking-wide text-blue-800">{course.code}</p> <h2 className="mt-1 text-base font-bold text-gray-900">`

Returns:

- L18: `<EmptyState message="Your academic information is not available yet." />`
- L22: `( <div className="space-y-6"> <div> <h1 className="text-2xl font-bold text-gray-900">My Learning</h1> <p className="text-gray-800 text-sm mt-1">{academicContext.session.name} · {academicContext.semester.name} · {courses.length} course{courses.length === 1 ? "" : "s"}</p> </div> {courses.length === 0 ? ( <EmptyState message="You don't have any registered courses yet."> <Link href="/e-learning/student/course-control/registration" className="text-blue-800 text-sm font-semibold underline">Go to Cour`

### anonymous@34:24

Source lines 34–44; nested in `MyLearningPage`. Synchronous function; may return a Promise.

Inputs: `course`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L34: `( <li key={course.id}> <Link href={`/e-learning/student/my-learning/${course.id}`} data-testid="course-card" className="block h-full rounded-2xl border border-gray-200 bg-white p-5 hover:border-blue-400 hover:shadow-sm transition"> <p className="text-sm font-bold uppercase tracking-wide text-blue-800">{course.code}</p> <h2 className="mt-1 text-base font-bold text-gray-900">{course.title}</h2> <div className="mt-3"><CourseMeta level={course.level} units={course.creditUnits} type={course.courseTyp`

### EmptyState

Source lines 51–58. Synchronous function; may return a Promise.

Inputs: `{ message, children }: { message: string; children?: React.ReactNode }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L52: `( <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center"> <p className="text-gray-800 text-sm mb-2">{message}</p> {children} </div> )`

## src/features/e-learning/student/revisions/RevisionsWorkspace.tsx

[Open source](../../../../../src/features/e-learning/student/revisions/RevisionsWorkspace.tsx) · 66 lines · client component module

Dependencies: `react`.

### RevisionsWorkspace

Source lines 9–65. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L10: `useState<Home>()`
- L10: `useState<Session>()`
- L10: `useState("COURSE")`
- L10: `useState("")`
- L11: `useState("")`
- L11: `useState("")`
- L11: `useState("")`
- L11: `useState(true)`
- L11: `useState("")`
- L12: `useRef(true)`
- L12: `useRef(false)`
- L12: `useRef("")`
- L12: `useRef(new Map<string, string>())`
- L12: `useRef(new Set<AbortController>())`
- L29: `useEffect(() => { mounted.current = true; let active = true; const requests = controllers.current; void (async () => { try { const h = await request<Home>(undefined, "?workspace=1"); if (!active) return; setHome(h); setOffering(h.courses.find(c => c.offeringId)?.offeringId \|\| ""); const id = new URL(location.href).searchParams.get("session"); if (id) { const saved = await request<Session>(undefine`
- L44: `["COURSE", "RANDOM"].map(m => <button key={m} type="button" disabled={busy} aria-pressed={mode === m} onClick={() => { setMode(m); creation.current = ""; }} className={`rounded-lg border px-4 py-2 text-sm font-semibold ${mode === m ? "bg-blue-700 text-white" : "bg-white text-slate-800"}`}>{m === "COURSE" ? "Course Revision" : "Random Revision"}</button>)`
- L46: `home?.courses.filter(c => c.offeringId).map(c => <option key={c.id} value={c.offeringId!}>{c.code} — {c.title}</option>)`
- L46: `home?.courses.filter(c => c.offeringId)`
- L55: `current.question.options.map(o => <label key={o.key} className="mb-2 flex items-start gap-3 rounded-lg border p-3 text-sm"><input type="radio" name="answer" value={o.key} checked={answer === o.key} onChange={() => setAnswer(o.key)} /><span>{o.key}. {o.text}</span></label>)`
- L55: `["true", "false"].map(v => <label key={v} className="mr-5 inline-flex items-center gap-2 text-sm"><input type="radio" name="answer" checked={answer === v} onChange={() => setAnswer(v)} />{v === "true" ? "True" : "False"}</label>)`
- L57: `answer.trim()`
- L59: `current.question.options.find(o => o.key === current.correctAnswer)`
- L59: `String(current.correctAnswer)`
- L59: `String(current.correctAnswer)`
- L59: `["Again", "Hard", "Good", "Easy"].map((label, index) => <button key={label} disabled={busy} type="button" className="rounded-lg border bg-white px-4 py-2 text-sm" onClick={() => void act(async () => { const key = `${current.id}:${index + 1}`; if (!ratings.current.has(key)) ratings.current.set(key, crypto.randomUUID()); show(await request<Session>({ action: "rate_item", itemId: current.id, rating: `
- L62: `home.sessions.map(s => <li key={s.id}><button type="button" disabled={busy} className="text-left text-sm text-blue-700 underline" onClick={() => void act(async () => show(await request<Session>(undefined, `?session=${encodeURIComponent(s.id)}`)))}>{s.mode === "COURSE" ? "Course" : "Random"} · {s.status.toLowerCase()} · {new Date(s.updatedAt).toLocaleString()}</button></li>)`
- L63: `home?.history.map(h => <li key={h.id} className="border-b pb-2 text-sm"><p>{h.question.stem}</p><p className="mt-1 text-slate-600">{h.evaluation.answer_correct ? "Correct answer" : "Answer reviewed"} · {h.review ? ["", "Again", "Hard", "Good", "Easy"][h.review.rating] : "Review saved"}{h.review?.nextReviewAt ? ` · Next review ${new Date(h.review.nextReviewAt).toLocaleString()}` : ""}</p></li>)`

Returns:

- L43: `<div className="space-y-5"> <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6" aria-label="Choose revision mode"><div className="flex flex-wrap gap-2">{["COURSE", "RANDOM"].map(m => <button key={m} type="button" disabled={busy} aria-pressed={mode === m} onClick={() => { setMode(m); creation.current = ""; }} className={`rounded-lg border px-4 py-2 text-sm font-semibold ${mode === m ? "bg-blue-700 text-white" : "bg-white text-slate-800"}`}>{m === "COURSE" ? "Course Revisi`

### request

Source lines 13–17; nested in `RevisionsWorkspace`. Async function.

Inputs: `input?: Record<string, unknown>`, `query = ""`.

Direct database API call sites: **0**. Recognized external service call sites: **1**. These are syntactic counts, not runtime totals.

Branches and failures:

- L15: `!r.ok` → `throw Error(value.error || "Revision request failed.");`
- L15: throws `Error(value.error || "Revision request failed.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L14: `controllers.current.add(c)`
- L14: `setTimeout(() => c.abort(), 85000)`
- L15: `fetch(endpoint + query, { method: input ? "POST" : "GET", credentials: "same-origin", cache: "no-store", signal: c.signal, headers: { "Content-Type": "application/json" }, ...(input ? { body: JSON.stringify(input) } : {}) })`
- L15: `JSON.stringify(input)`
- L15: `r.json()`
- L15: `Error(value.error \|\| "Revision request failed.")`
- L16: `clearTimeout(timer)`
- L16: `controllers.current.delete(c)`

Returns:

- L15: `value.result`

### anonymous@14:91

Source lines 14–14; nested in `request`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L14: `c.abort()`

Returns:

- L14: `c.abort()`

### show

Source lines 18–22; nested in `RevisionsWorkspace`. Synchronous function; may return a Promise.

Inputs: `value: Session`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L19: `!mounted.current` → `return;`
- L21: `value.nextReviewAt` → `setNotice(`Review saved. Next review: ${new Date(value.nextReviewAt).toLocaleString()}.`);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `setSession(value)`
- L19: `setAnswer(value.current?.answer \|\| "")`
- L19: `setReasoning(value.current?.reasoning \|\| "")`
- L20: `url.searchParams.set("session", value.id)`
- L20: `history.replaceState(null, "", url)`
- L21: `setNotice(`Review saved. Next review: ${new Date(value.nextReviewAt).toLocaleString()}.`)`
- L21: `new Date(value.nextReviewAt).toLocaleString()`

Returns:

- L19: `(void)`

### act

Source lines 23–27; nested in `RevisionsWorkspace`. Async function.

Inputs: `work: () => Promise<void>`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L24: `pending.current` → `return;`
- L25: `mounted.current` → `setError(e instanceof Error && e.name !== "AbortError" ? e.message : "The connection ended before confirmation. Reload the saved session before retrying.");`
- L26: `mounted.current` → `setBusy(false);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L24: `setBusy(true)`
- L24: `setError("")`
- L25: `work()`
- L25: `setError(e instanceof Error && e.name !== "AbortError" ? e.message : "The connection ended before confirmation. Reload the saved session before retrying.")`
- L26: `setBusy(false)`

Returns:

- L24: `(void)`

### loadHome

Source lines 28–28; nested in `RevisionsWorkspace`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L28: `mounted.current` → `{ setHome(h); setOffering(previous => previous || h.courses.find(c => c.offeringId)?.offeringId || ""); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L28: `request<Home>(undefined, "?workspace=1")`
- L28: `setHome(h)`
- L28: `setOffering(previous => previous \|\| h.courses.find(c => c.offeringId)?.offeringId \|\| "")`

### anonymous@28:136

Source lines 28–28; nested in `loadHome`. Synchronous function; may return a Promise.

Inputs: `previous`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L28: `h.courses.find(c => c.offeringId)`

Returns:

- L28: `previous \|\| h.courses.find(c => c.offeringId)?.offeringId \|\| ""`

### anonymous@28:175

Source lines 28–28; nested in `anonymous@28:136`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L28: `c.offeringId`

### anonymous@29:13

Source lines 29–41; nested in `RevisionsWorkspace`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L31: `(async () => { try { const h = await request<Home>(undefined, "?workspace=1"); if (!active) return; setHome(h); setOffering(h.courses.find(c => c.offeringId)?.offeringId \|\| ""); const id = new URL(location.href).searchParams.get("session"); if (id) { const saved = await request<Session>(undefined, `?session=${encodeURIComponent(id)}`); if (active) show(saved); } } catch (e) { if (active) setError(`

Returns:

- L40: `() => { active = false; mounted.current = false; for (const c of requests) c.abort(); }`

### anonymous@31:11

Source lines 31–39; nested in `anonymous@29:13`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L33: `!active` → `return;`
- L36: `id` → `{ const saved = await request<Session>(undefined, `?session=${encodeURIComponent(id)}`); if (active) show(saved); }`
- L36: `active` → `show(saved);`
- L37: `active` → `setError(e instanceof Error ? e.message : "Could not load Revisions.");`
- L38: `active` → `setBusy(false);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L33: `request<Home>(undefined, "?workspace=1")`
- L34: `setHome(h)`
- L34: `setOffering(h.courses.find(c => c.offeringId)?.offeringId \|\| "")`
- L34: `h.courses.find(c => c.offeringId)`
- L35: `new URL(location.href).searchParams.get("session")`
- L36: `request<Session>(undefined, `?session=${encodeURIComponent(id)}`)`
- L36: `encodeURIComponent(id)`
- L36: `show(saved)`
- L37: `setError(e instanceof Error ? e.message : "Could not load Revisions.")`
- L38: `setBusy(false)`

Returns:

- L33: `(void)`

### anonymous@34:48

Source lines 34–34; nested in `anonymous@31:11`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L34: `c.offeringId`

### anonymous@40:12

Source lines 40–40; nested in `anonymous@29:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L40: `c.abort()`

### anonymous@44:180

Source lines 44–44; nested in `RevisionsWorkspace`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L44: `<button key={m} type="button" disabled={busy} aria-pressed={mode === m} onClick={() => { setMode(m); creation.current = ""; }} className={`rounded-lg border px-4 py-2 text-sm font-semibold ${mode === m ? "bg-blue-700 text-white" : "bg-white text-slate-800"}`}>{m === "COURSE" ? "Course Revision" : "Random Revision"}</button>`

### anonymous@44:266

Source lines 44–44; nested in `anonymous@44:180`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L44: `setMode(m)`

### anonymous@46:194

Source lines 46–46; nested in `RevisionsWorkspace`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L46: `setOffering(e.target.value)`

### anonymous@46:319

Source lines 46–46; nested in `RevisionsWorkspace`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L46: `c.offeringId`

### anonymous@46:342

Source lines 46–46; nested in `RevisionsWorkspace`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L46: `<option key={c.id} value={c.offeringId!}>{c.code} — {c.title}</option>`

### anonymous@48:226

Source lines 48–48; nested in `RevisionsWorkspace`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L48: `act(async () => { creation.current \|\|= crypto.randomUUID(); show(await request<Session>({ action: "start_session", mode, offeringId: offering, requestId: creation.current })); creation.current = ""; })`

Returns:

- L48: `void act(async () => { creation.current \|\|= crypto.randomUUID(); show(await request<Session>({ action: "start_session", mode, offeringId: offering, requestId: creation.current })); creation.current = ""; })`

### anonymous@48:241

Source lines 48–48; nested in `anonymous@48:226`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L48: `crypto.randomUUID()`
- L48: `show(await request<Session>({ action: "start_session", mode, offeringId: offering, requestId: creation.current }))`
- L48: `request<Session>({ action: "start_session", mode, offeringId: offering, requestId: creation.current })`

### anonymous@50:282

Source lines 50–50; nested in `RevisionsWorkspace`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L50: `act(async () => { await loadHome(); if (session) show(await request<Session>(undefined, `?session=${encodeURIComponent(session.id)}`)); })`

Returns:

- L50: `void act(async () => { await loadHome(); if (session) show(await request<Session>(undefined, `?session=${encodeURIComponent(session.id)}`)); })`

### anonymous@50:297

Source lines 50–50; nested in `anonymous@50:282`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L50: `session` → `show(await request<Session>(undefined, `?session=${encodeURIComponent(session.id)}`));`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L50: `loadHome()`
- L50: `show(await request<Session>(undefined, `?session=${encodeURIComponent(session.id)}`))`
- L50: `request<Session>(undefined, `?session=${encodeURIComponent(session.id)}`)`
- L50: `encodeURIComponent(session.id)`

### anonymous@54:25

Source lines 54–54; nested in `RevisionsWorkspace`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L54: `e.preventDefault()`
- L54: `act(async () => show(await request<Session>({ action: "answer_item", itemId: current.id, answer, reasoning })))`

### anonymous@54:61

Source lines 54–54; nested in `anonymous@54:25`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L54: `show(await request<Session>({ action: "answer_item", itemId: current.id, answer, reasoning }))`
- L54: `request<Session>({ action: "answer_item", itemId: current.id, answer, reasoning })`

Returns:

- L54: `show(await request<Session>({ action: "answer_item", itemId: current.id, answer, reasoning }))`

### anonymous@55:186

Source lines 55–55; nested in `RevisionsWorkspace`. Synchronous function; may return a Promise.

Inputs: `o`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L55: `<label key={o.key} className="mb-2 flex items-start gap-3 rounded-lg border p-3 text-sm"><input type="radio" name="answer" value={o.key} checked={answer === o.key} onChange={() => setAnswer(o.key)} /><span>{o.key}. {o.text}</span></label>`

### anonymous@55:365

Source lines 55–55; nested in `anonymous@55:186`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L55: `setAnswer(o.key)`

Returns:

- L55: `setAnswer(o.key)`

### anonymous@55:619

Source lines 55–55; nested in `RevisionsWorkspace`. Synchronous function; may return a Promise.

Inputs: `v`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L55: `<label key={v} className="mr-5 inline-flex items-center gap-2 text-sm"><input type="radio" name="answer" checked={answer === v} onChange={() => setAnswer(v)} />{v === "true" ? "True" : "False"}</label>`

### anonymous@55:762

Source lines 55–55; nested in `anonymous@55:619`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L55: `setAnswer(v)`

Returns:

- L55: `setAnswer(v)`

### anonymous@55:920

Source lines 55–55; nested in `RevisionsWorkspace`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L55: `setAnswer(e.target.value)`

Returns:

- L55: `setAnswer(e.target.value)`

### anonymous@56:107

Source lines 56–56; nested in `RevisionsWorkspace`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L56: `setReasoning(e.target.value)`

Returns:

- L56: `setReasoning(e.target.value)`

### anonymous@59:420

Source lines 59–59; nested in `RevisionsWorkspace`. Synchronous function; may return a Promise.

Inputs: `o`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L59: `o.key === current.correctAnswer`

### anonymous@59:866

Source lines 59–59; nested in `RevisionsWorkspace`. Synchronous function; may return a Promise.

Inputs: `label`, `index`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L59: `<button key={label} disabled={busy} type="button" className="rounded-lg border bg-white px-4 py-2 text-sm" onClick={() => void act(async () => { const key = `${current.id}:${index + 1}`; if (!ratings.current.has(key)) ratings.current.set(key, crypto.randomUUID()); show(await request<Session>({ action: "rate_item", itemId: current.id, rating: index + 1, requestId: ratings.current.get(key) })); await loadHome(); })}>{label}</button>`

### anonymous@59:1000

Source lines 59–59; nested in `anonymous@59:866`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L59: `act(async () => { const key = `${current.id}:${index + 1}`; if (!ratings.current.has(key)) ratings.current.set(key, crypto.randomUUID()); show(await request<Session>({ action: "rate_item", itemId: current.id, rating: index + 1, requestId: ratings.current.get(key) })); await loadHome(); })`

Returns:

- L59: `void act(async () => { const key = `${current.id}:${index + 1}`; if (!ratings.current.has(key)) ratings.current.set(key, crypto.randomUUID()); show(await request<Session>({ action: "rate_item", itemId: current.id, rating: index + 1, requestId: ratings.current.get(key) })); await loadHome(); })`

### anonymous@59:1015

Source lines 59–59; nested in `anonymous@59:1000`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L59: `!ratings.current.has(key)` → `ratings.current.set(key, crypto.randomUUID());`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L59: `ratings.current.has(key)`
- L59: `ratings.current.set(key, crypto.randomUUID())`
- L59: `crypto.randomUUID()`
- L59: `show(await request<Session>({ action: "rate_item", itemId: current.id, rating: index + 1, requestId: ratings.current.get(key) }))`
- L59: `request<Session>({ action: "rate_item", itemId: current.id, rating: index + 1, requestId: ratings.current.get(key) })`
- L59: `ratings.current.get(key)`
- L59: `loadHome()`

### anonymous@62:182

Source lines 62–62; nested in `RevisionsWorkspace`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L62: `s.status.toLowerCase()`
- L62: `new Date(s.updatedAt).toLocaleString()`

Returns:

- L62: `<li key={s.id}><button type="button" disabled={busy} className="text-left text-sm text-blue-700 underline" onClick={() => void act(async () => show(await request<Session>(undefined, `?session=${encodeURIComponent(s.id)}`)))}>{s.mode === "COURSE" ? "Course" : "Random"} · {s.status.toLowerCase()} · {new Date(s.updatedAt).toLocaleString()}</button></li>`

### anonymous@62:303

Source lines 62–62; nested in `anonymous@62:182`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L62: `act(async () => show(await request<Session>(undefined, `?session=${encodeURIComponent(s.id)}`)))`

Returns:

- L62: `void act(async () => show(await request<Session>(undefined, `?session=${encodeURIComponent(s.id)}`)))`

### anonymous@62:318

Source lines 62–62; nested in `anonymous@62:303`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L62: `show(await request<Session>(undefined, `?session=${encodeURIComponent(s.id)}`))`
- L62: `request<Session>(undefined, `?session=${encodeURIComponent(s.id)}`)`
- L62: `encodeURIComponent(s.id)`

Returns:

- L62: `show(await request<Session>(undefined, `?session=${encodeURIComponent(s.id)}`))`

### anonymous@63:164

Source lines 63–63; nested in `RevisionsWorkspace`. Synchronous function; may return a Promise.

Inputs: `h`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L63: `new Date(h.review.nextReviewAt).toLocaleString()`

Returns:

- L63: `<li key={h.id} className="border-b pb-2 text-sm"><p>{h.question.stem}</p><p className="mt-1 text-slate-600">{h.evaluation.answer_correct ? "Correct answer" : "Answer reviewed"} · {h.review ? ["", "Again", "Hard", "Good", "Easy"][h.review.rating] : "Review saved"}{h.review?.nextReviewAt ? ` · Next review ${new Date(h.review.nextReviewAt).toLocaleString()}` : ""}</p></li>`

## src/features/e-learning/student/revisions/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/student/revisions/views/PageView.tsx) · 7 lines · server or shared module

Dependencies: `@/services/e-learning/shared/auth`, `./RevisionsWorkspace`.

### RevisionsPage

Source lines 3–6. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L4: `requireElearningRole(["student"])`
- L4: `requireStudentProfile(session)`

Returns:

- L5: `<main className="mx-auto w-full max-w-5xl space-y-5 p-2 sm:p-4"><header><h1 className="text-3xl font-bold text-slate-900">Revisions</h1><p className="mt-2 text-sm text-slate-600">Practise what you have studied. Your review schedule stays the same across Course and Random revision.</p></header><RevisionsWorkspace /></main>`

## src/features/e-learning/student/study-zone/[courseId]/views/Loading.tsx

[Open source](../../../../../src/features/e-learning/student/study-zone/[courseId]/views/Loading.tsx) · 28 lines · server or shared module

Dependencies: `../../../_components/Skeletons`.

### Loading

Source lines 5–27. Synchronous function; may return a Promise.

Inputs: none.

Source comment: Same frame as the workspace (compact course header, tabs on the document panel, Stuart beside it once the content
area is wide enough), so nothing jumps when the real page arrives.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L13: `Array.from({ length: 6 }, (_, i) => <Bone key={i} className="h-11 w-36 shrink-0 rounded-b-none rounded-t-xl" />)`

Returns:

- L6: `( <LoadingRegion label="Opening your study workspace"> <div className="@container space-y-3"> <div className="flex h-9 items-center gap-3"><Bone className="h-9 w-40" /><Bone className="h-5 w-1/3" /></div> <div className="grid grid-cols-1 gap-3 @4xl:grid-cols-[minmax(0,1fr)_18rem] @6xl:grid-cols-[minmax(0,1fr)_22rem]"> <div className="flex h-[calc(100dvh-9rem)] min-h-[24rem] min-w-0 flex-col sm:h-[calc(100dvh-10rem)]"> <div className="flex gap-1 overflow-hidden px-1"> {Array.from({ length: 6 }, (`

### anonymous@13:42

Source lines 13–13; nested in `Loading`. Synchronous function; may return a Promise.

Inputs: `_`, `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L13: `<Bone key={i} className="h-11 w-36 shrink-0 rounded-b-none rounded-t-xl" />`

## src/features/e-learning/student/study-zone/[courseId]/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/student/study-zone/[courseId]/views/PageView.tsx) · 45 lines · server or shared module

Dependencies: `katex/dist/katex.min.css`, `next/navigation`, `@/services/e-learning/shared/auth`, `@/services/e-learning/shared/academic-calendar`, `@/services/e-learning/student/study-zone`, `@/services/e-learning/learning-ai/flags`, `../_components/StudyWorkspace`, `../_components/BackToStudyZone`.

### StudyWorkspacePage

Source lines 15–44. Async function.

Inputs: `{ params }: { params: Promise<{ courseId: string }> }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L20: `!ctx?.session || !ctx.semester` → `notFound();`
- L23: `!data` → `notFound();`
- L26: `weeks.length === 0` → `{ return ( <div className="space-y-4"> <div className="flex items-center gap-3"> <BackToStudyZone /> <h1 className="min-w-0 truncate text-base font-semibold text-gray-900"> <span className="font-bold text-blue-800">{course.code}</span> — {course.title} </h1> </div> <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center"> <p className="text-sm font-semibold text-gray-900">This `

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L17: `requireElearningRole(["student"])`
- L18: `requireStudentProfile(session)`
- L19: `getCurrentAcademicContext()`
- L20: `notFound()`
- L22: `getStudyWorkspace(session.user.id, ctx, courseId)`
- L23: `notFound()`
- L43: `learningAiFlags()`

Returns:

- L27: `( <div className="space-y-4"> <div className="flex items-center gap-3"> <BackToStudyZone /> <h1 className="min-w-0 truncate text-base font-semibold text-gray-900"> <span className="font-bold text-blue-800">{course.code}</span> — {course.title} </h1> </div> <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center"> <p className="text-sm font-semibold text-gray-900">This course has no study materials yet.</p> <p className="mt-1 text-sm text-gray-800">Materials will appear here o`
- L43: `<StudyWorkspace course={course} weeks={weeks} learningEnabled={learningAiFlags().AI_V2_ENABLED} />`

## src/features/e-learning/shared/stuwart/components/AttachmentPreview.tsx

[Open source](../../../../../src/features/e-learning/shared/stuwart/components/AttachmentPreview.tsx) · 17 lines · client component module

Dependencies: `react`, `lucide-react`.

### FilePreview

Source lines 6–16. Synchronous function; may return a Promise.

Inputs: `{ file }: { file: File }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L7: `useRef<HTMLImageElement>(null)`
- L8: `useEffect(() => { if (!/\.(png\|jpe?g\|webp)$/i.test(file.name)) return; const objectUrl = URL.createObjectURL(file); if (imageRef.current) imageRef.current.src = objectUrl; return () => URL.revokeObjectURL(objectUrl); }, [file])`
- L15: `/\.(png\|jpe?g\|webp)$/i.test(file.name)`

Returns:

- L15: `/\.(png\|jpe?g\|webp)$/i.test(file.name) ? <img ref={imageRef} alt={`Preview of ${file.name}`} className="h-10 w-12 rounded object-contain" /> : <FileText size={16} className="shrink-0" aria-hidden />`

### anonymous@8:13

Source lines 8–13; nested in `FilePreview`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L9: `!/\.(png|jpe?g|webp)$/i.test(file.name)` → `return;`
- L11: `imageRef.current` → `imageRef.current.src = objectUrl;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L9: `/\.(png\|jpe?g\|webp)$/i.test(file.name)`
- L10: `URL.createObjectURL(file)`

Returns:

- L9: `(void)`
- L12: `() => URL.revokeObjectURL(objectUrl)`

### anonymous@12:12

Source lines 12–12; nested in `anonymous@8:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L12: `URL.revokeObjectURL(objectUrl)`

Returns:

- L12: `URL.revokeObjectURL(objectUrl)`

## src/features/e-learning/student/study-zone/components/BackToStudyZone.tsx

[Open source](../../../../../src/features/e-learning/student/study-zone/components/BackToStudyZone.tsx) · 18 lines · server or shared module

Dependencies: `next/link`, `lucide-react`.

### BackToStudyZone

Source lines 6–17. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L7: `( <Link href="/e-learning/student/study-zone" aria-label="Back to Study Zone" className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 text-sm font-semibold text-gray-800 shadow-sm transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800 active:bg-blue-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:px-3" > <ArrowLeft size={16} aria-hidden /> <span className="hidden sm:inline">Back to Stud`

## src/features/e-learning/student/study-zone/components/DocumentViewer.tsx

[Open source](../../../../../src/features/e-learning/student/study-zone/components/DocumentViewer.tsx) · 228 lines · client component module

Dependencies: `./capture-region`, `@/lib/stewart/config`, `react`, `lucide-react`, `@/features/e-learning/shared/components/DocumentLink`, `@/services/e-learning/student/study-zone`, `./office/document-access`, `./viewers/PdfViewer`, `./viewers/PowerPointViewer`, `./viewers/WordViewer`, `./viewers/ViewerStates`.

### DocumentViewer

Source lines 33–179. Synchronous function; may return a Promise.

Inputs: `{ doc, onCapture, captureRequest = 0, onStudyMode, studyMode = false }: { doc: StudyDocument; onCapture: (file: File) => void; captureRequest?: number; onStudyMode?: () => void; studyMode?: boolean }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L37: `seenCaptureRequest !== captureRequest` → `{ setSeenCaptureRequest(captureRequest); setSelecting(true); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L34: `useRef<HTMLDivElement>(null)`
- L35: `useState(false)`
- L36: `useState(captureRequest)`
- L37: `setSeenCaptureRequest(captureRequest)`
- L37: `setSelecting(true)`
- L38: `useState<File \| null>(null)`
- L39: `useState(false)`
- L40: `useState<CaptureRect \| null>(null)`
- L41: `useRef<{ x: number; y: number } \| null>(null)`
- L42: `useRef<HTMLButtonElement>(null)`
- L43: `useRef<HTMLDivElement>(null)`
- L44: `useRef<HTMLDivElement>(null)`
- L45: `useState(false)`
- L46: `useState(false)`
- L47: `useState<string \| null>(null)`
- L51: `useEffect(() => { const onChange = () => setFullscreen(document.fullscreenElement === rootRef.current); document.addEventListener("fullscreenchange", onChange); return () => document.removeEventListener("fullscreenchange", onChange); }, [])`
- L57: `useEffect(() => { if (!selecting) return; overlayRef.current?.focus(); const cancel = () => { origin.current = null; setSelection(null); setSelecting(false); captureButton.current?.focus(); }; const key = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); cancel(); } }; let initialSize: string \| null = null; const resize = new ResizeObserver(([entry]) => { const size = `${entry.`
- L123: `formatSize(doc.fileSize)`

Returns:

- L116: `( <div ref={rootRef} className="flex h-full min-h-0 flex-col bg-white"> <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-b border-gray-100 px-3 py-2 sm:px-4"> <Icon size={20} className={`shrink-0 ${color}`} aria-hidden /> <div className="min-w-0 flex-1"> <h2 className="truncate text-sm font-bold text-gray-900" title={doc.title}>{doc.title}</h2> <p className="truncate text-xs text-gray-700"> <span className="font-semibold">{label}</span> · {doc.category} · {formatSize(d`

### anonymous@51:13

Source lines 51–55; nested in `DocumentViewer`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L53: `document.addEventListener("fullscreenchange", onChange)`

Returns:

- L54: `() => document.removeEventListener("fullscreenchange", onChange)`

### onChange

Source lines 52–52; nested in `anonymous@51:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L52: `setFullscreen(document.fullscreenElement === rootRef.current)`

Returns:

- L52: `setFullscreen(document.fullscreenElement === rootRef.current)`

### anonymous@54:12

Source lines 54–54; nested in `anonymous@51:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L54: `document.removeEventListener("fullscreenchange", onChange)`

Returns:

- L54: `document.removeEventListener("fullscreenchange", onChange)`

### anonymous@57:13

Source lines 57–73; nested in `DocumentViewer`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L58: `!selecting` → `return;`
- L68: `surfaceRef.current` → `resize.observe(surfaceRef.current);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L59: `overlayRef.current?.focus()`
- L68: `resize.observe(surfaceRef.current)`
- L70: `window.addEventListener("resize", onResize)`
- L71: `document.addEventListener("keydown", key, true)`

Returns:

- L58: `(void)`
- L72: `() => { window.removeEventListener("resize", onResize); document.removeEventListener("keydown", key, true); resize.disconnect(); }`

### cancel

Source lines 60–60; nested in `anonymous@57:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L60: `setSelection(null)`
- L60: `setSelecting(false)`
- L60: `captureButton.current?.focus()`

### key

Source lines 61–61; nested in `anonymous@57:13`. Synchronous function; may return a Promise.

Inputs: `e: KeyboardEvent`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L61: `e.key === "Escape"` → `{ e.preventDefault(); cancel(); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L61: `e.preventDefault()`
- L61: `cancel()`

### anonymous@63:39

Source lines 63–67; nested in `anonymous@57:13`. Synchronous function; may return a Promise.

Inputs: `[entry]`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L65: `initialSize !== null && size !== initialSize` → `cancel();`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L65: `cancel()`

### onResize

Source lines 69–69; nested in `anonymous@57:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L69: `cancel()`

Returns:

- L69: `cancel()`

### anonymous@72:12

Source lines 72–72; nested in `anonymous@57:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L72: `window.removeEventListener("resize", onResize)`
- L72: `document.removeEventListener("keydown", key, true)`
- L72: `resize.disconnect()`

### finishSelection

Source lines 75–88; nested in `DocumentViewer`. Async function.

Inputs: `rect: CaptureRect`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L76: `rect.width < 12 || rect.height < 12` → `{ setActionError("Select an area at least 12 × 12 pixels."); setSelection(null); return; }`
- L82: `problem` → `throw new Error(problem);`
- L82: throws `new Error(problem)`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L76: `setActionError("Select an area at least 12 × 12 pixels.")`
- L76: `setSelection(null)`
- L77: `setPreparing(true)`
- L78: `setActionError(null)`
- L80: `captureRegion(surfaceRef.current!, rect, doc.kind === "pdf")`
- L81: `checkStewartAttachment(file.name, file.size)`
- L83: `setPreview(file)`
- L84: `setSelecting(false)`
- L85: `captureButton.current?.focus()`
- L86: `setActionError(e instanceof Error ? e.message : "Couldn't capture this area. Please try again.")`
- L87: `setPreparing(false)`
- L87: `setSelection(null)`

Returns:

- L76: `(void)`

### toggleFullscreen

Source lines 90–93; nested in `DocumentViewer`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L91: `document.fullscreenElement` → `document.exitFullscreen().catch(() => {});`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L91: `document.exitFullscreen().catch(() => {})`
- L91: `document.exitFullscreen()`
- L92: `rootRef.current?.requestFullscreen().catch(() => {})`
- L92: `rootRef.current?.requestFullscreen()`

### anonymous@91:69

Source lines 91–91; nested in `toggleFullscreen`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

### anonymous@92:53

Source lines 92–92; nested in `toggleFullscreen`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

### openOrDownload

Source lines 96–112; nested in `DocumentViewer`. Async function.

Inputs: none.

Source comment: PDF opens in a new tab (the browser shows it); other formats download. A fresh URL every time: they expire in 60s.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L101: `tab` → `tab.opener = null;`
- L104: `tab` → `tab.location.href = url;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L97: `setBusy(true)`
- L98: `setActionError(null)`
- L100: `window.open("", "_blank")`
- L103: `requestDocumentUrl(doc.id, doc.kind === "pdf")`
- L105: `window.location.assign(url)`
- L107: `tab?.close()`
- L108: `setActionError(e instanceof Error ? e.message : GENERIC_ERROR)`
- L110: `setBusy(false)`

### anonymous@130:189

Source lines 130–130; nested in `DocumentViewer`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L130: `setActionError(null)`
- L130: `setSelecting((v) => !v)`
- L130: `setSelection(null)`

### anonymous@130:232

Source lines 130–130; nested in `anonymous@130:189`. Synchronous function; may return a Promise.

Inputs: `v`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L130: `!v`

### anonymous@144:65

Source lines 144–144; nested in `DocumentViewer`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L144: `setPreview(null)`
- L144: `captureButton.current?.focus()`

### anonymous@144:137

Source lines 144–147; nested in `DocumentViewer`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L145: `onCapture(preview)`
- L145: `setPreview(null)`
- L145: `captureButton.current?.focus()`
- L146: `setActionError(error instanceof Error ? error.message : "Could not attach screenshot.")`

### anonymous@149:26

Source lines 149–154; nested in `DocumentViewer`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L150: `preparing || e.button !== 0 || !e.isPrimary || (e.target as Element).closest("button")` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L150: `(e.target as Element).closest("button")`
- L151: `e.currentTarget.setPointerCapture(e.pointerId)`
- L153: `setSelection(null)`

Returns:

- L150: `(void)`

### anonymous@155:26

Source lines 155–161; nested in `DocumentViewer`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L156: `!origin.current || preparing` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L157: `e.currentTarget.getBoundingClientRect()`
- L158: `Math.min(b.right, Math.max(b.left, e.clientX))`
- L158: `Math.max(b.left, e.clientX)`
- L159: `Math.min(b.bottom, Math.max(b.top, e.clientY))`
- L159: `Math.max(b.top, e.clientY)`
- L160: `setSelection({ x: Math.min(origin.current.x, x) - b.left, y: Math.min(origin.current.y, y) - b.top, width: Math.abs(x - origin.current.x), height: Math.abs(y - origin.current.y) })`
- L160: `Math.min(origin.current.x, x)`
- L160: `Math.min(origin.current.y, y)`
- L160: `Math.abs(x - origin.current.x)`
- L160: `Math.abs(y - origin.current.y)`

Returns:

- L156: `(void)`

### anonymous@162:24

Source lines 162–169; nested in `DocumentViewer`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L163: `!origin.current || preparing` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L164: `e.currentTarget.getBoundingClientRect()`
- L165: `Math.min(b.right, Math.max(b.left, e.clientX))`
- L165: `Math.max(b.left, e.clientX)`
- L165: `Math.min(b.bottom, Math.max(b.top, e.clientY))`
- L165: `Math.max(b.top, e.clientY)`
- L166: `Math.min(origin.current.x, x)`
- L166: `Math.min(origin.current.y, y)`
- L166: `Math.abs(x - origin.current.x)`
- L166: `Math.abs(y - origin.current.y)`
- L168: `finishSelection(rect)`

Returns:

- L163: `(void)`

### anonymous@170:28

Source lines 170–170; nested in `DocumentViewer`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L170: `setSelection(null)`

### anonymous@171:33

Source lines 171–171; nested in `DocumentViewer`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

### anonymous@173:328

Source lines 173–173; nested in `DocumentViewer`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L173: `setSelecting(false)`
- L173: `setSelection(null)`
- L173: `captureButton.current?.focus()`

### DownloadOnlyViewer

Source lines 194–202. Synchronous function; may return a Promise.

Inputs: `{ doc, onDownload, busy }: ViewerProps`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L195: `( <StatusCard tone="neutral" title={doc.title} body="This is a ZIP archive. Download it to see the files inside."> <button type="button" onClick={onDownload} disabled={busy} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"> {busy ? <Loader2 size={14} className="animate-spin" aria-hidden /> : <Download size={14} aria-hidden />} {busy ? "Preparing…" : "Download"} </button> </StatusCard> )`

### ScreenshotPreview

Source lines 205–227. Synchronous function; may return a Promise.

Inputs: `{ file, onCancel, onConfirm }: { file: File; onCancel: () => void; onConfirm: () => void }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L206: `useRef<HTMLImageElement>(null)`
- L207: `useRef<HTMLButtonElement>(null)`
- L208: `useEffect(() => { const url = URL.createObjectURL(file); if (ref.current) ref.current.src = url; confirmRef.current?.focus(); return () => URL.revokeObjectURL(url); }, [file])`
- L224: `(file.size / 1024).toFixed(0)`

Returns:

- L214: `<div role="dialog" aria-modal="true" aria-label="Screenshot preview" className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-white/95 p-4" onKeyDown={(e) => { if (e.key === "Escape") onCancel(); if (e.key === "Tab") { const buttons = e.currentTarget.querySelectorAll<HTMLButtonElement>("button"); const target = e.shiftKey ? buttons[0] : buttons[buttons.length - 1]; if (document.activeElement === target) { e.preventDefault(); (e.shiftKey ? buttons[buttons.length - 1] : `

### anonymous@208:13

Source lines 208–213; nested in `ScreenshotPreview`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L210: `ref.current` → `ref.current.src = url;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L209: `URL.createObjectURL(file)`
- L211: `confirmRef.current?.focus()`

Returns:

- L212: `() => URL.revokeObjectURL(url)`

### anonymous@212:12

Source lines 212–212; nested in `anonymous@208:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L212: `URL.revokeObjectURL(url)`

Returns:

- L212: `URL.revokeObjectURL(url)`

### anonymous@214:188

Source lines 214–221; nested in `ScreenshotPreview`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L215: `e.key === "Escape"` → `onCancel();`
- L216: `e.key === "Tab"` → `{ const buttons = e.currentTarget.querySelectorAll<HTMLButtonElement>("button"); const target = e.shiftKey ? buttons[0] : buttons[buttons.length - 1]; if (document.activeElement === target) { e.preventDefault(); (e.shiftKey ? buttons[buttons.length - 1] : buttons[0]).focus(); } }`
- L219: `document.activeElement === target` → `{ e.preventDefault(); (e.shiftKey ? buttons[buttons.length - 1] : buttons[0]).focus(); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L215: `onCancel()`
- L217: `e.currentTarget.querySelectorAll<HTMLButtonElement>("button")`
- L219: `e.preventDefault()`
- L219: `(e.shiftKey ? buttons[buttons.length - 1] : buttons[0]).focus()`

## src/features/e-learning/student/study-zone/components/LearningJourney.tsx

[Open source](../../../../../src/features/e-learning/student/study-zone/components/LearningJourney.tsx) · 108 lines · client component module

Dependencies: `react`, `next/link`, `./LearningMarkdown`.

### request

Source lines 8–11. Async function.

Inputs: `body?: Record<string, unknown>`, `runId?: string`, `signal?: AbortSignal`.

Direct database API call sites: **0**. Recognized external service call sites: **1**. These are syntactic counts, not runtime totals.

Branches and failures:

- L10: `!response.ok` → `throw new Error(result.error || "Could not complete this activity.");`
- L10: throws `new Error(result.error || "Could not complete this activity.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L9: `fetch(body ? endpoint : `${endpoint}?run=${encodeURIComponent(runId!)}`, { method: body ? "POST" : "GET", cache: "no-store", credentials: "same-origin", signal, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined })`
- L9: `encodeURIComponent(runId!)`
- L9: `JSON.stringify(body)`
- L10: `response.json()`

Returns:

- L10: `result.result`

### LearningJourney

Source lines 12–107. Synchronous function; may return a Promise.

Inputs: `{ courseId, documentId, weekNumber }: { courseId: string; documentId: string; weekNumber: number }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L13: `useState<View>()`
- L13: `useState(false)`
- L13: `useState(false)`
- L13: `useState("")`
- L14: `useState("")`
- L14: `useState("")`
- L14: `useState("")`
- L14: `useState(false)`
- L15: `useRef<string \| null>(null)`
- L16: `useRef(false)`
- L16: `useRef(new Set<string>())`
- L17: `useCallback((next: View) => { const attempt = next.activeQuestion?.id ?? null; if (attempt !== lastAttempt.current) { lastAttempt.current = attempt; setAnswer(""); setReasoning(""); setExplicit(false); } setView(next); }, [])`
- L35: `useEffect(() => { if (!pending) return; const controller = new AbortController(); let count = 0, timeout: ReturnType<typeof setTimeout>; const poll = async () => { try { if (runId) showView(await request<View>(undefined, runId, controller.signal)); else { const result = await request<{ status: string; run?: View }>({ action: "start", courseId, documentId, weekNumber }, undefined, controller.signal`
- L53: `useEffect(() => { if (!view) return; const candidates = view.actions.filter(a => a.status === "COMPLETED" && !a.delivered && !a.result?.shadow && !acknowledged.current.has(a.id)); if (!candidates.length) return; void (async () => { try { for (const activity of candidates) { acknowledged.current.add(activity.id); try { await request({ action: "deliver", runId: view.id, actionId: activity.id }); } c`
- L75: `view?.concepts.find(c => c.id === view.currentConceptId)`
- L80: `view.concepts.map(c => <span key={c.id} aria-current={c.id === view.currentConceptId ? "step" : undefined} className={`rounded-lg border px-3 py-2 ${c.id === view.currentConceptId ? "border-blue-500 bg-blue-50" : "border-slate-200"}`}>{c.title} · {c.mastery.replaceAll("_", " ").toLowerCase()} · {c.coverage === "EXPLAINED" ? "Studied" : "Not studied"}</span>)`
- L85: `view.actions.map(a => <article key={a.id} className="rounded-xl border border-slate-200 p-3 text-sm"> <p className="mb-2 text-xs font-semibold text-slate-500">{a.action?.replaceAll("_", " ").toLowerCase() \|\| "Choosing the next activity"}</p> {["PENDING", "PROCESSING"].includes(a.status) ? <p role="status">Preparing this activity…</p> : ["FAILED", "UNCERTAIN"].includes(a.status) ? <p className="tex`
- L100: `answer.trim()`
- L100: `view.allowedActions.includes("GIVE_HINT")`
- L100: `answer.trim()`
- L103: `view.allowedActions.includes("EXPLAIN_CONCEPT")`
- L103: `view.allowedActions.includes("SHOW_GUIDED_EXAMPLE")`
- L103: `view.allowedActions.includes("GENERATE_PRACTICE")`
- L103: `view.allowedActions.includes("RECAP")`
- L104: `question.trim()`

Returns:

- L76: `<section aria-label="Personalized learning" className="rounded-2xl border border-blue-200 bg-white p-4 shadow-sm"> <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-semibold text-slate-900">Learn this material</h2><p className="mt-1 text-sm text-slate-600">Read an explanation, try a question, and build understanding at your pace.</p></div><Link href="/e-learning/student/revisions" className="text-sm font-semibold text-blue-700 underline">Open Revisions</L`

### anonymous@17:32

Source lines 17–21; nested in `LearningJourney`. Synchronous function; may return a Promise.

Inputs: `next: View`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L19: `attempt !== lastAttempt.current` → `{ lastAttempt.current = attempt; setAnswer(""); setReasoning(""); setExplicit(false); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `setAnswer("")`
- L19: `setReasoning("")`
- L19: `setExplicit(false)`
- L20: `setView(next)`

### start

Source lines 23–26; nested in `LearningJourney`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L25: `result.run` → `showView(result.run);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L24: `request<{ status: string; run?: View }>({ action: "start", ...context })`
- L25: `setPreparing(result.status === "PREPARING")`
- L25: `showView(result.run)`

### act

Source lines 27–32; nested in `LearningJourney`. Async function.

Inputs: `work: () => Promise<void>`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L28: `locked.current` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L29: `setBusy(true)`
- L29: `setError("")`
- L30: `work()`
- L30: `setError(e instanceof Error ? e.message : "This activity could not finish.")`
- L31: `setBusy(false)`

Returns:

- L28: `(void)`

### anonymous@35:13

Source lines 35–51; nested in `LearningJourney`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L36: `!pending` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L49: `setTimeout(poll, 2000)`

Returns:

- L36: `(void)`
- L50: `() => { controller.abort(); clearTimeout(timeout); }`

### poll

Source lines 38–48; nested in `anonymous@35:13`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L40: `runId` → `showView(await request<View>(undefined, runId, controller.signal));`
- L43: `result.run` → `{ showView(result.run); setPreparing(false); }`
- L45: `!controller.signal.aborted && ++count < 48` → `timeout = setTimeout(poll, 5000);`
- L46: `!controller.signal.aborted` → `{ setError("This activity is taking longer than expected. Refresh its status before repeating it."); setPreparing(false); }`
- L47: `!controller.signal.aborted` → `{ setError(e instanceof Error ? e.message : "Could not refresh this activity."); setPreparing(false); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L40: `showView(await request<View>(undefined, runId, controller.signal))`
- L40: `request<View>(undefined, runId, controller.signal)`
- L42: `request<{ status: string; run?: View }>({ action: "start", courseId, documentId, weekNumber }, undefined, controller.signal)`
- L43: `showView(result.run)`
- L43: `setPreparing(false)`
- L45: `setTimeout(poll, 5000)`
- L46: `setError("This activity is taking longer than expected. Refresh its status before repeating it.")`
- L46: `setPreparing(false)`
- L47: `setError(e instanceof Error ? e.message : "Could not refresh this activity.")`
- L47: `setPreparing(false)`

### anonymous@50:12

Source lines 50–50; nested in `anonymous@35:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L50: `controller.abort()`
- L50: `clearTimeout(timeout)`

### anonymous@53:13

Source lines 53–67; nested in `LearningJourney`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L54: `!view` → `return;`
- L56: `!candidates.length` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L55: `view.actions.filter(a => a.status === "COMPLETED" && !a.delivered && !a.result?.shadow && !acknowledged.current.has(a.id))`
- L57: `(async () => { try { for (const activity of candidates) { acknowledged.current.add(activity.id); try { await request({ action: "deliver", runId: view.id, actionId: activity.id }); } catch (e) { acknowledged.current.delete(activity.id); throw e; } } showView(await request<View>(undefined, view.id)); } catch { setError("Your activity is visible, but its receipt was not saved. Refresh the status befo`

Returns:

- L54: `(void)`
- L56: `(void)`

### anonymous@55:44

Source lines 55–55; nested in `anonymous@53:13`. Synchronous function; may return a Promise.

Inputs: `a`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L55: `acknowledged.current.has(a.id)`

Returns:

- L55: `a.status === "COMPLETED" && !a.delivered && !a.result?.shadow && !acknowledged.current.has(a.id)`

### anonymous@57:11

Source lines 57–66; nested in `anonymous@53:13`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L62: throws `e`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L60: `acknowledged.current.add(activity.id)`
- L61: `request({ action: "deliver", runId: view.id, actionId: activity.id })`
- L62: `acknowledged.current.delete(activity.id)`
- L64: `showView(await request<View>(undefined, view.id))`
- L64: `request<View>(undefined, view.id)`
- L65: `setError("Your activity is visible, but its receipt was not saved. Refresh the status before continuing.")`

### command

Source lines 69–74; nested in `LearningJourney`. Async function.

Inputs: `name: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L70: `!view` → `return;`
- L73: `name === "question"` → `setQuestion("");`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L71: `request({ action: "command", runId: view.id, command: name, requestId: crypto.randomUUID(), ...(name === "answer" \|\| name === "hint" ? { answer, reasoning, explicit } : {}), ...(name === "question" ? { question } : {}) })`
- L71: `crypto.randomUUID()`
- L72: `showView(await request<View>(undefined, view.id))`
- L72: `request<View>(undefined, view.id)`
- L73: `setQuestion("")`

Returns:

- L70: `(void)`

### anonymous@75:39

Source lines 75–75; nested in `LearningJourney`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L75: `c.id === view.currentConceptId`

### anonymous@79:65

Source lines 79–79; nested in `LearningJourney`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L79: `act(start)`

Returns:

- L79: `void act(start)`

### anonymous@80:77

Source lines 80–80; nested in `LearningJourney`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L80: `c.mastery.replaceAll("_", " ").toLowerCase()`
- L80: `c.mastery.replaceAll("_", " ")`

Returns:

- L80: `<span key={c.id} aria-current={c.id === view.currentConceptId ? "step" : undefined} className={`rounded-lg border px-3 py-2 ${c.id === view.currentConceptId ? "border-blue-500 bg-blue-50" : "border-slate-200"}`}>{c.title} · {c.mastery.replaceAll("_", " ").toLowerCase()} · {c.coverage === "EXPLAINED" ? "Studied" : "Not studied"}</span>`

### anonymous@85:27

Source lines 85–94; nested in `LearningJourney`. Synchronous function; may return a Promise.

Inputs: `a`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L86: `a.action?.replaceAll("_", " ").toLowerCase()`
- L86: `a.action?.replaceAll("_", " ")`
- L87: `["PENDING", "PROCESSING"].includes(a.status)`
- L87: `["FAILED", "UNCERTAIN"].includes(a.status)`
- L91: `a.result.sources.map(s => s.title).join(", ")`
- L91: `a.result.sources.map(s => s.title)`

Returns:

- L85: `<article key={a.id} className="rounded-xl border border-slate-200 p-3 text-sm"> <p className="mb-2 text-xs font-semibold text-slate-500">{a.action?.replaceAll("_", " ").toLowerCase() \|\| "Choosing the next activity"}</p> {["PENDING", "PROCESSING"].includes(a.status) ? <p role="status">Preparing this activity…</p> : ["FAILED", "UNCERTAIN"].includes(a.status) ? <p className="text-amber-800">{a.status === "UNCERTAIN" ? "The service did not confirm this activity. Review its status before requesting i`

### anonymous@91:126

Source lines 91–91; nested in `anonymous@85:27`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L91: `s.title`

### anonymous@96:101

Source lines 96–96; nested in `LearningJourney`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L96: `e.preventDefault()`
- L96: `act(() => command("answer"))`

### anonymous@96:137

Source lines 96–96; nested in `anonymous@96:101`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L96: `command("answer")`

Returns:

- L96: `command("answer")`

### anonymous@98:108

Source lines 98–98; nested in `LearningJourney`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L98: `setAnswer(e.target.value)`

Returns:

- L98: `setAnswer(e.target.value)`

### anonymous@99:122

Source lines 99–99; nested in `LearningJourney`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L99: `setReasoning(e.target.value)`

Returns:

- L99: `setReasoning(e.target.value)`

### anonymous@100:316

Source lines 100–100; nested in `LearningJourney`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L100: `act(() => command("hint"))`

Returns:

- L100: `void act(() => command("hint"))`

### anonymous@100:331

Source lines 100–100; nested in `anonymous@100:316`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L100: `command("hint")`

Returns:

- L100: `command("hint")`

### anonymous@101:127

Source lines 101–101; nested in `LearningJourney`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L101: `setExplicit(e.target.checked)`

Returns:

- L101: `setExplicit(e.target.checked)`

### anonymous@103:179

Source lines 103–103; nested in `LearningJourney`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L103: `act(() => command("explain"))`

Returns:

- L103: `void act(() => command("explain"))`

### anonymous@103:194

Source lines 103–103; nested in `anonymous@103:179`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L103: `command("explain")`

Returns:

- L103: `command("explain")`

### anonymous@103:474

Source lines 103–103; nested in `LearningJourney`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L103: `act(() => command("guided"))`

Returns:

- L103: `void act(() => command("guided"))`

### anonymous@103:489

Source lines 103–103; nested in `anonymous@103:474`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L103: `command("guided")`

Returns:

- L103: `command("guided")`

### anonymous@103:773

Source lines 103–103; nested in `LearningJourney`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L103: `act(() => command("practice"))`

Returns:

- L103: `void act(() => command("practice"))`

### anonymous@103:788

Source lines 103–103; nested in `anonymous@103:773`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L103: `command("practice")`

Returns:

- L103: `command("practice")`

### anonymous@103:1060

Source lines 103–103; nested in `LearningJourney`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L103: `act(() => command("recap"))`

Returns:

- L103: `void act(() => command("recap"))`

### anonymous@103:1075

Source lines 103–103; nested in `anonymous@103:1060`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L103: `command("recap")`

Returns:

- L103: `command("recap")`

### anonymous@103:1319

Source lines 103–103; nested in `LearningJourney`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L103: `act(() => command("next"))`

Returns:

- L103: `void act(() => command("next"))`

### anonymous@103:1334

Source lines 103–103; nested in `anonymous@103:1319`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L103: `command("next")`

Returns:

- L103: `command("next")`

### anonymous@103:1514

Source lines 103–103; nested in `LearningJourney`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L103: `act(async () => showView(await request<View>(undefined, view.id)))`

Returns:

- L103: `void act(async () => showView(await request<View>(undefined, view.id)))`

### anonymous@103:1529

Source lines 103–103; nested in `anonymous@103:1514`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L103: `showView(await request<View>(undefined, view.id))`
- L103: `request<View>(undefined, view.id)`

Returns:

- L103: `showView(await request<View>(undefined, view.id))`

### anonymous@104:83

Source lines 104–104; nested in `LearningJourney`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L104: `e.preventDefault()`
- L104: `act(() => command("question"))`

### anonymous@104:119

Source lines 104–104; nested in `anonymous@104:83`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L104: `command("question")`

Returns:

- L104: `command("question")`

### anonymous@104:288

Source lines 104–104; nested in `LearningJourney`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L104: `setQuestion(e.target.value)`

Returns:

- L104: `setQuestion(e.target.value)`

## src/features/e-learning/shared/stuwart/components/LearningMarkdown.tsx

[Open source](../../../../../src/features/e-learning/shared/stuwart/components/LearningMarkdown.tsx) · 49 lines · client component module

Dependencies: `react-markdown`, `remark-gfm`, `remark-math`, `rehype-katex`, `@/lib/stewart/learning-sources`, `./learning-markdown`.

### LearningMarkdown

Source lines 24–48. Synchronous function; may return a Promise.

Inputs: `{ text, citations, sourcesId }: { text: string } & LearningMarkdownOptions`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L25: `<div className={typography} data-learning-markdown> <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath, [remarkLearningPresentation, { citations, sourcesId }]]} rehypePlugins={[[rehypeKatex, { trust: false, throwOnError: false, maxExpand: 1000, maxSize: 10 }]]} skipHtml urlTransform={(url) => url.startsWith("#") ? url : safeLearningUrl(url) ?? ""} components={{ a: ({ href, children }) => href ? <a href={href} {...(href.startsWith("#") ? { onClick: () => { const details = document.getElementByI`

### anonymous@30:21

Source lines 30–30; nested in `LearningMarkdown`. Synchronous function; may return a Promise.

Inputs: `url`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L30: `url.startsWith("#")`
- L30: `safeLearningUrl(url)`

Returns:

- L30: `url.startsWith("#") ? url : safeLearningUrl(url) ?? ""`

### a

Source lines 32–37; nested in `LearningMarkdown`. Synchronous function; may return a Promise.

Inputs: `{ href, children }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L32: `href.startsWith("#")`

Returns:

- L32: `href ? <a href={href} {...(href.startsWith("#") ? { onClick: () => { const details = document.getElementById(href.slice(1)); if (details instanceof HTMLDetailsElement) details.open = true; }, } : { target: "_blank", rel: "noopener noreferrer" })}>{children}</a> : <span>{children}</span>`

### onClick

Source lines 33–36; nested in `a`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L35: `details instanceof HTMLDetailsElement` → `details.open = true;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L34: `document.getElementById(href.slice(1))`
- L34: `href.slice(1)`

### table

Source lines 38–38; nested in `LearningMarkdown`. Synchronous function; may return a Promise.

Inputs: `{ children }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L38: `<div role="region" aria-label="Scrollable table" tabIndex={0} className="my-4 max-w-full overflow-x-auto rounded-sm focus-visible:outline-2 focus-visible:outline-blue-600"><table className="w-full border-collapse text-left text-sm">{children}</table></div>`

### th

Source lines 39–39; nested in `LearningMarkdown`. Synchronous function; may return a Promise.

Inputs: `{ children, style }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L39: `<th style={style} className="min-w-28 border-b-2 border-slate-300 px-3 py-2 font-semibold">{children}</th>`

### td

Source lines 40–40; nested in `LearningMarkdown`. Synchronous function; may return a Promise.

Inputs: `{ children, style }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L40: `<td style={style} className="min-w-28 border-b border-slate-200 px-3 py-2 align-top">{children}</td>`

### pre

Source lines 41–41; nested in `LearningMarkdown`. Synchronous function; may return a Promise.

Inputs: `{ children }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L41: `<pre tabIndex={0} className="my-4 max-w-full overflow-x-auto rounded-lg bg-slate-950 p-4 text-xs leading-6 text-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600">{children}</pre>`

### code

Source lines 42–42; nested in `LearningMarkdown`. Synchronous function; may return a Promise.

Inputs: `{ className, children }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L42: `<code className={`${className ?? ""} rounded bg-slate-100 px-1 py-0.5 font-mono text-[0.875em] text-slate-900 [pre_&]:bg-transparent [pre_&]:p-0 [pre_&]:text-inherit`}>{children}</code>`

### img

Source lines 44–44; nested in `LearningMarkdown`. Synchronous function; may return a Promise.

Inputs: `{ alt }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L44: `<span className="text-sm text-slate-500">{alt}</span>`

## src/features/e-learning/shared/stuwart/components/LearningSources.tsx

[Open source](../../../../../src/features/e-learning/shared/stuwart/components/LearningSources.tsx) · 23 lines · client component module

Dependencies: `./AttachmentPreview`, `@/lib/stewart/learning-sources`, `@/services/e-learning/ai-ingest/client`.

### LearningSources

Source lines 7–22. Synchronous function; may return a Promise.

Inputs: `{ sources = [], id, attachmentFiles }: { sources?: ExplanationSource[]; id: string; attachmentFiles?: ReadonlyMap<string, File> }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L9: `!references.length && !generatedExamples` → `return null;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L8: `groupLearningSources(sources)`
- L12: `references.map((source, index) => <li key={source.key} className="flex min-w-0 items-start gap-2"> <span className="shrink-0">[{index + 1}]</span> {source.attachmentId && attachmentFiles?.get(source.attachmentId) && /\.(png\|jpe?g\|webp)$/i.test(attachmentFiles.get(source.attachmentId)!.name) && <FilePreview file={attachmentFiles.get(source.attachmentId)!} />} <div className="min-w-0 break-words"> {`

Returns:

- L9: `null`
- L10: `<details id={id} className="mt-5 max-w-full border-t border-slate-100 pt-3 text-xs text-slate-500"> <summary className="w-fit cursor-pointer rounded py-1 font-medium hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-blue-600">View learning sources</summary> {!!references.length && <ol aria-label="Learning sources" className="mt-3 space-y-2 pl-1">{references.map((source, index) => <li key={source.key} className="flex min-w-0 items-start gap-2"> <span className="shrink-0">[{index `

### anonymous@12:111

Source lines 12–19; nested in `LearningSources`. Synchronous function; may return a Promise.

Inputs: `source`, `index`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L14: `attachmentFiles?.get(source.attachmentId)`
- L14: `/\.(png\|jpe?g\|webp)$/i.test(attachmentFiles.get(source.attachmentId)!.name)`
- L14: `attachmentFiles.get(source.attachmentId)`
- L14: `attachmentFiles.get(source.attachmentId)`

Returns:

- L12: `<li key={source.key} className="flex min-w-0 items-start gap-2"> <span className="shrink-0">[{index + 1}]</span> {source.attachmentId && attachmentFiles?.get(source.attachmentId) && /\.(png\|jpe?g\|webp)$/i.test(attachmentFiles.get(source.attachmentId)!.name) && <FilePreview file={attachmentFiles.get(source.attachmentId)!} />} <div className="min-w-0 break-words"> {source.url ? <a href={source.url} target="_blank" rel="noopener noreferrer" className="text-slate-700 underline underline-offset-2">{s`

## src/features/e-learning/shared/stuwart/components/LectureBoard.tsx

[Open source](../../../../../src/features/e-learning/shared/stuwart/components/LectureBoard.tsx) · 57 lines · client component module

Dependencies: `react`, `./lecture-content`, `./LearningMarkdown`, `./LearningSources`, `@/lib/stewart/learning-sources`, `@/services/e-learning/ai-ingest/client`.

### MessageText

Source lines 11–11. Synchronous function; may return a Promise.

Inputs: `{ text }: { text: string }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L11: `<LearningMarkdown text={text} />`

### mathNode

Source lines 12–16. Synchronous function; may return a Promise.

Inputs: `node: MathNode`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L13: `typeof node === "string"` → `return createElement("mtext", null, node);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L13: `createElement("mtext", null, node)`
- L15: `createElement(tag, null, ...node.children.map(mathNode))`
- L15: `node.children.map(mathNode)`

Returns:

- L13: `createElement("mtext", null, node)`
- L15: `createElement(tag, null, ...node.children.map(mathNode))`

### Block

Source lines 17–24. Synchronous function; may return a Promise.

Inputs: `{ block }: { block: LessonBlock }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L18: `block.kind === "equation"` → `return <div className="overflow-x-auto py-3 font-serif text-lg" aria-label={block.text}>{block.math ? createElement("math", { display: "block", "aria-label": block.text }, mathNode(block.math)) : <span className="whitespace-pre-wrap">{block.text}</span>}</div>;`
- L19: `block.kind === "table"` → `return <div className="overflow-x-auto"><table className="w-full border-collapse text-left text-xs"><caption className="pb-2 text-left font-semibold">{block.title}</caption><thead><tr>{block.columns.map((c, i) => <th key={i} scope="col" className="border-b-2 p-2">{c}</th>)}</tr></thead><tbody>{block.rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j} className="min-w-28 border-b p-2`
- L20: `block.kind === "image"` → `return <figure> {/* eslint-disable-next-line @next/next/no-img-element -- supplied remote illustration with no optimization contract */} <img src={block.url} alt={block.alt} loading="lazy" referrerPolicy="no-referrer" className="max-h-96 max-w-full object-contain" /><figcaption className="mt-1 text-xs text-gray-600">{block.caption}</figcaption></figure>;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L18: `createElement("math", { display: "block", "aria-label": block.text }, mathNode(block.math))`
- L18: `mathNode(block.math)`
- L19: `block.columns.map((c, i) => <th key={i} scope="col" className="border-b-2 p-2">{c}</th>)`
- L19: `block.rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j} className="min-w-28 border-b p-2 align-top">{cell}</td>)}</tr>)`

Returns:

- L18: `<div className="overflow-x-auto py-3 font-serif text-lg" aria-label={block.text}>{block.math ? createElement("math", { display: "block", "aria-label": block.text }, mathNode(block.math)) : <span className="whitespace-pre-wrap">{block.text}</span>}</div>`
- L19: `<div className="overflow-x-auto"><table className="w-full border-collapse text-left text-xs"><caption className="pb-2 text-left font-semibold">{block.title}</caption><thead><tr>{block.columns.map((c, i) => <th key={i} scope="col" className="border-b-2 p-2">{c}</th>)}</tr></thead><tbody>{block.rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j} className="min-w-28 border-b p-2 align-top">{cell}</td>)}</tr>)}</tbody></table></div>`
- L20: `<figure> {/* eslint-disable-next-line @next/next/no-img-element -- supplied remote illustration with no optimization contract */} <img src={block.url} alt={block.alt} loading="lazy" referrerPolicy="no-referrer" className="max-h-96 max-w-full object-contain" /><figcaption className="mt-1 text-xs text-gray-600">{block.caption}</figcaption></figure>`
- L23: `<div className={block.kind === "text" ? "" : "border-l-2 border-blue-300 bg-blue-50/50 py-2 pl-3 pr-2"}>{block.title && <h5 className="mb-1 font-semibold">{block.title}</h5>}{block.kind !== "text" && !block.title && <p className="mb-1 text-xs font-semibold capitalize text-blue-900">{block.kind}</p>}<MessageText text={block.text} /></div>`

### anonymous@19:234

Source lines 19–19; nested in `Block`. Synchronous function; may return a Promise.

Inputs: `c`, `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L19: `<th key={i} scope="col" className="border-b-2 p-2">{c}</th>`

### anonymous@19:341

Source lines 19–19; nested in `Block`. Synchronous function; may return a Promise.

Inputs: `row`, `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `row.map((cell, j) => <td key={j} className="min-w-28 border-b p-2 align-top">{cell}</td>)`

Returns:

- L19: `<tr key={i}>{row.map((cell, j) => <td key={j} className="min-w-28 border-b p-2 align-top">{cell}</td>)}</tr>`

### anonymous@19:374

Source lines 19–19; nested in `anonymous@19:341`. Synchronous function; may return a Promise.

Inputs: `cell`, `j`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L19: `<td key={j} className="min-w-28 border-b p-2 align-top">{cell}</td>`

### Check

Source lines 25–30. Synchronous function; may return a Promise.

Inputs: `{ question, onAnswer, disabled }: { question: KnowledgeCheck; onAnswer?: (text: string) => void; disabled?: boolean }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L26: `useState("")`
- L27: `useId()`
- L29: `options?.map((option, i) => <label key={i} className="flex items-start gap-2"><input type="radio" name={id} checked={answer === option} onChange={() => setAnswer(option)} className="mt-1" />{option}</label>)`
- L29: `answer.trim()`

Returns:

- L29: `<fieldset className="space-y-2 border-t border-gray-200 pt-3"><legend className="pt-3 font-medium">{question.question}</legend>{question.kind === "short_answer" ? <textarea aria-label="Your answer" value={answer} onChange={e => setAnswer(e.target.value)} className="w-full rounded-lg border bg-white p-2" /> : options?.map((option, i) => <label key={i} className="flex items-start gap-2"><input type="radio" name={id} checked={answer === option} onChange={() => setAnswer(option)} className="mt-1" />`

### anonymous@29:233

Source lines 29–29; nested in `Check`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L29: `setAnswer(e.target.value)`

Returns:

- L29: `setAnswer(e.target.value)`

### anonymous@29:333

Source lines 29–29; nested in `Check`. Synchronous function; may return a Promise.

Inputs: `option`, `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L29: `<label key={i} className="flex items-start gap-2"><input type="radio" name={id} checked={answer === option} onChange={() => setAnswer(option)} className="mt-1" />{option}</label>`

### anonymous@29:466

Source lines 29–29; nested in `anonymous@29:333`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L29: `setAnswer(option)`

Returns:

- L29: `setAnswer(option)`

### anonymous@29:610

Source lines 29–29; nested in `Check`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L29: `onAnswer(`Knowledge check: ${question.question}\nMy answer: ${answer}`)`

Returns:

- L29: `onAnswer(`Knowledge check: ${question.question}\nMy answer: ${answer}`)`

### Points

Source lines 31–33. Synchronous function; may return a Promise.

Inputs: `{ title, items }: { title: string; items?: string[] }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L32: `items.map((item, i) => <li key={i}><MessageText text={item} /></li>)`

Returns:

- L32: `items?.length ? <section><h4 className="mb-2 font-semibold text-gray-900">{title}</h4><ul className="list-disc space-y-1 pl-5">{items.map((item, i) => <li key={i}><MessageText text={item} /></li>)}</ul></section> : null`

### anonymous@32:148

Source lines 32–32; nested in `Points`. Synchronous function; may return a Promise.

Inputs: `item`, `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L32: `<li key={i}><MessageText text={item} /></li>`

### LectureBoard

Source lines 34–46. Synchronous function; may return a Promise.

Inputs: `{ content, onAnswer, disabled }: { content: EducationalContent; onAnswer?: (text: string) => void; disabled?: boolean }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L36: `[content.course, content.topic].filter(Boolean).join(" · ")`
- L36: `[content.course, content.topic].filter(Boolean)`
- L41: `content.sections?.map((section, i) => <section key={i} className="space-y-3">{section.heading && <h4 className="text-base font-semibold">{section.heading}</h4>}{section.blocks.map((block, j) => <Block key={j} block={block} />)}</section>)`
- L42: `content.examples?.map((example, i) => <section key={i} className="space-y-3 border-t border-gray-200 pt-4"><h4 className="font-semibold">{example.title \|\| `Worked example ${i + 1}`}</h4>{([['Problem', example.problem], ['Given', example.given], ['Required', example.required], ['Principle', example.principle]] as const).map(([label, text]) => text && <div key={label}><h5 className="text-xs font-sem`
- L44: `content.questions.map((question, i) => <Check key={`${question.id}-${i}`} question={question} onAnswer={onAnswer} disabled={disabled} />)`

Returns:

- L35: `<article aria-label={content.title \|\| "Lecture notes"} className="max-w-prose space-y-5 text-sm leading-relaxed"> {(content.title \|\| content.description \|\| content.course \|\| content.topic) && <header className="border-b border-gray-200 pb-3">{(content.course \|\| content.topic) && <p className="text-xs font-medium text-blue-800">{[content.course, content.topic].filter(Boolean).join(" · ")}</p>}{content.title && <h3 className="mt-1 text-lg font-bold tracking-tight">{content.title}</h3>}{content.des`

### anonymous@41:28

Source lines 41–41; nested in `LectureBoard`. Synchronous function; may return a Promise.

Inputs: `section`, `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L41: `section.blocks.map((block, j) => <Block key={j} block={block} />)`

Returns:

- L41: `<section key={i} className="space-y-3">{section.heading && <h4 className="text-base font-semibold">{section.heading}</h4>}{section.blocks.map((block, j) => <Block key={j} block={block} />)}</section>`

### anonymous@41:186

Source lines 41–41; nested in `anonymous@41:28`. Synchronous function; may return a Promise.

Inputs: `block`, `j`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L41: `<Block key={j} block={block} />`

### anonymous@42:28

Source lines 42–42; nested in `LectureBoard`. Synchronous function; may return a Promise.

Inputs: `example`, `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L42: `([['Problem', example.problem], ['Given', example.given], ['Required', example.required], ['Principle', example.principle]] as const).map(([label, text]) => text && <div key={label}><h5 className="text-xs font-semibold text-gray-600">{label}</h5><MessageText text={text} /></div>)`
- L42: `example.steps.map((step, j) => <li key={j}><MessageText text={step} /></li>)`

Returns:

- L42: `<section key={i} className="space-y-3 border-t border-gray-200 pt-4"><h4 className="font-semibold">{example.title \|\| `Worked example ${i + 1}`}</h4>{([['Problem', example.problem], ['Given', example.given], ['Required', example.required], ['Principle', example.principle]] as const).map(([label, text]) => text && <div key={label}><h5 className="text-xs font-semibold text-gray-600">{label}</h5><MessageText text={text} /></div>)}{example.steps && <ol className="list-decimal space-y-2 pl-5">{example`

### anonymous@42:331

Source lines 42–42; nested in `anonymous@42:28`. Synchronous function; may return a Promise.

Inputs: `[label, text]`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L42: `text && <div key={label}><h5 className="text-xs font-semibold text-gray-600">{label}</h5><MessageText text={text} /></div>`

### anonymous@42:555

Source lines 42–42; nested in `anonymous@42:28`. Synchronous function; may return a Promise.

Inputs: `step`, `j`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L42: `<li key={j}><MessageText text={step} /></li>`

### anonymous@44:142

Source lines 44–44; nested in `LectureBoard`. Synchronous function; may return a Promise.

Inputs: `question`, `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L44: `<Check key={`${question.id}-${i}`} question={question} onAnswer={onAnswer} disabled={disabled} />`

### StewartResponse

Source lines 47–56. Synchronous function; may return a Promise.

Inputs: `{ text, sources, attachmentFiles, educational, onAnswer, disabled }: { text: string; sources?: ExplanationSource[]; attachmentFiles?: ReadonlyMap<string, File>; educational?: unknown; onAnswer?: (text: string) => void; disabled?: boolean }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L48: `readEducationalContent(educational)`
- L49: `useId().replace(/:/g, "")`
- L49: `useId()`
- L50: `groupLearningSources(sources)`
- L51: `learningCitations(references)`

Returns:

- L52: `<article aria-label="Stuart explanation" className="mx-auto w-full min-w-0 max-w-prose py-2"> {content && content.type !== "general_response" && content.type !== "quick_answer" ? <LectureBoard content={content} onAnswer={onAnswer} disabled={disabled} /> : <LearningMarkdown text={content?.type === "quick_answer" ? content.text \|\| text : text} citations={citations} sourcesId={sourcesId} />} <LearningSources sources={sources} id={sourcesId} attachmentFiles={attachmentFiles} /> </article>`

## src/features/e-learning/student/study-zone/components/RevisionPracticePanel.tsx

[Open source](../../../../../src/features/e-learning/student/study-zone/components/RevisionPracticePanel.tsx) · 72 lines · client component module

Dependencies: `react`, `next/link`, `./stewart`.

### RevisionPracticePanel

Source lines 10–71. Synchronous function; may return a Promise.

Inputs: `{ context }: { context: StewartContext }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L11: `useState(false)`
- L11: `useState<Concept[]>([])`
- L11: `useState("")`
- L12: `useState<Attempt>()`
- L12: `useState("")`
- L12: `useState("")`
- L13: `useState<Evaluation>()`
- L13: `useState("")`
- L13: `useState("")`
- L14: `useState<Card[]>([])`
- L14: `useState<Record<string, { correctAnswer: string \| boolean; explanation: string }>>({})`
- L15: `useState(false)`
- L15: `useState("")`
- L16: `useRef(true)`
- L16: `useRef(false)`
- L16: `useRef("")`
- L16: `useRef(new Map<string, string>())`
- L17: `useRef(new Set<AbortController>())`
- L18: `useEffect(() => { alive.current = true; const active = controllers.current; return () => { alive.current = false; for (const c of active) c.abort(); }; }, [])`
- L31: `useEffect(() => { if (!eventId \|\| !open) return; const controller = new AbortController(); const poll = async () => { try { const response = await fetch(`${endpoint}?event=${encodeURIComponent(eventId)}`, { credentials: "same-origin", cache: "no-store", signal: controller.signal }); const body = await response.json(); if (!response.ok) return; if (alive.current) setStatus(body.result.generation?.s`
- L50: `concepts.map(c => <option key={c.id} value={c.id}>{c.title}</option>)`
- L53: `attempt.question.options?.map((option, i) => <p key={i}>{option}</p>)`
- L56: `answer.trim()`
- L64: `cards.map(card => <article key={card.id} className="mt-2 rounded border bg-white p-2"><p className="font-medium">{card.question.stem}</p>{card.question.options?.map(option => <p key={option.key}>{option.key}. {option.text}</p>)} {!revealed[card.id] ? <button type="button" disabled={busy} className="mt-2 underline" onClick={() => void act(async () => { const result = await request<{ correctAnswer: `

Returns:

- L45: `<details className="shrink-0 border-b border-gray-200 bg-slate-50 px-3 py-2 text-xs" onToggle={e => setOpen(e.currentTarget.open)}> <summary className="cursor-pointer py-1 font-semibold text-slate-800">Practice &amp; spaced revision</summary> {open && <div className="mt-2 max-h-[45vh] space-y-3 overflow-y-auto pb-2"> {context.documentId ? <> <button type="button" disabled={busy} onClick={() => void act(async () => { const result = await request<{ status: string; concepts: Concept[] }>({ action: `

### anonymous@18:13

Source lines 18–18; nested in `RevisionPracticePanel`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L18: `() => { alive.current = false; for (const c of active) c.abort(); }`

### anonymous@18:86

Source lines 18–18; nested in `anonymous@18:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L18: `c.abort()`

### request

Source lines 19–25; nested in `RevisionPracticePanel`. Async function.

Inputs: `input?: Record<string, unknown>`, `query = ""`.

Direct database API call sites: **0**. Recognized external service call sites: **1**. These are syntactic counts, not runtime totals.

Branches and failures:

- L23: `!response.ok` → `throw new Error(body.error || "The learning request could not be completed.");`
- L23: throws `new Error(body.error || "The learning request could not be completed.")`
- L23: `!alive.current` → `throw new Error("Study context changed.");`
- L23: throws `new Error("Study context changed.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L20: `controllers.current.add(controller)`
- L20: `setTimeout(() => controller.abort(), 80000)`
- L22: `fetch(endpoint + query, { method: input ? "POST" : "GET", headers: { "Content-Type": "application/json" }, credentials: "same-origin", cache: "no-store", signal: controller.signal, ...(input ? { body: JSON.stringify({ ...context, ...input }) } : {}) })`
- L22: `JSON.stringify({ ...context, ...input })`
- L23: `response.json()`
- L24: `clearTimeout(timer)`
- L24: `controllers.current.delete(controller)`

Returns:

- L23: `body.result`

### anonymous@20:109

Source lines 20–20; nested in `request`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L20: `controller.abort()`

Returns:

- L20: `controller.abort()`

### act

Source lines 26–30; nested in `RevisionPracticePanel`. Async function.

Inputs: `work: () => Promise<void>`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L27: `pending.current` → `return;`
- L28: `alive.current` → `setError(e instanceof Error && e.name !== "AbortError" ? e.message : "The connection ended before this request was confirmed. Refresh before retrying.");`
- L29: `alive.current` → `setBusy(false);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L27: `setBusy(true)`
- L27: `setError("")`
- L28: `work()`
- L28: `setError(e instanceof Error && e.name !== "AbortError" ? e.message : "The connection ended before this request was confirmed. Refresh before retrying.")`
- L29: `setBusy(false)`

Returns:

- L27: `(void)`

### anonymous@31:13

Source lines 31–43; nested in `RevisionPracticePanel`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L32: `!eventId || !open` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L41: `poll()`
- L41: `setInterval(() => void poll(), 10000)`

Returns:

- L32: `(void)`
- L42: `() => { controller.abort(); clearInterval(timer); }`

### poll

Source lines 34–40; nested in `anonymous@31:13`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **1**. These are syntactic counts, not runtime totals.

Branches and failures:

- L37: `!response.ok` → `return;`
- L38: `alive.current` → `setStatus(body.result.generation?.status === "COMPLETED" ? "Your revision questions are ready. Refresh your due cards." : body.result.generation?.status === "NEEDS_REVIEW" || body.result.generation?.status === "FAILED" ? "Your revision generation needs review. Your passed teaching event has been preserved." : "Revision questions are queued for background generation.");`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L36: `fetch(`${endpoint}?event=${encodeURIComponent(eventId)}`, { credentials: "same-origin", cache: "no-store", signal: controller.signal })`
- L36: `encodeURIComponent(eventId)`
- L37: `response.json()`
- L38: `setStatus(body.result.generation?.status === "COMPLETED" ? "Your revision questions are ready. Refresh your due cards." : body.result.generation?.status === "NEEDS_REVIEW" \|\| body.result.generation?.status === "FAILED" ? "Your revision generation needs review. Your passed teaching event has been preserved." : "Revision questions are queued for background generation.")`

Returns:

- L37: `(void)`

### anonymous@41:44

Source lines 41–41; nested in `anonymous@31:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L41: `poll()`

Returns:

- L41: `void poll()`

### anonymous@42:12

Source lines 42–42; nested in `anonymous@31:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L42: `controller.abort()`
- L42: `clearInterval(timer)`

### loadCards

Source lines 44–44; nested in `RevisionPracticePanel`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L44: `setCards(await request<Card[]>())`
- L44: `request<Card[]>()`

### anonymous@45:105

Source lines 45–45; nested in `RevisionPracticePanel`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L45: `setOpen(e.currentTarget.open)`

Returns:

- L45: `setOpen(e.currentTarget.open)`

### anonymous@49:56

Source lines 49–49; nested in `RevisionPracticePanel`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L49: `act(async () => { const result = await request<{ status: string; concepts: Concept[] }>({ action: "prepare_concepts" }); setConcepts(result.concepts); setConcept(result.concepts[0]?.id \|\| ""); setStatus(result.concepts.length ? "Select a concept for independent practice." : `Concept preparation: ${result.status.toLowerCase()}. Refresh after background processing.`); })`

Returns:

- L49: `void act(async () => { const result = await request<{ status: string; concepts: Concept[] }>({ action: "prepare_concepts" }); setConcepts(result.concepts); setConcept(result.concepts[0]?.id \|\| ""); setStatus(result.concepts.length ? "Select a concept for independent practice." : `Concept preparation: ${result.status.toLowerCase()}. Refresh after background processing.`); })`

### anonymous@49:71

Source lines 49–49; nested in `anonymous@49:56`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L49: `request<{ status: string; concepts: Concept[] }>({ action: "prepare_concepts" })`
- L49: `setConcepts(result.concepts)`
- L49: `setConcept(result.concepts[0]?.id \|\| "")`
- L49: `setStatus(result.concepts.length ? "Select a concept for independent practice." : `Concept preparation: ${result.status.toLowerCase()}. Refresh after background processing.`)`
- L49: `result.status.toLowerCase()`

### anonymous@50:158

Source lines 50–50; nested in `RevisionPracticePanel`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L50: `setConcept(e.target.value)`
- L50: `setAttempt(undefined)`
- L50: `setFeedback(undefined)`

### anonymous@50:324

Source lines 50–50; nested in `RevisionPracticePanel`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L50: `<option key={c.id} value={c.id}>{c.title}</option>`

### anonymous@50:516

Source lines 50–50; nested in `RevisionPracticePanel`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L50: `act(async () => { if (!attemptKey.current) attemptKey.current = crypto.randomUUID(); const value = await request<Attempt>({ action: "practice", conceptId: concept, requestId: attemptKey.current }); setAttempt(value); setFeedback(undefined); setAnswer(""); setReasoning(""); })`

Returns:

- L50: `void act(async () => { if (!attemptKey.current) attemptKey.current = crypto.randomUUID(); const value = await request<Attempt>({ action: "practice", conceptId: concept, requestId: attemptKey.current }); setAttempt(value); setFeedback(undefined); setAnswer(""); setReasoning(""); })`

### anonymous@50:531

Source lines 50–50; nested in `anonymous@50:516`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L50: `!attemptKey.current` → `attemptKey.current = crypto.randomUUID();`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L50: `crypto.randomUUID()`
- L50: `request<Attempt>({ action: "practice", conceptId: concept, requestId: attemptKey.current })`
- L50: `setAttempt(value)`
- L50: `setFeedback(undefined)`
- L50: `setAnswer("")`
- L50: `setReasoning("")`

### anonymous@51:59

Source lines 51–51; nested in `RevisionPracticePanel`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L51: `e.preventDefault()`
- L51: `act(async () => { const result = await request<{ evaluation: Evaluation; passed: boolean; teachingEventId?: string }>({ action: "evaluate", attemptId: attempt.attemptId, answer, reasoning }); setFeedback(result.evaluation); setEventId(result.teachingEventId \|\| ""); setStatus(result.passed ? "Teaching stage passed. Revision generation has been queued." : "Keep practising. Review the feedback before`

### anonymous@51:95

Source lines 51–51; nested in `anonymous@51:59`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L51: `request<{ evaluation: Evaluation; passed: boolean; teachingEventId?: string }>({ action: "evaluate", attemptId: attempt.attemptId, answer, reasoning })`
- L51: `setFeedback(result.evaluation)`
- L51: `setEventId(result.teachingEventId \|\| "")`
- L51: `setStatus(result.passed ? "Teaching stage passed. Revision generation has been queued." : "Keep practising. Review the feedback before starting another attempt.")`

### anonymous@53:42

Source lines 53–53; nested in `RevisionPracticePanel`. Synchronous function; may return a Promise.

Inputs: `option`, `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L53: `<p key={i}>{option}</p>`

### anonymous@54:142

Source lines 54–54; nested in `RevisionPracticePanel`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L54: `setAnswer(e.target.value)`

Returns:

- L54: `setAnswer(e.target.value)`

### anonymous@55:156

Source lines 55–55; nested in `RevisionPracticePanel`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L55: `setReasoning(e.target.value)`

Returns:

- L55: `setReasoning(e.target.value)`

### anonymous@57:100

Source lines 57–57; nested in `RevisionPracticePanel`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L57: `setAttempt(undefined)`
- L57: `setFeedback(undefined)`

### anonymous@63:147

Source lines 63–63; nested in `RevisionPracticePanel`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L63: `act(loadCards)`

Returns:

- L63: `void act(loadCards)`

### anonymous@64:20

Source lines 64–66; nested in `RevisionPracticePanel`. Synchronous function; may return a Promise.

Inputs: `card`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L64: `card.question.options?.map(option => <p key={option.key}>{option.key}. {option.text}</p>)`
- L65: `String(revealed[card.id].correctAnswer)`
- L65: `["Again", "Hard", "Good", "Easy"].map((label, index) => <button key={label} type="button" disabled={busy} className="rounded border px-2 py-1" onClick={() => void act(async () => { const key = `${card.id}:${card.version}:${index + 1}`; if (!reviewKeys.current.has(key)) reviewKeys.current.set(key, crypto.randomUUID()); await request({ action: "review", cardId: card.id, rating: index + 1, version: c`

Returns:

- L64: `<article key={card.id} className="mt-2 rounded border bg-white p-2"><p className="font-medium">{card.question.stem}</p>{card.question.options?.map(option => <p key={option.key}>{option.key}. {option.text}</p>)} {!revealed[card.id] ? <button type="button" disabled={busy} className="mt-2 underline" onClick={() => void act(async () => { const result = await request<{ correctAnswer: string \| boolean; explanation: string }>({ action: "reveal", cardId: card.id }); setRevealed(all => ({ ...all, [card.i`

### anonymous@64:175

Source lines 64–64; nested in `anonymous@64:20`. Synchronous function; may return a Promise.

Inputs: `option`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L64: `<p key={option.key}>{option.key}. {option.text}</p>`

### anonymous@65:107

Source lines 65–65; nested in `anonymous@64:20`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L65: `act(async () => { const result = await request<{ correctAnswer: string \| boolean; explanation: string }>({ action: "reveal", cardId: card.id }); setRevealed(all => ({ ...all, [card.id]: result })); })`

Returns:

- L65: `void act(async () => { const result = await request<{ correctAnswer: string \| boolean; explanation: string }>({ action: "reveal", cardId: card.id }); setRevealed(all => ({ ...all, [card.id]: result })); })`

### anonymous@65:122

Source lines 65–65; nested in `anonymous@65:107`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L65: `request<{ correctAnswer: string \| boolean; explanation: string }>({ action: "reveal", cardId: card.id })`
- L65: `setRevealed(all => ({ ...all, [card.id]: result }))`

### anonymous@65:275

Source lines 65–65; nested in `anonymous@65:122`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L65: `({ ...all, [card.id]: result })`

### anonymous@65:589

Source lines 65–65; nested in `anonymous@64:20`. Synchronous function; may return a Promise.

Inputs: `label`, `index`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L65: `<button key={label} type="button" disabled={busy} className="rounded border px-2 py-1" onClick={() => void act(async () => { const key = `${card.id}:${card.version}:${index + 1}`; if (!reviewKeys.current.has(key)) reviewKeys.current.set(key, crypto.randomUUID()); await request({ action: "review", cardId: card.id, rating: index + 1, version: card.version, requestId: reviewKeys.current.get(key) }); await loadCards(); })}>{label}</button>`

### anonymous@65:703

Source lines 65–65; nested in `anonymous@65:589`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L65: `act(async () => { const key = `${card.id}:${card.version}:${index + 1}`; if (!reviewKeys.current.has(key)) reviewKeys.current.set(key, crypto.randomUUID()); await request({ action: "review", cardId: card.id, rating: index + 1, version: card.version, requestId: reviewKeys.current.get(key) }); await loadCards(); })`

Returns:

- L65: `void act(async () => { const key = `${card.id}:${card.version}:${index + 1}`; if (!reviewKeys.current.has(key)) reviewKeys.current.set(key, crypto.randomUUID()); await request({ action: "review", cardId: card.id, rating: index + 1, version: card.version, requestId: reviewKeys.current.get(key) }); await loadCards(); })`

### anonymous@65:718

Source lines 65–65; nested in `anonymous@65:703`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L65: `!reviewKeys.current.has(key)` → `reviewKeys.current.set(key, crypto.randomUUID());`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L65: `reviewKeys.current.has(key)`
- L65: `reviewKeys.current.set(key, crypto.randomUUID())`
- L65: `crypto.randomUUID()`
- L65: `request({ action: "review", cardId: card.id, rating: index + 1, version: card.version, requestId: reviewKeys.current.get(key) })`
- L65: `reviewKeys.current.get(key)`
- L65: `loadCards()`

## src/features/e-learning/student/study-zone/components/StudyWorkspace.tsx

[Open source](../../../../../src/features/e-learning/student/study-zone/components/StudyWorkspace.tsx) · 207 lines · client component module

Dependencies: `@/lib/stewart/config`, `react`, `next/navigation`, `lucide-react`, `@/services/e-learning/student/study-zone`, `./WeekTabs`, `./DocumentViewer`, `./viewers/ViewerStates`, `./StuwartPanel`, `./LearningJourney`, `./BackToStudyZone`, `./study-selection`, `./study-workspace.module.css`.

### StudyWorkspace

Source lines 37–206. Synchronous function; may return a Promise.

Inputs: `{ course, weeks, learningEnabled = false }: { course: StudyCourse; weeks: StudyWeek[]; learningEnabled?: boolean }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L38: `useState(false)`
- L39: `useState("notes")`
- L40: `useState(50)`
- L41: `useRef<HTMLDivElement>(null)`
- L42: `useRef<HTMLDivElement>(null)`
- L43: `useRef<HTMLButtonElement>(null)`
- L44: `useRef(false)`
- L45: `useEffect(() => { if (!studyMode) return; const previousFocus = document.activeElement as HTMLElement \| null; const overflow = document.body.style.overflow; document.body.style.overflow = "hidden"; // Make the surrounding application inaccessible while this viewport workspace is open. const siblings: { element: HTMLElement; inert: boolean }[] = []; let node: HTMLElement \| null = rootRef.current; w`
- L71: `useState<Record<string, File[]>>({})`
- L72: `useState<Record<string, string>>({})`
- L73: `useState(0)`
- L74: `useState(0)`
- L75: `useRouter()`
- L76: `useTransition()`
- L77: `useState(() => initialWeek(weeks))`
- L78: `useState<ChosenDocuments>({})`
- L80: `resolveSelection(weeks, activeWeek, chosenDoc)`
- L83: `documentOptionLabels(week.documents)`
- L87: `weeks.find((w) => w.weekNumber > week.weekNumber && w.documents.length > 0)`
- L87: `weeks.find((w) => w.documents.length > 0)`
- L88: `weeks.filter((w) => w.documents.length > 0)`
- L105: `["notes", "stewart"].map(panel => <button key={panel} type="button" aria-pressed={mobilePanel === panel} onClick={() => setMobilePanel(panel)} className={`rounded-lg border px-4 py-2 text-sm font-semibold capitalize ${mobilePanel === panel ? "border-blue-600 bg-blue-600 text-white" : "border-gray-300 bg-white text-gray-800"}`}>{panel === "stewart" ? "Stuart" : "Notes"}</button>)`
- L110: `weekTabId(week.weekNumber)`
- L124: `week.documents.map((d) => ( <option key={d.id} value={d.id}> {optionLabels.get(d.id)} </option> ))`
- L181: `Math.round(notesWidth)`

Returns:

- L90: `( <div ref={rootRef} role={studyMode ? "dialog" : undefined} aria-modal={studyMode \|\| undefined} aria-label={studyMode ? "Study Mode" : undefined} data-panel={mobilePanel} className={studyMode ? `${styles.study} @container` : "isolate @container space-y-3"}> {learningEnabled && doc && !studyMode && <LearningJourney key={threadKey} courseId={course.id} documentId={doc.id} weekNumber={week.weekNumber} />} <div className={`${styles.workspaceHeading} flex min-h-12 shrink-0 items-center gap-3 py-1`}>`

### anonymous@45:13

Source lines 45–70; nested in `StudyWorkspace`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L46: `!studyMode` → `return;`
- L54: `sibling !== node && sibling instanceof HTMLElement` → `{ siblings.push({ element: sibling, inert: sibling.inert }); sibling.inert = true; }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L55: `siblings.push({ element: sibling, inert: sibling.inert })`
- L59: `leaveRef.current?.focus()`
- L68: `document.addEventListener("keydown", keydown)`

Returns:

- L46: `(void)`
- L69: `() => { document.body.style.overflow = overflow; siblings.forEach(({ element, inert }) => { element.inert = inert; }); document.removeEventListener("keydown", keydown); previousFocus?.focus(); }`

### keydown

Source lines 60–67; nested in `anonymous@45:13`. Synchronous function; may return a Promise.

Inputs: `event: KeyboardEvent`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L61: `event.key === "Escape" && !event.defaultPrevented` → `{ setStudyMode(false); return; }`
- L62: `event.key !== "Tab"` → `return;`
- L65: `event.shiftKey && document.activeElement === first` → `{ event.preventDefault(); last?.focus(); }`
- L66: `!event.shiftKey && document.activeElement === last` → `{ event.preventDefault(); first?.focus(); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L61: `setStudyMode(false)`
- L63: `Array.from(rootRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], input:not(:disabled), textarea:not(:disabled), select:not(:disabled), [tabindex="0"]') ?? []).filter(el => el.getClientRects().length > 0)`
- L63: `Array.from(rootRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], input:not(:disabled), textarea:not(:disabled), select:not(:disabled), [tabindex="0"]') ?? [])`
- L63: `rootRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], input:not(:disabled), textarea:not(:disabled), select:not(:disabled), [tabindex="0"]')`
- L64: `controls.at(-1)`
- L65: `event.preventDefault()`
- L65: `last?.focus()`
- L66: `event.preventDefault()`
- L66: `first?.focus()`

Returns:

- L61: `(void)`
- L62: `(void)`

### anonymous@63:216

Source lines 63–63; nested in `keydown`. Synchronous function; may return a Promise.

Inputs: `el`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L63: `el.getClientRects()`

Returns:

- L63: `el.getClientRects().length > 0`

### anonymous@69:12

Source lines 69–69; nested in `anonymous@45:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L69: `siblings.forEach(({ element, inert }) => { element.inert = inert; })`
- L69: `document.removeEventListener("keydown", keydown)`
- L69: `previousFocus?.focus()`

### anonymous@69:78

Source lines 69–69; nested in `anonymous@69:12`. Synchronous function; may return a Promise.

Inputs: `{ element, inert }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

### anonymous@77:48

Source lines 77–77; nested in `StudyWorkspace`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L77: `initialWeek(weeks)`

Returns:

- L77: `initialWeek(weeks)`

### refreshDocuments

Source lines 86–86; nested in `StudyWorkspace`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L86: `startRefresh(() => router.refresh())`

Returns:

- L86: `startRefresh(() => router.refresh())`

### anonymous@86:47

Source lines 86–86; nested in `refreshDocuments`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L86: `router.refresh()`

Returns:

- L86: `router.refresh()`

### anonymous@87:39

Source lines 87–87; nested in `StudyWorkspace`. Synchronous function; may return a Promise.

Inputs: `w`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L87: `w.weekNumber > week.weekNumber && w.documents.length > 0`

### anonymous@87:118

Source lines 87–87; nested in `StudyWorkspace`. Synchronous function; may return a Promise.

Inputs: `w`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L87: `w.documents.length > 0`

### anonymous@88:42

Source lines 88–88; nested in `StudyWorkspace`. Synchronous function; may return a Promise.

Inputs: `w`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L88: `w.documents.length > 0`

### anonymous@103:68

Source lines 103–103; nested in `StudyWorkspace`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L103: `setStudyMode(false)`

Returns:

- L103: `setStudyMode(false)`

### anonymous@103:264

Source lines 103–103; nested in `StudyWorkspace`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L103: `setStudyMode(true)`

Returns:

- L103: `setStudyMode(true)`

### anonymous@105:108

Source lines 105–105; nested in `StudyWorkspace`. Synchronous function; may return a Promise.

Inputs: `panel`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L105: `<button key={panel} type="button" aria-pressed={mobilePanel === panel} onClick={() => setMobilePanel(panel)} className={`rounded-lg border px-4 py-2 text-sm font-semibold capitalize ${mobilePanel === panel ? "border-blue-600 bg-blue-600 text-white" : "border-gray-300 bg-white text-gray-800"}`}>{panel === "stewart" ? "Stuart" : "Notes"}</button>`

### anonymous@105:197

Source lines 105–105; nested in `anonymous@105:108`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L105: `setMobilePanel(panel)`

Returns:

- L105: `setMobilePanel(panel)`

### anonymous@121:31

Source lines 121–121; nested in `StudyWorkspace`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L121: `setChosenDoc((c) => ({ ...c, [week.weekNumber]: e.target.value }))`

Returns:

- L121: `setChosenDoc((c) => ({ ...c, [week.weekNumber]: e.target.value }))`

### anonymous@121:51

Source lines 121–121; nested in `anonymous@121:31`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L121: `({ ...c, [week.weekNumber]: e.target.value })`

### anonymous@124:41

Source lines 124–128; nested in `StudyWorkspace`. Synchronous function; may return a Promise.

Inputs: `d`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L126: `optionLabels.get(d.id)`

Returns:

- L124: `( <option key={d.id} value={d.id}> {optionLabels.get(d.id)} </option> )`

### anonymous@155:46

Source lines 155–155; nested in `StudyWorkspace`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L155: `setStudyMode(true)`

Returns:

- L155: `setStudyMode(true)`

### anonymous@155:160

Source lines 155–155; nested in `StudyWorkspace`. Synchronous function; may return a Promise.

Inputs: `file`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L155: `(pendingFiles[composerKey]?.length ?? 0) + referenceCount >= STEWART_MAX_ATTACHMENTS` → `throw new Error(`Use at most ${STEWART_MAX_ATTACHMENTS} attachments.`);`
- L155: throws `new Error(`Use at most ${STEWART_MAX_ATTACHMENTS} attachments.`)`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L155: `setPendingFiles((all) => ({ ...all, [composerKey]: [...(all[composerKey] ?? []), file] }))`

### anonymous@155:350

Source lines 155–155; nested in `anonymous@155:160`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L155: `({ ...all, [composerKey]: [...(all[composerKey] ?? []), file] })`

### anonymous@169:32

Source lines 169–169; nested in `StudyWorkspace`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L169: `setActiveWeek(nextWithMaterial.weekNumber)`

Returns:

- L169: `setActiveWeek(nextWithMaterial.weekNumber)`

### anonymous@182:22

Source lines 182–182; nested in `StudyWorkspace`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L182: `["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)` → `{ e.preventDefault(); setNotesWidth(n => e.key === "Home" ? 30 : e.key === "End" ? 70 : Math.max(30, Math.min(70, n + (e.key === "ArrowLeft" ? -2 : 2)))); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L182: `["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)`
- L182: `e.preventDefault()`
- L182: `setNotesWidth(n => e.key === "Home" ? 30 : e.key === "End" ? 70 : Math.max(30, Math.min(70, n + (e.key === "ArrowLeft" ? -2 : 2))))`

### anonymous@182:129

Source lines 182–182; nested in `anonymous@182:22`. Synchronous function; may return a Promise.

Inputs: `n`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L182: `Math.max(30, Math.min(70, n + (e.key === "ArrowLeft" ? -2 : 2)))`
- L182: `Math.min(70, n + (e.key === "ArrowLeft" ? -2 : 2))`

Returns:

- L182: `e.key === "Home" ? 30 : e.key === "End" ? 70 : Math.max(30, Math.min(70, n + (e.key === "ArrowLeft" ? -2 : 2)))`

### anonymous@183:26

Source lines 183–183; nested in `StudyWorkspace`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L183: `e.button !== 0` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L183: `e.currentTarget.setPointerCapture(e.pointerId)`

Returns:

- L183: `(void)`

### anonymous@184:26

Source lines 184–184; nested in `StudyWorkspace`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L184: `!dragging.current` → `return;`
- L184: `!box` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L184: `layoutRef.current?.getBoundingClientRect()`
- L184: `Math.max(30, 320 / box.width * 100)`
- L184: `setNotesWidth(Math.max(min, Math.min(100 - min, (e.clientX - box.left) / box.width * 100)))`
- L184: `Math.max(min, Math.min(100 - min, (e.clientX - box.left) / box.width * 100))`
- L184: `Math.min(100 - min, (e.clientX - box.left) / box.width * 100)`

Returns:

- L184: `(void)`
- L184: `(void)`

### anonymous@185:24

Source lines 185–185; nested in `StudyWorkspace`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

### anonymous@185:78

Source lines 185–185; nested in `StudyWorkspace`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

### anonymous@185:137

Source lines 185–185; nested in `StudyWorkspace`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

### anonymous@188:32

Source lines 188–188; nested in `StudyWorkspace`. Synchronous function; may return a Promise.

Inputs: `thread`, `key`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L188: `setComposerKeys((all) => ({ ...all, [thread]: key }))`

Returns:

- L188: `setComposerKeys((all) => ({ ...all, [thread]: key }))`

### anonymous@188:65

Source lines 188–188; nested in `anonymous@188:32`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L188: `({ ...all, [thread]: key })`

### anonymous@189:40

Source lines 189–194; nested in `StudyWorkspace`. Synchronous function; may return a Promise.

Inputs: `weekNumber`, `documentId`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L192: `documentId` → `setChosenDoc((all) => ({ ...all, [target.weekNumber]: documentId }));`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L190: `weeks.find((item) => item.weekNumber === weekNumber)`
- L191: `target.documents.find((item) => item.id === documentId)`
- L192: `setActiveWeek(target.weekNumber)`
- L192: `setChosenDoc((all) => ({ ...all, [target.weekNumber]: documentId }))`

Returns:

- L193: ``w${target.weekNumber}-${selected?.id ?? "none"}``

### anonymous@190:39

Source lines 190–190; nested in `anonymous@189:40`. Synchronous function; may return a Promise.

Inputs: `item`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L190: `item.weekNumber === weekNumber`

### anonymous@191:52

Source lines 191–191; nested in `anonymous@189:40`. Synchronous function; may return a Promise.

Inputs: `item`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L191: `item.id === documentId`

### anonymous@192:76

Source lines 192–192; nested in `anonymous@189:40`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L192: `({ ...all, [target.weekNumber]: documentId })`

### anonymous@196:26

Source lines 196–196; nested in `StudyWorkspace`. Synchronous function; may return a Promise.

Inputs: `files`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L196: `setPendingFiles((all) => ({ ...all, [composerKey]: typeof files === "function" ? files(all[composerKey] ?? []) : files }))`

Returns:

- L196: `setPendingFiles((all) => ({ ...all, [composerKey]: typeof files === "function" ? files(all[composerKey] ?? []) : files }))`

### anonymous@196:53

Source lines 196–196; nested in `anonymous@196:26`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L196: `files(all[composerKey] ?? [])`

Returns:

- L196: `({ ...all, [composerKey]: typeof files === "function" ? files(all[composerKey] ?? []) : files })`

### anonymous@197:21

Source lines 197–197; nested in `StudyWorkspace`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L197: `setCaptureRequest((n) => n + 1)`

Returns:

- L197: `setCaptureRequest((n) => n + 1)`

### anonymous@197:45

Source lines 197–197; nested in `anonymous@197:21`. Synchronous function; may return a Promise.

Inputs: `n`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L197: `n + 1`

## src/features/e-learning/student/study-zone/components/StuwartPanel.tsx

[Open source](../../../../../src/features/e-learning/student/study-zone/components/StuwartPanel.tsx) · 465 lines · client component module

Dependencies: `@/hooks/sequential-poll`, `./RevisionPracticePanel`, `./LectureBoard`, `./AttachmentPreview`, `react`, `@/components/scroll/useFollowLatest`, `@/components/scroll/JumpToLatest`, `@/components/voice/useSpeechToText`, `@/components/voice/VoiceInputControls`, `lucide-react`, `@/lib/stewart/config`, `./stewart`.

### StuwartPanel

Source lines 16–464. Synchronous function; may return a Promise.

Inputs: `{ context, threadKey, studyingLabel, className = "", files, onFilesChange, onRetake, onReferenceCountChange, onComposerKeyChange, onConversationContextChange }: { onReferenceCountChange?: (count: number) => void; onComposerKeyChange?: (thread: string, key: string) => void; onConversationContextChange?: (week: number, documentId: string | null) => string | void; files: File[]; onFilesChange: (files: File[] | ((current: File[]) => File[])) => void; onRetake: () => void; context: StewartContext; threadKey: string; studyingLabel: string; className?: string; }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L23: `useState<Record<string, string>>({})`
- L25: `useState<ChatConversation[]>([])`
- L26: `useState<Record<string, ChatConversation>>({})`
- L27: `useRef<Record<string, ChatConversation>>({})`
- L29: `useState(() => Date.now())`
- L30: `useEffect(() => { const timer = window.setInterval(() => setNow(Date.now()), 60000); return () => window.clearInterval(timer); }, [])`
- L31: `useState(true)`
- L32: `useState<string \| null>(null)`
- L33: `useState<string \| null>(null)`
- L34: `useState<string \| null>(null)`
- L35: `useState<Record<string, string \| null>>({})`
- L36: `useState<ChatConversation \| null>(null)`
- L37: `useState(false)`
- L38: `useRef(0)`
- L39: `useState<Record<string, boolean>>({})`
- L41: `useState<Record<string, StewartMessage[]>>({})`
- L42: `useState(new Set<string>())`
- L43: `pendingKeys.has(key)`
- L44: `useState<Record<string, string>>({})`
- L47: `useState(new Set<string>())`
- L48: `uploadingKeys.has(key)`
- L49: `useSpeechToText({ value: draft, onChange: setDraft, contextKey: JSON.stringify([context.courseId, context.weekNumber, context.documentId ?? null, threadKey, key]), disabled: !!pendingKey \|\| uploading \|\| !!loadingConversation, maxChars: STEWART_MAX_MESSAGE_CHARS })`
- L49: `JSON.stringify([context.courseId, context.weekNumber, context.documentId ?? null, threadKey, key])`
- L50: `useState<Record<string, StewartAttachment[]>>({})`
- L51: `useRef<StewartAttachment[]>([])`
- L52: `useState(new Map<string, File>())`
- L53: `useRef(new Map<string, File>())`
- L54: `useState(new Map<File, { status: "uploading" \| "uploaded" \| "failed"; error?: string }>())`
- L55: `useRef(new Map<File, StewartAttachment>())`
- L56: `useRef(new Set<string>())`
- L57: `useRef(new Map<string, { question: string; requestId: string; clientKey: string; grounded: boolean }>())`
- L58: `useState<string \| null>(null)`
- L59: `useFollowLatest<HTMLOListElement>(key)`
- L62: `useFollowLatest<HTMLTextAreaElement>(JSON.stringify([key, speech.active]))`
- L62: `JSON.stringify([key, speech.active])`
- L63: `useRef<{ key: string; height: number; top: number } \| null>(null)`
- L64: `useRef({ key, threadKey, loadingConversation })`
- L65: `useEffect(() => { currentView.current = { key, threadKey, loadingConversation }; }, [key, threadKey, loadingConversation])`
- L66: `useRef<HTMLInputElement>(null)`
- L67: `useRef(new Map<string, AbortController>())`
- L68: `useRef(true)`
- L69: `useEffect(() => { const controllers = uploadRefs.current; const stored = storedRef.current; mounted.current = true; return () => { mounted.current = false; controllers.forEach((controller) => controller.abort()); // Persistent files remain reusable after refresh until removal, conversation deletion or six-hour expiry. stored.filter((a) => !a.context.conversationId).forEach(discardAttachment); }; }`
- L75: `startThread(context, key)`
- L77: `useEffect(() => { onReferenceCountChange?.(referenceCount); }, [onReferenceCountChange, referenceCount])`
- L81: `useEffect(() => { const log = logRef.current; if (!log) return; const previous = scrollBeforePage.current; if (previous?.key === key) { pauseLog(); log.scrollTop = previous.top + log.scrollHeight - previous.height; scrollBeforePage.current = null; } }, [messages.length, key, logRef, pauseLog])`
- L106: `useEffect(() => { let cancelled = false; listChats(context.courseId).then((page) => { if (!cancelled) { setConversations(page.conversations); setHistoryCursor(page.nextCursor); setHistoryError(null); } }).catch((error) => { if (!cancelled) setHistoryError(error.message); }).finally(() => { if (!cancelled) setHistoryLoading(false); }); return () => { cancelled = true; }; }, [context.courseId])`
- L183: `messages.some((m) => m.status === "PENDING")`
- L184: `useEffect(() => { if (!activeConversation \|\| !hasPendingMessage \|\| pendingKeys.has(key)) return; let cancelled = false; const stop = sequentialPoll(async () => { const page = await readChat(activeConversation.id); if (cancelled) return; setThreads((all) => ({ ...all, [key]: page.messages.map(storedMessage) })); remember(key, page.conversation); }, 2500); return () => { cancelled = true; stop(); };`
- L326: `conversations.map((conversation) => <li key={conversation.id} className={`flex min-w-0 items-center gap-1 rounded-lg ${activeConversation?.id === conversation.id ? "bg-blue-50" : "hover:bg-gray-50"}`}> <button type="button" onClick={() => selectConversation(conversation)} aria-current={activeConversation?.id === conversation.id ? "page" : undefined} className="min-w-0 flex-1 px-2 py-2 text-left te`
- L339: `messages.map((m) => ( <li key={m.id} className={`flex ${m.role === "student" ? "justify-end" : "justify-start"}`}> <div className={m.role === "student" ? "min-w-0 max-w-[95%] break-words rounded-xl bg-blue-600 px-3.5 py-2.5 text-sm text-white" : "w-full min-w-0 break-words text-sm text-slate-800"}> <span className="sr-only">{m.role === "student" ? "You" : "Stuart"}: </span> {m.role === "stewart" &`
- L371: `files.map((file, index) => ( <div key={`${file.name}-${index}`} className="flex items-center gap-2"> <FilePreview file={file} /> <span className="min-w-0 flex-1 break-words"><strong>{file.name}</strong><span className="block">{file.name.startsWith("Screenshot-") ? "Screenshot" : file.name.split(".").pop()?.toUpperCase()} · {(file.size / 1024).toFixed(0)} KB</span><span role="status" className="blo`
- L382: `submitted[key].map((a) => <div key={a.attachment_id} className="flex items-center gap-2"><span className="min-w-0 flex-1 break-words">{a.filename}{(a.requires_reattach \|\| Date.parse(a.expires_at) <= now) ? " — expired; reattach or remove" : ""}</span><button type="button" aria-label={`Remove ${a.filename} from conversation`} disabled={!!pendingKey \|\| uploading \|\| !!loadingConversation} onClick={()`
- L446: `draft.trim()`
- L456: `draft.length.toLocaleString("en")`
- L456: `STEWART_MAX_MESSAGE_CHARS.toLocaleString("en")`

Returns:

- L299: `( <section aria-label="Stuart, AI study assistant" className={`flex min-h-0 min-w-0 flex-col rounded-2xl border border-gray-200 bg-white ${className}`}> <header className="border-b border-gray-100 px-4 py-3"> <div className="flex items-center gap-3"> <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white" aria-hidden> <Sparkles size={18} /> </span> <div className="min-w-0 flex-1"> <h2 className="text-base font-bold text-gray-900">Stuart</h2> <p cla`

### anonymous@29:34

Source lines 29–29; nested in `StuwartPanel`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L29: `Date.now()`

Returns:

- L29: `Date.now()`

### anonymous@30:13

Source lines 30–30; nested in `StuwartPanel`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L30: `window.setInterval(() => setNow(Date.now()), 60000)`

Returns:

- L30: `() => window.clearInterval(timer)`

### anonymous@30:54

Source lines 30–30; nested in `anonymous@30:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L30: `setNow(Date.now())`
- L30: `Date.now()`

Returns:

- L30: `setNow(Date.now())`

### anonymous@30:95

Source lines 30–30; nested in `anonymous@30:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L30: `window.clearInterval(timer)`

Returns:

- L30: `window.clearInterval(timer)`

### setDraft

Source lines 46–46; nested in `StuwartPanel`. Synchronous function; may return a Promise.

Inputs: `value: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L46: `setDrafts((all) => ({ ...all, [key]: value }))`

Returns:

- L46: `setDrafts((all) => ({ ...all, [key]: value }))`

### anonymous@46:49

Source lines 46–46; nested in `setDraft`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L46: `({ ...all, [key]: value })`

### anonymous@65:13

Source lines 65–65; nested in `StuwartPanel`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

### anonymous@69:13

Source lines 69–74; nested in `StuwartPanel`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L69: `() => { mounted.current = false; controllers.forEach((controller) => controller.abort()); // Persistent files remain reusable after refresh until removal, conversation deletion or six-hour expiry. stored.filter((a) => !a.context.conversationId).forEach(discardAttachment); }`

### anonymous@69:126

Source lines 69–74; nested in `anonymous@69:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L71: `controllers.forEach((controller) => controller.abort())`
- L73: `stored.filter((a) => !a.context.conversationId).forEach(discardAttachment)`
- L73: `stored.filter((a) => !a.context.conversationId)`

### anonymous@71:25

Source lines 71–71; nested in `anonymous@69:126`. Synchronous function; may return a Promise.

Inputs: `controller`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L71: `controller.abort()`

Returns:

- L71: `controller.abort()`

### anonymous@73:19

Source lines 73–73; nested in `anonymous@69:126`. Synchronous function; may return a Promise.

Inputs: `a`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L73: `!a.context.conversationId`

### anonymous@77:13

Source lines 77–77; nested in `StuwartPanel`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L77: `onReferenceCountChange?.(referenceCount)`

### anonymous@81:13

Source lines 81–89; nested in `StuwartPanel`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L82: `!log` → `return;`
- L84: `previous?.key === key` → `{ pauseLog(); log.scrollTop = previous.top + log.scrollHeight - previous.height; scrollBeforePage.current = null; }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L85: `pauseLog()`

Returns:

- L82: `(void)`

### remember

Source lines 91–95; nested in `StuwartPanel`. Synchronous function; may return a Promise.

Inputs: `view: string`, `conversation: ChatConversation`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L93: `setConversationByKey((all) => ({ ...all, [view]: conversation }))`
- L94: `setConversations((all) => [conversation, ...all.filter((c) => c.id !== conversation.id)].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)))`

### anonymous@93:26

Source lines 93–93; nested in `remember`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L93: `({ ...all, [view]: conversation })`

### anonymous@94:22

Source lines 94–94; nested in `remember`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L94: `[conversation, ...all.filter((c) => c.id !== conversation.id)].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))`
- L94: `all.filter((c) => c.id !== conversation.id)`

Returns:

- L94: `[conversation, ...all.filter((c) => c.id !== conversation.id)].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))`

### anonymous@94:60

Source lines 94–94; nested in `anonymous@94:22`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L94: `c.id !== conversation.id`

### anonymous@94:99

Source lines 94–94; nested in `anonymous@94:22`. Synchronous function; may return a Promise.

Inputs: `a`, `b`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L94: `b.updatedAt.localeCompare(a.updatedAt)`

Returns:

- L94: `b.updatedAt.localeCompare(a.updatedAt)`

### refreshHistory

Source lines 96–105; nested in `StuwartPanel`. Async function.

Inputs: `before?: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L99: `before` → `{ const more = await listChats(context.courseId, before); setConversations((all) => [...all, ...more.conversations.filter((c) => !all.some((existing) => existing.id === c.id))]); setHistoryCursor(more.nextCursor); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L97: `setHistoryLoading(true)`
- L97: `setHistoryError(null)`
- L100: `listChats(context.courseId, before)`
- L101: `setConversations((all) => [...all, ...more.conversations.filter((c) => !all.some((existing) => existing.id === c.id))])`
- L101: `setHistoryCursor(more.nextCursor)`
- L102: `listChats(context.courseId)`
- L102: `setConversations(page.conversations)`
- L102: `setHistoryCursor(page.nextCursor)`
- L103: `setHistoryError(error instanceof Error ? error.message : "Couldn't load conversations.")`
- L104: `setHistoryLoading(false)`

### anonymous@101:26

Source lines 101–101; nested in `refreshHistory`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L101: `more.conversations.filter((c) => !all.some((existing) => existing.id === c.id))`

Returns:

- L101: `[...all, ...more.conversations.filter((c) => !all.some((existing) => existing.id === c.id))]`

### anonymous@101:73

Source lines 101–101; nested in `anonymous@101:26`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L101: `all.some((existing) => existing.id === c.id)`

Returns:

- L101: `!all.some((existing) => existing.id === c.id)`

### anonymous@101:90

Source lines 101–101; nested in `anonymous@101:73`. Synchronous function; may return a Promise.

Inputs: `existing`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L101: `existing.id === c.id`

### anonymous@106:13

Source lines 106–110; nested in `StuwartPanel`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L108: `listChats(context.courseId).then((page) => { if (!cancelled) { setConversations(page.conversations); setHistoryCursor(page.nextCursor); setHistoryError(null); } }).catch((error) => { if (!cancelled) setHistoryError(error.message); }).finally(() => { if (!cancelled) setHistoryLoading(false); })`
- L108: `listChats(context.courseId).then((page) => { if (!cancelled) { setConversations(page.conversations); setHistoryCursor(page.nextCursor); setHistoryError(null); } }).catch((error) => { if (!cancelled) setHistoryError(error.message); })`
- L108: `listChats(context.courseId).then((page) => { if (!cancelled) { setConversations(page.conversations); setHistoryCursor(page.nextCursor); setHistoryError(null); } })`
- L108: `listChats(context.courseId)`

Returns:

- L109: `() => { cancelled = true; }`

### anonymous@108:38

Source lines 108–108; nested in `anonymous@106:13`. Synchronous function; may return a Promise.

Inputs: `page`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L108: `!cancelled` → `{ setConversations(page.conversations); setHistoryCursor(page.nextCursor); setHistoryError(null); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L108: `setConversations(page.conversations)`
- L108: `setHistoryCursor(page.nextCursor)`
- L108: `setHistoryError(null)`

### anonymous@108:175

Source lines 108–108; nested in `anonymous@106:13`. Synchronous function; may return a Promise.

Inputs: `error`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L108: `!cancelled` → `setHistoryError(error.message);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L108: `setHistoryError(error.message)`

### anonymous@108:247

Source lines 108–108; nested in `anonymous@106:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L108: `!cancelled` → `setHistoryLoading(false);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L108: `setHistoryLoading(false)`

### anonymous@109:12

Source lines 109–109; nested in `anonymous@106:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

### selectConversation

Source lines 112–133; nested in `StuwartPanel`. Async function.

Inputs: `conversation: ChatConversation`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L117: `version !== selectionVersion.current` → `return;`
- L131: `version === selectionVersion.current` → `setHistoryError(error instanceof Error ? error.message : "Couldn't load this conversation.");`
- L132: `version === selectionVersion.current` → `setLoadingConversation(null);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L114: `setLoadingConversation(conversation.id)`
- L114: `setHistoryError(null)`
- L116: `readChat(conversation.id)`
- L119: `onConversationContextChange?.(response.conversation.weekNumber, response.conversation.documentId)`
- L121: `Object.keys(conversationRef.current).find((k) => conversationRef.current[k].id === conversation.id)`
- L121: `Object.keys(conversationRef.current)`
- L122: `remember(view, response.conversation)`
- L123: `setThreads((all) => ({ ...all, [view]: response.messages.map(storedMessage) }))`
- L124: `setMessageCursors((all) => ({ ...all, [view]: response.nextCursor }))`
- L126: `setSubmitted((all) => ({ ...all, [view]: response.attachments.map((a) => ({ ...a, context: ctx })) }))`
- L127: `response.messages.filter((m) => m.role === "USER").at(-1)`
- L127: `response.messages.filter((m) => m.role === "USER")`
- L128: `setGrounding((all) => ({ ...all, [view]: lastUser?.metadata?.grounded === true }))`
- L129: `setSelections((all) => ({ ...all, [thread]: view }))`
- L129: `onComposerKeyChange?.(thread, view)`
- L130: `setAttachError(null)`
- L131: `setHistoryError(error instanceof Error ? error.message : "Couldn't load this conversation.")`
- L132: `setLoadingConversation(null)`

Returns:

- L117: `(void)`

### anonymous@121:62

Source lines 121–121; nested in `selectConversation`. Synchronous function; may return a Promise.

Inputs: `k`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L121: `conversationRef.current[k].id === conversation.id`

### anonymous@123:18

Source lines 123–123; nested in `selectConversation`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L123: `response.messages.map(storedMessage)`

Returns:

- L123: `({ ...all, [view]: response.messages.map(storedMessage) })`

### anonymous@124:25

Source lines 124–124; nested in `selectConversation`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L124: `({ ...all, [view]: response.nextCursor })`

### anonymous@126:20

Source lines 126–126; nested in `selectConversation`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L126: `response.attachments.map((a) => ({ ...a, context: ctx }))`

Returns:

- L126: `({ ...all, [view]: response.attachments.map((a) => ({ ...a, context: ctx })) })`

### anonymous@126:73

Source lines 126–126; nested in `anonymous@126:20`. Synchronous function; may return a Promise.

Inputs: `a`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L126: `({ ...a, context: ctx })`

### anonymous@127:49

Source lines 127–127; nested in `selectConversation`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L127: `m.role === "USER"`

### anonymous@128:20

Source lines 128–128; nested in `selectConversation`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L128: `({ ...all, [view]: lastUser?.metadata?.grounded === true })`

### anonymous@129:21

Source lines 129–129; nested in `selectConversation`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L129: `({ ...all, [thread]: view })`

### newChat

Source lines 134–139; nested in `StuwartPanel`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L136: `crypto.randomUUID()`
- L137: `setSelections((all) => ({ ...all, [threadKey]: view }))`
- L137: `onComposerKeyChange?.(threadKey, view)`
- L138: `setLoadingConversation(null)`
- L138: `setAttachError(null)`
- L138: `setDeleteTarget(null)`

### anonymous@137:19

Source lines 137–137; nested in `newChat`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L137: `({ ...all, [threadKey]: view })`

### removeConversation

Source lines 140–167; nested in `StuwartPanel`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L141: `!deleteTarget || deleting` → `return;`
- L146: `c.id === deleteTarget.id` → `{ delete conversationRef.current[view]; requests.current.delete(view); setSubmitted((all) => { const next = { ...all }; delete next[view]; return next; }); setDrafts((all) => { const next = { ...all }; delete next[view]; return next; }); const current = currentView.current; const affected = Object.entries(selections).filter(([, selected]) => selected === view).map(([thread]) => thread); if (curren`
- L153: `current.key === view && !affected.includes(current.threadKey)` → `{ affected.push(current.threadKey); setAttachError(null); }`
- L155: `view === originalThread && !affected.includes(originalThread)` → `affected.push(originalThread);`
- L163: `currentView.current.loadingConversation === deleteTarget.id` → `{ selectionVersion.current++; setLoadingConversation(null); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L142: `setDeleting(true)`
- L142: `setHistoryError(null)`
- L144: `deleteChat(deleteTarget.id)`
- L145: `setConversations((all) => all.filter((c) => c.id !== deleteTarget.id))`
- L146: `Object.entries(conversationRef.current)`
- L148: `requests.current.delete(view)`
- L149: `setSubmitted((all) => { const next = { ...all }; delete next[view]; return next; })`
- L150: `setDrafts((all) => { const next = { ...all }; delete next[view]; return next; })`
- L152: `Object.entries(selections).filter(([, selected]) => selected === view).map(([thread]) => thread)`
- L152: `Object.entries(selections).filter(([, selected]) => selected === view)`
- L152: `Object.entries(selections)`
- L153: `affected.includes(current.threadKey)`
- L153: `affected.push(current.threadKey)`
- L153: `setAttachError(null)`
- L155: `affected.includes(originalThread)`
- L155: `affected.push(originalThread)`
- L157: `crypto.randomUUID()`
- L158: `setSelections((all) => ({ ...all, [thread]: draftKey }))`
- L158: `onComposerKeyChange?.(thread, draftKey)`
- L160: `setConversationByKey((all) => { const next = { ...all }; delete next[view]; return next; })`
- L161: `setThreads((all) => { const next = { ...all }; delete next[view]; return next; })`
- L163: `setLoadingConversation(null)`
- L164: `setDeleteTarget(null)`
- L165: `setHistoryError(error instanceof Error ? error.message : "Couldn't delete this conversation.")`
- L166: `setDeleting(false)`

Returns:

- L141: `(void)`

### anonymous@145:24

Source lines 145–145; nested in `removeConversation`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L145: `all.filter((c) => c.id !== deleteTarget.id)`

Returns:

- L145: `all.filter((c) => c.id !== deleteTarget.id)`

### anonymous@145:44

Source lines 145–145; nested in `anonymous@145:24`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L145: `c.id !== deleteTarget.id`

### anonymous@149:22

Source lines 149–149; nested in `removeConversation`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L149: `next`

### anonymous@150:19

Source lines 150–150; nested in `removeConversation`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L150: `next`

### anonymous@152:60

Source lines 152–152; nested in `removeConversation`. Synchronous function; may return a Promise.

Inputs: `[, selected]`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L152: `selected === view`

### anonymous@152:101

Source lines 152–152; nested in `removeConversation`. Synchronous function; may return a Promise.

Inputs: `[thread]`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L152: `thread`

### anonymous@158:25

Source lines 158–158; nested in `removeConversation`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L158: `({ ...all, [thread]: draftKey })`

### anonymous@160:30

Source lines 160–160; nested in `removeConversation`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L160: `next`

### anonymous@161:20

Source lines 161–161; nested in `removeConversation`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L161: `next`

### olderMessages

Source lines 168–181; nested in `StuwartPanel`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L169: `!activeConversation || !messageCursors[key]` → `return;`
- L172: `log` → `scrollBeforePage.current = { key, height: log.scrollHeight, top: log.scrollTop };`
- L176: `version !== selectionVersion.current` → `return;`
- L179: `version === selectionVersion.current` → `setHistoryError(error instanceof Error ? error.message : "Couldn't load older messages.");`
- L180: `version === selectionVersion.current` → `setLoadingConversation(null);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L173: `setLoadingConversation(activeConversation.id)`
- L175: `readChat(activeConversation.id, messageCursors[key]!)`
- L177: `setThreads((all) => ({ ...all, [key]: [...page.messages.map(storedMessage), ...(all[key] ?? [])] }))`
- L178: `setMessageCursors((all) => ({ ...all, [key]: page.nextCursor }))`
- L179: `setHistoryError(error instanceof Error ? error.message : "Couldn't load older messages.")`
- L180: `setLoadingConversation(null)`

Returns:

- L169: `(void)`
- L176: `(void)`

### anonymous@177:18

Source lines 177–177; nested in `olderMessages`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L177: `page.messages.map(storedMessage)`

Returns:

- L177: `({ ...all, [key]: [...page.messages.map(storedMessage), ...(all[key] ?? [])] })`

### anonymous@178:25

Source lines 178–178; nested in `olderMessages`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L178: `({ ...all, [key]: page.nextCursor })`

### anonymous@183:43

Source lines 183–183; nested in `StuwartPanel`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L183: `m.status === "PENDING"`

### anonymous@184:13

Source lines 184–193; nested in `StuwartPanel`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L185: `!activeConversation || !hasPendingMessage || pendingKeys.has(key)` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L185: `pendingKeys.has(key)`
- L187: `sequentialPoll(async () => { const page = await readChat(activeConversation.id); if (cancelled) return; setThreads((all) => ({ ...all, [key]: page.messages.map(storedMessage) })); remember(key, page.conversation); }, 2500)`

Returns:

- L185: `(void)`
- L192: `() => { cancelled = true; stop(); }`

### anonymous@187:33

Source lines 187–191; nested in `anonymous@184:13`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L189: `cancelled` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L188: `readChat(activeConversation.id)`
- L190: `setThreads((all) => ({ ...all, [key]: page.messages.map(storedMessage) }))`
- L190: `remember(key, page.conversation)`

Returns:

- L189: `(void)`

### anonymous@190:18

Source lines 190–190; nested in `anonymous@187:33`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L190: `page.messages.map(storedMessage)`

Returns:

- L190: `({ ...all, [key]: page.messages.map(storedMessage) })`

### anonymous@192:12

Source lines 192–192; nested in `anonymous@184:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L192: `stop()`

### send

Source lines 195–260; nested in `StuwartPanel`. Async function.

Inputs: `text: string`, `retryId?: string`, `retryGrounded?: boolean`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L197: `!question || speech.active || sending.current.has(key) || loadingConversation || question.length > STEWART_MAX_MESSAGE_CHARS` → `return;`
- L210: `!conversation` → `{ conversation = (await createChat(context, request.clientKey, question, request.requestId)).conversation; remember(view, conversation); }`
- L213: `mode && (attachments.length || files.length)` → `throw new Error("Remove attachments to use external grounding, or turn grounding off.");`
- L213: throws `new Error("Remove attachments to use external grounding, or turn grounding off.")`
- L214: `attachments.length + files.length > STEWART_MAX_ATTACHMENTS` → `throw new Error(`Use at most ${STEWART_MAX_ATTACHMENTS} attachments per conversation.`);`
- L214: throws `new Error(`Use at most ${STEWART_MAX_ATTACHMENTS} attachments per conversation.`)`
- L221: `uploaded && (Date.parse(uploaded.expires_at) <= Date.now() || uploaded.context.conversationId !== conversation.id)` → `{ cachedUploads.current.delete(file); uploaded = undefined; }`
- L222: `!uploaded` → `{ uploaded = await uploadFile(file, asked, controller.signal); if (controller.signal.aborted) throw new Error("Upload cancelled."); cachedUploads.current.set(file, uploaded); storedRef.current.push(uploaded); }`
- L224: `controller.signal.aborted` → `throw new Error("Upload cancelled.");`
- L224: throws `new Error("Upload cancelled.")`
- L230: `failures.length` → `throw new Error("Some files failed to upload. Retry the failed files or remove them. " + failures.join(" "));`
- L230: throws `new Error("Some files failed to upload. Retry the failed files or remove them. " + failures.join(" "))`
- L232: `attachments.some((a) => a.requires_reattach || Date.parse(a.expires_at) <= Date.now())` → `throw new StewartRequestError("An attachment expired. Reattach it or remove it explicitly, then retry this message.", "ATTACHMENT_EXPIRED");`
- L232: throws `new StewartRequestError("An attachment expired. Reattach it or remove it explicitly, then retry this message.", "ATTACHMENT_EXPIRED")`
- L234: `!mounted.current` → `return;`
- L235: `result.conversation` → `remember(view, result.conversation);`
- L243: `!mounted.current` → `return;`
- L244: `error instanceof StewartRequestError && ["ATTACHMENT_EXPIRED", "ATTACHMENT_REATTACH_REQUIRED"].includes(error.code ?? "")` → `{ const previous = submitted[view] ?? []; const recovered = previous.map((a) => originals.current.get(a.attachment_id)).filter((file): file is File => !!file); setSubmitted((all) => ({ ...all, [view]: previous.filter((a) => !originals.current.has(a.attachment_id)).map((a) => ({ ...a, requires_reattach: true })) })); files.forEach((file) => { const cached = cachedUploads.current.get(file); if (cach`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L196: `text.trim()`
- L197: `sending.current.has(key)`
- L200: `requests.current.get(view)`
- L201: `crypto.randomUUID()`
- L201: `crypto.randomUUID()`
- L202: `requests.current.set(view, request)`
- L203: `sending.current.add(view)`
- L203: `setPendingKeys((all) => new Set(all).add(view))`
- L203: `setDrafts((all) => ({ ...all, [view]: "" }))`
- L205: `setThreads((all) => { const current = (all[view] ?? []).filter((m) => !m.local); return { ...all, [view]: current.some((m) => m.requestId === request.requestId && m.role === "student") ? current.map((m) => m.requestId === request.requestId && m.role === "student" ? { ...m, status: "PENDING" } : m) : [...current, optimistic] }; })`
- L208: `setAttachError(null)`
- L210: `createChat(context, request.clientKey, question, request.requestId)`
- L210: `remember(view, conversation)`
- L215: `uploadRefs.current.set(view, controller)`
- L216: `setUploadingKeys((all) => files.length ? new Set(all).add(view) : all)`
- L220: `cachedUploads.current.get(file)`
- L221: `Date.parse(uploaded.expires_at)`
- L221: `Date.now()`
- L221: `cachedUploads.current.delete(file)`
- L223: `uploadFile(file, asked, controller.signal)`
- L225: `cachedUploads.current.set(file, uploaded)`
- L225: `storedRef.current.push(uploaded)`
- L227: `attachments.push(uploaded)`
- L228: `failures.push(error instanceof Error ? error.message : "Upload failed.")`
- L230: `failures.join(" ")`
- L231: `setUploadingKeys((all) => { const next = new Set(all); next.delete(view); return next; })`
- L232: `attachments.some((a) => a.requires_reattach \|\| Date.parse(a.expires_at) <= Date.now())`
- L233: `askStewart([optimistic], asked, attachments, mode, { conversationId: conversation.id, requestId: request.requestId })`
- L235: `remember(view, result.conversation)`
- L236: `storedMessage(result.userMessage)`
- L236: `files.map((file) => ({ name: file.name, file }))`
- L236: `(storedMessage(result.userMessage).attachments ?? []).filter((a) => !files.some((f) => f.name === a.name))`
- L236: `storedMessage(result.userMessage)`
- L236: `files.map((file) => ({ name: file.name, file }))`
- L237: `storedMessage(result.assistantMessage)`
- L238: `setThreads((all) => ({ ...all, [view]: [...(all[view] ?? []).filter((m) => m.requestId !== request.requestId && !m.local), user, assistant] }))`
- L239: `files.forEach((file) => cachedUploads.current.delete(file))`
- L239: `setSubmitted((all) => ({ ...all, [view]: attachments }))`
- L240: `onFilesChange((current) => current.filter((file) => !files.includes(file)))`
- L241: `requests.current.delete(view)`
- L244: `["ATTACHMENT_EXPIRED", "ATTACHMENT_REATTACH_REQUIRED"].includes(error.code ?? "")`
- L246: `previous.map((a) => originals.current.get(a.attachment_id)).filter((file): file is File => !!file)`
- L246: `previous.map((a) => originals.current.get(a.attachment_id))`
- L247: `setSubmitted((all) => ({ ...all, [view]: previous.filter((a) => !originals.current.has(a.attachment_id)).map((a) => ({ ...a, requires_reattach: true })) }))`
- L248: `files.forEach((file) => { const cached = cachedUploads.current.get(file); if (cached) discardAttachment(cached); cachedUploads.current.delete(file); })`
- L249: `previous.filter((a) => originals.current.has(a.attachment_id)).forEach(discardAttachment)`
- L249: `previous.filter((a) => originals.current.has(a.attachment_id))`
- L250: `onFilesChange((current) => [...current, ...recovered.filter((file) => !current.includes(file))])`
- L253: `setDrafts((all) => ({ ...all, [view]: question }))`
- L254: `setThreads((all) => ({ ...all, [view]: [...(all[view] ?? []).filter((m) => !m.local).map((m) => m.requestId === request.requestId && m.role === "student" ? { ...m, status: "FAILED" as const } : m), { id: `${request.requestId}-error`, role: "stewart", local: true, text: message }] }))`
- L256: `sending.current.delete(view)`
- L256: `uploadRefs.current.delete(view)`
- L257: `setPendingKeys((all) => { const next = new Set(all); next.delete(view); return next; })`
- L258: `setUploadingKeys((all) => { const next = new Set(all); next.delete(view); return next; })`

Returns:

- L197: `(void)`
- L234: `(void)`
- L243: `(void)`

### anonymous@203:47

Source lines 203–203; nested in `send`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L203: `new Set(all).add(view)`

Returns:

- L203: `new Set(all).add(view)`

### anonymous@203:91

Source lines 203–203; nested in `send`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L203: `({ ...all, [view]: "" })`

### anonymous@205:16

Source lines 205–205; nested in `send`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L205: `(all[view] ?? []).filter((m) => !m.local)`
- L205: `current.some((m) => m.requestId === request.requestId && m.role === "student")`
- L205: `current.map((m) => m.requestId === request.requestId && m.role === "student" ? { ...m, status: "PENDING" } : m)`

Returns:

- L205: `{ ...all, [view]: current.some((m) => m.requestId === request.requestId && m.role === "student") ? current.map((m) => m.requestId === request.requestId && m.role === "student" ? { ...m, status: "PENDING" } : m) : [...current, optimistic] }`

### anonymous@205:68

Source lines 205–205; nested in `anonymous@205:16`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L205: `!m.local`

### anonymous@205:124

Source lines 205–205; nested in `anonymous@205:16`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L205: `m.requestId === request.requestId && m.role === "student"`

### anonymous@205:204

Source lines 205–205; nested in `anonymous@205:16`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L205: `m.requestId === request.requestId && m.role === "student" ? { ...m, status: "PENDING" } : m`

### anonymous@216:24

Source lines 216–216; nested in `send`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L216: `new Set(all).add(view)`

Returns:

- L216: `files.length ? new Set(all).add(view) : all`

### anonymous@231:24

Source lines 231–231; nested in `send`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L231: `next.delete(view)`

Returns:

- L231: `next`

### anonymous@232:28

Source lines 232–232; nested in `send`. Synchronous function; may return a Promise.

Inputs: `a`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L232: `Date.parse(a.expires_at)`
- L232: `Date.now()`

Returns:

- L232: `a.requires_reattach \|\| Date.parse(a.expires_at) <= Date.now()`

### anonymous@236:108

Source lines 236–236; nested in `send`. Synchronous function; may return a Promise.

Inputs: `file`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L236: `({ name: file.name, file })`

### anonymous@236:212

Source lines 236–236; nested in `send`. Synchronous function; may return a Promise.

Inputs: `a`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L236: `files.some((f) => f.name === a.name)`

Returns:

- L236: `!files.some((f) => f.name === a.name)`

### anonymous@236:231

Source lines 236–236; nested in `anonymous@236:212`. Synchronous function; may return a Promise.

Inputs: `f`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L236: `f.name === a.name`

### anonymous@236:332

Source lines 236–236; nested in `send`. Synchronous function; may return a Promise.

Inputs: `file`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L236: `({ name: file.name, file })`

### anonymous@238:18

Source lines 238–238; nested in `send`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L238: `(all[view] ?? []).filter((m) => m.requestId !== request.requestId && !m.local)`

Returns:

- L238: `({ ...all, [view]: [...(all[view] ?? []).filter((m) => m.requestId !== request.requestId && !m.local), user, assistant] })`

### anonymous@238:75

Source lines 238–238; nested in `anonymous@238:18`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L238: `m.requestId !== request.requestId && !m.local`

### anonymous@239:21

Source lines 239–239; nested in `send`. Synchronous function; may return a Promise.

Inputs: `file`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L239: `cachedUploads.current.delete(file)`

Returns:

- L239: `cachedUploads.current.delete(file)`

### anonymous@239:81

Source lines 239–239; nested in `send`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L239: `({ ...all, [view]: attachments })`

### anonymous@240:21

Source lines 240–240; nested in `send`. Synchronous function; may return a Promise.

Inputs: `current`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L240: `current.filter((file) => !files.includes(file))`

Returns:

- L240: `current.filter((file) => !files.includes(file))`

### anonymous@240:49

Source lines 240–240; nested in `anonymous@240:21`. Synchronous function; may return a Promise.

Inputs: `file`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L240: `files.includes(file)`

Returns:

- L240: `!files.includes(file)`

### anonymous@246:40

Source lines 246–246; nested in `send`. Synchronous function; may return a Promise.

Inputs: `a`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L246: `originals.current.get(a.attachment_id)`

Returns:

- L246: `originals.current.get(a.attachment_id)`

### anonymous@246:94

Source lines 246–246; nested in `send`. Synchronous function; may return a Promise.

Inputs: `file`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L246: `!!file`

### anonymous@247:22

Source lines 247–247; nested in `send`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L247: `previous.filter((a) => !originals.current.has(a.attachment_id)).map((a) => ({ ...a, requires_reattach: true }))`
- L247: `previous.filter((a) => !originals.current.has(a.attachment_id))`

Returns:

- L247: `({ ...all, [view]: previous.filter((a) => !originals.current.has(a.attachment_id)).map((a) => ({ ...a, requires_reattach: true })) })`

### anonymous@247:66

Source lines 247–247; nested in `anonymous@247:22`. Synchronous function; may return a Promise.

Inputs: `a`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L247: `originals.current.has(a.attachment_id)`

Returns:

- L247: `!originals.current.has(a.attachment_id)`

### anonymous@247:118

Source lines 247–247; nested in `anonymous@247:22`. Synchronous function; may return a Promise.

Inputs: `a`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L247: `({ ...a, requires_reattach: true })`

### anonymous@248:23

Source lines 248–248; nested in `send`. Synchronous function; may return a Promise.

Inputs: `file`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L248: `cached` → `discardAttachment(cached);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L248: `cachedUploads.current.get(file)`
- L248: `discardAttachment(cached)`
- L248: `cachedUploads.current.delete(file)`

### anonymous@249:25

Source lines 249–249; nested in `send`. Synchronous function; may return a Promise.

Inputs: `a`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L249: `originals.current.has(a.attachment_id)`

Returns:

- L249: `originals.current.has(a.attachment_id)`

### anonymous@250:23

Source lines 250–250; nested in `send`. Synchronous function; may return a Promise.

Inputs: `current`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L250: `recovered.filter((file) => !current.includes(file))`

Returns:

- L250: `[...current, ...recovered.filter((file) => !current.includes(file))]`

### anonymous@250:69

Source lines 250–250; nested in `anonymous@250:23`. Synchronous function; may return a Promise.

Inputs: `file`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L250: `current.includes(file)`

Returns:

- L250: `!current.includes(file)`

### anonymous@253:17

Source lines 253–253; nested in `send`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L253: `({ ...all, [view]: question })`

### anonymous@254:18

Source lines 254–254; nested in `send`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L254: `(all[view] ?? []).filter((m) => !m.local).map((m) => m.requestId === request.requestId && m.role === "student" ? { ...m, status: "FAILED" as const } : m)`
- L254: `(all[view] ?? []).filter((m) => !m.local)`

Returns:

- L254: `({ ...all, [view]: [...(all[view] ?? []).filter((m) => !m.local).map((m) => m.requestId === request.requestId && m.role === "student" ? { ...m, status: "FAILED" as const } : m), { id: `${request.requestId}-error`, role: "stewart", local: true, text: message }] })`

### anonymous@254:75

Source lines 254–254; nested in `anonymous@254:18`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L254: `!m.local`

### anonymous@254:96

Source lines 254–254; nested in `anonymous@254:18`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L254: `m.requestId === request.requestId && m.role === "student" ? { ...m, status: "FAILED" as const } : m`

### anonymous@257:22

Source lines 257–257; nested in `send`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L257: `next.delete(view)`

Returns:

- L257: `next`

### anonymous@258:24

Source lines 258–258; nested in `send`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L258: `next.delete(view)`

Returns:

- L258: `next`

### uploadFile

Source lines 261–268; nested in `StuwartPanel`. Async function.

Inputs: `file: File`, `ctx: StewartContext`, `signal?: AbortSignal`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L267: throws `error`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L262: `setFileStates((all) => new Map(all).set(file, { status: "uploading" }))`
- L264: `attachDocument(file, ctx, signal)`
- L265: `originals.current.set(uploaded.attachment_id, file)`
- L265: `setPreviewFiles((all) => new Map(all).set(uploaded.attachment_id, file))`
- L266: `setFileStates((all) => new Map(all).set(file, { status: "uploaded" }))`
- L267: `setFileStates((all) => new Map(all).set(file, { status: "failed", error: error instanceof Error ? error.message : "Upload failed." }))`

Returns:

- L266: `uploaded`

### anonymous@262:19

Source lines 262–262; nested in `uploadFile`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L262: `new Map(all).set(file, { status: "uploading" })`

Returns:

- L262: `new Map(all).set(file, { status: "uploading" })`

### anonymous@265:76

Source lines 265–265; nested in `uploadFile`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L265: `new Map(all).set(uploaded.attachment_id, file)`

Returns:

- L265: `new Map(all).set(uploaded.attachment_id, file)`

### anonymous@266:21

Source lines 266–266; nested in `uploadFile`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L266: `new Map(all).set(file, { status: "uploaded" })`

Returns:

- L266: `new Map(all).set(file, { status: "uploaded" })`

### anonymous@267:37

Source lines 267–267; nested in `uploadFile`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L267: `new Map(all).set(file, { status: "failed", error: error instanceof Error ? error.message : "Upload failed." })`

Returns:

- L267: `new Map(all).set(file, { status: "failed", error: error instanceof Error ? error.message : "Upload failed." })`

### retryFile

Source lines 269–276; nested in `StuwartPanel`. Async function.

Inputs: `file: File`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L270: `sending.current.has(key) || pendingKey || uploading` → `return;`
- L271: `!conversation` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L270: `sending.current.has(key)`
- L272: `setUploadingKeys((all) => new Set(all).add(key))`
- L273: `uploadFile(file, { ...context, weekNumber: conversation.weekNumber, documentId: conversation.documentId, conversationId: conversation.id })`
- L273: `cachedUploads.current.set(file, uploaded)`
- L273: `storedRef.current.push(uploaded)`
- L275: `setUploadingKeys((all) => { const next = new Set(all); next.delete(key); return next; })`

Returns:

- L270: `(void)`
- L271: `(void)`

### anonymous@272:22

Source lines 272–272; nested in `retryFile`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L272: `new Set(all).add(key)`

Returns:

- L272: `new Set(all).add(key)`

### anonymous@275:32

Source lines 275–275; nested in `retryFile`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L275: `next.delete(key)`

Returns:

- L275: `next`

### removePending

Source lines 277–281; nested in `StuwartPanel`. Synchronous function; may return a Promise.

Inputs: `index: number`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L279: `cached` → `{ discardAttachment(cached); cachedUploads.current.delete(file); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L278: `cachedUploads.current.get(file)`
- L279: `discardAttachment(cached)`
- L279: `cachedUploads.current.delete(file)`
- L280: `onFilesChange(files.filter((_, i) => i !== index))`
- L280: `files.filter((_, i) => i !== index)`

### anonymous@280:32

Source lines 280–280; nested in `removePending`. Synchronous function; may return a Promise.

Inputs: `_`, `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L280: `i !== index`

### onFilesChosen

Source lines 282–297; nested in `StuwartPanel`. Synchronous function; may return a Promise.

Inputs: `chosen: File[]`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L283: `fileRef.current` → `fileRef.current.value = "";`
- L288: `problem` → `{ errors.push(`${file.name}: ${problem}`); continue; }`
- L291: `next.some((f) => f.name === file.name && f.size === file.size && f.lastModified === file.lastModified)` → `{ references = retained; continue; }`
- L292: `next.length + retained.length >= STEWART_MAX_ATTACHMENTS` → `{ errors.push(`Use at most ${STEWART_MAX_ATTACHMENTS} files per conversation.`); break; }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L287: `checkStewartAttachment(file.name, file.size)`
- L288: `errors.push(`${file.name}: ${problem}`)`
- L289: `references.filter((a) => (a.requires_reattach \|\| Date.parse(a.expires_at) <= Date.now()) && a.filename === file.name && a.size_bytes === file.size)`
- L290: `references.filter((a) => a.attachment_id !== replacements[0].attachment_id)`
- L291: `next.some((f) => f.name === file.name && f.size === file.size && f.lastModified === file.lastModified)`
- L292: `errors.push(`Use at most ${STEWART_MAX_ATTACHMENTS} files per conversation.`)`
- L293: `next.push(file)`
- L295: `setSubmitted((all) => ({ ...all, [key]: references }))`
- L296: `onFilesChange(next)`
- L296: `setAttachError(errors.join(" ") \|\| null)`
- L296: `errors.join(" ")`

### anonymous@289:46

Source lines 289–289; nested in `onFilesChosen`. Synchronous function; may return a Promise.

Inputs: `a`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L289: `Date.parse(a.expires_at)`
- L289: `Date.now()`

Returns:

- L289: `(a.requires_reattach \|\| Date.parse(a.expires_at) <= Date.now()) && a.filename === file.name && a.size_bytes === file.size`

### anonymous@290:70

Source lines 290–290; nested in `onFilesChosen`. Synchronous function; may return a Promise.

Inputs: `a`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L290: `a.attachment_id !== replacements[0].attachment_id`

### anonymous@291:21

Source lines 291–291; nested in `onFilesChosen`. Synchronous function; may return a Promise.

Inputs: `f`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L291: `f.name === file.name && f.size === file.size && f.lastModified === file.lastModified`

### anonymous@295:18

Source lines 295–295; nested in `onFilesChosen`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L295: `({ ...all, [key]: references })`

### anonymous@322:40

Source lines 322–322; nested in `StuwartPanel`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L322: `refreshHistory()`

Returns:

- L322: `refreshHistory()`

### anonymous@326:119

Source lines 326–329; nested in `StuwartPanel`. Synchronous function; may return a Promise.

Inputs: `conversation`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L326: `<li key={conversation.id} className={`flex min-w-0 items-center gap-1 rounded-lg ${activeConversation?.id === conversation.id ? "bg-blue-50" : "hover:bg-gray-50"}`}> <button type="button" onClick={() => selectConversation(conversation)} aria-current={activeConversation?.id === conversation.id ? "page" : undefined} className="min-w-0 flex-1 px-2 py-2 text-left text-xs"><span className="block truncate font-medium">{conversation.title}</span><span className="text-gray-500">Week {conversation.weekNu`

### anonymous@327:44

Source lines 327–327; nested in `anonymous@326:119`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L327: `selectConversation(conversation)`

Returns:

- L327: `selectConversation(conversation)`

### anonymous@328:64

Source lines 328–328; nested in `anonymous@326:119`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L328: `setDeleteTarget(conversation)`

Returns:

- L328: `setDeleteTarget(conversation)`

### anonymous@330:86

Source lines 330–330; nested in `StuwartPanel`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L330: `refreshHistory(historyCursor)`

Returns:

- L330: `refreshHistory(historyCursor)`

### anonymous@332:126

Source lines 332–332; nested in `StuwartPanel`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L332: `refreshHistory()`

Returns:

- L332: `refreshHistory()`

### anonymous@333:461

Source lines 333–333; nested in `StuwartPanel`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L333: `setDeleteTarget(null)`

Returns:

- L333: `setDeleteTarget(null)`

### anonymous@339:23

Source lines 339–350; nested in `StuwartPanel`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L346: `m.attachments.map((a, index) => <li key={index} className="flex items-center gap-2">{a.file && <FilePreview file={a.file} />}<span className="text-xs">{a.name}</span></li>)`

Returns:

- L339: `( <li key={m.id} className={`flex ${m.role === "student" ? "justify-end" : "justify-start"}`}> <div className={m.role === "student" ? "min-w-0 max-w-[95%] break-words rounded-xl bg-blue-600 px-3.5 py-2.5 text-sm text-white" : "w-full min-w-0 break-words text-sm text-slate-800"}> <span className="sr-only">{m.role === "student" ? "You" : "Stuart"}: </span> {m.role === "stewart" && !m.local ? <StewartResponse text={m.text} sources={m.sources} attachmentFiles={previewFiles} educational={m.educationa`

### anonymous@344:223

Source lines 344–344; nested in `anonymous@339:23`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L344: `send(m.text, m.requestId, m.grounded)`

Returns:

- L344: `send(m.text, m.requestId, m.grounded)`

### anonymous@346:116

Source lines 346–346; nested in `anonymous@339:23`. Synchronous function; may return a Promise.

Inputs: `a`, `index`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L346: `<li key={index} className="flex items-center gap-2">{a.file && <FilePreview file={a.file} />}<span className="text-xs">{a.name}</span></li>`

### anonymous@359:51

Source lines 359–359; nested in `StuwartPanel`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L359: `logFollow.follow(true)`

Returns:

- L359: `logFollow.follow(true)`

### anonymous@363:126

Source lines 363–363; nested in `StuwartPanel`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L363: `setGrounding((all) => ({ ...all, [threadKey]: !grounded }))`

Returns:

- L363: `setGrounding((all) => ({ ...all, [threadKey]: !grounded }))`

### anonymous@363:145

Source lines 363–363; nested in `anonymous@363:126`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L363: `({ ...all, [threadKey]: !grounded })`

### anonymous@371:24

Source lines 371–379; nested in `StuwartPanel`. Synchronous function; may return a Promise.

Inputs: `file`, `index`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L374: `file.name.startsWith("Screenshot-")`
- L374: `file.name.split(".").pop()?.toUpperCase()`
- L374: `file.name.split(".").pop()`
- L374: `file.name.split(".")`
- L374: `(file.size / 1024).toFixed(0)`
- L374: `fileStates.get(file)`
- L374: `fileStates.get(file)`
- L374: `fileStates.get(file)`
- L375: `fileStates.get(file)`
- L376: `file.name.startsWith("Screenshot-")`

Returns:

- L371: `( <div key={`${file.name}-${index}`} className="flex items-center gap-2"> <FilePreview file={file} /> <span className="min-w-0 flex-1 break-words"><strong>{file.name}</strong><span className="block">{file.name.startsWith("Screenshot-") ? "Screenshot" : file.name.split(".").pop()?.toUpperCase()} · {(file.size / 1024).toFixed(0)} KB</span><span role="status" className="block">{fileStates.get(file)?.status ?? "local"}{fileStates.get(file)?.error ? `: ${fileStates.get(file)?.error}` : ""}</span></sp`

### anonymous@375:156

Source lines 375–375; nested in `anonymous@371:24`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L375: `retryFile(file)`

Returns:

- L375: `retryFile(file)`

### anonymous@376:150

Source lines 376–376; nested in `anonymous@371:24`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L376: `removePending(index)`
- L376: `onRetake()`

### anonymous@377:145

Source lines 377–377; nested in `anonymous@371:24`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L377: `removePending(index)`

Returns:

- L377: `removePending(index)`

### anonymous@382:159

Source lines 382–382; nested in `StuwartPanel`. Synchronous function; may return a Promise.

Inputs: `a`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L382: `Date.parse(a.expires_at)`

Returns:

- L382: `<div key={a.attachment_id} className="flex items-center gap-2"><span className="min-w-0 flex-1 break-words">{a.filename}{(a.requires_reattach \|\| Date.parse(a.expires_at) <= now) ? " — expired; reattach or remove" : ""}</span><button type="button" aria-label={`Remove ${a.filename} from conversation`} disabled={!!pendingKey \|\| uploading \|\| !!loadingConversation} onClick={() => { setSubmitted((all) => ({ ...all, [key]: all[key].filter((item) => item.attachment_id !== a.attachment_id) })); discardAt`

### anonymous@382:538

Source lines 382–382; nested in `anonymous@382:159`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L382: `setSubmitted((all) => ({ ...all, [key]: all[key].filter((item) => item.attachment_id !== a.attachment_id) }))`
- L382: `discardAttachment(a)`

### anonymous@382:559

Source lines 382–382; nested in `anonymous@382:538`. Synchronous function; may return a Promise.

Inputs: `all`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L382: `all[key].filter((item) => item.attachment_id !== a.attachment_id)`

Returns:

- L382: `({ ...all, [key]: all[key].filter((item) => item.attachment_id !== a.attachment_id) })`

### anonymous@382:602

Source lines 382–382; nested in `anonymous@382:559`. Synchronous function; may return a Promise.

Inputs: `item`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L382: `item.attachment_id !== a.attachment_id`

### anonymous@391:21

Source lines 391–394; nested in `StuwartPanel`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L392: `e.preventDefault()`
- L393: `send(draft)`

### anonymous@407:23

Source lines 407–407; nested in `StuwartPanel`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L407: `onFilesChosen(Array.from(e.target.files ?? []))`
- L407: `Array.from(e.target.files ?? [])`

Returns:

- L407: `onFilesChosen(Array.from(e.target.files ?? []))`

### anonymous@411:22

Source lines 411–411; nested in `StuwartPanel`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L411: `fileRef.current?.click()`

Returns:

- L411: `fileRef.current?.click()`

### anonymous@428:23

Source lines 428–428; nested in `StuwartPanel`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L428: `speech.edit(e.target.value)`

Returns:

- L428: `speech.edit(e.target.value)`

### anonymous@429:24

Source lines 429–435; nested in `StuwartPanel`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L431: `e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing` → `{ e.preventDefault(); send(draft); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L432: `e.preventDefault()`
- L433: `send(draft)`

### anonymous@441:62

Source lines 441–441; nested in `StuwartPanel`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L441: `transcriptFollow.follow(true)`

Returns:

- L441: `transcriptFollow.follow(true)`

## src/features/e-learning/student/study-zone/components/WeekTabs.tsx

[Open source](../../../../../src/features/e-learning/student/study-zone/components/WeekTabs.tsx) · 76 lines · client component module

Dependencies: `react`, `@/services/e-learning/student/study-zone`.

### weekTabId

Source lines 10–10. Synchronous function; may return a Promise.

Inputs: `week: number`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L10: ``study-week-tab-${week}``

### WeekTabs

Source lines 13–75. Synchronous function; may return a Promise.

Inputs: `{ weeks, active, onSelect }: { weeks: StudyWeek[]; active: number; onSelect: (week: number) => void }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L14: `useRef<HTMLDivElement>(null)`
- L17: `useEffect(() => { const list = listRef.current; const tab = list?.querySelector<HTMLElement>(`#${weekTabId(active)}`); if (!list \|\| !tab) return; const l = list.getBoundingClientRect(); const t = tab.getBoundingClientRect(); if (t.left < l.left \|\| t.right > l.right) { list.scrollBy({ left: t.left - l.left - (l.width - t.width) / 2, behavior: "smooth" }); } }, [active])`
- L45: `weeks.map((w) => { const selected = w.weekNumber === active; const empty = w.documents.length === 0; return ( <button key={w.weekNumber} id={weekTabId(w.weekNumber)} type="button" role="tab" aria-selected={selected} aria-controls={WEEK_PANEL_ID} tabIndex={selected ? 0 : -1} onClick={() => onSelect(w.weekNumber)} title={w.topic ? `Week ${w.weekNumber}: ${w.topic}${w.documents.length > 1 ? ` and ${w`

Returns:

- L43: `( <div ref={listRef} role="tablist" aria-label="Course weeks" onKeyDown={onKeyDown} className="flex shrink-0 items-end gap-1 overflow-x-auto px-1 pt-0.5 -mb-px" style={{ scrollbarWidth: "thin" }}> {weeks.map((w) => { const selected = w.weekNumber === active; const empty = w.documents.length === 0; return ( <button key={w.weekNumber} id={weekTabId(w.weekNumber)} type="button" role="tab" aria-selected={selected} aria-controls={WEEK_PANEL_ID} tabIndex={selected ? 0 : -1} onClick={() => onSelect(w.w`

### anonymous@17:13

Source lines 17–26; nested in `WeekTabs`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L20: `!list || !tab` → `return;`
- L23: `t.left < l.left || t.right > l.right` → `{ list.scrollBy({ left: t.left - l.left - (l.width - t.width) / 2, behavior: "smooth" }); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `list?.querySelector<HTMLElement>(`#${weekTabId(active)}`)`
- L19: `weekTabId(active)`
- L21: `list.getBoundingClientRect()`
- L22: `tab.getBoundingClientRect()`
- L24: `list.scrollBy({ left: t.left - l.left - (l.width - t.width) / 2, behavior: "smooth" })`

Returns:

- L20: `(void)`

### onKeyDown

Source lines 28–41; nested in `WeekTabs`. Synchronous function; may return a Promise.

Inputs: `e: React.KeyboardEvent`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L36: `next === null` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L29: `weeks.findIndex((w) => w.weekNumber === active)`
- L31: `Math.min(weeks.length - 1, index + 1)`
- L32: `Math.max(0, index - 1)`
- L37: `e.preventDefault()`
- L39: `onSelect(week)`
- L40: `document.getElementById(weekTabId(week))?.focus()`
- L40: `document.getElementById(weekTabId(week))`
- L40: `weekTabId(week)`

Returns:

- L36: `(void)`

### anonymous@29:35

Source lines 29–29; nested in `onKeyDown`. Synchronous function; may return a Promise.

Inputs: `w`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L29: `w.weekNumber === active`

### anonymous@45:18

Source lines 45–72; nested in `WeekTabs`. Synchronous function; may return a Promise.

Inputs: `w`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L51: `weekTabId(w.weekNumber)`

Returns:

- L48: `( <button key={w.weekNumber} id={weekTabId(w.weekNumber)} type="button" role="tab" aria-selected={selected} aria-controls={WEEK_PANEL_ID} tabIndex={selected ? 0 : -1} onClick={() => onSelect(w.weekNumber)} title={w.topic ? `Week ${w.weekNumber}: ${w.topic}${w.documents.length > 1 ? ` and ${w.documents.length - 1} more` : ""}` : `Week ${w.weekNumber}: no material yet`} className={`w-36 shrink-0 rounded-t-xl border px-3 pb-1.5 pt-1.5 text-left transition focus-visible:outline-2 focus-visible:-outl`

### anonymous@57:22

Source lines 57–57; nested in `anonymous@45:18`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L57: `onSelect(w.weekNumber)`

Returns:

- L57: `onSelect(w.weekNumber)`

## src/features/e-learning/student/study-zone/components/capture-region.ts

[Open source](../../../../../src/features/e-learning/student/study-zone/components/capture-region.ts) · 80 lines · server or shared module

### visibleBounds

Source lines 4–15. Synchronous function; may return a Promise.

Inputs: `node: HTMLElement`, `surface: HTMLElement`.

Source comment: Clip to every scrolling/overflow ancestor, so content hidden behind viewer navigation never leaks into a crop.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L10: `/(auto|scroll|hidden|clip)/.test(style.overflowX)` → `{ left = Math.max(left, b.left + parent.clientLeft); right = Math.min(right, b.left + parent.clientLeft + parent.clientWidth); }`
- L11: `/(auto|scroll|hidden|clip)/.test(style.overflowY)` → `{ top = Math.max(top, b.top + parent.clientTop); bottom = Math.min(bottom, b.top + parent.clientTop + parent.clientHeight); }`
- L12: `parent === surface` → `break;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L5: `node.getBoundingClientRect()`
- L8: `getComputedStyle(parent)`
- L9: `parent.getBoundingClientRect()`
- L10: `/(auto\|scroll\|hidden\|clip)/.test(style.overflowX)`
- L10: `Math.max(left, b.left + parent.clientLeft)`
- L10: `Math.min(right, b.left + parent.clientLeft + parent.clientWidth)`
- L11: `/(auto\|scroll\|hidden\|clip)/.test(style.overflowY)`
- L11: `Math.max(top, b.top + parent.clientTop)`
- L11: `Math.min(bottom, b.top + parent.clientTop + parent.clientHeight)`

Returns:

- L14: `{ left, top, right, bottom }`

### captureRegion

Source lines 18–79. Async function.

Inputs: `surface: HTMLElement`, `rect: CaptureRect`, `pdf: boolean`.

Source comment: Coordinates are viewport CSS pixels, derived at selection time. PDF pixels come from rendered canvases.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L21: `rect.width * rect.height * scale * scale > 20_000_000` → `throw new Error("Choose a smaller area for a clear screenshot.");`
- L21: throws `new Error("Choose a smaller area for a clear screenshot.")`
- L25: `!ctx` → `throw new Error("Your browser couldn't prepare the screenshot.");`
- L25: throws `new Error("Your browser couldn't prepare the screenshot.")`
- L28: `pdf` → `{ let drawn = false; for (const canvas of surface.querySelectorAll<HTMLCanvasElement>("canvas")) { const b = canvas.getBoundingClientRect(); const visible = visibleBounds(canvas, surface); const left = Math.max(rect.x, visible.left), top = Math.max(rect.y, visible.top); const right = Math.min(rect.x + rect.width, visible.right), bottom = Math.min(rect.y + rect.height, visible.bottom); if (right <=`
- L35: `right <= left || bottom <= top` → `continue;`
- L36: `!canvas.dataset.pdfReady` → `throw new Error("Wait for the selected PDF pages to finish rendering, then try again.");`
- L36: throws `new Error("Wait for the selected PDF pages to finish rendering, then try again.")`
- L40: `!drawn` → `throw new Error("Select part of a rendered document page.");`
- L40: throws `new Error("Select part of a rendered document page.")`
- L43: `!pages.length` → `throw new Error("Wait for the document to load before capturing.");`
- L43: throws `new Error("Wait for the document to load before capturing.")`
- L53: `right <= left || bottom <= top` → `continue;`
- L62: `!drawn` → `throw new Error("Select part of the document content.");`
- L62: throws `new Error("Select part of the document content.")`
- L75: `blob.size > 4 * 1024 * 1024` → `throw new Error("This screenshot exceeds 4 MiB. Select a smaller area to keep the text clear.");`
- L75: throws `new Error("This screenshot exceeds 4 MiB. Select a smaller area to keep the text clear.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `Math.min(3, Math.max(2, window.devicePixelRatio \|\| 1))`
- L19: `Math.max(2, window.devicePixelRatio \|\| 1)`
- L20: `document.createElement("canvas")`
- L22: `Math.round(rect.width * scale)`
- L23: `Math.round(rect.height * scale)`
- L24: `output.getContext("2d")`
- L27: `ctx.fillRect(0, 0, output.width, output.height)`
- L30: `surface.querySelectorAll<HTMLCanvasElement>("canvas")`
- L31: `canvas.getBoundingClientRect()`
- L32: `visibleBounds(canvas, surface)`
- L33: `Math.max(rect.x, visible.left)`
- L33: `Math.max(rect.y, visible.top)`
- L34: `Math.min(rect.x + rect.width, visible.right)`
- L34: `Math.min(rect.y + rect.height, visible.bottom)`
- L37: `ctx.drawImage(canvas, (left - b.left) * canvas.width / b.width, (top - b.top) * canvas.height / b.height, (right - left) * canvas.width / b.width, (bottom - top) * canvas.height / b.height, (left - rect.x) * scale, (top - rect.y) * scale, (right - left) * scale, (bottom - top) * scale)`
- L42: `surface.querySelectorAll<HTMLElement>("article, [data-slide]")`
- L45: `import("html-to-image")`
- L49: `page.getBoundingClientRect()`
- L50: `visibleBounds(page, surface)`
- L51: `Math.max(rect.x, visible.left)`
- L51: `Math.max(rect.y, visible.top)`
- L52: `Math.min(rect.x + rect.width, visible.right)`
- L52: `Math.min(rect.y + rect.height, visible.bottom)`
- L54: `toCanvas(page, { width: right - left, height: bottom - top, pixelRatio: scale, skipAutoScale: true, style: { width: `${b.width}px`, height: `${b.height}px`, margin: "0", transformOrigin: "0 0", transform: `translate(${b.left - left}px, ${b.top - top}px)` }, filter: (node) => !(node instanceof Element && node.hasAttribute("data-capture-exclude")), })`
- L59: `ctx.drawImage(rendered, (left - rect.x) * scale, (top - rect.y) * scale)`
- L67: `document.createElement("canvas")`
- L68: `Math.max(Math.ceil(rect.width), Math.floor(output.width * 0.8))`
- L68: `Math.ceil(rect.width)`
- L68: `Math.floor(output.width * 0.8)`
- L69: `Math.max(Math.ceil(rect.height), Math.floor(output.height * 0.8))`
- L69: `Math.ceil(rect.height)`
- L69: `Math.floor(output.height * 0.8)`
- L70: `smaller.getContext("2d")!.drawImage(output, 0, 0, smaller.width, smaller.height)`
- L70: `smaller.getContext("2d")`
- L72: `ctx.drawImage(smaller, 0, 0)`
- L77: `[date.getFullYear(), date.getMonth() + 1, date.getDate(), date.getHours(), date.getMinutes(), date.getSeconds()].map((n) => String(n).padStart(2, "0")).join("-")`
- L77: `[date.getFullYear(), date.getMonth() + 1, date.getDate(), date.getHours(), date.getMinutes(), date.getSeconds()].map((n) => String(n).padStart(2, "0"))`
- L77: `date.getFullYear()`
- L77: `date.getMonth()`
- L77: `date.getDate()`
- L77: `date.getHours()`
- L77: `date.getMinutes()`
- L77: `date.getSeconds()`

Returns:

- L78: `new File([blob], `Screenshot-${stamp}.png`, { type: "image/png" })`

### filter

Source lines 57–57; nested in `captureRegion`. Synchronous function; may return a Promise.

Inputs: `node`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L57: `node.hasAttribute("data-capture-exclude")`

Returns:

- L57: `!(node instanceof Element && node.hasAttribute("data-capture-exclude"))`

### anonymous@64:38

Source lines 64–64; nested in `captureRegion`. Synchronous function; may return a Promise.

Inputs: `resolve`, `reject`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L64: `output.toBlob((b) => b ? resolve(b) : reject(new Error("Screenshot encoding failed.")), "image/png")`

Returns:

- L64: `output.toBlob((b) => b ? resolve(b) : reject(new Error("Screenshot encoding failed.")), "image/png")`

### anonymous@64:73

Source lines 64–64; nested in `anonymous@64:38`. Synchronous function; may return a Promise.

Inputs: `b`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L64: `resolve(b)`
- L64: `reject(new Error("Screenshot encoding failed."))`

Returns:

- L64: `b ? resolve(b) : reject(new Error("Screenshot encoding failed."))`

### anonymous@73:36

Source lines 73–73; nested in `captureRegion`. Synchronous function; may return a Promise.

Inputs: `resolve`, `reject`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L73: `output.toBlob((b) => b ? resolve(b) : reject(new Error("Screenshot encoding failed.")), "image/png")`

Returns:

- L73: `output.toBlob((b) => b ? resolve(b) : reject(new Error("Screenshot encoding failed.")), "image/png")`

### anonymous@73:71

Source lines 73–73; nested in `anonymous@73:36`. Synchronous function; may return a Promise.

Inputs: `b`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L73: `resolve(b)`
- L73: `reject(new Error("Screenshot encoding failed."))`

Returns:

- L73: `b ? resolve(b) : reject(new Error("Screenshot encoding failed."))`

### anonymous@77:134

Source lines 77–77; nested in `captureRegion`. Synchronous function; may return a Promise.

Inputs: `n`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L77: `String(n).padStart(2, "0")`
- L77: `String(n)`

Returns:

- L77: `String(n).padStart(2, "0")`

## src/features/e-learning/shared/stuwart/components/learning-markdown.ts

[Open source](../../../../../src/features/e-learning/shared/stuwart/components/learning-markdown.ts) · 138 lines · server or shared module

Dependencies: `mdast`.

### initialText

Source lines 3–6. Synchronous function; may return a Promise.

Inputs: `node: PhrasingContent | undefined`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L4: `node?.type === "text"` → `return node.value;`
- L5: `(node?.type === "strong" || node?.type === "emphasis") && node.children.length === 1 && node.children[0].type === "text"` → `return node.children[0].value;`

Returns:

- L4: `node.value`
- L5: `node.children[0].value`

### exampleKey

Source lines 9–19. Synchronous function; may return a Promise.

Inputs: `node: RootContent`.

Source comment: Exact structure/text identity only. No keyword matching, summaries or similarity threshold.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L18: `JSON.stringify(canonical(node))`
- L18: `canonical(node)`

Returns:

- L18: `JSON.stringify(canonical(node))`

### canonical

Source lines 10–17; nested in `exampleKey`. Synchronous function; may return a Promise.

Inputs: `value: unknown`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L11: `Array.isArray(value)` → `return value.map(canonical);`
- L12: `value && typeof value === "object"` → `{ const node = value as Record<string, unknown>; return Object.fromEntries(Object.entries(node).filter(([key]) => key !== "position").map(([key, item]) => [key, key === "value" && node.type !== "text" ? item : canonical(item)])); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L11: `Array.isArray(value)`
- L11: `value.map(canonical)`
- L14: `Object.fromEntries(Object.entries(node).filter(([key]) => key !== "position").map(([key, item]) => [key, key === "value" && node.type !== "text" ? item : canonical(item)]))`
- L14: `Object.entries(node).filter(([key]) => key !== "position").map(([key, item]) => [key, key === "value" && node.type !== "text" ? item : canonical(item)])`
- L14: `Object.entries(node).filter(([key]) => key !== "position")`
- L14: `Object.entries(node)`
- L16: `value.replace(/\s+/g, " ").trim()`
- L16: `value.replace(/\s+/g, " ")`

Returns:

- L11: `value.map(canonical)`
- L14: `Object.fromEntries(Object.entries(node).filter(([key]) => key !== "position").map(([key, item]) => [key, key === "value" && node.type !== "text" ? item : canonical(item)]))`
- L16: `typeof value === "string" ? value.replace(/\s+/g, " ").trim() : value`

### anonymous@14:61

Source lines 14–14; nested in `canonical`. Synchronous function; may return a Promise.

Inputs: `[key]`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L14: `key !== "position"`

### anonymous@14:96

Source lines 14–14; nested in `canonical`. Synchronous function; may return a Promise.

Inputs: `[key, item]`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L14: `canonical(item)`

Returns:

- L14: `[key, key === "value" && node.type !== "text" ? item : canonical(item)]`

### remarkLearningPresentation

Source lines 23–137. Synchronous function; may return a Promise.

Inputs: `options: LearningMarkdownOptions = {}`.

Source comment: Presentation transformations leave the answer and provenance in the HTTP response unchanged.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L24: `(root: Root, file: { value: unknown }) => { // The live service sometimes emits a standalone $$equation$$ on one line. // remark-math parses that as inline math; retain its value but request display rendering. for (const node of root.children) { if (node.type !== "paragraph" \|\| node.children.length !== 1 \|\| node.children[0].type !== "inlineMath") continue; const raw = String(file.value).slice(node.position?.start.offset, node.position?.end.offset).trim(); if (raw.startsWith("$$") && raw.endsWith`

### anonymous@24:10

Source lines 24–136; nested in `remarkLearningPresentation`. Synchronous function; may return a Promise.

Inputs: `root: Root`, `file: { value: unknown }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L28: `node.type !== "paragraph" || node.children.length !== 1 || node.children[0].type !== "inlineMath"` → `continue;`
- L30: `raw.startsWith("$$") && raw.endsWith("$$")` → `{ const math = node.children[0]; math.data = { ...math.data, hProperties: { ...math.data?.hProperties, className: ["language-math", "math-display"] } }; }`
- L51: `(original.type === "paragraph" || original.type === "heading") && marker.test(initialText(original.children[0]) ?? "")` → `{ const first = initialText(original.children[0])!.replace(marker, "").trimStart(); inExample = true; exampleHeading = { type: "heading", depth: 3, children: [{ type: "text", value: "Example" }] }; if (!first && original.children.length === 1) continue; const node: Paragraph = { type: "paragraph", children: [{ type: "text", value: first }, ...original.children.slice(1)] }; append(node); continue; `
- L55: `!first && original.children.length === 1` → `continue;`
- L60: `original.type === "heading"` → `{ inExample = false; // A marker with no content before another heading is not an empty learning section. exampleHeading = undefined; }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L29: `String(file.value).slice(node.position?.start.offset, node.position?.end.offset).trim()`
- L29: `String(file.value).slice(node.position?.start.offset, node.position?.end.offset)`
- L29: `String(file.value)`
- L30: `raw.startsWith("$$")`
- L30: `raw.endsWith("$$")`
- L51: `marker.test(initialText(original.children[0]) ?? "")`
- L51: `initialText(original.children[0])`
- L52: `initialText(original.children[0])!.replace(marker, "").trimStart()`
- L52: `initialText(original.children[0])!.replace(marker, "")`
- L52: `initialText(original.children[0])`
- L56: `original.children.slice(1)`
- L57: `append(node)`
- L65: `append(original)`
- L135: `walk(node)`

### append

Source lines 40–48; nested in `anonymous@24:10`. Synchronous function; may return a Promise.

Inputs: `node: RootContent`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L43: `inExample` → `exampleBlocks.add(key);`
- L45: `duplicate` → `return;`
- L46: `exampleHeading` → `{ output.push(exampleHeading); exampleHeading = undefined; }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L41: `exampleKey(node)`
- L42: `seenBlocks.has(key)`
- L42: `exampleBlocks.has(key)`
- L43: `exampleBlocks.add(key)`
- L44: `seenBlocks.add(key)`
- L46: `output.push(exampleHeading)`
- L47: `output.push(node)`

Returns:

- L45: `(void)`

### prose

Source lines 73–80; nested in `anonymous@24:10`. Synchronous function; may return a Promise.

Inputs: `node: PhrasingContent`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L74: `node.type === "text"` → `return node.value;`
- L75: `node.type === "emphasis" || node.type === "strong" || node.type === "delete"` → `{ const parts = node.children.map(prose); return parts.some((p) => p === null) ? null : parts.join(""); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L76: `node.children.map(prose)`
- L77: `parts.some((p) => p === null)`
- L77: `parts.join("")`

Returns:

- L74: `node.value`
- L77: `parts.some((p) => p === null) ? null : parts.join("")`
- L79: `null`

### anonymous@77:27

Source lines 77–77; nested in `prose`. Synchronous function; may return a Promise.

Inputs: `p`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L77: `p === null`

### slice

Source lines 81–94; nested in `anonymous@24:10`. Synchronous function; may return a Promise.

Inputs: `children: PhrasingContent[]`, `start: number`, `end: number`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L87: `to > from` → `{ if (child.type === "text") result.push({ ...child, value: child.value.slice(from, to) }); else if (child.type === "emphasis" || child.type === "strong" || child.type === "delete") result.push({ ...child, children: slice(child.children, from, to) }); }`
- L88: `child.type === "text"` → `result.push({ ...child, value: child.value.slice(from, to) });`
- L89: `child.type === "emphasis" || child.type === "strong" || child.type === "delete"` → `result.push({ ...child, children: slice(child.children, from, to) });`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L85: `prose(child)`
- L86: `Math.max(0, start - offset)`
- L86: `Math.min(length, end - offset)`
- L88: `result.push({ ...child, value: child.value.slice(from, to) })`
- L88: `child.value.slice(from, to)`
- L89: `result.push({ ...child, children: slice(child.children, from, to) })`
- L89: `slice(child.children, from, to)`

Returns:

- L93: `result`

### citeGroup

Source lines 95–120; nested in `anonymous@24:10`. Synchronous function; may return a Promise.

Inputs: `group: PhrasingContent[]`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L96: `!options.sourcesId` → `return group;`
- L103: `!sources.length || sources.some((source) => !source)` → `continue;`
- L108: `!fresh.length && last?.type === "text" && /^[\s.,;:!?]/.test(text.slice(match.index! + match[0].length))` → `last.value = last.value.trimEnd();`
- L111: `cited.has(source!.number)` → `continue;`
- L117: `!cursor` → `return group;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L97: `group.map(prose).join("")`
- L97: `group.map(prose)`
- L100: `text.matchAll(/\(([^()\n]+)\)/g)`
- L101: `options.citations?.find((s) => s.names.includes(match[1]))`
- L102: `match[1].split(/;\s*/).map((name) => options.citations?.find((s) => s.names.includes(name.trim())))`
- L102: `match[1].split(/;\s*/)`
- L103: `sources.some((source) => !source)`
- L104: `sources.filter((source) => !cited.has(source!.number))`
- L105: `slice(group, cursor, match.index!)`
- L107: `before.at(-1)`
- L108: `/^[\s.,;:!?]/.test(text.slice(match.index! + match[0].length))`
- L108: `text.slice(match.index! + match[0].length)`
- L108: `last.value.trimEnd()`
- L109: `result.push(...before)`
- L111: `cited.has(source!.number)`
- L112: `result.push({ type: "link", url: `#${options.sourcesId}`, children: [{ type: "text", value: `[${source!.number}]` }] })`
- L113: `cited.add(source!.number)`
- L118: `result.push(...slice(group, cursor, text.length))`
- L118: `slice(group, cursor, text.length)`

Returns:

- L96: `group`
- L117: `group`
- L119: `result`

### anonymous@101:47

Source lines 101–101; nested in `citeGroup`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L101: `s.names.includes(match[1])`

Returns:

- L101: `s.names.includes(match[1])`

### anonymous@102:70

Source lines 102–102; nested in `citeGroup`. Synchronous function; may return a Promise.

Inputs: `name`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L102: `options.citations?.find((s) => s.names.includes(name.trim()))`

Returns:

- L102: `options.citations?.find((s) => s.names.includes(name.trim()))`

### anonymous@102:104

Source lines 102–102; nested in `anonymous@102:70`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L102: `s.names.includes(name.trim())`
- L102: `name.trim()`

Returns:

- L102: `s.names.includes(name.trim())`

### anonymous@103:45

Source lines 103–103; nested in `citeGroup`. Synchronous function; may return a Promise.

Inputs: `source`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L103: `!source`

### anonymous@104:38

Source lines 104–104; nested in `citeGroup`. Synchronous function; may return a Promise.

Inputs: `source`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L104: `cited.has(source!.number)`

Returns:

- L104: `!cited.has(source!.number)`

### cite

Source lines 121–130; nested in `anonymous@24:10`. Synchronous function; may return a Promise.

Inputs: `children: PhrasingContent[]`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L125: `prose(child) !== null` → `group.push(child);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L125: `prose(child)`
- L125: `group.push(child)`
- L126: `result.push(...citeGroup(group), child)`
- L126: `citeGroup(group)`
- L128: `result.push(...citeGroup(group))`
- L128: `citeGroup(group)`

Returns:

- L129: `result`

### walk

Source lines 131–134; nested in `anonymous@24:10`. Synchronous function; may return a Promise.

Inputs: `node: RootContent`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L132: `node.type === "paragraph" || node.type === "heading" || node.type === "tableCell"` → `node.children = cite(node.children);`
- L133: `"children" in node` → `for (const child of node.children) walk(child as RootContent);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L132: `cite(node.children)`
- L133: `walk(child as RootContent)`

## src/features/e-learning/shared/stuwart/components/lecture-content.ts

[Open source](../../../../../src/features/e-learning/shared/stuwart/components/lecture-content.ts) · 42 lines · server or shared module

### readEducationalContent

Source lines 19–41. Synchronous function; may return a Promise.

Inputs: `value: unknown`.

Source comment: Strict, bounded validation before rendering untrusted optional content. Invalid payloads use reply text.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L33: `!object(value) || value.version !== 1 || !["lecture_board", "quick_answer", "worked_example", "revision_notes", "quiz", "general_response"].includes(String(value.type)) || !optional(value, ["title", "description", "course", "topic", "text", "introduction", "bigIdea"])` → `return null;`
- L34: `value[key] !== undefined && !list(value[key], string)` → `return null;`
- L35: `value.sections !== undefined && !list(value.sections, s => object(s) && optional(s, ["heading"]) && list(s.blocks, block))` → `return null;`
- L36: `value.examples !== undefined && !list(value.examples, e => object(e) && string(e.problem) && optional(e, ["title", "given", "required", "principle", "answer", "explanation"]) && (e.steps === undefined || list(e.steps, string)))` → `return null;`
- L37: `value.questions !== undefined && !list(value.questions, q => object(q) && string(q.id) && string(q.question) && ["multiple_choice", "short_answer", "true_false"].includes(String(q.kind)) && (q.options === undefined || list(q.options, string)) && (q.kind !== "multiple_choice" || (Array.isArray(q.options) && q.options.length > 0)))` → `return null;`
- L39: `!hasContent && !["quick_answer", "general_response"].includes(String(value.type))` → `return null;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L33: `object(value)`
- L33: `["lecture_board", "quick_answer", "worked_example", "revision_notes", "quiz", "general_response"].includes(String(value.type))`
- L33: `String(value.type)`
- L33: `optional(value, ["title", "description", "course", "topic", "text", "introduction", "bigIdea"])`
- L34: `list(value[key], string)`
- L35: `list(value.sections, s => object(s) && optional(s, ["heading"]) && list(s.blocks, block))`
- L36: `list(value.examples, e => object(e) && string(e.problem) && optional(e, ["title", "given", "required", "principle", "answer", "explanation"]) && (e.steps === undefined \|\| list(e.steps, string)))`
- L37: `list(value.questions, q => object(q) && string(q.id) && string(q.question) && ["multiple_choice", "short_answer", "true_false"].includes(String(q.kind)) && (q.options === undefined \|\| list(q.options, string)) && (q.kind !== "multiple_choice" \|\| (Array.isArray(q.options) && q.options.length > 0)))`
- L38: `["title", "description", "text", "introduction", "bigIdea"].some(key => typeof value[key] === "string" && (value[key] as string).trim())`
- L38: `["objectives", "sections", "examples", "takeaways", "questions"].some(key => Array.isArray(value[key]) && (value[key] as unknown[]).length > 0)`
- L39: `["quick_answer", "general_response"].includes(String(value.type))`
- L39: `String(value.type)`

Returns:

- L33: `null`
- L34: `null`
- L35: `null`
- L36: `null`
- L37: `null`
- L39: `null`
- L40: `value as unknown as EducationalContent`

### string

Source lines 21–21; nested in `readEducationalContent`. Synchronous function; may return a Promise.

Inputs: `v: unknown`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L21: `typeof v === "string" && v.length <= 50000`

### list

Source lines 22–22; nested in `readEducationalContent`. Synchronous function; may return a Promise.

Inputs: `v: unknown`, `check: (v: unknown) => boolean`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L22: `Array.isArray(v)`
- L22: `v.every(check)`

Returns:

- L22: `Array.isArray(v) && v.length <= 200 && v.every(check)`

### object

Source lines 23–23; nested in `readEducationalContent`. Synchronous function; may return a Promise.

Inputs: `v: unknown`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L23: `Array.isArray(v)`

Returns:

- L23: `!!v && typeof v === "object" && !Array.isArray(v)`

### optional

Source lines 24–24; nested in `readEducationalContent`. Synchronous function; may return a Promise.

Inputs: `v: Record<string, unknown>`, `keys: string[]`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L24: `keys.every(k => v[k] === undefined \|\| string(v[k]))`

Returns:

- L24: `keys.every(k => v[k] === undefined \|\| string(v[k]))`

### anonymous@24:79

Source lines 24–24; nested in `optional`. Synchronous function; may return a Promise.

Inputs: `k`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L24: `string(v[k])`

Returns:

- L24: `v[k] === undefined \|\| string(v[k])`

### math

Source lines 25–25; nested in `readEducationalContent`. Synchronous function; may return a Promise.

Inputs: `v: unknown`, `depth = 0`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L25: `string(v)`
- L25: `object(v)`
- L25: `["fraction", "superscript", "subscript", "root", "row"].includes(String(v.kind))`
- L25: `String(v.kind)`
- L25: `list(v.children, child => math(child, depth + 1))`

Returns:

- L25: `++nodes <= 1000 && depth < 12 && (string(v) \|\| (object(v) && ["fraction", "superscript", "subscript", "root", "row"].includes(String(v.kind)) && list(v.children, child => math(child, depth + 1)) && (v.kind === "row" \|\| (v.children as unknown[]).length === (v.kind === "root" ? 1 : 2))))`

### anonymous@25:214

Source lines 25–25; nested in `math`. Synchronous function; may return a Promise.

Inputs: `child`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L25: `math(child, depth + 1)`

Returns:

- L25: `math(child, depth + 1)`

### block

Source lines 26–32; nested in `readEducationalContent`. Synchronous function; may return a Promise.

Inputs: `v: unknown`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L27: `!object(v)` → `return false;`
- L28: `["text", "definition", "note", "example", "analogy"].includes(String(v.kind))` → `return string(v.text) && optional(v, ["title"]);`
- L29: `v.kind === "equation"` → `return string(v.text) && (v.math === undefined || math(v.math));`
- L30: `v.kind === "image"` → `return string(v.url) && /^https:\/\//i.test(v.url) && string(v.alt) && optional(v, ["caption"]);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L27: `object(v)`
- L28: `["text", "definition", "note", "example", "analogy"].includes(String(v.kind))`
- L28: `String(v.kind)`
- L28: `string(v.text)`
- L28: `optional(v, ["title"])`
- L29: `string(v.text)`
- L29: `math(v.math)`
- L30: `string(v.url)`
- L30: `/^https:\/\//i.test(v.url)`
- L30: `string(v.alt)`
- L30: `optional(v, ["caption"])`
- L31: `optional(v, ["title"])`
- L31: `list(v.columns, string)`
- L31: `list(v.rows, row => list(row, string) && (row as unknown[]).length === (v.columns as unknown[]).length)`

Returns:

- L27: `false`
- L28: `string(v.text) && optional(v, ["title"])`
- L29: `string(v.text) && (v.math === undefined \|\| math(v.math))`
- L30: `string(v.url) && /^https:\/\//i.test(v.url) && string(v.alt) && optional(v, ["caption"])`
- L31: `v.kind === "table" && optional(v, ["title"]) && list(v.columns, string) && list(v.rows, row => list(row, string) && (row as unknown[]).length === (v.columns as unknown[]).length)`

### anonymous@31:100

Source lines 31–31; nested in `block`. Synchronous function; may return a Promise.

Inputs: `row`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L31: `list(row, string)`

Returns:

- L31: `list(row, string) && (row as unknown[]).length === (v.columns as unknown[]).length`

### anonymous@35:61

Source lines 35–35; nested in `readEducationalContent`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L35: `object(s)`
- L35: `optional(s, ["heading"])`
- L35: `list(s.blocks, block)`

Returns:

- L35: `object(s) && optional(s, ["heading"]) && list(s.blocks, block)`

### anonymous@36:61

Source lines 36–36; nested in `readEducationalContent`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L36: `object(e)`
- L36: `string(e.problem)`
- L36: `optional(e, ["title", "given", "required", "principle", "answer", "explanation"])`
- L36: `list(e.steps, string)`

Returns:

- L36: `object(e) && string(e.problem) && optional(e, ["title", "given", "required", "principle", "answer", "explanation"]) && (e.steps === undefined \|\| list(e.steps, string))`

### anonymous@37:63

Source lines 37–37; nested in `readEducationalContent`. Synchronous function; may return a Promise.

Inputs: `q`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L37: `object(q)`
- L37: `string(q.id)`
- L37: `string(q.question)`
- L37: `["multiple_choice", "short_answer", "true_false"].includes(String(q.kind))`
- L37: `String(q.kind)`
- L37: `list(q.options, string)`
- L37: `Array.isArray(q.options)`

Returns:

- L37: `object(q) && string(q.id) && string(q.question) && ["multiple_choice", "short_answer", "true_false"].includes(String(q.kind)) && (q.options === undefined \|\| list(q.options, string)) && (q.kind !== "multiple_choice" \|\| (Array.isArray(q.options) && q.options.length > 0))`

### anonymous@38:87

Source lines 38–38; nested in `readEducationalContent`. Synchronous function; may return a Promise.

Inputs: `key`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L38: `(value[key] as string).trim()`

Returns:

- L38: `typeof value[key] === "string" && (value[key] as string).trim()`

### anonymous@38:232

Source lines 38–38; nested in `readEducationalContent`. Synchronous function; may return a Promise.

Inputs: `key`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L38: `Array.isArray(value[key])`

Returns:

- L38: `Array.isArray(value[key]) && (value[key] as unknown[]).length > 0`

## src/features/e-learning/student/study-zone/components/office/document-access.ts

[Open source](../../../../../src/features/e-learning/student/study-zone/components/office/document-access.ts) · 31 lines · server or shared module

### requestDocumentUrl

Source lines 8–18. Async function.

Inputs: `id: string`, `inline: boolean`.

Source comment: Messages for refused requests (4xx) are written for students and are shown as-is; anything else becomes a generic
message so no technical detail reaches the page.

Direct database API call sites: **0**. Recognized external service call sites: **1**. These are syntactic counts, not runtime totals.

Branches and failures:

- L13: throws `new Error("Couldn't reach the server. Check your connection and try again.")`
- L16: `res.ok && body.url` → `return body.url;`
- L17: throws `new Error(res.status < 500 && body.error ? body.error : GENERIC_ERROR)`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L11: `fetch(`/api/e-learning/documents/${id}/access${inline ? "?inline=1" : ""}`, { cache: "no-store" })`
- L15: `res.json().catch(() => ({}))`
- L15: `res.json()`

Returns:

- L16: `body.url`

### anonymous@15:40

Source lines 15–15; nested in `requestDocumentUrl`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L15: `({})`

### fetchDocumentBytes

Source lines 21–30. Async function.

Inputs: `id: string`.

Source comment: The file's bytes, for formats the browser can't display itself (PowerPoint / Word are rendered from these).

Direct database API call sites: **0**. Recognized external service call sites: **1**. These are syntactic counts, not runtime totals.

Branches and failures:

- L25: `!res.ok` → `throw new Error();`
- L25: throws `new Error()`
- L28: throws `new Error(GENERIC_ERROR)`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L22: `requestDocumentUrl(id, true)`
- L24: `fetch(url, { cache: "no-store" })`
- L26: `res.arrayBuffer()`

Returns:

- L26: `await res.arrayBuffer()`

## src/features/e-learning/student/study-zone/components/office/docx.ts

[Open source](../../../../../src/features/e-learning/student/study-zone/components/office/docx.ts) · 168 lines · server or shared module

Dependencies: `./zip`, `./ooxml`.

### val

Source lines 10–10. Synchronous function; may return a Promise.

Inputs: `el: Element | null | undefined`, `name = "val"`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L10: `el?.getAttributeNS(W_NS, name)`
- L10: `el?.getAttribute(`w:${name}`)`

Returns:

- L10: `el?.getAttributeNS(W_NS, name) \|\| el?.getAttribute(`w:${name}`) \|\| null`

### flag

Source lines 12–12. Synchronous function; may return a Promise.

Inputs: `el: Element | null`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L12: `["0", "false", "off"].includes(val(el) ?? "")`
- L12: `val(el)`

Returns:

- L12: `(el ? !["0", "false", "off"].includes(val(el) ?? "") : null)`

### runProps

Source lines 23–33. Synchronous function; may return a Promise.

Inputs: `rPr: Element | null`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L25: `!rPr` → `return out;`
- L26: `b !== null` → `out.bold = b;`
- L27: `i !== null` → `out.italic = i;`
- L28: `s !== null` → `out.strike = s;`
- L29: `u` → `out.underline = val(u) !== "none";`
- L30: `c` → `out.color = c === "auto" ? null : hex(c);`
- L31: `sz` → `out.sizePt = sz / 2;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L26: `flag(kid(rPr, "b"))`
- L26: `kid(rPr, "b")`
- L27: `flag(kid(rPr, "i"))`
- L27: `kid(rPr, "i")`
- L28: `flag(kid(rPr, "strike"))`
- L28: `kid(rPr, "strike")`
- L29: `kid(rPr, "u")`
- L29: `val(u)`
- L30: `val(kid(rPr, "color"))`
- L30: `kid(rPr, "color")`
- L30: `hex(c)`
- L31: `Number(val(kid(rPr, "sz")))`
- L31: `val(kid(rPr, "sz"))`
- L31: `kid(rPr, "sz")`

Returns:

- L25: `out`
- L32: `out`

### toRoman

Source lines 37–39. Synchronous function; may return a Promise.

Inputs: `n: number`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L38: `[[1000, "m"], [900, "cm"], [500, "d"], [400, "cd"], [100, "c"], [90, "xc"], [50, "l"], [40, "xl"], [10, "x"], [9, "ix"], [5, "v"], [4, "iv"], [1, "i"]].reduce((s, [k, r]) => { while (n >= (k as number)) { s += r; n -= k as number; } return s; }, "")`

Returns:

- L38: `[[1000, "m"], [900, "cm"], [500, "d"], [400, "cd"], [100, "c"], [90, "xc"], [50, "l"], [40, "xl"], [10, "x"], [9, "ix"], [5, "v"], [4, "iv"], [1, "i"]].reduce((s, [k, r]) => { while (n >= (k as number)) { s += r; n -= k as number; } return s; }, "")`

### anonymous@38:169

Source lines 38–38; nested in `toRoman`. Synchronous function; may return a Promise.

Inputs: `s`, `[k, r]`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L38: `s`

### formatNumber

Source lines 40–46. Synchronous function; may return a Promise.

Inputs: `fmt: string`, `n: number`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L41: `fmt === "lowerLetter"` → `return String.fromCharCode(96 + ((n - 1) % 26) + 1);`
- L42: `fmt === "upperLetter"` → `return String.fromCharCode(64 + ((n - 1) % 26) + 1);`
- L43: `fmt === "lowerRoman"` → `return toRoman(n);`
- L44: `fmt === "upperRoman"` → `return toRoman(n).toUpperCase();`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L41: `String.fromCharCode(96 + ((n - 1) % 26) + 1)`
- L42: `String.fromCharCode(64 + ((n - 1) % 26) + 1)`
- L43: `toRoman(n)`
- L44: `toRoman(n).toUpperCase()`
- L44: `toRoman(n)`
- L45: `String(n)`

Returns:

- L41: `String.fromCharCode(96 + ((n - 1) % 26) + 1)`
- L42: `String.fromCharCode(64 + ((n - 1) % 26) + 1)`
- L43: `toRoman(n)`
- L44: `toRoman(n).toUpperCase()`
- L45: `String(n)`

### bulletText

Source lines 49–54. Synchronous function; may return a Promise.

Inputs: `text: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L51: `!text || text === "·"` → `return "•";`
- L52: `c >= 0xf000 && c <= 0xf0ff` → `return SYMBOL_BULLETS[c] ?? "•";`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L50: `text.charCodeAt(0)`

Returns:

- L51: `"•"`
- L52: `SYMBOL_BULLETS[c] ?? "•"`
- L53: `text`

### readDocx

Source lines 56–167. Async function.

Inputs: `buffer: ArrayBuffer`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L60: `!body` → `throw new Error("Not a Word document");`
- L60: throws `new Error("Not a Word document")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L57: `openZip(buffer)`
- L58: `readXml(zip, "word/document.xml")`
- L59: `desc(doc, "body")`
- L61: `readRels(zip, "word/document.xml")`
- L62: `readXml(zip, "word/styles.xml")`
- L63: `readXml(zip, "word/numbering.xml")`
- L67: `desc(stylesDoc, "style")`
- L68: `styles.set(val(s, "styleId") ?? "", { name: (val(kid(s, "name")) ?? "").toLowerCase(), basedOn: val(kid(s, "basedOn")), rPr: kid(s, "rPr"), pPr: kid(s, "pPr") })`
- L68: `val(s, "styleId")`
- L68: `(val(kid(s, "name")) ?? "").toLowerCase()`
- L68: `val(kid(s, "name"))`
- L68: `kid(s, "name")`
- L68: `val(kid(s, "basedOn"))`
- L68: `kid(s, "basedOn")`
- L68: `kid(s, "rPr")`
- L68: `kid(s, "pPr")`
- L75: `[...styles.entries()].find(([, s]) => s.name === "normal")`
- L75: `styles.entries()`
- L76: `runProps(desc(desc(stylesDoc, "rPrDefault")[0], "rPr")[0] ?? null)`
- L76: `desc(desc(stylesDoc, "rPrDefault")[0], "rPr")`
- L76: `desc(stylesDoc, "rPrDefault")`
- L77: `[...chain(defaultStyle)].reverse().reduce((a, s) => ({ ...a, ...runProps(s.rPr) }), {} as RunProps)`
- L77: `[...chain(defaultStyle)].reverse()`
- L77: `chain(defaultStyle)`
- L80: `desc(numberingDoc, "abstractNum").map((a) => [val(a, "abstractNumId"), a])`
- L80: `desc(numberingDoc, "abstractNum")`
- L81: `desc(numberingDoc, "num").map((n) => [val(n, "numId"), abstracts.get(val(kid(n, "abstractNumId")))])`
- L81: `desc(numberingDoc, "num")`
- L166: `blocks(body)`

Returns:

- L166: `{ blocks: await blocks(body), baseSizePt, objectUrls: urls }`

### chain

Source lines 70–74; nested in `readDocx`. Synchronous function; may return a Promise.

Inputs: `id: string | null`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L72: `styles.get(id)`
- L72: `styles.get(s.basedOn)`
- L72: `out.push(s)`

Returns:

- L73: `out`

### anonymous@75:51

Source lines 75–75; nested in `readDocx`. Synchronous function; may return a Promise.

Inputs: `[, s]`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L75: `s.name === "normal"`

### anonymous@77:85

Source lines 77–77; nested in `readDocx`. Synchronous function; may return a Promise.

Inputs: `a`, `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L77: `runProps(s.rPr)`

Returns:

- L77: `({ ...a, ...runProps(s.rPr) })`

### anonymous@80:67

Source lines 80–80; nested in `readDocx`. Synchronous function; may return a Promise.

Inputs: `a`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L80: `val(a, "abstractNumId")`

Returns:

- L80: `[val(a, "abstractNumId"), a]`

### anonymous@81:54

Source lines 81–81; nested in `readDocx`. Synchronous function; may return a Promise.

Inputs: `n`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L81: `val(n, "numId")`
- L81: `abstracts.get(val(kid(n, "abstractNumId")))`
- L81: `val(kid(n, "abstractNumId"))`
- L81: `kid(n, "abstractNumId")`

Returns:

- L81: `[val(n, "numId"), abstracts.get(val(kid(n, "abstractNumId")))]`

### marker

Source lines 83–99; nested in `readDocx`. Synchronous function; may return a Promise.

Inputs: `numId: string`, `level: number`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L85: `!lvl` → `return null;`
- L88: `fmt === "bullet"` → `return bulletText(text);`
- L89: `fmt === "none"` → `return "";`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L84: `kids(nums.get(numId) ?? null, "lvl").find((l) => Number(val(l, "ilvl")) === level)`
- L84: `kids(nums.get(numId) ?? null, "lvl")`
- L84: `nums.get(numId)`
- L86: `val(kid(lvl, "numFmt"))`
- L86: `kid(lvl, "numFmt")`
- L87: `val(kid(lvl, "lvlText"))`
- L87: `kid(lvl, "lvlText")`
- L88: `bulletText(text)`
- L90: `counters.get(numId)`
- L91: `Number(val(kid(lvl, "start")))`
- L91: `val(kid(lvl, "start"))`
- L91: `kid(lvl, "start")`
- L93: `counters.set(numId, c)`
- L94: `text.replace(/%(\d)/g, (_, d: string) => { const l = Number(d) - 1; const f = val(kid(kids(nums.get(numId) ?? null, "lvl").find((x) => Number(val(x, "ilvl")) === l) ?? null, "numFmt")) ?? "decimal"; return formatNumber(f, c[l] ?? 1); })`

Returns:

- L85: `null`
- L88: `bulletText(text)`
- L89: `""`
- L94: `text.replace(/%(\d)/g, (_, d: string) => { const l = Number(d) - 1; const f = val(kid(kids(nums.get(numId) ?? null, "lvl").find((x) => Number(val(x, "ilvl")) === l) ?? null, "numFmt")) ?? "decimal"; return formatNumber(f, c[l] ?? 1); })`

### anonymous@84:59

Source lines 84–84; nested in `marker`. Synchronous function; may return a Promise.

Inputs: `l`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L84: `Number(val(l, "ilvl"))`
- L84: `val(l, "ilvl")`

Returns:

- L84: `Number(val(l, "ilvl")) === level`

### anonymous@94:35

Source lines 94–98; nested in `marker`. Synchronous function; may return a Promise.

Inputs: `_`, `d: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L95: `Number(d)`
- L96: `val(kid(kids(nums.get(numId) ?? null, "lvl").find((x) => Number(val(x, "ilvl")) === l) ?? null, "numFmt"))`
- L96: `kid(kids(nums.get(numId) ?? null, "lvl").find((x) => Number(val(x, "ilvl")) === l) ?? null, "numFmt")`
- L96: `kids(nums.get(numId) ?? null, "lvl").find((x) => Number(val(x, "ilvl")) === l)`
- L96: `kids(nums.get(numId) ?? null, "lvl")`
- L96: `nums.get(numId)`
- L97: `formatNumber(f, c[l] ?? 1)`

Returns:

- L97: `formatNumber(f, c[l] ?? 1)`

### anonymous@96:67

Source lines 96–96; nested in `anonymous@94:35`. Synchronous function; may return a Promise.

Inputs: `x`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L96: `Number(val(x, "ilvl"))`
- L96: `val(x, "ilvl")`

Returns:

- L96: `Number(val(x, "ilvl")) === l`

### paragraph

Source lines 101–144; nested in `readDocx`. Async function.

Inputs: `p: Element`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L102: `kid(p, "pPr")`
- L103: `chain(val(kid(pPr, "pStyle")) ?? defaultStyle)`
- L103: `val(kid(pPr, "pStyle"))`
- L103: `kid(pPr, "pStyle")`
- L105: `[pPr, ...styleChain.map((s) => s.pPr)].map((e) => val(kid(e, "outlineLvl"))).find((v) => v !== null)`
- L105: `[pPr, ...styleChain.map((s) => s.pPr)].map((e) => val(kid(e, "outlineLvl")))`
- L105: `styleChain.map((s) => s.pPr)`
- L106: `/^heading (\d)$/.exec(styleName)`
- L106: `String(Number(outline) + 1)`
- L106: `Number(outline)`
- L108: `Number(heading)`
- L111: `pick((e) => val(kid(e, "jc")))`
- L112: `[pPr, ...styleChain.map((s) => s.pPr)].map((e) => kid(e, "numPr")).find((e) => e)`
- L112: `[pPr, ...styleChain.map((s) => s.pPr)].map((e) => kid(e, "numPr"))`
- L112: `styleChain.map((s) => s.pPr)`
- L113: `val(kid(numPr ?? null, "numId"))`
- L113: `kid(numPr ?? null, "numId")`
- L114: `Number(val(kid(numPr ?? null, "ilvl")) ?? 0)`
- L114: `val(kid(numPr ?? null, "ilvl"))`
- L114: `kid(numPr ?? null, "ilvl")`
- L115: `marker(numId, level)`
- L116: `Number(pick((e) => val(kid(e, "ind"), "left") ?? val(kid(e, "ind"), "start")) ?? 0)`
- L116: `pick((e) => val(kid(e, "ind"), "left") ?? val(kid(e, "ind"), "start"))`
- L118: `[...styleChain].reverse().reduce((a, s) => ({ ...a, ...runProps(s.rPr) }), {} as RunProps)`
- L118: `[...styleChain].reverse()`
- L142: `walk(p)`

Returns:

- L143: `{ kind: "para", variant, align, list: listMarker !== null ? { level, marker: listMarker } : null, indentPt: listMarker !== null ? 0 : indentTwips / 20, runs }`

### anonymous@105:45

Source lines 105–105; nested in `paragraph`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L105: `s.pPr`

### anonymous@105:64

Source lines 105–105; nested in `paragraph`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L105: `val(kid(e, "outlineLvl"))`
- L105: `kid(e, "outlineLvl")`

Returns:

- L105: `val(kid(e, "outlineLvl"))`

### anonymous@105:103

Source lines 105–105; nested in `paragraph`. Synchronous function; may return a Promise.

Inputs: `v`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L105: `v !== null`

### pick

Source lines 110–110; nested in `paragraph`. Synchronous function; may return a Promise.

Inputs: `f: (e: Element) => string | null`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L110: `[pPr, ...styleChain.map((s) => s.pPr)].map((e) => (e ? f(e) : null)).find((v) => v !== null && v !== undefined)`
- L110: `[pPr, ...styleChain.map((s) => s.pPr)].map((e) => (e ? f(e) : null))`
- L110: `styleChain.map((s) => s.pPr)`

Returns:

- L110: `[pPr, ...styleChain.map((s) => s.pPr)].map((e) => (e ? f(e) : null)).find((v) => v !== null && v !== undefined) ?? null`

### anonymous@110:80

Source lines 110–110; nested in `pick`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L110: `s.pPr`

### anonymous@110:99

Source lines 110–110; nested in `pick`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L110: `f(e)`

Returns:

- L110: `(e ? f(e) : null)`

### anonymous@110:130

Source lines 110–110; nested in `pick`. Synchronous function; may return a Promise.

Inputs: `v`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L110: `v !== null && v !== undefined`

### anonymous@111:30

Source lines 111–111; nested in `paragraph`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L111: `val(kid(e, "jc"))`
- L111: `kid(e, "jc")`

Returns:

- L111: `val(kid(e, "jc"))`

### anonymous@112:43

Source lines 112–112; nested in `paragraph`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L112: `s.pPr`

### anonymous@112:62

Source lines 112–112; nested in `paragraph`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L112: `kid(e, "numPr")`

Returns:

- L112: `kid(e, "numPr")`

### anonymous@112:91

Source lines 112–112; nested in `paragraph`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L112: `e`

### anonymous@116:37

Source lines 116–116; nested in `paragraph`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L116: `val(kid(e, "ind"), "left")`
- L116: `kid(e, "ind")`
- L116: `val(kid(e, "ind"), "start")`
- L116: `kid(e, "ind")`

Returns:

- L116: `val(kid(e, "ind"), "left") ?? val(kid(e, "ind"), "start")`

### anonymous@118:82

Source lines 118–118; nested in `paragraph`. Synchronous function; may return a Promise.

Inputs: `a`, `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L118: `runProps(s.rPr)`

Returns:

- L118: `({ ...a, ...runProps(s.rPr) })`

### walk

Source lines 120–141; nested in `paragraph`. Async function.

Inputs: `el: Element`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L122: `c.localName === "r"` → `{ const rProps = { ...base, ...chain(val(kid(kid(c, "rPr"), "rStyle"))).reverse().reduce((a, s) => ({ ...a, ...runProps(s.rPr) }), {} as RunProps), ...runProps(kid(c, "rPr")) }; const style = { bold: !!rProps.bold, italic: !!rProps.italic, underline: !!rProps.underline, strike: !!rProps.strike, color: rProps.color ?? null, sizePt: rProps.sizePt ?? null }; for (const part of [...c.children]) { if (`
- L126: `part.localName === "t"` → `runs.push({ ...style, text: part.textContent ?? "" });`
- L127: `part.localName === "tab"` → `runs.push({ ...style, text: "\t" });`
- L128: `part.localName === "br" || part.localName === "cr"` → `runs.push({ ...style, text: "", lineBreak: true });`
- L129: `part.localName === "drawing" || part.localName === "pict"` → `{ const blip = desc(part, "blip")[0]; const target = rels.get(relAttr(blip, "embed") ?? "")?.target; const src = target ? await imageUrl(zip, target, urls) : null; const extent = desc(part, "extent")[0]; if (src) runs.push({ ...style, text: "", image: { src, width: Number(attr(extent, "cx") ?? 0) / 9525, height: Number(attr(extent, "cy") ?? 0) / 9525 } }); }`
- L134: `src` → `runs.push({ ...style, text: "", image: { src, width: Number(attr(extent, "cx") ?? 0) / 9525, height: Number(attr(extent, "cy") ?? 0) / 9525 } });`
- L137: `["hyperlink", "ins", "smartTag", "fldSimple", "customXml", "sdt", "sdtContent"].includes(c.localName)` → `{ await walk(c); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L123: `chain(val(kid(kid(c, "rPr"), "rStyle"))).reverse().reduce((a, s) => ({ ...a, ...runProps(s.rPr) }), {} as RunProps)`
- L123: `chain(val(kid(kid(c, "rPr"), "rStyle"))).reverse()`
- L123: `chain(val(kid(kid(c, "rPr"), "rStyle")))`
- L123: `val(kid(kid(c, "rPr"), "rStyle"))`
- L123: `kid(kid(c, "rPr"), "rStyle")`
- L123: `kid(c, "rPr")`
- L123: `runProps(kid(c, "rPr"))`
- L123: `kid(c, "rPr")`
- L126: `runs.push({ ...style, text: part.textContent ?? "" })`
- L127: `runs.push({ ...style, text: "\t" })`
- L128: `runs.push({ ...style, text: "", lineBreak: true })`
- L130: `desc(part, "blip")`
- L131: `rels.get(relAttr(blip, "embed") ?? "")`
- L131: `relAttr(blip, "embed")`
- L132: `imageUrl(zip, target, urls)`
- L133: `desc(part, "extent")`
- L134: `runs.push({ ...style, text: "", image: { src, width: Number(attr(extent, "cx") ?? 0) / 9525, height: Number(attr(extent, "cy") ?? 0) / 9525 } })`
- L134: `Number(attr(extent, "cx") ?? 0)`
- L134: `attr(extent, "cx")`
- L134: `Number(attr(extent, "cy") ?? 0)`
- L134: `attr(extent, "cy")`
- L137: `["hyperlink", "ins", "smartTag", "fldSimple", "customXml", "sdt", "sdtContent"].includes(c.localName)`
- L138: `walk(c)`

### anonymous@123:98

Source lines 123–123; nested in `walk`. Synchronous function; may return a Promise.

Inputs: `a`, `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L123: `runProps(s.rPr)`

Returns:

- L123: `({ ...a, ...runProps(s.rPr) })`

### blocks

Source lines 146–164; nested in `readDocx`. Async function.

Inputs: `container: Element`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L149: `el.localName === "p"` → `out.push(await paragraph(el));`
- L150: `el.localName === "tbl"` → `{ const rows: DocxBlock[][][] = []; for (const tr of kids(el, "tr")) { const cells: DocxBlock[][] = []; for (const tc of kids(tr, "tc")) cells.push(await blocks(tc)); rows.push(cells); } out.push({ kind: "table", rows }); }`
- L158: `el.localName === "sdt"` → `{ const content = kid(el, "sdtContent"); if (content) out.push(...(await blocks(content))); }`
- L160: `content` → `out.push(...(await blocks(content)));`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L149: `out.push(await paragraph(el))`
- L149: `paragraph(el)`
- L152: `kids(el, "tr")`
- L154: `kids(tr, "tc")`
- L154: `cells.push(await blocks(tc))`
- L154: `blocks(tc)`
- L155: `rows.push(cells)`
- L157: `out.push({ kind: "table", rows })`
- L159: `kid(el, "sdtContent")`
- L160: `out.push(...(await blocks(content)))`
- L160: `blocks(content)`

Returns:

- L163: `out`

## src/features/e-learning/student/study-zone/components/office/ooxml.ts

[Open source](../../../../../src/features/e-learning/student/study-zone/components/office/ooxml.ts) · 100 lines · server or shared module

Dependencies: `./zip`.

### parseXml

Source lines 8–10. Synchronous function; may return a Promise.

Inputs: `text: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L9: `new DOMParser().parseFromString(text, "application/xml")`

Returns:

- L9: `new DOMParser().parseFromString(text, "application/xml")`

### kids

Source lines 12–12. Synchronous function; may return a Promise.

Inputs: `el: Element | null | undefined`, `name: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L12: `[...el.children].filter((c) => c.localName === name)`

Returns:

- L12: `(el ? [...el.children].filter((c) => c.localName === name) : [])`

### anonymous@12:112

Source lines 12–12; nested in `kids`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L12: `c.localName === name`

### kid

Source lines 13–13. Synchronous function; may return a Promise.

Inputs: `el: Element | null | undefined`, `name: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L13: `kids(el, name)`

Returns:

- L13: `kids(el, name)[0] ?? null`

### path

Source lines 15–15. Synchronous function; may return a Promise.

Inputs: `el: Element | null | undefined`, `...names: string[]`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L15: `names.reduce<Element \| null>((e, n) => kid(e, n), el ?? null)`

Returns:

- L15: `names.reduce<Element \| null>((e, n) => kid(e, n), el ?? null)`

### anonymous@15:122

Source lines 15–15; nested in `path`. Synchronous function; may return a Promise.

Inputs: `e`, `n`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L15: `kid(e, n)`

Returns:

- L15: `kid(e, n)`

### desc

Source lines 16–16. Synchronous function; may return a Promise.

Inputs: `el: Element | Document | null | undefined`, `name: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L16: `el.getElementsByTagNameNS("*", name)`

Returns:

- L16: `(el ? [...el.getElementsByTagNameNS("*", name)] : [])`

### attr

Source lines 17–17. Synchronous function; may return a Promise.

Inputs: `el: Element | null | undefined`, `name: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L17: `el?.getAttribute(name)`

Returns:

- L17: `el?.getAttribute(name) ?? null`

### num

Source lines 18–21. Synchronous function; may return a Promise.

Inputs: `el: Element | null | undefined`, `name: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `attr(el, name)`
- L20: `Number.isNaN(Number(v))`
- L20: `Number(v)`
- L20: `Number(v)`

Returns:

- L20: `v === null \|\| v === "" \|\| Number.isNaN(Number(v)) ? null : Number(v)`

### relAttr

Source lines 23–23. Synchronous function; may return a Promise.

Inputs: `el: Element | null | undefined`, `name: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L23: `el?.getAttributeNS(R_NS, name)`
- L23: `el?.getAttribute(`r:${name}`)`

Returns:

- L23: `el?.getAttributeNS(R_NS, name) \|\| el?.getAttribute(`r:${name}`) \|\| null`

### readXml

Source lines 25–28. Async function.

Inputs: `zip: ZipArchive`, `name: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L26: `zip.text(name)`
- L27: `parseXml(text)`

Returns:

- L27: `text ? parseXml(text) : null`

### resolvePath

Source lines 31–39. Synchronous function; may return a Promise.

Inputs: `fromFile: string`, `target: string`.

Source comment: "ppt/slides/slide1.xml" + "../media/image1.png" -> "ppt/media/image1.png"

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L32: `target.startsWith("/")` → `return target.slice(1);`
- L35: `seg === ".."` → `parts.pop();`
- L36: `seg !== "."` → `parts.push(seg);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L32: `target.startsWith("/")`
- L32: `target.slice(1)`
- L33: `fromFile.split("/").slice(0, -1)`
- L33: `fromFile.split("/")`
- L34: `target.split("/")`
- L35: `parts.pop()`
- L36: `parts.push(seg)`
- L38: `parts.join("/")`

Returns:

- L32: `target.slice(1)`
- L38: `parts.join("/")`

### readRels

Source lines 42–52. Async function.

Inputs: `zip: ZipArchive`, `part: string`.

Source comment: Relationship id -> absolute part name, for one part (from its _rels/<name>.rels file).

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L48: `attr(r, "TargetMode") === "External"` → `continue;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L43: `part.split("/").slice(0, -1).join("/")`
- L43: `part.split("/").slice(0, -1)`
- L43: `part.split("/")`
- L44: `part.split("/").pop()`
- L44: `part.split("/")`
- L45: `readXml(zip, `${dir ? `${dir}/` : ""}_rels/${file}.rels`)`
- L47: `desc(doc, "Relationship")`
- L48: `attr(r, "TargetMode")`
- L49: `rels.set(attr(r, "Id") ?? "", { target: resolvePath(part, attr(r, "Target") ?? ""), type: attr(r, "Type") ?? "" })`
- L49: `attr(r, "Id")`
- L49: `resolvePath(part, attr(r, "Target") ?? "")`
- L49: `attr(r, "Target")`
- L49: `attr(r, "Type")`

Returns:

- L51: `rels`

### imageUrl

Source lines 57–65. Async function.

Inputs: `zip: ZipArchive`, `part: string`, `created: string[]`.

Source comment: A blob: URL for an image part; null for formats browsers can't show (EMF/WMF/TIFF). Callers revoke the URLs.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L59: `!type` → `return null;`
- L61: `!data` → `return null;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L58: `part.split(".").pop()?.toLowerCase()`
- L58: `part.split(".").pop()`
- L58: `part.split(".")`
- L60: `zip.bytes(part)`
- L62: `URL.createObjectURL(new Blob([data as BlobPart], { type }))`
- L63: `created.push(url)`

Returns:

- L59: `null`
- L61: `null`
- L64: `url`

### hex

Source lines 68–68. Synchronous function; may return a Promise.

Inputs: `v: string | null | undefined`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L68: `/^[0-9a-fA-F]{6}$/.test(v)`

Returns:

- L68: `(v && /^[0-9a-fA-F]{6}$/.test(v) ? `#${v}` : null)`

### adjustColor

Source lines 71–99. Synchronous function; may return a Promise.

Inputs: `color: string`, `el: Element`.

Source comment: Lightness adjustments Office applies to theme colours (e.g. "Accent 1, 40% lighter").

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L76: `lumMod === null && lumOff === null && tint === null && shade === null` → `return color;`
- L78: `shade !== null` → `[r, g, b] = [r, g, b].map((c) => c * (shade / 100000));`
- L79: `tint !== null` → `[r, g, b] = [r, g, b].map((c) => 1 - (1 - c) * (tint / 100000));`
- L80: `lumMod !== null || lumOff !== null` → `{ const max = Math.max(r, g, b), min = Math.min(r, g, b); let h = 0, s = 0; let l = (max + min) / 2; if (max !== min) { const d = max - min; s = l > 0.5 ? d / (2 - max - min) : d / (max + min); h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; } l = Math.min(1, Math.max(0, l * ((lumMod ?? 100000) / 100000) + (lumOff ?? 0) / 100000)); const q = l`
- L84: `max !== min` → `{ const d = max - min; s = l > 0.5 ? d / (2 - max - min) : d / (max + min); h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L72: `num(kid(el, "lumMod"), "val")`
- L72: `kid(el, "lumMod")`
- L73: `num(kid(el, "lumOff"), "val")`
- L73: `kid(el, "lumOff")`
- L74: `num(kid(el, "tint"), "val")`
- L74: `kid(el, "tint")`
- L75: `num(kid(el, "shade"), "val")`
- L75: `kid(el, "shade")`
- L77: `[1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255)`
- L78: `[r, g, b].map((c) => c * (shade / 100000))`
- L79: `[r, g, b].map((c) => 1 - (1 - c) * (tint / 100000))`
- L81: `Math.max(r, g, b)`
- L81: `Math.min(r, g, b)`
- L90: `Math.min(1, Math.max(0, l * ((lumMod ?? 100000) / 100000) + (lumOff ?? 0) / 100000))`
- L90: `Math.max(0, l * ((lumMod ?? 100000) / 100000) + (lumOff ?? 0) / 100000)`
- L96: `f(h + 1 / 3)`
- L96: `f(h)`
- L96: `f(h - 1 / 3)`
- L98: `[r, g, b].map((c) => Math.round(c * 255).toString(16).padStart(2, "0")).join("")`
- L98: `[r, g, b].map((c) => Math.round(c * 255).toString(16).padStart(2, "0"))`

Returns:

- L76: `color`
- L98: ``#${[r, g, b].map((c) => Math.round(c * 255).toString(16).padStart(2, "0")).join("")}``

### anonymous@77:33

Source lines 77–77; nested in `adjustColor`. Synchronous function; may return a Promise.

Inputs: `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L77: `parseInt(color.slice(i, i + 2), 16)`
- L77: `color.slice(i, i + 2)`

Returns:

- L77: `parseInt(color.slice(i, i + 2), 16) / 255`

### anonymous@78:49

Source lines 78–78; nested in `adjustColor`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L78: `c * (shade / 100000)`

### anonymous@79:48

Source lines 79–79; nested in `adjustColor`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L79: `1 - (1 - c) * (tint / 100000)`

### f

Source lines 92–95; nested in `adjustColor`. Synchronous function; may return a Promise.

Inputs: `t: number`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L94: `t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p`

### anonymous@98:28

Source lines 98–98; nested in `adjustColor`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L98: `Math.round(c * 255).toString(16).padStart(2, "0")`
- L98: `Math.round(c * 255).toString(16)`
- L98: `Math.round(c * 255)`

Returns:

- L98: `Math.round(c * 255).toString(16).padStart(2, "0")`

## src/features/e-learning/student/study-zone/components/office/pptx.ts

[Open source](../../../../../src/features/e-learning/student/study-zone/components/office/pptx.ts) · 373 lines · server or shared module

Dependencies: `./zip`, `./ooxml`.

### readPptx

Source lines 37–90. Async function.

Inputs: `buffer: ArrayBuffer`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L40: `!pres` → `throw new Error("Not a PowerPoint file");`
- L40: throws `new Error("Not a PowerPoint file")`
- L63: `!slide` → `continue;`
- L79: `showMaster(slide) && showMaster(layout) && master` → `shapes.push(...(await readTree(ctx, master, null, null, true)));`
- L80: `showMaster(slide) && layout` → `shapes.push(...(await readTree(ctx, layout, null, master, true)));`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L38: `openZip(buffer)`
- L39: `readXml(zip, "ppt/presentation.xml")`
- L41: `readRels(zip, "ppt/presentation.xml")`
- L42: `desc(pres, "sldSz")`
- L43: `num(size, "cx")`
- L44: `num(size, "cy")`
- L59: `kids(desc(pres, "sldIdLst")[0], "sldId")`
- L59: `desc(pres, "sldIdLst")`
- L60: `ids.entries()`
- L61: `presRels.get(relAttr(sldId, "id") ?? "")`
- L61: `relAttr(sldId, "id")`
- L62: `load(target)`
- L64: `load(related(slide, "slideLayout") ?? "")`
- L64: `related(slide, "slideLayout")`
- L65: `load(related(layout, "slideMaster") ?? "")`
- L65: `related(layout, "slideMaster")`
- L66: `load(related(master, "theme") ?? "")`
- L66: `related(master, "theme")`
- L69: `readTheme(themePart)`
- L70: `Object.fromEntries([...(desc(master?.doc, "clrMap")[0]?.attributes ?? [])].map((a) => [a.name, a.value]))`
- L70: `[...(desc(master?.doc, "clrMap")[0]?.attributes ?? [])].map((a) => [a.name, a.value])`
- L70: `desc(master?.doc, "clrMap")`
- L71: `desc(pres, "defaultTextStyle")`
- L72: `desc(master?.doc, "txStyles")`
- L79: `showMaster(slide)`
- L79: `showMaster(layout)`
- L79: `shapes.push(...(await readTree(ctx, master, null, null, true)))`
- L79: `readTree(ctx, master, null, null, true)`
- L80: `showMaster(slide)`
- L80: `shapes.push(...(await readTree(ctx, layout, null, master, true)))`
- L80: `readTree(ctx, layout, null, master, true)`
- L81: `shapes.push(...(await readTree(ctx, slide, layout, master, false)))`
- L81: `readTree(ctx, slide, layout, master, false)`
- L83: `load(related(slide, "notesSlide") ?? "")`
- L83: `related(slide, "notesSlide")`
- L84: `desc(notesPart?.doc, "sp").find((sp) => attr(path(sp, "nvSpPr", "nvPr", "ph"), "type") === "body")`
- L84: `desc(notesPart?.doc, "sp")`
- L85: `kids(kid(notesBody ?? null, "txBody"), "p").map((p) => desc(p, "t").map((t) => t.textContent ?? "").join("")).join("\n").trim()`
- L85: `kids(kid(notesBody ?? null, "txBody"), "p").map((p) => desc(p, "t").map((t) => t.textContent ?? "").join("")).join("\n")`
- L85: `kids(kid(notesBody ?? null, "txBody"), "p").map((p) => desc(p, "t").map((t) => t.textContent ?? "").join(""))`
- L85: `kids(kid(notesBody ?? null, "txBody"), "p")`
- L85: `kid(notesBody ?? null, "txBody")`
- L87: `slides.push({ number: i + 1, background: await readBackground(ctx, [slide, layout, master]), shapes, notes })`
- L87: `readBackground(ctx, [slide, layout, master])`

Returns:

- L89: `{ width, height, slides, objectUrls: urls }`

### load

Source lines 48–55; nested in `readPptx`. Async function.

Inputs: `name: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L49: `!parts.has(name)` → `{ const doc = await readXml(zip, name); if (!doc) return null; parts.set(name, { name, doc, rels: await readRels(zip, name) }); }`
- L51: `!doc` → `return null;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L49: `parts.has(name)`
- L50: `readXml(zip, name)`
- L52: `parts.set(name, { name, doc, rels: await readRels(zip, name) })`
- L52: `readRels(zip, name)`
- L54: `parts.get(name)`

Returns:

- L51: `null`
- L54: `parts.get(name)!`

### related

Source lines 56–56; nested in `readPptx`. Synchronous function; may return a Promise.

Inputs: `part: Part | null`, `type: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L56: `[...(part?.rels.values() ?? [])].find((r) => r.type.endsWith(`/${type}`))`
- L56: `part?.rels.values()`

Returns:

- L56: `[...(part?.rels.values() ?? [])].find((r) => r.type.endsWith(`/${type}`))?.target`

### anonymous@56:94

Source lines 56–56; nested in `related`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L56: `r.type.endsWith(`/${type}`)`

Returns:

- L56: `r.type.endsWith(`/${type}`)`

### anonymous@70:94

Source lines 70–70; nested in `readPptx`. Synchronous function; may return a Promise.

Inputs: `a`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L70: `[a.name, a.value]`

### showMaster

Source lines 77–77; nested in `readPptx`. Synchronous function; may return a Promise.

Inputs: `p: Part | null`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L77: `attr(p?.doc.documentElement, "showMasterSp")`

Returns:

- L77: `attr(p?.doc.documentElement, "showMasterSp") !== "0"`

### anonymous@84:55

Source lines 84–84; nested in `readPptx`. Synchronous function; may return a Promise.

Inputs: `sp`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L84: `attr(path(sp, "nvSpPr", "nvPr", "ph"), "type")`
- L84: `path(sp, "nvSpPr", "nvPr", "ph")`

Returns:

- L84: `attr(path(sp, "nvSpPr", "nvPr", "ph"), "type") === "body"`

### anonymous@85:67

Source lines 85–85; nested in `readPptx`. Synchronous function; may return a Promise.

Inputs: `p`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L85: `desc(p, "t").map((t) => t.textContent ?? "").join("")`
- L85: `desc(p, "t").map((t) => t.textContent ?? "")`
- L85: `desc(p, "t")`

Returns:

- L85: `desc(p, "t").map((t) => t.textContent ?? "").join("")`

### anonymous@85:91

Source lines 85–85; nested in `anonymous@85:67`. Synchronous function; may return a Promise.

Inputs: `t`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L85: `t.textContent ?? ""`

### readTheme

Source lines 92–100. Synchronous function; may return a Promise.

Inputs: `part: Part | null`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L96: `v` → `colors[c.localName] = v;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L94: `desc(part?.doc, "clrScheme")`
- L95: `kid(c, "srgbClr")`
- L95: `hex(attr(kid(c, "srgbClr"), "val"))`
- L95: `attr(kid(c, "srgbClr"), "val")`
- L95: `kid(c, "srgbClr")`
- L95: `hex(attr(kid(c, "sysClr"), "lastClr"))`
- L95: `attr(kid(c, "sysClr"), "lastClr")`
- L95: `kid(c, "sysClr")`
- L99: `font("majorFont")`
- L99: `font("minorFont")`
- L99: `desc(part?.doc, "bgFillStyleLst")`

Returns:

- L99: `{ colors, major: font("majorFont"), minor: font("minorFont"), bgFills: [...(desc(part?.doc, "bgFillStyleLst")[0]?.children ?? [])], part: part?.name ?? "" }`

### font

Source lines 98–98; nested in `readTheme`. Synchronous function; may return a Promise.

Inputs: `n: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L98: `attr(path(desc(part?.doc, n)[0], "latin"), "typeface")`
- L98: `path(desc(part?.doc, n)[0], "latin")`
- L98: `desc(part?.doc, n)`

Returns:

- L98: `attr(path(desc(part?.doc, n)[0], "latin"), "typeface") ?? "Calibri"`

### color

Source lines 104–118. Synchronous function; may return a Promise.

Inputs: `ctx: Ctx`, `el: Element | null`, `phClr?: string | null`.

Source comment: The colour inside a fill/colour element (solidFill, buClr, fontRef...). `phClr` is the placeholder colour a style
reference supplies.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L105: `!el` → `return null;`
- L108: `c.localName === "srgbClr"` → `base = hex(attr(c, "val"));`
- L109: `c.localName === "sysClr"` → `base = hex(attr(c, "lastClr"));`
- L110: `c.localName === "prstClr"` → `base = ({ black: "#000000", white: "#ffffff", red: "#ff0000", blue: "#0000ff", green: "#008000", yellow: "#ffff00" } as Record<string, string>)[attr(c, "val") ?? ""] ?? null;`
- L111: `c.localName === "schemeClr"` → `{ const v = attr(c, "val") ?? ""; base = v === "phClr" ? (phClr ?? null) : (ctx.theme.colors[ctx.clrMap[v] ?? v] ?? null); }`
- L115: `base` → `return adjustColor(base, c);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L108: `hex(attr(c, "val"))`
- L108: `attr(c, "val")`
- L109: `hex(attr(c, "lastClr"))`
- L109: `attr(c, "lastClr")`
- L110: `attr(c, "val")`
- L112: `attr(c, "val")`
- L115: `adjustColor(base, c)`

Returns:

- L105: `null`
- L115: `adjustColor(base, c)`
- L117: `null`

### fillOf

Source lines 121–127. Synchronous function; may return a Promise.

Inputs: `ctx: Ctx`, `props: Element | null`.

Source comment: Fill of a shape/cell/background properties element: solid, first stop of a gradient, or explicitly none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L122: `!props` → `return undefined;`
- L123: `kid(props, "noFill")` → `return null;`
- L124: `kid(props, "solidFill")` → `return color(ctx, kid(props, "solidFill"));`
- L125: `kid(props, "gradFill")` → `return color(ctx, desc(kid(props, "gradFill"), "gs")[0] ?? null);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L123: `kid(props, "noFill")`
- L124: `kid(props, "solidFill")`
- L124: `color(ctx, kid(props, "solidFill"))`
- L124: `kid(props, "solidFill")`
- L125: `kid(props, "gradFill")`
- L125: `color(ctx, desc(kid(props, "gradFill"), "gs")[0] ?? null)`
- L125: `desc(kid(props, "gradFill"), "gs")`
- L125: `kid(props, "gradFill")`

Returns:

- L122: `undefined`
- L123: `null`
- L124: `color(ctx, kid(props, "solidFill"))`
- L125: `color(ctx, desc(kid(props, "gradFill"), "gs")[0] ?? null)`
- L126: `undefined`

### readBackground

Source lines 129–153. Async function.

Inputs: `ctx: Ctx`, `chain: (Part | null)[]`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L132: `!part || !bg` → `continue;`
- L134: `bgPr` → `{ const blip = path(bgPr, "blipFill", "blip"); const img = blip ? part.rels.get(relAttr(blip, "embed") ?? "")?.target : undefined; return { color: fillOf(ctx, bgPr) ?? "#ffffff", image: img ? await imageUrl(ctx.zip, img, ctx.urls) : null }; }`
- L140: `ref` → `{ const phClr = color(ctx, ref); const style = ctx.theme.bgFills[(num(ref, "idx") ?? 0) - 1001]; if (style?.localName === "blipFill") { const rels = await readRels(ctx.zip, ctx.theme.part); const img = rels.get(relAttr(kid(style, "blip"), "embed") ?? "")?.target; return { color: phClr ?? "#ffffff", image: img ? await imageUrl(ctx.zip, img, ctx.urls) : null }; } const styled = style?.localName === `
- L143: `style?.localName === "blipFill"` → `{ const rels = await readRels(ctx.zip, ctx.theme.part); const img = rels.get(relAttr(kid(style, "blip"), "embed") ?? "")?.target; return { color: phClr ?? "#ffffff", image: img ? await imageUrl(ctx.zip, img, ctx.urls) : null }; }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L131: `path(part?.doc.documentElement, "cSld", "bg")`
- L133: `kid(bg, "bgPr")`
- L135: `path(bgPr, "blipFill", "blip")`
- L136: `part.rels.get(relAttr(blip, "embed") ?? "")`
- L136: `relAttr(blip, "embed")`
- L137: `fillOf(ctx, bgPr)`
- L137: `imageUrl(ctx.zip, img, ctx.urls)`
- L139: `kid(bg, "bgRef")`
- L141: `color(ctx, ref)`
- L142: `num(ref, "idx")`
- L144: `readRels(ctx.zip, ctx.theme.part)`
- L145: `rels.get(relAttr(kid(style, "blip"), "embed") ?? "")`
- L145: `relAttr(kid(style, "blip"), "embed")`
- L145: `kid(style, "blip")`
- L146: `imageUrl(ctx.zip, img, ctx.urls)`
- L148: `color(ctx, style, phClr)`
- L148: `color(ctx, desc(style, "gs")[0] ?? null, phClr)`
- L148: `desc(style, "gs")`

Returns:

- L137: `{ color: fillOf(ctx, bgPr) ?? "#ffffff", image: img ? await imageUrl(ctx.zip, img, ctx.urls) : null }`
- L146: `{ color: phClr ?? "#ffffff", image: img ? await imageUrl(ctx.zip, img, ctx.urls) : null }`
- L149: `{ color: styled ?? phClr ?? "#ffffff", image: null }`
- L152: `{ color: "#ffffff", image: null }`

### placeholderOf

Source lines 155–155. Synchronous function; may return a Promise.

Inputs: `el: Element`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L155: `path(el, "nvSpPr", "nvPr", "ph")`
- L155: `path(el, "nvPicPr", "nvPr", "ph")`
- L155: `path(el, "nvGraphicFramePr", "nvPr", "ph")`

Returns:

- L155: `path(el, "nvSpPr", "nvPr", "ph") ?? path(el, "nvPicPr", "nvPr", "ph") ?? path(el, "nvGraphicFramePr", "nvPr", "ph")`

### findPlaceholder

Source lines 159–171. Synchronous function; may return a Promise.

Inputs: `part: Part | null`, `ph: Element`, `byTypeOnly: boolean`.

Source comment: The matching placeholder in a layout/master: same idx first, then same type.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L160: `!part` → `return null;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L161: `attr(ph, "type")`
- L162: `attr(ph, "idx")`
- L163: `desc(part.doc, "sp").filter((sp) => placeholderOf(sp))`
- L163: `desc(part.doc, "sp")`
- L166: `candidates.find((sp) => attr(placeholderOf(sp), "idx") === idx)`
- L167: `candidates.find((sp) => (attr(placeholderOf(sp), "type") ?? "body") === type)`
- L168: `candidates.find((sp) => norm(attr(placeholderOf(sp), "type") ?? "body") === norm(type))`

Returns:

- L160: `null`
- L165: `( (!byTypeOnly && idx !== null ? candidates.find((sp) => attr(placeholderOf(sp), "idx") === idx) : undefined) ?? candidates.find((sp) => (attr(placeholderOf(sp), "type") ?? "body") === type) ?? candidates.find((sp) => norm(attr(placeholderOf(sp), "type") ?? "body") === norm(type)) ?? null )`

### anonymous@163:50

Source lines 163–163; nested in `findPlaceholder`. Synchronous function; may return a Promise.

Inputs: `sp`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L163: `placeholderOf(sp)`

Returns:

- L163: `placeholderOf(sp)`

### norm

Source lines 164–164; nested in `findPlaceholder`. Synchronous function; may return a Promise.

Inputs: `t: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L164: `titleTypes.has(t)`

Returns:

- L164: `(titleTypes.has(t) ? "title" : t === "subTitle" \|\| t === "obj" ? "body" : t)`

### anonymous@166:52

Source lines 166–166; nested in `findPlaceholder`. Synchronous function; may return a Promise.

Inputs: `sp`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L166: `attr(placeholderOf(sp), "idx")`
- L166: `placeholderOf(sp)`

Returns:

- L166: `attr(placeholderOf(sp), "idx") === idx`

### anonymous@167:21

Source lines 167–167; nested in `findPlaceholder`. Synchronous function; may return a Promise.

Inputs: `sp`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L167: `attr(placeholderOf(sp), "type")`
- L167: `placeholderOf(sp)`

Returns:

- L167: `(attr(placeholderOf(sp), "type") ?? "body") === type`

### anonymous@168:21

Source lines 168–168; nested in `findPlaceholder`. Synchronous function; may return a Promise.

Inputs: `sp`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L168: `norm(attr(placeholderOf(sp), "type") ?? "body")`
- L168: `attr(placeholderOf(sp), "type")`
- L168: `placeholderOf(sp)`
- L168: `norm(type)`

Returns:

- L168: `norm(attr(placeholderOf(sp), "type") ?? "body") === norm(type)`

### identity

Source lines 174–174. Synchronous function; may return a Promise.

Inputs: `b`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L174: `b`

### boxOf

Source lines 176–180. Synchronous function; may return a Promise.

Inputs: `xfrm: Element | null`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L178: `!off || !ext` → `return null;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L177: `kid(xfrm, "off")`
- L177: `kid(xfrm, "ext")`
- L179: `num(off, "x")`
- L179: `num(off, "y")`
- L179: `num(ext, "cx")`
- L179: `num(ext, "cy")`

Returns:

- L178: `null`
- L179: `{ x: num(off, "x") ?? 0, y: num(off, "y") ?? 0, w: num(ext, "cx") ?? 0, h: num(ext, "cy") ?? 0 }`

### readTree

Source lines 182–225. Async function.

Inputs: `ctx: Ctx`, `part: Part`, `layout: Part | null`, `master: Part | null`, `templateOnly: boolean`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L183: `path(part.doc.documentElement, "cSld", "spTree")`
- L223: `walk(tree, identity)`

Returns:

- L224: `out`

### walk

Source lines 185–222; nested in `readTree`. Async function.

Inputs: `container: Element | null`, `t: Transform`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L188: `templateOnly && ph` → `continue;`
- L189: `el.localName === "grpSp"` → `{ const x = path(el, "grpSpPr", "xfrm"); const outer = boxOf(x), chOff = kid(x, "chOff"), chExt = kid(x, "chExt"); const sx = outer && (num(chExt, "cx") ?? 0) ? outer.w / num(chExt, "cx")! : 1; const sy = outer && (num(chExt, "cy") ?? 0) ? outer.h / num(chExt, "cy")! : 1; const inner: Transform = outer ? (b) => t({ x: outer.x + (b.x - (num(chOff, "x") ?? 0)) * sx, y: outer.y + (b.y - (num(chOff, "`
- L198: `el.localName === "sp" || el.localName === "cxnSp"` → `{ const shape = readShape(ctx, el, ph, layout, master, t); if (shape) out.push(shape); }`
- L200: `shape` → `out.push(shape);`
- L201: `el.localName === "pic"` → `{ const box = boxOf(path(el, "spPr", "xfrm")) ?? boxOf(path(findPlaceholder(layout, ph ?? el, false), "spPr", "xfrm")); const target = part.rels.get(relAttr(path(el, "blipFill", "blip"), "embed") ?? "")?.target; const src = target ? await imageUrl(ctx.zip, target, ctx.urls) : null; if (box && src) out.push({ kind: "image", box: t(box), src }); }`
- L205: `box && src` → `out.push({ kind: "image", box: t(box), src });`
- L206: `el.localName === "graphicFrame"` → `{ const tbl = desc(el, "tbl")[0]; const box = boxOf(kid(el, "xfrm")); if (tbl && box) { out.push({ kind: "table", box: t(box), columns: kids(kid(tbl, "tblGrid"), "gridCol").map((c) => num(c, "w") ?? 0), rows: kids(tbl, "tr").map((tr) => ({ height: num(tr, "h") ?? 0, cells: kids(tr, "tc").map((tc) => ({ fill: fillOf(ctx, kid(tc, "tcPr")) ?? null, paragraphs: readParagraphs(ctx, kid(tc, "txBody"), [`
- L209: `tbl && box` → `{ out.push({ kind: "table", box: t(box), columns: kids(kid(tbl, "tblGrid"), "gridCol").map((c) => num(c, "w") ?? 0), rows: kids(tbl, "tr").map((tr) => ({ height: num(tr, "h") ?? 0, cells: kids(tr, "tc").map((tc) => ({ fill: fillOf(ctx, kid(tc, "tcPr")) ?? null, paragraphs: readParagraphs(ctx, kid(tc, "txBody"), [], "other", 1) })), })), }); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L187: `placeholderOf(el)`
- L190: `path(el, "grpSpPr", "xfrm")`
- L191: `boxOf(x)`
- L191: `kid(x, "chOff")`
- L191: `kid(x, "chExt")`
- L192: `num(chExt, "cx")`
- L192: `num(chExt, "cx")`
- L193: `num(chExt, "cy")`
- L193: `num(chExt, "cy")`
- L197: `walk(el, inner)`
- L199: `readShape(ctx, el, ph, layout, master, t)`
- L200: `out.push(shape)`
- L202: `boxOf(path(el, "spPr", "xfrm"))`
- L202: `path(el, "spPr", "xfrm")`
- L202: `boxOf(path(findPlaceholder(layout, ph ?? el, false), "spPr", "xfrm"))`
- L202: `path(findPlaceholder(layout, ph ?? el, false), "spPr", "xfrm")`
- L202: `findPlaceholder(layout, ph ?? el, false)`
- L203: `part.rels.get(relAttr(path(el, "blipFill", "blip"), "embed") ?? "")`
- L203: `relAttr(path(el, "blipFill", "blip"), "embed")`
- L203: `path(el, "blipFill", "blip")`
- L204: `imageUrl(ctx.zip, target, ctx.urls)`
- L205: `out.push({ kind: "image", box: t(box), src })`
- L205: `t(box)`
- L207: `desc(el, "tbl")`
- L208: `boxOf(kid(el, "xfrm"))`
- L208: `kid(el, "xfrm")`
- L210: `out.push({ kind: "table", box: t(box), columns: kids(kid(tbl, "tblGrid"), "gridCol").map((c) => num(c, "w") ?? 0), rows: kids(tbl, "tr").map((tr) => ({ height: num(tr, "h") ?? 0, cells: kids(tr, "tc").map((tc) => ({ fill: fillOf(ctx, kid(tc, "tcPr")) ?? null, paragraphs: readParagraphs(ctx, kid(tc, "txBody"), [], "other", 1) })), })), })`
- L212: `t(box)`
- L213: `kids(kid(tbl, "tblGrid"), "gridCol").map((c) => num(c, "w") ?? 0)`
- L213: `kids(kid(tbl, "tblGrid"), "gridCol")`
- L213: `kid(tbl, "tblGrid")`
- L214: `kids(tbl, "tr").map((tr) => ({ height: num(tr, "h") ?? 0, cells: kids(tr, "tc").map((tc) => ({ fill: fillOf(ctx, kid(tc, "tcPr")) ?? null, paragraphs: readParagraphs(ctx, kid(tc, "txBody"), [], "other", 1) })), }))`
- L214: `kids(tbl, "tr")`

### anonymous@195:13

Source lines 195–195; nested in `walk`. Synchronous function; may return a Promise.

Inputs: `b`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L195: `t({ x: outer.x + (b.x - (num(chOff, "x") ?? 0)) * sx, y: outer.y + (b.y - (num(chOff, "y") ?? 0)) * sy, w: b.w * sx, h: b.h * sy })`
- L195: `num(chOff, "x")`
- L195: `num(chOff, "y")`

Returns:

- L195: `t({ x: outer.x + (b.x - (num(chOff, "x") ?? 0)) * sx, y: outer.y + (b.y - (num(chOff, "y") ?? 0)) * sy, w: b.w * sx, h: b.h * sy })`

### anonymous@213:63

Source lines 213–213; nested in `walk`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L213: `num(c, "w")`

Returns:

- L213: `num(c, "w") ?? 0`

### anonymous@214:39

Source lines 214–217; nested in `walk`. Synchronous function; may return a Promise.

Inputs: `tr`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L215: `num(tr, "h")`
- L216: `kids(tr, "tc").map((tc) => ({ fill: fillOf(ctx, kid(tc, "tcPr")) ?? null, paragraphs: readParagraphs(ctx, kid(tc, "txBody"), [], "other", 1) }))`
- L216: `kids(tr, "tc")`

Returns:

- L214: `({ height: num(tr, "h") ?? 0, cells: kids(tr, "tc").map((tc) => ({ fill: fillOf(ctx, kid(tc, "tcPr")) ?? null, paragraphs: readParagraphs(ctx, kid(tc, "txBody"), [], "other", 1) })), })`

### anonymous@216:41

Source lines 216–216; nested in `anonymous@214:39`. Synchronous function; may return a Promise.

Inputs: `tc`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L216: `fillOf(ctx, kid(tc, "tcPr"))`
- L216: `kid(tc, "tcPr")`
- L216: `readParagraphs(ctx, kid(tc, "txBody"), [], "other", 1)`
- L216: `kid(tc, "txBody")`

Returns:

- L216: `({ fill: fillOf(ctx, kid(tc, "tcPr")) ?? null, paragraphs: readParagraphs(ctx, kid(tc, "txBody"), [], "other", 1) })`

### readShape

Source lines 227–285. Synchronous function; may return a Promise.

Inputs: `ctx: Ctx`, `sp: Element`, `ph: Element | null`, `layout: Part | null`, `master: Part | null`, `t: Transform`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L233: `!box` → `return null;`
- L239: `sp.localName === "cxnSp" || prst === "line" || prst?.includes("Connector")` → `{ const ln = kid(spPr, "ln"); const lineColor = kid(ln, "noFill") ? null : (color(ctx, kid(ln, "solidFill")) ?? ((num(kid(style, "lnRef"), "idx") ?? 0) > 0 ? color(ctx, kid(style, "lnRef")) : null)); const xfrm = path(spPr, "xfrm"); if (!lineColor) return null; return { kind: "line", box: t(box), color: lineColor, width: num(ln, "w") ?? 9525, dash: !!attr(kid(ln, "prstDash"), "val") && attr(kid(ln`
- L243: `!lineColor` → `return null;`
- L256: `fill === undefined` → `fill = (num(kid(style, "fillRef"), "idx") ?? 0) > 0 ? color(ctx, kid(style, "fillRef")) : null;`
- L271: `!fill && !border && paragraphs.every((p) => p.runs.every((r) => !r.text.trim()))` → `return null;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L228: `findPlaceholder(layout, ph, false)`
- L229: `findPlaceholder(master, layoutPh ? (placeholderOf(layoutPh) ?? ph) : ph, true)`
- L229: `placeholderOf(layoutPh)`
- L230: `[sp, layoutPh, masterPh].filter((e): e is Element => !!e)`
- L232: `inherited.map((e) => boxOf(path(e, "spPr", "xfrm"))).find((b) => b)`
- L232: `inherited.map((e) => boxOf(path(e, "spPr", "xfrm")))`
- L235: `kid(sp, "spPr")`
- L236: `kid(sp, "style")`
- L237: `attr(path(spPr, "prstGeom"), "prst")`
- L237: `path(spPr, "prstGeom")`
- L239: `prst?.includes("Connector")`
- L240: `kid(spPr, "ln")`
- L241: `kid(ln, "noFill")`
- L241: `color(ctx, kid(ln, "solidFill"))`
- L241: `kid(ln, "solidFill")`
- L241: `num(kid(style, "lnRef"), "idx")`
- L241: `kid(style, "lnRef")`
- L241: `color(ctx, kid(style, "lnRef"))`
- L241: `kid(style, "lnRef")`
- L242: `path(spPr, "xfrm")`
- L246: `t(box)`
- L248: `num(ln, "w")`
- L249: `attr(kid(ln, "prstDash"), "val")`
- L249: `kid(ln, "prstDash")`
- L249: `attr(kid(ln, "prstDash"), "val")`
- L249: `kid(ln, "prstDash")`
- L250: `attr(xfrm, "flipH")`
- L251: `attr(xfrm, "flipV")`
- L255: `fillOf(ctx, spPr)`
- L256: `num(kid(style, "fillRef"), "idx")`
- L256: `kid(style, "fillRef")`
- L256: `color(ctx, kid(style, "fillRef"))`
- L256: `kid(style, "fillRef")`
- L257: `kid(spPr, "ln")`
- L258: `kid(ln, "noFill")`
- L258: `color(ctx, kid(ln, "solidFill"))`
- L258: `kid(ln, "solidFill")`
- L258: `num(kid(style, "lnRef"), "idx")`
- L258: `kid(style, "lnRef")`
- L258: `color(ctx, kid(style, "lnRef"))`
- L258: `kid(style, "lnRef")`
- L259: `num(ln, "w")`
- L261: `inherited.map((e) => path(e, "txBody", "bodyPr")).filter((e): e is Element => !!e)`
- L261: `inherited.map((e) => path(e, "txBody", "bodyPr"))`
- L263: `kid(bodyPrs[0], "normAutofit")`
- L264: `num(autofit, "fontScale")`
- L265: `num(autofit, "lnSpcReduction")`
- L267: `attr(ph, "type")`
- L268: `["dt", "ftr", "sldNum"].includes(type)`
- L268: `titleTypes.has(type)`
- L269: `inherited.map((e) => path(e, "txBody", "lstStyle"))`
- L270: `readParagraphs(ctx, kid(sp, "txBody"), lists, category, fontScale, lineReduction)`
- L270: `kid(sp, "txBody")`
- L271: `paragraphs.every((p) => p.runs.every((r) => !r.text.trim()))`
- L273: `firstAttr("anchor")`
- L277: `t(box)`
- L282: `ins("lIns", 91440)`
- L282: `ins("tIns", 45720)`
- L282: `ins("rIns", 91440)`
- L282: `ins("bIns", 45720)`

Returns:

- L233: `null`
- L243: `null`
- L244: `{ kind: "line", box: t(box), color: lineColor, width: num(ln, "w") ?? 9525, dash: !!attr(kid(ln, "prstDash"), "val") && attr(kid(ln, "prstDash"), "val") !== "solid", flipH: attr(xfrm, "flipH") === "1", flipV: attr(xfrm, "flipV") === "1", }`
- L271: `null`
- L275: `{ kind: "text", box: t(box), fill: fill ?? null, border, round: prst === "ellipse" ? "ellipse" : prst === "roundRect" ? "round" : "none", anchor: anchor === "ctr" ? "center" : anchor === "b" ? "end" : "start", insets: [ins("lIns", 91440), ins("tIns", 45720), ins("rIns", 91440), ins("bIns", 45720)], paragraphs, }`

### anonymous@230:53

Source lines 230–230; nested in `readShape`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L230: `!!e`

### anonymous@232:29

Source lines 232–232; nested in `readShape`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L232: `boxOf(path(e, "spPr", "xfrm"))`
- L232: `path(e, "spPr", "xfrm")`

Returns:

- L232: `boxOf(path(e, "spPr", "xfrm"))`

### anonymous@232:73

Source lines 232–232; nested in `readShape`. Synchronous function; may return a Promise.

Inputs: `b`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L232: `b`

### anonymous@261:33

Source lines 261–261; nested in `readShape`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L261: `path(e, "txBody", "bodyPr")`

Returns:

- L261: `path(e, "txBody", "bodyPr")`

### anonymous@261:76

Source lines 261–261; nested in `readShape`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L261: `!!e`

### firstAttr

Source lines 262–262; nested in `readShape`. Synchronous function; may return a Promise.

Inputs: `name: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L262: `bodyPrs.map((b) => attr(b, name)).find((v) => v !== null)`
- L262: `bodyPrs.map((b) => attr(b, name))`

Returns:

- L262: `bodyPrs.map((b) => attr(b, name)).find((v) => v !== null) ?? null`

### anonymous@262:51

Source lines 262–262; nested in `firstAttr`. Synchronous function; may return a Promise.

Inputs: `b`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L262: `attr(b, name)`

Returns:

- L262: `attr(b, name)`

### anonymous@262:78

Source lines 262–262; nested in `firstAttr`. Synchronous function; may return a Promise.

Inputs: `v`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L262: `v !== null`

### anonymous@269:31

Source lines 269–269; nested in `readShape`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L269: `path(e, "txBody", "lstStyle")`

Returns:

- L269: `path(e, "txBody", "lstStyle")`

### anonymous@271:44

Source lines 271–271; nested in `readShape`. Synchronous function; may return a Promise.

Inputs: `p`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L271: `p.runs.every((r) => !r.text.trim())`

Returns:

- L271: `p.runs.every((r) => !r.text.trim())`

### anonymous@271:64

Source lines 271–271; nested in `anonymous@271:44`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L271: `r.text.trim()`

Returns:

- L271: `!r.text.trim()`

### ins

Source lines 274–274; nested in `readShape`. Synchronous function; may return a Promise.

Inputs: `n: string`, `d: number`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L274: `firstAttr(n)`
- L274: `Number(v)`

Returns:

- L274: `v === null ? d : Number(v)`

### bulletGlyph

Source lines 291–295. Synchronous function; may return a Promise.

Inputs: `char: string`, `font: string | null`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L293: `/wingdings|symbol|webdings/i.test(font ?? "") || base !== char` → `return SYMBOL_BULLETS[base] ?? "•";`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L292: `char.charCodeAt(0)`
- L292: `char.charCodeAt(0)`
- L292: `String.fromCharCode(char.charCodeAt(0) - 0xf000)`
- L292: `char.charCodeAt(0)`
- L293: `/wingdings\|symbol\|webdings/i.test(font ?? "")`

Returns:

- L293: `SYMBOL_BULLETS[base] ?? "•"`
- L294: `char \|\| "•"`

### autoNumber

Source lines 297–301. Synchronous function; may return a Promise.

Inputs: `scheme: string`, `n: number`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L299: `scheme.startsWith("alphaLc")`
- L299: `String.fromCharCode(96 + ((n - 1) % 26) + 1)`
- L299: `scheme.startsWith("alphaUc")`
- L299: `String.fromCharCode(64 + ((n - 1) % 26) + 1)`
- L299: `scheme.startsWith("romanLc")`
- L299: `roman(n)`
- L299: `scheme.startsWith("romanUc")`
- L299: `roman(n).toUpperCase()`
- L299: `roman(n)`
- L299: `String(n)`
- L300: `scheme.endsWith("ParenBoth")`
- L300: `scheme.endsWith("ParenR")`
- L300: `scheme.endsWith("Plain")`

Returns:

- L300: `scheme.endsWith("ParenBoth") ? `(${value})` : scheme.endsWith("ParenR") ? `${value})` : scheme.endsWith("Plain") ? value : `${value}.``

### roman

Source lines 298–298; nested in `autoNumber`. Synchronous function; may return a Promise.

Inputs: `v: number`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L298: `[[1000, "m"], [900, "cm"], [500, "d"], [400, "cd"], [100, "c"], [90, "xc"], [50, "l"], [40, "xl"], [10, "x"], [9, "ix"], [5, "v"], [4, "iv"], [1, "i"]].reduce((s, [k, r]) => { while (v >= (k as number)) { s += r; v -= k as number; } return s; }, "")`

Returns:

- L298: `[[1000, "m"], [900, "cm"], [500, "d"], [400, "cd"], [100, "c"], [90, "xc"], [50, "l"], [40, "xl"], [10, "x"], [9, "ix"], [5, "v"], [4, "iv"], [1, "i"]].reduce((s, [k, r]) => { while (v >= (k as number)) { s += r; v -= k as number; } return s; }, "")`

### anonymous@298:191

Source lines 298–298; nested in `roman`. Synchronous function; may return a Promise.

Inputs: `s`, `[k, r]`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L298: `s`

### readParagraphs

Source lines 303–371. Synchronous function; may return a Promise.

Inputs: `ctx: Ctx`, `txBody: Element | null`, `lists: (Element | null)[]`, `category: Category`, `fontScale: number`, `lineReduction = 0`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L304: `kid(ctx.masterTx, "titleStyle")`
- L304: `kid(ctx.masterTx, "bodyStyle")`
- L309: `kids(txBody, "p").map((p) => { const pPr = kid(p, "pPr"); const level = (num(pPr, "lvl") ?? 0) + 1; const chain = [pPr, ...[...lists, kid(txBody, "lstStyle"), shared].map((l) => kid(l, `lvl${level}pPr`))].filter((e): e is Element => !!e); const pick = <T,>(f: (e: Element) => T \| null \| undefined): T \| null => { for (const e of chain) { const v = f(e); if (v !== null && v !== undefined) return v; }`
- L309: `kids(txBody, "p")`

Returns:

- L309: `kids(txBody, "p").map((p) => { const pPr = kid(p, "pPr"); const level = (num(pPr, "lvl") ?? 0) + 1; const chain = [pPr, ...[...lists, kid(txBody, "lstStyle"), shared].map((l) => kid(l, `lvl${level}pPr`))].filter((e): e is Element => !!e); const pick = <T,>(f: (e: Element) => T \| null \| undefined): T \| null => { for (const e of chain) { const v = f(e); if (v !== null && v !== undefined) return v; } return null; }; const defs = chain.map((e) => kid(e, "defRPr")).filter((e): e is Element => !!e); c`

### fontName

Source lines 306–306; nested in `readParagraphs`. Synchronous function; may return a Promise.

Inputs: `f: string | null`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L306: `(f === "+mj-lt" ? ctx.theme.major : f === "+mn-lt" \|\| !f ? (category === "title" ? ctx.theme.major : ctx.theme.minor) : f)`

### anonymous@309:32

Source lines 309–370; nested in `readParagraphs`. Synchronous function; may return a Promise.

Inputs: `p`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L325: `r.localName === "br"` → `{ runs.push({ text: "", sizePt: 0, bold: false, italic: false, underline: false, color: defColor, font: "", lineBreak: true }); continue; }`
- L326: `r.localName !== "r" && r.localName !== "fld"` → `continue;`
- L345: `hasText && kind && kind !== "none"` → `{ const bColor = pick((e) => color(ctx, kid(e, "buClr"))) ?? runs.find((r) => r.text)?.color ?? defColor; const pct = (pick((e) => num(kid(e, "buSzPct"), "val")) ?? 100000) / 100000; if (kind === "char") { bullet = { char: bulletGlyph(pick((e) => attr(kid(e, "buChar"), "char")) ?? "•", pick((e) => attr(kid(e, "buFont"), "typeface"))), color: bColor, sizePt: firstSize * pct }; } else { const n = (c`
- L348: `kind === "char"` → `{ bullet = { char: bulletGlyph(pick((e) => attr(kid(e, "buChar"), "char")) ?? "•", pick((e) => attr(kid(e, "buFont"), "typeface"))), color: bColor, sizePt: firstSize * pct }; }`
- L356: `kind !== "auto"` → `counters.delete(level);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L310: `kid(p, "pPr")`
- L311: `num(pPr, "lvl")`
- L312: `[pPr, ...[...lists, kid(txBody, "lstStyle"), shared].map((l) => kid(l, `lvl${level}pPr`))].filter((e): e is Element => !!e)`
- L312: `[...lists, kid(txBody, "lstStyle"), shared].map((l) => kid(l, `lvl${level}pPr`))`
- L312: `kid(txBody, "lstStyle")`
- L314: `chain.map((e) => kid(e, "defRPr")).filter((e): e is Element => !!e)`
- L314: `chain.map((e) => kid(e, "defRPr"))`
- L317: `def((e) => num(e, "sz"))`
- L318: `def((e) => color(ctx, kid(e, "solidFill")))`
- L319: `def((e) => attr(kid(e, "latin"), "typeface"))`
- L320: `def((e) => attr(e, "b"))`
- L321: `def((e) => attr(e, "i"))`
- L325: `runs.push({ text: "", sizePt: 0, bold: false, italic: false, underline: false, color: defColor, font: "", lineBreak: true })`
- L327: `kid(r, "rPr")`
- L329: `runs.push({ text: kid(r, "t")?.textContent ?? "", sizePt: ((num(rPr, "sz") ?? defSize) / 100) * fontScale, bold: on(attr(rPr, "b") ?? defBold), italic: on(attr(rPr, "i") ?? defItalic), underline: !!attr(rPr, "u") && attr(rPr, "u") !== "none", color: color(ctx, kid(rPr, "solidFill")) ?? defColor, font: fontName(attr(kid(rPr, "latin"), "typeface") ?? defFont), })`
- L330: `kid(r, "t")`
- L331: `num(rPr, "sz")`
- L332: `on(attr(rPr, "b") ?? defBold)`
- L332: `attr(rPr, "b")`
- L333: `on(attr(rPr, "i") ?? defItalic)`
- L333: `attr(rPr, "i")`
- L334: `attr(rPr, "u")`
- L334: `attr(rPr, "u")`
- L335: `color(ctx, kid(rPr, "solidFill"))`
- L335: `kid(rPr, "solidFill")`
- L336: `fontName(attr(kid(rPr, "latin"), "typeface") ?? defFont)`
- L336: `attr(kid(rPr, "latin"), "typeface")`
- L336: `kid(rPr, "latin")`
- L339: `runs.some((r) => r.text.trim())`
- L340: `runs.find((r) => r.text)`
- L340: `num(kid(p, "endParaRPr"), "sz")`
- L340: `kid(p, "endParaRPr")`
- L344: `pick((e) => (kid(e, "buNone") ? "none" : kid(e, "buChar") ? "char" : kid(e, "buAutoNum") ? "auto" : null))`
- L346: `pick((e) => color(ctx, kid(e, "buClr")))`
- L346: `runs.find((r) => r.text)`
- L347: `pick((e) => num(kid(e, "buSzPct"), "val"))`
- L349: `bulletGlyph(pick((e) => attr(kid(e, "buChar"), "char")) ?? "•", pick((e) => attr(kid(e, "buFont"), "typeface")))`
- L349: `pick((e) => attr(kid(e, "buChar"), "char"))`
- L349: `pick((e) => attr(kid(e, "buFont"), "typeface"))`
- L351: `counters.get(level)`
- L351: `pick((e) => num(kid(e, "buAutoNum"), "startAt"))`
- L352: `counters.set(level, n)`
- L353: `autoNumber(pick((e) => attr(kid(e, "buAutoNum"), "type")) ?? "arabicPeriod", n)`
- L353: `pick((e) => attr(kid(e, "buAutoNum"), "type"))`
- L356: `counters.delete(level)`
- L358: `pick((e) => kid(e, "spcBef"))`
- L359: `pick((e) => kid(e, "lnSpc"))`
- L362: `pick((e) => attr(e, "algn"))`
- L363: `pick((e) => num(e, "marL"))`
- L364: `pick((e) => num(e, "indent"))`
- L366: `num(kid(spcBef, "spcPts"), "val")`
- L366: `kid(spcBef, "spcPts")`
- L366: `num(kid(spcBef, "spcPct"), "val")`
- L366: `kid(spcBef, "spcPct")`
- L367: `num(kid(lnSpc, "spcPct"), "val")`
- L367: `kid(lnSpc, "spcPct")`

Returns:

- L360: `{ runs, align: ALIGN[pick((e) => attr(e, "algn")) ?? "l"] ?? "left", marginLeft: pick((e) => num(e, "marL")) ?? 0, indent: pick((e) => num(e, "indent")) ?? 0, bullet, spaceBeforePt: spcBef ? (num(kid(spcBef, "spcPts"), "val") ?? 0) / 100 + ((num(kid(spcBef, "spcPct"), "val") ?? 0) / 100000) * firstSize : 0, lineHeight: (lnSpc ? (num(kid(lnSpc, "spcPct"), "val") ?? 100000) / 100000 : 1) * 1.2 * (1 - lineReduction), emptySizePt: firstSize, }`

### anonymous@312:76

Source lines 312–312; nested in `anonymous@309:32`. Synchronous function; may return a Promise.

Inputs: `l`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L312: `kid(l, `lvl${level}pPr`)`

Returns:

- L312: `kid(l, `lvl${level}pPr`)`

### anonymous@312:117

Source lines 312–312; nested in `anonymous@309:32`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L312: `!!e`

### pick

Source lines 313–313; nested in `anonymous@309:32`. Synchronous function; may return a Promise.

Inputs: `f: (e: Element) => T | null | undefined`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L313: `v !== null && v !== undefined` → `return v;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L313: `f(e)`

Returns:

- L313: `v`
- L313: `null`

### anonymous@314:28

Source lines 314–314; nested in `anonymous@309:32`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L314: `kid(e, "defRPr")`

Returns:

- L314: `kid(e, "defRPr")`

### anonymous@314:60

Source lines 314–314; nested in `anonymous@309:32`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L314: `!!e`

### def

Source lines 315–315; nested in `anonymous@309:32`. Synchronous function; may return a Promise.

Inputs: `f: (e: Element) => T | null | undefined`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L315: `v !== null && v !== undefined` → `return v;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L315: `f(e)`

Returns:

- L315: `v`
- L315: `null`

### anonymous@317:25

Source lines 317–317; nested in `anonymous@309:32`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L317: `num(e, "sz")`

Returns:

- L317: `num(e, "sz")`

### anonymous@318:26

Source lines 318–318; nested in `anonymous@309:32`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L318: `color(ctx, kid(e, "solidFill"))`
- L318: `kid(e, "solidFill")`

Returns:

- L318: `color(ctx, kid(e, "solidFill"))`

### anonymous@319:25

Source lines 319–319; nested in `anonymous@309:32`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L319: `attr(kid(e, "latin"), "typeface")`
- L319: `kid(e, "latin")`

Returns:

- L319: `attr(kid(e, "latin"), "typeface")`

### anonymous@320:25

Source lines 320–320; nested in `anonymous@309:32`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L320: `attr(e, "b")`

Returns:

- L320: `attr(e, "b")`

### anonymous@321:27

Source lines 321–321; nested in `anonymous@309:32`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L321: `attr(e, "i")`

Returns:

- L321: `attr(e, "i")`

### on

Source lines 328–328; nested in `anonymous@309:32`. Synchronous function; may return a Promise.

Inputs: `v: string | null`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L328: `v === "1" \|\| v === "true"`

### anonymous@339:31

Source lines 339–339; nested in `anonymous@309:32`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L339: `r.text.trim()`

Returns:

- L339: `r.text.trim()`

### anonymous@340:33

Source lines 340–340; nested in `anonymous@309:32`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L340: `r.text`

### anonymous@344:23

Source lines 344–344; nested in `anonymous@309:32`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L344: `kid(e, "buNone")`
- L344: `kid(e, "buChar")`
- L344: `kid(e, "buAutoNum")`

Returns:

- L344: `(kid(e, "buNone") ? "none" : kid(e, "buChar") ? "char" : kid(e, "buAutoNum") ? "auto" : null)`

### anonymous@346:27

Source lines 346–346; nested in `anonymous@309:32`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L346: `color(ctx, kid(e, "buClr"))`
- L346: `kid(e, "buClr")`

Returns:

- L346: `color(ctx, kid(e, "buClr"))`

### anonymous@346:76

Source lines 346–346; nested in `anonymous@309:32`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L346: `r.text`

### anonymous@347:25

Source lines 347–347; nested in `anonymous@309:32`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L347: `num(kid(e, "buSzPct"), "val")`
- L347: `kid(e, "buSzPct")`

Returns:

- L347: `num(kid(e, "buSzPct"), "val")`

### anonymous@349:43

Source lines 349–349; nested in `anonymous@309:32`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L349: `attr(kid(e, "buChar"), "char")`
- L349: `kid(e, "buChar")`

Returns:

- L349: `attr(kid(e, "buChar"), "char")`

### anonymous@349:95

Source lines 349–349; nested in `anonymous@309:32`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L349: `attr(kid(e, "buFont"), "typeface")`
- L349: `kid(e, "buFont")`

Returns:

- L349: `attr(kid(e, "buFont"), "typeface")`

### anonymous@351:49

Source lines 351–351; nested in `anonymous@309:32`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L351: `num(kid(e, "buAutoNum"), "startAt")`
- L351: `kid(e, "buAutoNum")`

Returns:

- L351: `num(kid(e, "buAutoNum"), "startAt")`

### anonymous@353:42

Source lines 353–353; nested in `anonymous@309:32`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L353: `attr(kid(e, "buAutoNum"), "type")`
- L353: `kid(e, "buAutoNum")`

Returns:

- L353: `attr(kid(e, "buAutoNum"), "type")`

### anonymous@358:25

Source lines 358–358; nested in `anonymous@309:32`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L358: `kid(e, "spcBef")`

Returns:

- L358: `kid(e, "spcBef")`

### anonymous@359:24

Source lines 359–359; nested in `anonymous@309:32`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L359: `kid(e, "lnSpc")`

Returns:

- L359: `kid(e, "lnSpc")`

### anonymous@362:25

Source lines 362–362; nested in `anonymous@309:32`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L362: `attr(e, "algn")`

Returns:

- L362: `attr(e, "algn")`

### anonymous@363:24

Source lines 363–363; nested in `anonymous@309:32`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L363: `num(e, "marL")`

Returns:

- L363: `num(e, "marL")`

### anonymous@364:20

Source lines 364–364; nested in `anonymous@309:32`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L364: `num(e, "indent")`

Returns:

- L364: `num(e, "indent")`

## src/features/e-learning/student/study-zone/components/office/useOfficeDocument.ts

[Open source](../../../../../src/features/e-learning/student/study-zone/components/office/useOfficeDocument.ts) · 43 lines · client component module

Dependencies: `react`, `./document-access`.

### useOfficeDocument

Source lines 14–42. Synchronous function; may return a Promise.

Inputs: `id: string`, `read: (buffer: ArrayBuffer) => Promise<T>`.

Source comment: `read` must be a stable (module-level) function.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L15: `useState(0)`
- L16: `useState<State<T>>({ status: "loading" })`
- L18: `useEffect(() => { let cancelled = false; let made: T \| null = null; fetchDocumentBytes(id) .then((buffer) => read(buffer).catch(() => { throw new Error(UNREADABLE); })) .then( (doc) => { made = doc; if (cancelled) doc.objectUrls.forEach((u) => URL.revokeObjectURL(u)); else setState({ status: "ready", doc }); }, (e: unknown) => !cancelled && setState({ status: "error", message: e instanceof Error ?`

Returns:

- L41: `[state, retry] as const`

### anonymous@18:13

Source lines 18–35; nested in `useOfficeDocument`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L21: `fetchDocumentBytes(id) .then((buffer) => read(buffer).catch(() => { throw new Error(UNREADABLE); })) .then( (doc) => { made = doc; if (cancelled) doc.objectUrls.forEach((u) => URL.revokeObjectURL(u)); else setState({ status: "ready", doc }); }, (e: unknown) => !cancelled && setState({ status: "error", message: e instanceof Error ? e.message : GENERIC_ERROR }), )`
- L21: `fetchDocumentBytes(id) .then((buffer) => read(buffer).catch(() => { throw new Error(UNREADABLE); }))`
- L21: `fetchDocumentBytes(id)`

Returns:

- L31: `() => { cancelled = true; made?.objectUrls.forEach((u) => URL.revokeObjectURL(u)); }`

### anonymous@22:13

Source lines 22–22; nested in `anonymous@18:13`. Synchronous function; may return a Promise.

Inputs: `buffer`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L22: `read(buffer).catch(() => { throw new Error(UNREADABLE); })`
- L22: `read(buffer)`

Returns:

- L22: `read(buffer).catch(() => { throw new Error(UNREADABLE); })`

### anonymous@22:44

Source lines 22–22; nested in `anonymous@22:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L22: throws `new Error(UNREADABLE)`

### anonymous@24:9

Source lines 24–28; nested in `anonymous@18:13`. Synchronous function; may return a Promise.

Inputs: `doc`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L26: `cancelled` → `doc.objectUrls.forEach((u) => URL.revokeObjectURL(u));`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L26: `doc.objectUrls.forEach((u) => URL.revokeObjectURL(u))`
- L27: `setState({ status: "ready", doc })`

### anonymous@26:49

Source lines 26–26; nested in `anonymous@24:9`. Synchronous function; may return a Promise.

Inputs: `u`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L26: `URL.revokeObjectURL(u)`

Returns:

- L26: `URL.revokeObjectURL(u)`

### anonymous@29:9

Source lines 29–29; nested in `anonymous@18:13`. Synchronous function; may return a Promise.

Inputs: `e: unknown`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L29: `setState({ status: "error", message: e instanceof Error ? e.message : GENERIC_ERROR })`

Returns:

- L29: `!cancelled && setState({ status: "error", message: e instanceof Error ? e.message : GENERIC_ERROR })`

### anonymous@31:12

Source lines 31–34; nested in `anonymous@18:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L33: `made?.objectUrls.forEach((u) => URL.revokeObjectURL(u))`

### anonymous@33:32

Source lines 33–33; nested in `anonymous@31:12`. Synchronous function; may return a Promise.

Inputs: `u`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L33: `URL.revokeObjectURL(u)`

Returns:

- L33: `URL.revokeObjectURL(u)`

### retry

Source lines 37–40; nested in `useOfficeDocument`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L38: `setState({ status: "loading" })`
- L39: `setAttempt((a) => a + 1)`

### anonymous@39:16

Source lines 39–39; nested in `retry`. Synchronous function; may return a Promise.

Inputs: `a`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L39: `a + 1`

## src/features/e-learning/student/study-zone/components/office/zip.ts

[Open source](../../../../../src/features/e-learning/student/study-zone/components/office/zip.ts) · 58 lines · server or shared module

### openZip

Source lines 13–57. Synchronous function; may return a Promise.

Inputs: `buffer: ArrayBuffer`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L20: `view.getUint32(i, true) === 0x06054b50` → `{ eocd = i; break; }`
- L22: `eocd < 0` → `throw new Error("Not a ZIP file");`
- L22: throws `new Error("Not a ZIP file")`
- L29: `view.getUint32(p, true) !== 0x02014b50` → `throw new Error("Corrupt ZIP directory");`
- L29: throws `new Error("Corrupt ZIP directory")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `Math.max(0, buffer.byteLength - 22 - 65535)`
- L20: `view.getUint32(i, true)`
- L24: `view.getUint16(eocd + 10, true)`
- L25: `view.getUint32(eocd + 16, true)`
- L29: `view.getUint32(p, true)`
- L30: `view.getUint16(p + 28, true)`
- L31: `view.getUint16(p + 30, true)`
- L32: `view.getUint16(p + 32, true)`
- L33: `decoder.decode(u8.subarray(p + 46, p + 46 + nameLen))`
- L33: `u8.subarray(p + 46, p + 46 + nameLen)`
- L34: `entries.set(name, { method: view.getUint16(p + 10, true), compressedSize: view.getUint32(p + 20, true), localOffset: view.getUint32(p + 42, true) })`
- L34: `view.getUint16(p + 10, true)`
- L34: `view.getUint32(p + 20, true)`
- L34: `view.getUint32(p + 42, true)`

Returns:

- L49: `{ has: (name) => entries.has(name), bytes, text: async (name) => { const b = await bytes(name); return b ? decoder.decode(b) : null; }, }`

### bytes

Source lines 38–47; nested in `openZip`. Async function.

Inputs: `name: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L40: `!e` → `return null;`
- L43: `e.method === 0` → `return data;`
- L44: `e.method !== 8` → `throw new Error("Unsupported ZIP compression");`
- L44: throws `new Error("Unsupported ZIP compression")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L39: `entries.get(name)`
- L41: `view.getUint16(e.localOffset + 26, true)`
- L41: `view.getUint16(e.localOffset + 28, true)`
- L42: `u8.slice(start, start + e.compressedSize)`
- L45: `new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"))`
- L45: `new Blob([data]).stream()`
- L46: `new Response(stream).arrayBuffer()`

Returns:

- L40: `null`
- L43: `data`
- L46: `new Uint8Array(await new Response(stream).arrayBuffer())`

### has

Source lines 50–50; nested in `openZip`. Synchronous function; may return a Promise.

Inputs: `name`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L50: `entries.has(name)`

Returns:

- L50: `entries.has(name)`

### text

Source lines 52–55; nested in `openZip`. Async function.

Inputs: `name`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L53: `bytes(name)`
- L54: `decoder.decode(b)`

Returns:

- L54: `b ? decoder.decode(b) : null`

## src/features/e-learning/student/study-zone/components/stewart.ts

[Open source](../../../../../src/features/e-learning/student/study-zone/components/stewart.ts) · 150 lines · server or shared module

Dependencies: `@/lib/stewart/config`.

### constructor

Source lines 50–50. Synchronous function; may return a Promise.

Inputs: `message: string`, `readonly code?: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L50: `super(message)`

### readError

Source lines 57–60. Async function.

Inputs: `res: Response`, `fallback: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L58: `res.json().catch(() => ({}))`
- L58: `res.json()`

Returns:

- L59: `new StewartRequestError(typeof body.error === "string" && body.error ? body.error : fallback, body.code)`

### anonymous@58:40

Source lines 58–58; nested in `readError`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L58: `({})`

### startThread

Source lines 63–65. Synchronous function; may return a Promise.

Inputs: `_ctx: StewartContext`, `threadKey: string`.

Source comment: The opening line of a conversation (local only — not part of what the model sees).

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L64: `[{ id: `${threadKey}-welcome`, role: "stewart", local: true, text: "Hi, I am Stuart. How can I help you today?" }]`

### askStewart

Source lines 67–91. Async function.

Inputs: `messages: StewartMessage[]`, `ctx: StewartContext`, `attachment: StewartAttachment | StewartAttachment[] | null`, `grounded = false`, `persistent?: { conversationId: string; requestId: string }`.

Direct database API call sites: **0**. Recognized external service call sites: **1**. These are syntactic counts, not runtime totals.

Branches and failures:

- L85: throws `new Error("Couldn't reach the server. Check your connection and try again.")`
- L87: `!res.ok` → `throw await readError(res, GENERIC);`
- L87: throws `await readError(res, GENERIC)`
- L89: `!body || typeof body.reply !== "string"` → `throw new Error(GENERIC);`
- L89: throws `new Error(GENERIC)`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L70: `fetch(persistent ? `/api/e-learning/stewart/conversations/${encodeURIComponent(persistent.conversationId)}/messages` : "/api/e-learning/stewart/chat", { method: "POST", headers: { "Content-Type": "application/json" }, cache: "no-store", signal: AbortSignal.timeout(240_000), body: JSON.stringify(persistent ? { content: messages.filter((m) => !m.local).at(-1)?.text, requestId: persistent.requestId, `
- L70: `encodeURIComponent(persistent.conversationId)`
- L74: `AbortSignal.timeout(240_000)`
- L75: `JSON.stringify(persistent ? { content: messages.filter((m) => !m.local).at(-1)?.text, requestId: persistent.requestId, grounded, attachment_ids: (Array.isArray(attachment) ? attachment : attachment ? [attachment] : []).map((a) => a.attachment_id) } : { grounded, courseId: ctx.courseId, weekNumber: ctx.weekNumber, documentId: ctx.documentId, messages: messages.filter((m) => !m.local).map((m) => ({ `
- L75: `messages.filter((m) => !m.local).at(-1)`
- L75: `messages.filter((m) => !m.local)`
- L75: `(Array.isArray(attachment) ? attachment : attachment ? [attachment] : []).map((a) => a.attachment_id)`
- L75: `Array.isArray(attachment)`
- L80: `messages.filter((m) => !m.local).map((m) => ({ role: m.role, text: m.text }))`
- L80: `messages.filter((m) => !m.local)`
- L81: `(Array.isArray(attachment) ? attachment : attachment ? [attachment] : []).map((a) => a.attachment_id)`
- L81: `Array.isArray(attachment)`
- L87: `readError(res, GENERIC)`
- L88: `res.json().catch(() => null)`
- L88: `res.json()`
- L90: `Boolean(body.truncated)`

Returns:

- L90: `{ ...body, truncated: Boolean(body.truncated) }`

### anonymous@75:68

Source lines 75–75; nested in `askStewart`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L75: `!m.local`

### anonymous@75:236

Source lines 75–75; nested in `askStewart`. Synchronous function; may return a Promise.

Inputs: `a`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L75: `a.attachment_id`

### anonymous@80:35

Source lines 80–80; nested in `askStewart`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L80: `!m.local`

### anonymous@80:56

Source lines 80–80; nested in `askStewart`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L80: `({ role: m.role, text: m.text })`

### anonymous@81:103

Source lines 81–81; nested in `askStewart`. Synchronous function; may return a Promise.

Inputs: `a`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L81: `a.attachment_id`

### anonymous@88:40

Source lines 88–88; nested in `askStewart`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L88: `null`

### attachDocument

Source lines 94–114. Async function.

Inputs: `file: File`, `context: StewartContext`, `signal?: AbortSignal`.

Source comment: Validates locally for a fast message, then uploads; the server re-validates everything.

Direct database API call sites: **0**. Recognized external service call sites: **1**. These are syntactic counts, not runtime totals.

Branches and failures:

- L96: `problem` → `throw new Error(problem);`
- L96: throws `new Error(problem)`
- L99: `context.conversationId` → `form.set("conversationId", context.conversationId);`
- L102: `context.documentId` → `form.set("documentId", context.documentId);`
- L107: `e instanceof DOMException && e.name === "AbortError"` → `throw e;`
- L107: throws `e`
- L108: throws `new Error("The upload was interrupted. Check your connection and try again.")`
- L110: `!res.ok` → `throw await readError(res, "We couldn't attach that document. Please try again.");`
- L110: throws `await readError(res, "We couldn't attach that document. Please try again.")`
- L112: `!body.success || typeof body.attachment?.attachment_id !== "string" || !Number.isFinite(Date.parse(body.attachment.expires_at))` → `throw new Error("The upload could not be confirmed. Please retry.");`
- L112: throws `new Error("The upload could not be confirmed. Please retry.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L95: `checkStewartAttachment(file.name, file.size)`
- L98: `form.append("file", file)`
- L99: `form.set("conversationId", context.conversationId)`
- L100: `form.set("courseId", context.courseId)`
- L101: `form.set("weekNumber", String(context.weekNumber))`
- L101: `String(context.weekNumber)`
- L102: `form.set("documentId", context.documentId)`
- L105: `fetch("/api/e-learning/stewart/attachments", { method: "POST", body: form, cache: "no-store", signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(45_000)]) : AbortSignal.timeout(45_000) })`
- L105: `AbortSignal.any([signal, AbortSignal.timeout(45_000)])`
- L105: `AbortSignal.timeout(45_000)`
- L105: `AbortSignal.timeout(45_000)`
- L110: `readError(res, "We couldn't attach that document. Please try again.")`
- L111: `res.json()`
- L112: `Number.isFinite(Date.parse(body.attachment.expires_at))`
- L112: `Date.parse(body.attachment.expires_at)`

Returns:

- L113: `{ ...body.attachment, context }`

### discardAttachment

Source lines 117–124. Synchronous function; may return a Promise.

Inputs: `attachment: StewartAttachment`.

Source comment: Best-effort: the stored copy also expires on its own.

Direct database API call sites: **0**. Recognized external service call sites: **2**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L118: `fetch("/api/e-learning/stewart/attachments", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...attachment.context, attachment_id: attachment.attachment_id }), keepalive: true, }).catch(() => {})`
- L118: `fetch("/api/e-learning/stewart/attachments", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...attachment.context, attachment_id: attachment.attachment_id }), keepalive: true, })`
- L121: `JSON.stringify({ ...attachment.context, attachment_id: attachment.attachment_id })`

### anonymous@123:12

Source lines 123–123; nested in `discardAttachment`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

### storedMessage

Source lines 136–138. Synchronous function; may return a Promise.

Inputs: `message: StoredChatMessage`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L137: `{ id: message.id, requestId: message.requestId, role: message.role === "USER" ? "student" : "stewart", status: message.status, createdAt: message.createdAt, text: message.content, sources: message.metadata?.sources, attachments: message.metadata?.attachments, grounded: message.metadata?.grounded }`

### conversationRequest

Source lines 139–145. Async function.

Inputs: `path: string`, `init?: RequestInit`.

Direct database API call sites: **0**. Recognized external service call sites: **1**. These are syntactic counts, not runtime totals.

Branches and failures:

- L142: throws `new StewartRequestError("Couldn't load your conversations. Check your connection and retry.")`
- L143: `!res.ok` → `throw await readError(res, "This conversation couldn't be loaded. Please retry.");`
- L143: throws `await readError(res, "This conversation couldn't be loaded. Please retry.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L141: `fetch(`/api/e-learning/stewart/conversations${path}`, { ...init, cache: "no-store", signal: init?.signal ?? AbortSignal.timeout(45000) })`
- L141: `AbortSignal.timeout(45000)`
- L143: `readError(res, "This conversation couldn't be loaded. Please retry.")`
- L144: `res.json()`

Returns:

- L144: `res.json()`

### listChats

Source lines 146–146. Synchronous function; may return a Promise.

Inputs: `courseId: string`, `before?: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L146: `conversationRequest<{ conversations: ChatConversation[]; nextCursor: string \| null }>(`?courseId=${encodeURIComponent(courseId)}${before ? `&before=${encodeURIComponent(before)}` : ""}`)`
- L146: `encodeURIComponent(courseId)`
- L146: `encodeURIComponent(before)`

Returns:

- L146: `conversationRequest<{ conversations: ChatConversation[]; nextCursor: string \| null }>(`?courseId=${encodeURIComponent(courseId)}${before ? `&before=${encodeURIComponent(before)}` : ""}`)`

### createChat

Source lines 147–147. Synchronous function; may return a Promise.

Inputs: `ctx: StewartContext`, `clientKey: string`, `question: string`, `requestId: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L147: `conversationRequest<{ conversation: ChatConversation }>("", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...ctx, clientKey, message: question, requestId }) })`
- L147: `JSON.stringify({ ...ctx, clientKey, message: question, requestId })`

Returns:

- L147: `conversationRequest<{ conversation: ChatConversation }>("", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...ctx, clientKey, message: question, requestId }) })`

### readChat

Source lines 148–148. Synchronous function; may return a Promise.

Inputs: `id: string`, `before?: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L148: `conversationRequest<{ conversation: ChatConversation; messages: StoredChatMessage[]; nextCursor: string \| null; attachments: Omit<StewartAttachment, "context">[] }>(`/${encodeURIComponent(id)}${before ? `?before=${encodeURIComponent(before)}` : ""}`)`
- L148: `encodeURIComponent(id)`
- L148: `encodeURIComponent(before)`

Returns:

- L148: `conversationRequest<{ conversation: ChatConversation; messages: StoredChatMessage[]; nextCursor: string \| null; attachments: Omit<StewartAttachment, "context">[] }>(`/${encodeURIComponent(id)}${before ? `?before=${encodeURIComponent(before)}` : ""}`)`

### deleteChat

Source lines 149–149. Synchronous function; may return a Promise.

Inputs: `id: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L149: `conversationRequest<{ deleted: boolean }>(`/${encodeURIComponent(id)}`, { method: "DELETE", signal: AbortSignal.timeout(120000) })`
- L149: `encodeURIComponent(id)`
- L149: `AbortSignal.timeout(120000)`

Returns:

- L149: `conversationRequest<{ deleted: boolean }>(`/${encodeURIComponent(id)}`, { method: "DELETE", signal: AbortSignal.timeout(120000) })`

## src/features/e-learning/student/study-zone/components/study-selection.ts

[Open source](../../../../../src/features/e-learning/student/study-zone/components/study-selection.ts) · 45 lines · server or shared module

Dependencies: `@/services/e-learning/student/study-zone`.

### initialWeek

Source lines 22–24. Synchronous function; may return a Promise.

Inputs: `weeks: StudyWeek[]`.

Source comment: The week opened by default: the first one that has material, else the first week.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L23: `weeks.find((w) => w.documents.length > 0)`

Returns:

- L23: `(weeks.find((w) => w.documents.length > 0) ?? weeks[0]).weekNumber`

### anonymous@23:22

Source lines 23–23; nested in `initialWeek`. Synchronous function; may return a Promise.

Inputs: `w`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L23: `w.documents.length > 0`

### resolveSelection

Source lines 26–35. Synchronous function; may return a Promise.

Inputs: `weeks: StudyWeek[]`, `activeWeek: number`, `chosen: ChosenDocuments`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L27: `weeks.find((w) => w.weekNumber === activeWeek)`
- L29: `week.documents.find((d) => d.id === chosenId)`
- L33: `Boolean(chosenId)`

Returns:

- L30: `{ week, document: picked ?? week.documents[0] ?? null, chosenIsGone: Boolean(chosenId) && !picked, }`

### anonymous@27:27

Source lines 27–27; nested in `resolveSelection`. Synchronous function; may return a Promise.

Inputs: `w`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L27: `w.weekNumber === activeWeek`

### anonymous@29:49

Source lines 29–29; nested in `resolveSelection`. Synchronous function; may return a Promise.

Inputs: `d`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L29: `d.id === chosenId`

### documentOptionLabels

Source lines 39–44. Synchronous function; may return a Promise.

Inputs: `documents: StudyDocument[]`.

Source comment: What the dropdown shows for one document. Titles aren't unique, so the category is always part of the label and a
repeated label within the week gets its file name appended to tell the entries apart.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L42: `counts.set(base(d), (counts.get(base(d)) ?? 0) + 1)`
- L42: `base(d)`
- L42: `counts.get(base(d))`
- L42: `base(d)`
- L43: `documents.map((d) => [d.id, (counts.get(base(d)) ?? 0) > 1 ? `${base(d)} (${d.fileName})` : base(d)])`

Returns:

- L43: `new Map(documents.map((d) => [d.id, (counts.get(base(d)) ?? 0) > 1 ? `${base(d)} (${d.fileName})` : base(d)]))`

### base

Source lines 40–40; nested in `documentOptionLabels`. Synchronous function; may return a Promise.

Inputs: `d: StudyDocument`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L40: ``${d.category}: ${d.title}``

### anonymous@43:32

Source lines 43–43; nested in `documentOptionLabels`. Synchronous function; may return a Promise.

Inputs: `d`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L43: `counts.get(base(d))`
- L43: `base(d)`
- L43: `base(d)`
- L43: `base(d)`

Returns:

- L43: `[d.id, (counts.get(base(d)) ?? 0) > 1 ? `${base(d)} (${d.fileName})` : base(d)]`

## src/features/e-learning/student/study-zone/components/viewers/PdfViewer.tsx

[Open source](../../../../../src/features/e-learning/student/study-zone/components/viewers/PdfViewer.tsx) · 86 lines · client component module

Dependencies: `react`, `pdfjs-dist`, `../office/document-access`, `./ViewerStates`, `@/services/e-learning/student/study-zone`.

### PdfViewer

Source lines 9–46. Synchronous function; may return a Promise.

Inputs: `{ doc }: { doc: StudyDocument }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L10: `useState<PDFDocumentProxy \| null>(null)`
- L11: `useState<string \| null>(null)`
- L12: `useState(0)`
- L13: `useState(1)`
- L14: `useRef<HTMLDivElement>(null)`
- L15: `useState(600)`
- L16: `useEffect(() => { if (!root.current) return; const observer = new ResizeObserver(([entry]) => setWidth(Math.max(100, entry.contentRect.width - 32))); observer.observe(root.current); return () => observer.disconnect(); }, [])`
- L22: `useEffect(() => { let cancelled = false; let task: ReturnType<typeof import("pdfjs-dist").getDocument> \| undefined; (async () => { const lib = await import("pdfjs-dist"); lib.GlobalWorkerOptions.workerSrc = "/api/e-learning/pdfjs/build/pdf.worker.min.mjs"; const url = await requestDocumentUrl(doc.id, true); if (cancelled) return; task = lib.getDocument({ url, cMapUrl: "/api/e-learning/pdfjs/cmaps/`
- L39: `Math.round(zoom * 100)`
- L43: `Array.from({ length: pdf.numPages }, (_, i) => <PdfPage key={i} pdf={pdf} number={i + 1} width={width * zoom} />)`

Returns:

- L36: `<div ref={root} className="absolute inset-0 flex flex-col"> <div data-capture-exclude className="flex justify-center gap-3 border-b bg-white p-1 text-xs"> <button type="button" aria-label="Zoom out" disabled={zoom <= 0.5} onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))}>−</button> <span>{Math.round(zoom * 100)}%</span> <button type="button" aria-label="Zoom in" disabled={zoom >= 3} onClick={() => setZoom((z) => Math.min(3, z + 0.25))}>+</button> </div> {error ? <LoadError message={error} `

### anonymous@16:13

Source lines 16–21; nested in `PdfViewer`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L17: `!root.current` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `observer.observe(root.current)`

Returns:

- L17: `(void)`
- L20: `() => observer.disconnect()`

### anonymous@18:41

Source lines 18–18; nested in `anonymous@16:13`. Synchronous function; may return a Promise.

Inputs: `[entry]`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L18: `setWidth(Math.max(100, entry.contentRect.width - 32))`
- L18: `Math.max(100, entry.contentRect.width - 32)`

Returns:

- L18: `setWidth(Math.max(100, entry.contentRect.width - 32))`

### anonymous@20:12

Source lines 20–20; nested in `anonymous@16:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L20: `observer.disconnect()`

Returns:

- L20: `observer.disconnect()`

### anonymous@22:13

Source lines 22–35; nested in `PdfViewer`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L25: `(async () => { const lib = await import("pdfjs-dist"); lib.GlobalWorkerOptions.workerSrc = "/api/e-learning/pdfjs/build/pdf.worker.min.mjs"; const url = await requestDocumentUrl(doc.id, true); if (cancelled) return; task = lib.getDocument({ url, cMapUrl: "/api/e-learning/pdfjs/cmaps/", cMapPacked: true, standardFontDataUrl: "/api/e-learning/pdfjs/standard_fonts/", wasmUrl: "/api/e-learning/pdfjs/w`
- L25: `(async () => { const lib = await import("pdfjs-dist"); lib.GlobalWorkerOptions.workerSrc = "/api/e-learning/pdfjs/build/pdf.worker.min.mjs"; const url = await requestDocumentUrl(doc.id, true); if (cancelled) return; task = lib.getDocument({ url, cMapUrl: "/api/e-learning/pdfjs/cmaps/", cMapPacked: true, standardFontDataUrl: "/api/e-learning/pdfjs/standard_fonts/", wasmUrl: "/api/e-learning/pdfjs/w`

Returns:

- L34: `() => { cancelled = true; void task?.destroy(); }`

### anonymous@25:6

Source lines 25–33; nested in `anonymous@22:13`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L29: `cancelled` → `return;`
- L32: `!cancelled` → `setPdf(loaded);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L26: `import("pdfjs-dist")`
- L28: `requestDocumentUrl(doc.id, true)`
- L30: `lib.getDocument({ url, cMapUrl: "/api/e-learning/pdfjs/cmaps/", cMapPacked: true, standardFontDataUrl: "/api/e-learning/pdfjs/standard_fonts/", wasmUrl: "/api/e-learning/pdfjs/wasm/", isEvalSupported: false })`
- L32: `setPdf(loaded)`

Returns:

- L29: `(void)`

### anonymous@33:16

Source lines 33–33; nested in `anonymous@22:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L33: `!cancelled` → `setError("This PDF couldn't be rendered. Retry or use Open in new tab.");`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L33: `setError("This PDF couldn't be rendered. Retry or use Open in new tab.")`

### anonymous@34:12

Source lines 34–34; nested in `anonymous@22:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L34: `task?.destroy()`

### anonymous@38:83

Source lines 38–38; nested in `PdfViewer`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L38: `setZoom((z) => Math.max(0.5, z - 0.25))`

Returns:

- L38: `setZoom((z) => Math.max(0.5, z - 0.25))`

### anonymous@38:97

Source lines 38–38; nested in `anonymous@38:83`. Synchronous function; may return a Promise.

Inputs: `z`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L38: `Math.max(0.5, z - 0.25)`

Returns:

- L38: `Math.max(0.5, z - 0.25)`

### anonymous@40:80

Source lines 40–40; nested in `PdfViewer`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L40: `setZoom((z) => Math.min(3, z + 0.25))`

Returns:

- L40: `setZoom((z) => Math.min(3, z + 0.25))`

### anonymous@40:94

Source lines 40–40; nested in `anonymous@40:80`. Synchronous function; may return a Promise.

Inputs: `z`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L40: `Math.min(3, z + 0.25)`

Returns:

- L40: `Math.min(3, z + 0.25)`

### anonymous@42:50

Source lines 42–42; nested in `PdfViewer`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L42: `setError(null)`
- L42: `setPdf(null)`
- L42: `setAttempt((n) => n + 1)`

### anonymous@42:99

Source lines 42–42; nested in `anonymous@42:50`. Synchronous function; may return a Promise.

Inputs: `n`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L42: `n + 1`

### anonymous@43:45

Source lines 43–43; nested in `PdfViewer`. Synchronous function; may return a Promise.

Inputs: `_`, `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L43: `<PdfPage key={i} pdf={pdf} number={i + 1} width={width * zoom} />`

### PdfPage

Source lines 48–85. Synchronous function; may return a Promise.

Inputs: `{ pdf, number, width }: { pdf: PDFDocumentProxy; number: number; width: number }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L49: `useRef<HTMLDivElement>(null)`
- L50: `useRef<HTMLCanvasElement>(null)`
- L51: `useState(false)`
- L52: `useState(1.414)`
- L53: `useState(false)`
- L54: `useEffect(() => { const observer = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "600px" }); if (wrapper.current) observer.observe(wrapper.current); return () => observer.disconnect(); }, [])`
- L59: `useEffect(() => { if (!visible) return; let cancelled = false; let render: RenderTask \| undefined; const target = canvas.current!; target.removeAttribute("data-pdf-ready"); (async () => { const page = await pdf.getPage(number); if (cancelled) return; const natural = page.getViewport({ scale: 1 }); setRatio(natural.height / natural.width); const scale = width / natural.width; const dpr = Math.min(3`

Returns:

- L81: `<div ref={wrapper} className="relative mx-auto bg-white shadow" style={{ width, height: width * ratio }}> <canvas ref={canvas} aria-label={`Page ${number}`} className="h-full w-full" /> {error && <p role="alert" className="absolute inset-0 bg-white p-4 text-sm text-red-800">Page {number} could not be rendered. Reopen the document to retry.</p>} </div>`

### anonymous@54:13

Source lines 54–58; nested in `PdfPage`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L56: `wrapper.current` → `observer.observe(wrapper.current);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L56: `observer.observe(wrapper.current)`

Returns:

- L57: `() => observer.disconnect()`

### anonymous@55:47

Source lines 55–55; nested in `anonymous@54:13`. Synchronous function; may return a Promise.

Inputs: `[e]`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L55: `setVisible(e.isIntersecting)`

Returns:

- L55: `setVisible(e.isIntersecting)`

### anonymous@57:12

Source lines 57–57; nested in `anonymous@54:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L57: `observer.disconnect()`

Returns:

- L57: `observer.disconnect()`

### anonymous@59:13

Source lines 59–80; nested in `PdfPage`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L60: `!visible` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L64: `target.removeAttribute("data-pdf-ready")`
- L65: `(async () => { const page = await pdf.getPage(number); if (cancelled) return; const natural = page.getViewport({ scale: 1 }); setRatio(natural.height / natural.width); const scale = width / natural.width; const dpr = Math.min(3, Math.max(2, window.devicePixelRatio \|\| 1), Math.sqrt(16_000_000 / (width * width * natural.height / natural.width))); const viewport = page.getViewport({ scale: scale * dp`
- L65: `(async () => { const page = await pdf.getPage(number); if (cancelled) return; const natural = page.getViewport({ scale: 1 }); setRatio(natural.height / natural.width); const scale = width / natural.width; const dpr = Math.min(3, Math.max(2, window.devicePixelRatio \|\| 1), Math.sqrt(16_000_000 / (width * width * natural.height / natural.width))); const viewport = page.getViewport({ scale: scale * dp`

Returns:

- L60: `(void)`
- L79: `() => { cancelled = true; render?.cancel(); target.removeAttribute("data-pdf-ready"); }`

### anonymous@65:6

Source lines 65–78; nested in `anonymous@59:13`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L67: `cancelled` → `return;`
- L77: `!cancelled` → `{ target.dataset.pdfReady = "true"; setError(false); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L66: `pdf.getPage(number)`
- L68: `page.getViewport({ scale: 1 })`
- L69: `setRatio(natural.height / natural.width)`
- L71: `Math.min(3, Math.max(2, window.devicePixelRatio \|\| 1), Math.sqrt(16_000_000 / (width * width * natural.height / natural.width)))`
- L71: `Math.max(2, window.devicePixelRatio \|\| 1)`
- L71: `Math.sqrt(16_000_000 / (width * width * natural.height / natural.width))`
- L72: `page.getViewport({ scale: scale * dpr })`
- L73: `Math.ceil(viewport.width)`
- L74: `Math.ceil(viewport.height)`
- L75: `page.render({ canvas: target, viewport })`
- L77: `setError(false)`

Returns:

- L67: `(void)`

### anonymous@78:16

Source lines 78–78; nested in `anonymous@59:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L78: `!cancelled` → `setError(true);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L78: `setError(true)`

### anonymous@79:12

Source lines 79–79; nested in `anonymous@59:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L79: `render?.cancel()`
- L79: `target.removeAttribute("data-pdf-ready")`

## src/features/e-learning/student/study-zone/components/viewers/PowerPointViewer.tsx

[Open source](../../../../../src/features/e-learning/student/study-zone/components/viewers/PowerPointViewer.tsx) · 292 lines · client component module

Dependencies: `react`, `lucide-react`, `../office/pptx`, `../office/useOfficeDocument`, `./ViewerStates`, `@/services/e-learning/student/study-zone`.

### safeFont

Source lines 16–16. Synchronous function; may return a Promise.

Inputs: `f: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L16: `f.replace(/[^\w \-]/g, "")`

Returns:

- L16: ``"${f.replace(/[^\w \-]/g, "")}", Calibri, Arial, sans-serif``

### PowerPointViewer

Source lines 18–24. Synchronous function; may return a Promise.

Inputs: `{ doc }: { doc: StudyDocument }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L20: `state.status === "loading"` → `return <PageSkeleton label={`Loading ${doc.title}`} />;`
- L21: `state.status === "error"` → `return <LoadError message={state.message} onRetry={retry} />;`
- L22: `state.doc.slides.length === 0` → `return <StatusCard tone="neutral" title="This presentation has no slides." body="Download it to check the file." />;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `useOfficeDocument(doc.id, readPptx)`

Returns:

- L20: `<PageSkeleton label={`Loading ${doc.title}`} />`
- L21: `<LoadError message={state.message} onRetry={retry} />`
- L22: `<StatusCard tone="neutral" title="This presentation has no slides." body="Download it to check the file." />`
- L23: `<Deck deck={state.doc} title={doc.title} />`

### Deck

Source lines 26–96. Synchronous function; may return a Promise.

Inputs: `{ deck, title }: { deck: PptxDeck; title: string }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L27: `useRef<HTMLDivElement>(null)`
- L28: `useState(1)`
- L31: `useEffect(() => { const root = scrollRef.current; if (!root) return; let frame = 0; const update = () => { frame = 0; const line = root.scrollTop + root.clientHeight / 3; let n = 1; root.querySelectorAll<HTMLElement>("[data-slide]").forEach((el) => { if (el.offsetTop <= line) n = Number(el.dataset.slide); }); setCurrent(n); }; const onScroll = () => { if (!frame) frame = requestAnimationFrame(upda`
- L78: `deck.slides.map((s) => ( <figure key={s.number} data-slide={s.number} aria-label={`Slide ${s.number} of ${deck.slides.length}`} className="space-y-1.5"> <SlideView deck={deck} slide={s} /> <figcaption className="flex items-start justify-between gap-3 px-0.5 text-xs text-gray-700"> <span className="shrink-0 font-semibold">{s.number}</span> {s.notes && ( <details className="min-w-0 flex-1 text-right`

Returns:

- L63: `( <div className="absolute inset-0 flex flex-col"> <div className="flex shrink-0 items-center justify-center gap-2 border-b border-gray-200 bg-white px-3 py-1"> <button type="button" onClick={() => go(current - 1)} disabled={current <= 1} aria-label="Previous slide" title="Previous slide" className={navButton}> <ChevronLeft size={16} aria-hidden /> </button> <span className="min-w-[6.5rem] text-center text-xs font-semibold text-gray-800" aria-live="polite"> Slide {current} of {deck.slides.length`

### anonymous@31:13

Source lines 31–52; nested in `Deck`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L33: `!root` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L47: `root.addEventListener("scroll", onScroll, { passive: true })`

Returns:

- L33: `(void)`
- L48: `() => { root.removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); }`

### update

Source lines 35–43; nested in `anonymous@31:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L39: `root.querySelectorAll<HTMLElement>("[data-slide]").forEach((el) => { if (el.offsetTop <= line) n = Number(el.dataset.slide); })`
- L39: `root.querySelectorAll<HTMLElement>("[data-slide]")`
- L42: `setCurrent(n)`

### anonymous@39:66

Source lines 39–41; nested in `update`. Synchronous function; may return a Promise.

Inputs: `el`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L40: `el.offsetTop <= line` → `n = Number(el.dataset.slide);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L40: `Number(el.dataset.slide)`

### onScroll

Source lines 44–46; nested in `anonymous@31:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L45: `!frame` → `frame = requestAnimationFrame(update);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L45: `requestAnimationFrame(update)`

### anonymous@48:12

Source lines 48–51; nested in `anonymous@31:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L49: `root.removeEventListener("scroll", onScroll)`
- L50: `cancelAnimationFrame(frame)`

### go

Source lines 54–60; nested in `Deck`. Synchronous function; may return a Promise.

Inputs: `n: number`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L58: `root && el` → `root.scrollTo({ top: el.offsetTop - 12, behavior: "smooth" });`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L55: `Math.min(deck.slides.length, Math.max(1, n))`
- L55: `Math.max(1, n)`
- L57: `root?.querySelector<HTMLElement>(`[data-slide="${target}"]`)`
- L58: `root.scrollTo({ top: el.offsetTop - 12, behavior: "smooth" })`
- L59: `setCurrent(target)`

### anonymous@66:40

Source lines 66–66; nested in `Deck`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L66: `go(current - 1)`

Returns:

- L66: `go(current - 1)`

### anonymous@72:40

Source lines 72–72; nested in `Deck`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L72: `go(current + 1)`

Returns:

- L72: `go(current + 1)`

### anonymous@78:28

Source lines 78–91; nested in `Deck`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L78: `( <figure key={s.number} data-slide={s.number} aria-label={`Slide ${s.number} of ${deck.slides.length}`} className="space-y-1.5"> <SlideView deck={deck} slide={s} /> <figcaption className="flex items-start justify-between gap-3 px-0.5 text-xs text-gray-700"> <span className="shrink-0 font-semibold">{s.number}</span> {s.notes && ( <details className="min-w-0 flex-1 text-right"> <summary className="cursor-pointer font-medium text-blue-800">Speaker notes</summary> <p className="mt-1 whitespace-pre-`

### SlideView

Source lines 98–112. Synchronous function; may return a Promise.

Inputs: `{ deck, slide }: { deck: PptxDeck; slide: PptxSlide }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L109: `slide.shapes.map((shape, i) => <ShapeView key={i} deck={deck} shape={shape} />)`

Returns:

- L99: `( <div className="@container relative w-full overflow-hidden rounded-sm shadow-md ring-1 ring-black/5" style={{ aspectRatio: `${deck.width} / ${deck.height}`, backgroundColor: slide.background.color, backgroundImage: slide.background.image ? `url("${slide.background.image}")` : undefined, backgroundSize: "cover", }} > {slide.shapes.map((shape, i) => <ShapeView key={i} deck={deck} shape={shape} />)} </div> )`

### anonymous@109:25

Source lines 109–109; nested in `SlideView`. Synchronous function; may return a Promise.

Inputs: `shape`, `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L109: `<ShapeView key={i} deck={deck} shape={shape} />`

### units

Source lines 116–119. Synchronous function; may return a Promise.

Inputs: `deck: PptxDeck`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L116: `({ u: (emu: number) => `${(emu / deck.width) * 100}cqw`, pt: (points: number) => `calc(${((points * EMU_PER_PT) / deck.width) * 100}cqw * var(--fit, 1))`, })`

### u

Source lines 117–117; nested in `units`. Synchronous function; may return a Promise.

Inputs: `emu: number`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L117: ``${(emu / deck.width) * 100}cqw``

### pt

Source lines 118–118; nested in `units`. Synchronous function; may return a Promise.

Inputs: `points: number`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L118: ``calc(${((points * EMU_PER_PT) / deck.width) * 100}cqw * var(--fit, 1))``

### ShapeView

Source lines 121–167. Synchronous function; may return a Promise.

Inputs: `{ deck, shape }: { deck: PptxDeck; shape: PptxShape }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L126: `shape.kind === "image"` → `{ // eslint-disable-next-line @next/next/no-img-element -- a blob: URL read from the file itself; next/image can't optimise it return <img src={shape.src} alt="" style={{ ...position, objectFit: "fill" }} />; }`
- L130: `shape.kind === "line"` → `{ // Drawn in the shape's own EMU coordinates, padded by the stroke width so horizontal/vertical lines (0 high/wide) // still have a box; the uniform scale keeps the stroke at its real thickness relative to the slide. const pad = shape.width; const [x1, x2] = shape.flipH ? [w, 0] : [0, w]; const [y1, y2] = shape.flipV ? [h, 0] : [0, h]; return ( <svg aria-hidden viewBox={`${-pad} ${-pad} ${w + 2 *`
- L147: `shape.kind === "table"` → `{ const total = shape.columns.reduce((a, b) => a + b, 0) || 1; return ( <table style={{ ...position, borderCollapse: "collapse", tableLayout: "fixed" }}> <colgroup>{shape.columns.map((c, i) => <col key={i} style={{ width: `${(c / total) * 100}%` }} />)}</colgroup> <tbody> {shape.rows.map((row, r) => ( <tr key={r}> {row.cells.map((cell, c) => ( <td key={c} style={{ border: "1px solid #9ca3af", padd`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L122: `units(deck)`
- L148: `shape.columns.reduce((a, b) => a + b, 0)`
- L151: `shape.columns.map((c, i) => <col key={i} style={{ width: `${(c / total) * 100}%` }} />)`
- L153: `shape.rows.map((row, r) => ( <tr key={r}> {row.cells.map((cell, c) => ( <td key={c} style={{ border: "1px solid #9ca3af", padding: `${u(45720)} ${u(91440)}`, background: cell.fill ?? undefined, verticalAlign: "top" }}> <Paragraphs deck={deck} paragraphs={cell.paragraphs} /> </td> ))} </tr> ))`

Returns:

- L128: `<img src={shape.src} alt="" style={{ ...position, objectFit: "fill" }} />`
- L136: `( <svg aria-hidden viewBox={`${-pad} ${-pad} ${w + 2 * pad} ${h + 2 * pad}`} preserveAspectRatio="none" style={{ position: "absolute", left: `${((x - pad) / deck.width) * 100}%`, top: `${((y - pad) / deck.height) * 100}%`, width: `${((w + 2 * pad) / deck.width) * 100}%`, height: `${((h + 2 * pad) / deck.height) * 100}%`, overflow: "visible" }} > <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={shape.color} strokeWidth={shape.width} strokeDasharray={shape.dash ? `${shape.width * 4} ${shape.width * 3`
- L149: `( <table style={{ ...position, borderCollapse: "collapse", tableLayout: "fixed" }}> <colgroup>{shape.columns.map((c, i) => <col key={i} style={{ width: `${(c / total) * 100}%` }} />)}</colgroup> <tbody> {shape.rows.map((row, r) => ( <tr key={r}> {row.cells.map((cell, c) => ( <td key={c} style={{ border: "1px solid #9ca3af", padding: `${u(45720)} ${u(91440)}`, background: cell.fill ?? undefined, verticalAlign: "top" }}> <Paragraphs deck={deck} paragraphs={cell.paragraphs} /> </td> ))} </tr> ))} <`
- L166: `<TextBox deck={deck} shape={shape} position={position} />`

### anonymous@148:40

Source lines 148–148; nested in `ShapeView`. Synchronous function; may return a Promise.

Inputs: `a`, `b`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L148: `a + b`

### anonymous@151:38

Source lines 151–151; nested in `ShapeView`. Synchronous function; may return a Promise.

Inputs: `c`, `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L151: `<col key={i} style={{ width: `${(c / total) * 100}%` }} />`

### anonymous@153:27

Source lines 153–161; nested in `ShapeView`. Synchronous function; may return a Promise.

Inputs: `row`, `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L155: `row.cells.map((cell, c) => ( <td key={c} style={{ border: "1px solid #9ca3af", padding: `${u(45720)} ${u(91440)}`, background: cell.fill ?? undefined, verticalAlign: "top" }}> <Paragraphs deck={deck} paragraphs={cell.paragraphs} /> </td> ))`

Returns:

- L153: `( <tr key={r}> {row.cells.map((cell, c) => ( <td key={c} style={{ border: "1px solid #9ca3af", padding: `${u(45720)} ${u(91440)}`, background: cell.fill ?? undefined, verticalAlign: "top" }}> <Paragraphs deck={deck} paragraphs={cell.paragraphs} /> </td> ))} </tr> )`

### anonymous@155:30

Source lines 155–159; nested in `anonymous@153:27`. Synchronous function; may return a Promise.

Inputs: `cell`, `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L156: `u(45720)`
- L156: `u(91440)`

Returns:

- L155: `( <td key={c} style={{ border: "1px solid #9ca3af", padding: `${u(45720)} ${u(91440)}`, background: cell.fill ?? undefined, verticalAlign: "top" }}> <Paragraphs deck={deck} paragraphs={cell.paragraphs} /> </td> )`

### TextBox

Source lines 173–230. Synchronous function; may return a Promise.

Inputs: `{ deck, shape, position }: { deck: PptxDeck; shape: Extract<PptxShape, { kind: "text" }>; position: React.CSSProperties }`.

Source comment: A text box. Text may run past its own box, as in PowerPoint — but the deck's fonts usually aren't installed in the
browser, and a wider fallback font can push text past the slide's edge, where it would be clipped. So once fonts
are ready the box measures its visible text and, only if some would leave the slide, lowers --fit just enough to
keep it on the slide (never below 40%). Every size is relative to the slide's width, so the factor holds at any panel size.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L174: `units(deck)`
- L175: `useRef<HTMLDivElement>(null)`
- L176: `useRef<HTMLDivElement>(null)`
- L178: `useLayoutEffect(() => { const box = boxRef.current, inner = innerRef.current; if (!box \|\| !inner) return; let cancelled = false; const slide = box.parentElement!; // Only visible text counts: authors often pad a title with blank lines, which PowerPoint lets sit off-slide. const textSpans = [...inner.querySelectorAll<HTMLElement>("span:not([aria-hidden])")].filter((el) => el.textContent?.trim()); c`
- L218: `u(t)`
- L218: `u(r)`
- L218: `u(b)`
- L218: `u(l)`
- L220: `u(shape.border.width)`

Returns:

- L210: `( <div ref={boxRef} style={{ ...position, display: "flex", flexDirection: "column", justifyContent: shape.anchor, padding: `${u(t)} ${u(r)} ${u(b)} ${u(l)}`, background: shape.fill ?? undefined, border: shape.border ? `max(1px, ${u(shape.border.width)}) solid ${shape.border.color}` : undefined, borderRadius: shape.round === "ellipse" ? "50%" : shape.round === "round" ? "8%" : undefined, overflowWrap: "break-word", }} > <div ref={innerRef}> <Paragraphs deck={deck} paragraphs={shape.paragraphs} />`

### anonymous@178:19

Source lines 178–207; nested in `TextBox`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L180: `!box || !inner` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L184: `[...inner.querySelectorAll<HTMLElement>("span:not([aria-hidden])")].filter((el) => el.textContent?.trim())`
- L184: `inner.querySelectorAll<HTMLElement>("span:not([aria-hidden])")`
- L202: `fit()`
- L203: `document.fonts?.ready.then(fit)`

Returns:

- L180: `(void)`
- L204: `() => { cancelled = true; }`

### anonymous@184:98

Source lines 184–184; nested in `anonymous@178:19`. Synchronous function; may return a Promise.

Inputs: `el`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L184: `el.textContent?.trim()`

Returns:

- L184: `el.textContent?.trim()`

### fits

Source lines 185–188; nested in `anonymous@178:19`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L186: `slide.getBoundingClientRect()`
- L187: `textSpans.every((el) => { const t = el.getBoundingClientRect(); return t.top >= s.top - 1 && t.bottom <= s.bottom + 1; })`

Returns:

- L187: `textSpans.every((el) => { const t = el.getBoundingClientRect(); return t.top >= s.top - 1 && t.bottom <= s.bottom + 1; })`

### anonymous@187:30

Source lines 187–187; nested in `fits`. Synchronous function; may return a Promise.

Inputs: `el`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L187: `el.getBoundingClientRect()`

Returns:

- L187: `t.top >= s.top - 1 && t.bottom <= s.bottom + 1`

### fit

Source lines 189–201; nested in `anonymous@178:19`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L190: `cancelled` → `return;`
- L192: `fits()` → `return;`
- L197: `fits()` → `lo = mid;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L191: `box.style.setProperty("--fit", "1")`
- L192: `fits()`
- L196: `box.style.setProperty("--fit", String(mid))`
- L196: `String(mid)`
- L197: `fits()`
- L200: `box.style.setProperty("--fit", String(lo))`
- L200: `String(lo)`

Returns:

- L190: `(void)`
- L192: `(void)`

### anonymous@204:12

Source lines 204–206; nested in `anonymous@178:19`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

### Paragraphs

Source lines 232–291. Synchronous function; may return a Promise.

Inputs: `{ deck, paragraphs }: { deck: PptxDeck; paragraphs: PptxParagraph[] }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L233: `units(deck)`
- L234: `paragraphs.map((p, i) => { const empty = p.runs.every((r) => !r.text && !r.lineBreak); return ( <p key={i} style={{ margin: 0, marginTop: i === 0 ? 0 : pt(p.spaceBeforePt), paddingLeft: u(p.marginLeft), textIndent: p.bullet ? undefined : u(p.indent), textAlign: p.align, lineHeight: p.lineHeight, whiteSpace: "pre-wrap", fontSize: pt(p.emptySizePt), }} > {p.bullet && ( // Inline (so it sits on the f`

Returns:

- L234: `paragraphs.map((p, i) => { const empty = p.runs.every((r) => !r.text && !r.lineBreak); return ( <p key={i} style={{ margin: 0, marginTop: i === 0 ? 0 : pt(p.spaceBeforePt), paddingLeft: u(p.marginLeft), textIndent: p.bullet ? undefined : u(p.indent), textAlign: p.align, lineHeight: p.lineHeight, whiteSpace: "pre-wrap", fontSize: pt(p.emptySizePt), }} > {p.bullet && ( // Inline (so it sits on the first line's baseline) and pulled into the hanging indent. <span aria-hidden style={{ display: "inlin`

### anonymous@234:25

Source lines 234–290; nested in `Paragraphs`. Synchronous function; may return a Promise.

Inputs: `p`, `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L235: `p.runs.every((r) => !r.text && !r.lineBreak)`
- L241: `pt(p.spaceBeforePt)`
- L242: `u(p.marginLeft)`
- L243: `u(p.indent)`
- L247: `pt(p.emptySizePt)`
- L256: `u(p.indent)`
- L257: `u(-p.indent)`
- L261: `pt(p.bullet.sizePt)`
- L269: `p.runs.map((r, j) => r.lineBreak ? ( <br key={j} /> ) : ( <span key={j} style={{ fontSize: pt(r.sizePt), fontWeight: r.bold ? 700 : undefined, fontStyle: r.italic ? "italic" : undefined, textDecoration: r.underline ? "underline" : undefined, color: r.color, fontFamily: r.font ? safeFont(r.font) : undefined, }} > {r.text} </span> ), )`

Returns:

- L236: `( <p key={i} style={{ margin: 0, marginTop: i === 0 ? 0 : pt(p.spaceBeforePt), paddingLeft: u(p.marginLeft), textIndent: p.bullet ? undefined : u(p.indent), textAlign: p.align, lineHeight: p.lineHeight, whiteSpace: "pre-wrap", fontSize: pt(p.emptySizePt), }} > {p.bullet && ( // Inline (so it sits on the first line's baseline) and pulled into the hanging indent. <span aria-hidden style={{ display: "inline-block", marginLeft: p.indent < 0 ? u(p.indent) : undefined, width: p.indent < 0 ? u(-p.inden`

### anonymous@235:32

Source lines 235–235; nested in `anonymous@234:25`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L235: `!r.text && !r.lineBreak`

### anonymous@269:24

Source lines 269–286; nested in `anonymous@234:25`. Synchronous function; may return a Promise.

Inputs: `r`, `j`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L276: `pt(r.sizePt)`
- L281: `safeFont(r.font)`

Returns:

- L270: `r.lineBreak ? ( <br key={j} /> ) : ( <span key={j} style={{ fontSize: pt(r.sizePt), fontWeight: r.bold ? 700 : undefined, fontStyle: r.italic ? "italic" : undefined, textDecoration: r.underline ? "underline" : undefined, color: r.color, fontFamily: r.font ? safeFont(r.font) : undefined, }} > {r.text} </span> )`

## src/features/e-learning/student/study-zone/components/viewers/ViewerStates.tsx

[Open source](../../../../../src/features/e-learning/student/study-zone/components/viewers/ViewerStates.tsx) · 46 lines · server or shared module

Dependencies: `lucide-react`, `@/features/e-learning/shared/components/Skeletons`, `../office/document-access`.

### PageSkeleton

Source lines 8–22. Synchronous function; may return a Promise.

Inputs: `{ label }: { label: string }`.

Source comment: A grey page outline while a document loads, so switching weeks never flashes an empty panel.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L9: `( <div role="status" aria-busy="true" className="absolute inset-0 flex justify-center overflow-hidden p-4 sm:p-8"> <span className="sr-only">{label}…</span> <div className="h-full w-full max-w-xl space-y-3 rounded-sm border border-gray-200 bg-white p-6 sm:p-10"> <Bone className="h-6 w-2/3" /> <Bone className="h-3 w-full" /> <Bone className="h-3 w-11/12" /> <Bone className="h-3 w-full" /> <Bone className="h-3 w-4/5" /> <Bone className="mt-6 h-32 w-full" /> </div> </div> )`

### StatusCard

Source lines 24–35. Synchronous function; may return a Promise.

Inputs: `{ tone, title, body, children }: { tone: "neutral" | "error"; title: string; body: string; children?: React.ReactNode }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L25: `( <div role={tone === "error" ? "alert" : undefined} className="flex h-full items-center justify-center p-6"> <div className="max-w-sm text-center"> {tone === "error" ? <AlertTriangle size={28} className="mx-auto text-red-700" aria-hidden /> : <FileText size={28} className="mx-auto text-gray-500" aria-hidden />} <p className={`mt-3 text-base font-bold ${tone === "error" ? "text-red-900" : "text-gray-900"}`}>{title}</p> <p className="mt-1 text-sm text-gray-800">{body}</p> {children && <div classN`

### LoadError

Source lines 37–45. Synchronous function; may return a Promise.

Inputs: `{ message, onRetry }: { message: string; onRetry: () => void }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L38: `( <StatusCard tone="error" title="Unable to load this document." body={message === GENERIC_ERROR ? "Please try again." : message}> <button type="button" onClick={onRetry} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"> <RotateCw size={14} aria-hidden /> Try again </button> </StatusCard> )`

## src/features/e-learning/student/study-zone/components/viewers/WordViewer.tsx

[Open source](../../../../../src/features/e-learning/student/study-zone/components/viewers/WordViewer.tsx) · 98 lines · client component module

Dependencies: `../office/docx`, `../office/useOfficeDocument`, `./ViewerStates`, `@/services/e-learning/student/study-zone`.

### WordViewer

Source lines 23–35. Synchronous function; may return a Promise.

Inputs: `{ doc }: { doc: StudyDocument }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L25: `state.status === "loading"` → `return <PageSkeleton label={`Loading ${doc.title}`} />;`
- L26: `state.status === "error"` → `return <LoadError message={state.message} onRetry={retry} />;`
- L27: `state.doc.blocks.length === 0` → `return <StatusCard tone="neutral" title="This document is empty." body="Download it to check the file." />;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L24: `useOfficeDocument(doc.id, readDocx)`

Returns:

- L25: `<PageSkeleton label={`Loading ${doc.title}`} />`
- L26: `<LoadError message={state.message} onRetry={retry} />`
- L27: `<StatusCard tone="neutral" title="This document is empty." body="Download it to check the file." />`
- L28: `( <div tabIndex={0} aria-label={`${doc.title}, document`} className="absolute inset-0 overflow-y-auto bg-gray-100 p-3 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-600 sm:p-6"> <article className="mx-auto max-w-3xl rounded-sm bg-white px-5 py-6 text-gray-900 shadow-md ring-1 ring-black/5 sm:px-12 sm:py-12" style={{ fontSize: `${state.doc.baseSizePt}pt`, lineHeight: 1.5 }}> <Blocks blocks={state.doc.blocks} base={state.doc.baseSizePt} /> </article> </div> )`

### Blocks

Source lines 37–76. Synchronous function; may return a Promise.

Inputs: `{ blocks, base }: { blocks: DocxBlock[]; base: number }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L38: `blocks.map((b, i) => { if (b.kind === "table") { return ( <div key={i} className="my-3 overflow-x-auto"> <table className="w-full border-collapse text-[0.95em]"> <tbody> {b.rows.map((row, r) => ( <tr key={r}> {row.map((cell, c) => ( <td key={c} className="border border-gray-400 px-2 py-1 align-top [&>*:last-child]:mb-0"> <Blocks blocks={cell} base={base} /> </td> ))} </tr> ))} </tbody> </table> </`

Returns:

- L38: `blocks.map((b, i) => { if (b.kind === "table") { return ( <div key={i} className="my-3 overflow-x-auto"> <table className="w-full border-collapse text-[0.95em]"> <tbody> {b.rows.map((row, r) => ( <tr key={r}> {row.map((cell, c) => ( <td key={c} className="border border-gray-400 px-2 py-1 align-top [&>*:last-child]:mb-0"> <Blocks blocks={cell} base={base} /> </td> ))} </tr> ))} </tbody> </table> </div> ); } const v = VARIANT[b.variant]; const Tag = v.tag; const empty = b.runs.every((r) => !r.text`

### anonymous@38:21

Source lines 38–75; nested in `Blocks`. Synchronous function; may return a Promise.

Inputs: `b`, `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L39: `b.kind === "table"` → `{ return ( <div key={i} className="my-3 overflow-x-auto"> <table className="w-full border-collapse text-[0.95em]"> <tbody> {b.rows.map((row, r) => ( <tr key={r}> {row.map((cell, c) => ( <td key={c} className="border border-gray-400 px-2 py-1 align-top [&>*:last-child]:mb-0"> <Blocks blocks={cell} base={base} /> </td> ))} </tr> ))} </tbody> </table> </div> ); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L44: `b.rows.map((row, r) => ( <tr key={r}> {row.map((cell, c) => ( <td key={c} className="border border-gray-400 px-2 py-1 align-top [&>*:last-child]:mb-0"> <Blocks blocks={cell} base={base} /> </td> ))} </tr> ))`
- L60: `b.runs.every((r) => !r.text && !r.image && !r.lineBreak)`
- L72: `b.runs.map((r, j) => <Run key={j} run={r} />)`

Returns:

- L40: `( <div key={i} className="my-3 overflow-x-auto"> <table className="w-full border-collapse text-[0.95em]"> <tbody> {b.rows.map((row, r) => ( <tr key={r}> {row.map((cell, c) => ( <td key={c} className="border border-gray-400 px-2 py-1 align-top [&>*:last-child]:mb-0"> <Blocks blocks={cell} base={base} /> </td> ))} </tr> ))} </tbody> </table> </div> )`
- L61: `( <Tag key={i} className={`${v.cls} whitespace-pre-wrap`} style={{ textAlign: b.align, fontSize: v.scale !== 1 ? `${base * v.scale}pt` : undefined, paddingLeft: b.list ? `${1.5 + b.list.level * 1.5}em` : b.indentPt ? `${b.indentPt}pt` : undefined, position: b.list ? "relative" : undefined }} > {b.list && ( <span aria-hidden className="absolute" style={{ left: `${b.list.level * 1.5}em` }}> {b.list.marker} </span> )} {empty ? " " : b.runs.map((r, j) => <Run key={j} run={r} />)} </Tag> )`

### anonymous@44:27

Source lines 44–52; nested in `anonymous@38:21`. Synchronous function; may return a Promise.

Inputs: `row`, `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L46: `row.map((cell, c) => ( <td key={c} className="border border-gray-400 px-2 py-1 align-top [&>*:last-child]:mb-0"> <Blocks blocks={cell} base={base} /> </td> ))`

Returns:

- L44: `( <tr key={r}> {row.map((cell, c) => ( <td key={c} className="border border-gray-400 px-2 py-1 align-top [&>*:last-child]:mb-0"> <Blocks blocks={cell} base={base} /> </td> ))} </tr> )`

### anonymous@46:28

Source lines 46–50; nested in `anonymous@44:27`. Synchronous function; may return a Promise.

Inputs: `cell`, `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L46: `( <td key={c} className="border border-gray-400 px-2 py-1 align-top [&>*:last-child]:mb-0"> <Blocks blocks={cell} base={base} /> </td> )`

### anonymous@60:32

Source lines 60–60; nested in `anonymous@38:21`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L60: `!r.text && !r.image && !r.lineBreak`

### anonymous@72:35

Source lines 72–72; nested in `anonymous@38:21`. Synchronous function; may return a Promise.

Inputs: `r`, `j`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L72: `<Run key={j} run={r} />`

### Run

Source lines 78–97. Synchronous function; may return a Promise.

Inputs: `{ run }: { run: DocxRun }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L79: `run.lineBreak` → `return <br />;`
- L80: `run.image` → `{ // eslint-disable-next-line @next/next/no-img-element -- a blob: URL read from the file itself; next/image can't optimise it return <img src={run.image.src} alt="" className="my-2 inline-block h-auto max-w-full" style={{ width: run.image.width || undefined }} />; }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L89: `[run.underline && "underline", run.strike && "line-through"].filter(Boolean).join(" ")`
- L89: `[run.underline && "underline", run.strike && "line-through"].filter(Boolean)`

Returns:

- L79: `<br />`
- L82: `<img src={run.image.src} alt="" className="my-2 inline-block h-auto max-w-full" style={{ width: run.image.width \|\| undefined }} />`
- L84: `( <span style={{ fontWeight: run.bold ? 700 : undefined, fontStyle: run.italic ? "italic" : undefined, textDecoration: [run.underline && "underline", run.strike && "line-through"].filter(Boolean).join(" ") \|\| undefined, color: run.color ?? undefined, fontSize: run.sizePt ? `${run.sizePt}pt` : undefined, }} > {run.text} </span> )`

## src/features/e-learning/student/study-zone/views/Loading.tsx

[Open source](../../../../../src/features/e-learning/student/study-zone/views/Loading.tsx) · 3 lines · server or shared module

Dependencies: `../../_components/Skeletons`.

### Loading

Source lines 2–2. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L2: `<LoadingRegion label="Loading your courses"><HeaderBones /><CardGridBones count={6} /></LoadingRegion>`

## src/features/e-learning/student/study-zone/views/PageView.tsx

[Open source](../../../../../src/features/e-learning/student/study-zone/views/PageView.tsx) · 75 lines · server or shared module

Dependencies: `next/link`, `../../_components/student-portal.module.css`, `lucide-react`, `@/features/e-learning/shared/components/CourseMeta`, `@/services/e-learning/shared/auth`, `@/services/e-learning/shared/academic-calendar`, `@/services/e-learning/student/study-zone`.

### StudyZonePage

Source lines 14–65. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L15: `requireElearningRole(["student"])`
- L16: `requireStudentProfile(session)`
- L17: `getCurrentAcademicContext()`
- L18: `getStudyCourses(session.user.id, ctx)`
- L44: `courses.map((course, index) => ( <li key={course.id} style={{ animationDelay: `${index * 50}ms` }}> <Link href={`/e-learning/student/study-zone/${course.id}`} className={`${styles.studyCard} group flex h-full flex-col rounded-2xl border border-gray-200 bg-white p-5 hover:border-blue-400 hover:shadow-sm transition focus-visible:outline-2 focus-visible:outline-blue-600`} > <p className="text-[13px] `

Returns:

- L20: `( <div className={`space-y-6 ${styles.study}`} > <div className="flex items-start gap-4"> <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-[#EEF4FF] text-[#185CFF] shadow-[0_2px_10px_rgba(24,92,255,0.08)]" aria-hidden> <Library size={24} /> </span> <div> <h1 className="text-[28px] leading-tight tracking-tight font-bold text-[#0F172A]">Welcome to Study Zone</h1> <p className="mt-1 text-[14.5px] leading-relaxed text-[#475569]">What would you like to study? Pic`

### anonymous@44:26

Source lines 44–59; nested in `StudyZonePage`. Synchronous function; may return a Promise.

Inputs: `course`, `index`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L44: `( <li key={course.id} style={{ animationDelay: `${index * 50}ms` }}> <Link href={`/e-learning/student/study-zone/${course.id}`} className={`${styles.studyCard} group flex h-full flex-col rounded-2xl border border-gray-200 bg-white p-5 hover:border-blue-400 hover:shadow-sm transition focus-visible:outline-2 focus-visible:outline-blue-600`} > <p className="text-[13px] font-bold uppercase tracking-wide text-[#185CFF]">{course.code}</p> <h3 className="mt-1.5 text-[17px] font-bold text-gray-900">{cou`

### EmptyState

Source lines 67–74. Synchronous function; may return a Promise.

Inputs: `{ message, children }: { message: string; children?: React.ReactNode }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L68: `( <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center"> <p className="text-gray-800 text-sm mb-2">{message}</p> {children} </div> )`

