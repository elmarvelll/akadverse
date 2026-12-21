> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../../../README.md) and dated audit evidence for current paths and verification.

# E Learning ui shared function reference

[Inspection guide](../README.md) · [Source inventory](../source-inventory.md)

Generated from TypeScript syntax. Entries include private helpers, components, event handlers, effects, and anonymous callbacks. Calls and guards are lexical source order, **not an execution trace**. Each function owns its immediate body; nested callbacks have separate entries. A database call site is not an SQL count. Imported helpers can add work. Full source links provide uncropped expressions.

## src/features/e-learning/shared/components/ComingSoon.tsx

[Open source](../../../../../src/features/e-learning/shared/components/ComingSoon.tsx) · 23 lines · server or shared module

### ComingSoon

Source lines 12–22. Synchronous function; may return a Promise.

Inputs: `{ title, description }: { title: string; description?: string }`.

Source comment: src/features/e-learning/shared/components/ComingSoon.tsx
Shared placeholder for every E-Learning leaf page whose real feature is
a later phase (AGENTS.md §44 — Study Zone, Course Control, HOD
Assignments/Approvals, DAPU Course Structure/Timeframes/Timetable, etc.
are Phases 2-6; this file only exists so Phase 1's sidebar has no dead
links). Server component — no client state needed, unlike the
Marketplace-side ComingSoon (src/features/workspace/shared/components/shared/ComingSoon.tsx)
which needs useAuth() for a client-side loading state; here the layout
above it has already resolved the session server-side.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L13: `( <div className="rounded-2xl border border-gray-100 bg-white p-8 sm:p-12 text-center"> <p className="text-xs tracking-[0.3em] uppercase text-gray-400 mb-3">{title}</p> <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Coming soon</h1> <p className="text-gray-500 max-w-md mx-auto"> {description ?? "This section isn't built out yet — check back as the E-Learning system grows."} </p> </div> )`

## src/features/e-learning/shared/components/CourseMeta.tsx

[Open source](../../../../../src/features/e-learning/shared/components/CourseMeta.tsx) · 21 lines · server or shared module

### CourseMeta

Source lines 12–20. Synchronous function; may return a Promise.

Inputs: `{ level, units, type }: { level?: number | null; units?: number | null; type?: string | null }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L17: `type.slice(1).toLowerCase()`
- L17: `type.slice(1)`

Returns:

- L13: `( <span className="inline-flex flex-wrap items-center gap-1.5 align-middle"> {level != null && <span className={`${chip} bg-gray-100 text-gray-900 border-gray-400`}>{level} Level</span>} {units != null && <span className={`${chip} bg-gray-100 text-gray-900 border-gray-400`}>{units} {units === 1 ? "Unit" : "Units"}</span>} {type && <span className={`${chip} ${TYPE_STYLE[type] ?? "bg-gray-100 text-gray-900 border-gray-400"}`}>{type[0] + type.slice(1).toLowerCase()}</span>} </span> )`

## src/features/e-learning/shared/components/DocumentLink.tsx

[Open source](../../../../../src/features/e-learning/shared/components/DocumentLink.tsx) · 52 lines · client component module

Dependencies: `react`, `lucide-react`.

### formatSize

Source lines 17–17. Synchronous function; may return a Promise.

Inputs: `bytes: number`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L17: `(bytes / 1024 / 1024).toFixed(1)`
- L17: `Math.max(1, Math.round(bytes / 1024))`
- L17: `Math.round(bytes / 1024)`

Returns:

- L17: `(bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`)`

### DocumentLink

Source lines 19–51. Synchronous function; may return a Promise.

Inputs: `{ id, title, mimeType, fileSize, detail }: { id: string; title: string; mimeType: string; fileSize: number; detail?: string }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L20: `useState(false)`
- L21: `useState<string \| null>(null)`
- L45: `formatSize(fileSize)`

Returns:

- L39: `( <div> <button type="button" onClick={open} disabled={pending} aria-busy={pending} aria-label={`Open ${title} (${label})`} className="flex w-full items-center gap-3 rounded-xl border border-gray-200 bg-white p-3 text-left hover:border-blue-400 disabled:opacity-60"> {pending ? <Loader2 size={22} className="shrink-0 animate-spin text-blue-700" aria-hidden /> : <Icon size={22} className={`shrink-0 ${color}`} aria-hidden />} <span className="min-w-0"> <span className="block truncate text-sm font-me`

### open

Source lines 24–37; nested in `DocumentLink`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **1**. These are syntactic counts, not runtime totals.

Branches and failures:

- L30: `!res.ok || !body.url` → `setError(body.error ?? "Couldn't open that file. Please try again.");`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L25: `setPending(true)`
- L26: `setError(null)`
- L28: `fetch(`/api/e-learning/documents/${id}/access`, { cache: "no-store" })`
- L29: `res.json().catch(() => ({}))`
- L29: `res.json()`
- L30: `setError(body.error ?? "Couldn't open that file. Please try again.")`
- L31: `window.location.assign(body.url)`
- L33: `setError("Couldn't reach the server. Check your connection and try again.")`
- L35: `setPending(false)`

### anonymous@29:44

Source lines 29–29; nested in `open`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L29: `({})`

## src/features/e-learning/shared/components/Header.tsx

[Open source](../../../../../src/features/e-learning/shared/components/Header.tsx) · 90 lines · client component module

Dependencies: `next/link`, `next-auth/react`, `@/services/e-learning/shared/auth`, `./nav-config`, `lucide-react`.

### Header

Source lines 25–89. Synchronous function; may return a Promise.

Inputs: `{ role, name, menuOpen = false, onMenuToggle, onBrandClick, }: { role: ElearningRole; name: string; menuOpen?: boolean; onMenuToggle?: () => void; // Called when the AkadVerse logo is clicked (the shell uses it to close the mobile drawer, e.g. when you are already on the dashboard). onBrandClick?: () => void; }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L62: `getDashboardHref(role)`

Returns:

- L43: `( <header className="fixed top-0 inset-x-0 z-10 h-16 bg-white border-b border-gray-100"> <div className="h-full px-4 sm:px-6 flex items-center justify-between"> <div className="flex items-center gap-3 min-w-0"> {onMenuToggle && ( <button type="button" onClick={onMenuToggle} aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} aria-controls="elearning-nav" className="lg:hidden -ml-1 p-2 rounded-lg text-gray-600 hover:bg-gray-50" > {menuOpen ? <X size={20} /> : <Menu size={2`

### handleSignOut

Source lines 39–41; nested in `Header`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L40: `signOut({ callbackUrl: "/login" })`

## src/features/e-learning/shared/components/Shell.tsx

[Open source](../../../../../src/features/e-learning/shared/components/Shell.tsx) · 87 lines · client component module

Dependencies: `react`, `next/navigation`, `./Header`, `./student-portal.module.css`, `./Sidebar`, `@/services/e-learning/shared/auth`, `./nav-config`.

### Shell

Source lines 25–86. Synchronous function; may return a Promise.

Inputs: `{ role, name, isLevelAdviser, initialCollapsed = false, children, }: { role: ElearningRole; name: string; isLevelAdviser: boolean; initialCollapsed?: boolean; children: React.ReactNode; }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L38: `usePathname()`
- L39: `useState(initialCollapsed)`
- L47: `useState<string \| null>(null)`
- L55: `useEffect(() => { if (!open) return; const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenedOn(null); document.addEventListener("keydown", onKey); document.body.style.overflow = "hidden"; return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; }; }, [open])`

Returns:

- L66: `( <div className={`elearning-shell min-h-screen bg-gray-50 ${styles.portal}`}> <Header role={role} name={name} menuOpen={open} onMenuToggle={() => setOpen((v) => !v)} onBrandClick={() => setOpen(false)} /> {open && <div className="fixed inset-0 top-14 z-20 bg-black/30 lg:hidden" onClick={() => setOpen(false)} aria-hidden />} <div className="pt-16 max-w-[1600px] mx-auto lg:flex"> <aside id="elearning-nav" className={`fixed top-16 bottom-0 left-0 z-30 w-64 max-w-[85vw] overflow-y-auto bg-white bor`

### toggleCollapsed

Source lines 40–44; nested in `Shell`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L42: `setCollapsed(next)`

### setOpen

Source lines 49–52; nested in `Shell`. Synchronous function; may return a Promise.

Inputs: `next: boolean | ((v: boolean) => boolean)`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L50: `next(open)`
- L51: `setOpenedOn(value ? pathname : null)`

### anonymous@55:13

Source lines 55–64; nested in `Shell`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L56: `!open` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L58: `document.addEventListener("keydown", onKey)`

Returns:

- L56: `(void)`
- L60: `() => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; }`

### onKey

Source lines 57–57; nested in `anonymous@55:13`. Synchronous function; may return a Promise.

Inputs: `e: KeyboardEvent`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L57: `setOpenedOn(null)`

Returns:

- L57: `e.key === "Escape" && setOpenedOn(null)`

### anonymous@60:12

Source lines 60–63; nested in `anonymous@55:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L61: `document.removeEventListener("keydown", onKey)`

### anonymous@68:69

Source lines 68–68; nested in `Shell`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L68: `setOpen((v) => !v)`

Returns:

- L68: `setOpen((v) => !v)`

### anonymous@68:83

Source lines 68–68; nested in `anonymous@68:69`. Synchronous function; may return a Promise.

Inputs: `v`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L68: `!v`

### anonymous@68:109

Source lines 68–68; nested in `Shell`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L68: `setOpen(false)`

Returns:

- L68: `setOpen(false)`

### anonymous@70:90

Source lines 70–70; nested in `Shell`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L70: `setOpen(false)`

Returns:

- L70: `setOpen(false)`

## src/features/e-learning/shared/components/Sidebar.tsx

[Open source](../../../../../src/features/e-learning/shared/components/Sidebar.tsx) · 223 lines · client component module

Dependencies: `react`, `next/link`, `next/navigation`, `lucide-react`, `@/services/e-learning/shared/auth`, `./nav-config`, `./nav-config`.

### leafHrefs

Source lines 31–31. Synchronous function; may return a Promise.

Inputs: `leaf: NavLeaf`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L31: `(leaf.children ?? []).flatMap(leafHrefs)`

Returns:

- L31: `(leaf.href ? [leaf.href] : (leaf.children ?? []).flatMap(leafHrefs))`

### Sidebar

Source lines 36–222. Synchronous function; may return a Promise.

Inputs: `{ role, isLevelAdviser, collapsed = false, onToggleCollapsed, }: { role: ElearningRole; isLevelAdviser: boolean; collapsed?: boolean; onToggleCollapsed?: () => void; }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L86: `sections.length === 0` → `{ return null; }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L47: `usePathname()`
- L51: `getStudentNav()`
- L53: `getFacultyNav(isLevelAdviser)`
- L55: `getHodNav()`
- L57: `getDapuNav()`
- L59: `getDeanNav()`
- L60: `getVcNav()`
- L65: `useState<Record<string, boolean>>(() => { const initial: Record<string, boolean> = {}; const collect = (label: string, leaves: NavLeaf[]) => { for (const leaf of leaves) { if (leaf.children && leaf.children.flatMap(leafHrefs).some((h) => pathname.startsWith(h))) { initial[`${label}/${leaf.label}`] = true; initial[label] = true; collect(`${label}/${leaf.label}`, leaf.children); } else if (leaf.href`
- L125: `sections.map((section) => { const Icon = section.icon; const cls = `flex h-10 w-10 items-center justify-center rounded-xl transition focus-visible:outline-2 focus-visible:outline-blue-600 ${ sectionActive(section) ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900" }`; return section.href ? ( <Link key={section.label} href={section.href} aria-current={sectionActive(s`
- L165: `sections.map((section) => { const Icon = section.icon; // Direct link (e.g. "Dashboard") — no expand/collapse. if (section.href) { const active = sectionActive(section); return ( <Link key={section.label} href={section.href} aria-current={active ? "page" : undefined} className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition ${ active ? "bg-blue`

Returns:

- L87: `null`
- L153: `( <> {rail} <nav aria-label="E-Learning" className={`w-full space-y-1 p-3 lg:p-4 ${collapsed ? "lg:hidden" : ""}`}> {onToggleCollapsed && ( <div className="hidden lg:flex justify-end -mt-1 mb-1"> <button type="button" onClick={onToggleCollapsed} aria-label="Collapse sidebar" title="Collapse sidebar" aria-expanded className={toggleClass}> <PanelLeftClose size={18} aria-hidden /> </button> </div> )} {role === "student" && <Link href="/studashboard" className="mb-3 flex items-center gap-2 rounded-x`

### anonymous@65:77

Source lines 65–80; nested in `Sidebar`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L78: `collect(section.label, section.children ?? [])`

Returns:

- L79: `initial`

### collect

Source lines 67–77; nested in `anonymous@65:77`. Synchronous function; may return a Promise.

Inputs: `label: string`, `leaves: NavLeaf[]`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L69: `leaf.children && leaf.children.flatMap(leafHrefs).some((h) => pathname.startsWith(h))` → `{ initial[`${label}/${leaf.label}`] = true; initial[label] = true; collect(`${label}/${leaf.label}`, leaf.children); }`
- L73: `leaf.href && pathname.startsWith(leaf.href)` → `{ initial[label] = true; }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L69: `leaf.children.flatMap(leafHrefs).some((h) => pathname.startsWith(h))`
- L69: `leaf.children.flatMap(leafHrefs)`
- L72: `collect(`${label}/${leaf.label}`, leaf.children)`
- L73: `pathname.startsWith(leaf.href)`

### anonymous@69:68

Source lines 69–69; nested in `collect`. Synchronous function; may return a Promise.

Inputs: `h`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L69: `pathname.startsWith(h)`

Returns:

- L69: `pathname.startsWith(h)`

### toggleSection

Source lines 82–84; nested in `Sidebar`. Synchronous function; may return a Promise.

Inputs: `label: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L83: `setOpenSections((current) => ({ ...current, [label]: !current[label] }))`

### anonymous@83:21

Source lines 83–83; nested in `toggleSection`. Synchronous function; may return a Promise.

Inputs: `current`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L83: `({ ...current, [label]: !current[label] })`

### renderLeaf

Source lines 90–112; nested in `Sidebar`. Synchronous function; may return a Promise.

Inputs: `parent: string`, `leaf: NavLeaf`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L92: `leaf.children` → `{ const key = `${parent}/${leaf.label}`; const open = !!openSections[key]; return ( <div key={key}> <button type="button" onClick={() => toggleSection(key)} className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm text-gray-500 hover:bg-gray-50 hover:text-gray-900 transition"> <span className="flex items-center gap-2 whitespace-nowrap">{LeafIcon && <LeafIcon size={14}`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L101: `leaf.children.map((c) => renderLeaf(key, c))`
- L105: `pathname.startsWith(`${leaf.href}/`)`

Returns:

- L95: `( <div key={key}> <button type="button" onClick={() => toggleSection(key)} className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm text-gray-500 hover:bg-gray-50 hover:text-gray-900 transition"> <span className="flex items-center gap-2 whitespace-nowrap">{LeafIcon && <LeafIcon size={14} />}{leaf.label}</span> <ChevronDown size={13} className={`transition-transform ${open ? "rotate-180" : ""}`} /> </button> {open && <div className="mt-1 ml-3 pl-3 border-l border-gra`
- L106: `( <Link key={leaf.href} href={leaf.href!} aria-current={active ? "page" : undefined} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition ${active ? "bg-blue-600 text-white" : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"}`}> {LeafIcon && <LeafIcon size={14} />} {leaf.label} </Link> )`

### anonymous@97:42

Source lines 97–97; nested in `renderLeaf`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L97: `toggleSection(key)`

Returns:

- L97: `toggleSection(key)`

### anonymous@101:106

Source lines 101–101; nested in `renderLeaf`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L101: `renderLeaf(key, c)`

Returns:

- L101: `renderLeaf(key, c)`

### sectionActive

Source lines 114–117; nested in `Sidebar`. Synchronous function; may return a Promise.

Inputs: `section: (typeof sections)[number]`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L116: `pathname.startsWith(`${section.href}/`)`
- L117: `(section.children ?? []).flatMap(leafHrefs).some((h) => pathname === h \|\| pathname.startsWith(`${h}/`))`
- L117: `(section.children ?? []).flatMap(leafHrefs)`

Returns:

- L115: `section.href ? pathname === section.href \|\| (!!section.activeOnSubpaths && pathname.startsWith(`${section.href}/`)) : (section.children ?? []).flatMap(leafHrefs).some((h) => pathname === h \|\| pathname.startsWith(`${h}/`))`

### anonymous@117:58

Source lines 117–117; nested in `sectionActive`. Synchronous function; may return a Promise.

Inputs: `h`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L117: `pathname.startsWith(`${h}/`)`

Returns:

- L117: `pathname === h \|\| pathname.startsWith(`${h}/`)`

### anonymous@125:21

Source lines 125–149; nested in `Sidebar`. Synchronous function; may return a Promise.

Inputs: `section`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L128: `sectionActive(section)`
- L131: `sectionActive(section)`

Returns:

- L130: `section.href ? ( <Link key={section.label} href={section.href} aria-current={sectionActive(section) ? "page" : undefined} aria-label={section.label} title={section.label} className={cls}> <Icon size={18} aria-hidden /> </Link> ) : ( <button key={section.label} type="button" aria-label={`${section.label} (expands the sidebar)`} title={section.label} onClick={() => { setOpenSections((current) => ({ ...current, [section.label]: true })); onToggleCollapsed?.(); }} className={cls} > <Icon size={18} a`

### anonymous@140:22

Source lines 140–143; nested in `anonymous@125:21`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L141: `setOpenSections((current) => ({ ...current, [section.label]: true }))`
- L142: `onToggleCollapsed?.()`

### anonymous@141:31

Source lines 141–141; nested in `anonymous@140:22`. Synchronous function; may return a Promise.

Inputs: `current`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L141: `({ ...current, [section.label]: true })`

### anonymous@165:23

Source lines 165–218; nested in `Sidebar`. Synchronous function; may return a Promise.

Inputs: `section`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L169: `section.href` → `{ const active = sectionActive(section); return ( <Link key={section.label} href={section.href} aria-current={active ? "page" : undefined} className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition ${ active ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-50" }`} > <Icon size={16} /> {section.label} </Link> ); }`
- L187: `!section.children || section.children.length === 0` → `{ return ( <div key={section.label} className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap text-gray-500"> <Icon size={16} /> {section.label} </div> ); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L170: `sectionActive(section)`
- L214: `children.map((leaf) => renderLeaf(section.label, leaf))`

Returns:

- L171: `( <Link key={section.label} href={section.href} aria-current={active ? "page" : undefined} className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition ${ active ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-50" }`} > <Icon size={16} /> {section.label} </Link> )`
- L188: `( <div key={section.label} className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap text-gray-500"> <Icon size={16} /> {section.label} </div> )`
- L199: `( <div key={section.label}> <button type="button" onClick={() => toggleSection(section.label)} className="w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition" > <span className="flex items-center gap-2.5 whitespace-nowrap"> <Icon size={16} /> {section.label} </span> <ChevronDown size={15} className={`transition-transform ${isOpen ? "rotate-180" : ""}`} /> </button> {isOpen && ( <div className="mt-1 ml-3.5 pl-3.5 `

### anonymous@203:26

Source lines 203–203; nested in `anonymous@165:23`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L203: `toggleSection(section.label)`

Returns:

- L203: `toggleSection(section.label)`

### anonymous@214:102

Source lines 214–214; nested in `anonymous@165:23`. Synchronous function; may return a Promise.

Inputs: `leaf`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L214: `renderLeaf(section.label, leaf)`

Returns:

- L214: `renderLeaf(section.label, leaf)`

## src/features/e-learning/shared/components/Skeletons.tsx

[Open source](../../../../../src/features/e-learning/shared/components/Skeletons.tsx) · 117 lines · server or shared module

### Bone

Source lines 8–10. Synchronous function; may return a Promise.

Inputs: `{ className = "" }: { className?: string }`.

Source comment: src/features/e-learning/shared/components/Skeletons.tsx
Loading placeholders shared by every E-Learning `loading.tsx` (Next.js renders them instantly while the server
prepares the real page). Server-safe (no hooks). Each variant matches the layout of what it stands in for — same
grid, same card/table shell — so the page doesn't jump when the real content arrives. The wrapper announces
"Loading" to screen readers; the grey blocks themselves are decorative (aria-hidden).

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L9: `<div aria-hidden className={`motion-safe:animate-pulse rounded-lg bg-gray-200 ${className}`} />`

### LoadingRegion

Source lines 12–19. Synchronous function; may return a Promise.

Inputs: `{ label = "Loading", children }: { label?: string; children: React.ReactNode }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L13: `( <div role="status" aria-busy="true" aria-live="polite" className="space-y-6"> <span className="sr-only">{label}…</span> {children} </div> )`

### HeaderBones

Source lines 21–28. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L22: `( <div className="space-y-2"> <Bone className="h-7 w-2/3 max-w-sm" /> <Bone className="h-4 w-1/2 max-w-xs" /> </div> )`

### CardGridBones

Source lines 30–43. Synchronous function; may return a Promise.

Inputs: `{ count = 6 }: { count?: number }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L33: `Array.from({ length: count }, (_, i) => ( <div key={i} className="rounded-2xl border border-gray-200 bg-white p-5 space-y-3"> <Bone className="h-4 w-1/3" /> <Bone className="h-5 w-4/5" /> <div className="flex gap-2"><Bone className="h-5 w-16" /><Bone className="h-5 w-16" /></div> <Bone className="h-4 w-3/5" /> </div> ))`

Returns:

- L31: `( <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4"> {Array.from({ length: count }, (_, i) => ( <div key={i} className="rounded-2xl border border-gray-200 bg-white p-5 space-y-3"> <Bone className="h-4 w-1/3" /> <Bone className="h-5 w-4/5" /> <div className="flex gap-2"><Bone className="h-5 w-16" /><Bone className="h-5 w-16" /></div> <Bone className="h-4 w-3/5" /> </div> ))} </div> )`

### anonymous@33:38

Source lines 33–40; nested in `CardGridBones`. Synchronous function; may return a Promise.

Inputs: `_`, `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L33: `( <div key={i} className="rounded-2xl border border-gray-200 bg-white p-5 space-y-3"> <Bone className="h-4 w-1/3" /> <Bone className="h-5 w-4/5" /> <div className="flex gap-2"><Bone className="h-5 w-16" /><Bone className="h-5 w-16" /></div> <Bone className="h-4 w-3/5" /> </div> )`

### TableBones

Source lines 45–58. Synchronous function; may return a Promise.

Inputs: `{ rows = 6, cols = 5 }: { rows?: number; cols?: number }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L49: `Array.from({ length: cols }, (_, i) => <Bone key={i} className="h-4 flex-1" />)`
- L51: `Array.from({ length: rows }, (_, r) => ( <div key={r} className="flex gap-4 border-b border-gray-100 px-4 py-3.5 last:border-0"> {Array.from({ length: cols }, (_, c) => <Bone key={c} className={`h-4 flex-1 ${c === 0 ? "max-w-[6rem]" : ""}`} />)} </div> ))`

Returns:

- L46: `( <div className="rounded-2xl border border-gray-200 bg-white overflow-hidden"> <div className="flex gap-4 border-b border-gray-200 bg-gray-50 px-4 py-3"> {Array.from({ length: cols }, (_, i) => <Bone key={i} className="h-4 flex-1" />)} </div> {Array.from({ length: rows }, (_, r) => ( <div key={r} className="flex gap-4 border-b border-gray-100 px-4 py-3.5 last:border-0"> {Array.from({ length: cols }, (_, c) => <Bone key={c} className={`h-4 flex-1 ${c === 0 ? "max-w-[6rem]" : ""}`} />)} </div> ))`

### anonymous@49:39

Source lines 49–49; nested in `TableBones`. Synchronous function; may return a Promise.

Inputs: `_`, `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L49: `<Bone key={i} className="h-4 flex-1" />`

### anonymous@51:37

Source lines 51–55; nested in `TableBones`. Synchronous function; may return a Promise.

Inputs: `_`, `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L53: `Array.from({ length: cols }, (_, c) => <Bone key={c} className={`h-4 flex-1 ${c === 0 ? "max-w-[6rem]" : ""}`} />)`

Returns:

- L51: `( <div key={r} className="flex gap-4 border-b border-gray-100 px-4 py-3.5 last:border-0"> {Array.from({ length: cols }, (_, c) => <Bone key={c} className={`h-4 flex-1 ${c === 0 ? "max-w-[6rem]" : ""}`} />)} </div> )`

### anonymous@53:41

Source lines 53–53; nested in `anonymous@51:37`. Synchronous function; may return a Promise.

Inputs: `_`, `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L53: `<Bone key={c} className={`h-4 flex-1 ${c === 0 ? "max-w-[6rem]" : ""}`} />`

### ListBones

Source lines 60–71. Synchronous function; may return a Promise.

Inputs: `{ rows = 5 }: { rows?: number }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L63: `Array.from({ length: rows }, (_, i) => ( <div key={i} className="flex items-center justify-between gap-3 px-5 py-4"> <div className="min-w-0 flex-1 space-y-2"><Bone className="h-4 w-2/5" /><Bone className="h-3 w-3/5" /></div> <Bone className="h-8 w-20 shrink-0" /> </div> ))`

Returns:

- L61: `( <div className="rounded-2xl border border-gray-200 bg-white divide-y divide-gray-100"> {Array.from({ length: rows }, (_, i) => ( <div key={i} className="flex items-center justify-between gap-3 px-5 py-4"> <div className="min-w-0 flex-1 space-y-2"><Bone className="h-4 w-2/5" /><Bone className="h-3 w-3/5" /></div> <Bone className="h-8 w-20 shrink-0" /> </div> ))} </div> )`

### anonymous@63:37

Source lines 63–68; nested in `ListBones`. Synchronous function; may return a Promise.

Inputs: `_`, `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L63: `( <div key={i} className="flex items-center justify-between gap-3 px-5 py-4"> <div className="min-w-0 flex-1 space-y-2"><Bone className="h-4 w-2/5" /><Bone className="h-3 w-3/5" /></div> <Bone className="h-8 w-20 shrink-0" /> </div> )`

### FormBones

Source lines 73–82. Synchronous function; may return a Promise.

Inputs: `{ fields = 4 }: { fields?: number }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L76: `Array.from({ length: fields }, (_, i) => ( <div key={i} className="space-y-2"><Bone className="h-3 w-24" /><Bone className="h-10 w-full" /></div> ))`

Returns:

- L74: `( <div className="rounded-2xl border border-gray-200 bg-white p-5 space-y-4"> {Array.from({ length: fields }, (_, i) => ( <div key={i} className="space-y-2"><Bone className="h-3 w-24" /><Bone className="h-10 w-full" /></div> ))} <Bone className="h-10 w-32" /> </div> )`

### anonymous@76:39

Source lines 76–78; nested in `FormBones`. Synchronous function; may return a Promise.

Inputs: `_`, `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L76: `( <div key={i} className="space-y-2"><Bone className="h-3 w-24" /><Bone className="h-10 w-full" /></div> )`

### FiltersBones

Source lines 84–91. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L87: `Array.from({ length: 4 }, (_, i) => <div key={i} className="space-y-1.5"><Bone className="h-3 w-16" /><Bone className="h-10 w-40 max-w-full" /></div>)`

Returns:

- L85: `( <div className="rounded-2xl border border-gray-200 bg-white p-4 flex flex-wrap items-end gap-3"> {Array.from({ length: 4 }, (_, i) => <div key={i} className="space-y-1.5"><Bone className="h-3 w-16" /><Bone className="h-10 w-40 max-w-full" /></div>)} <Bone className="h-10 w-28" /> </div> )`

### anonymous@87:34

Source lines 87–87; nested in `FiltersBones`. Synchronous function; may return a Promise.

Inputs: `_`, `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L87: `<div key={i} className="space-y-1.5"><Bone className="h-3 w-16" /><Bone className="h-10 w-40 max-w-full" /></div>`

### WeekChipsBones

Source lines 93–99. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L96: `Array.from({ length: 7 }, (_, i) => <Bone key={i} className="h-9 w-20 shrink-0 rounded-full" />)`

Returns:

- L94: `( <div className="flex gap-2 overflow-hidden"> {Array.from({ length: 7 }, (_, i) => <Bone key={i} className="h-9 w-20 shrink-0 rounded-full" />)} </div> )`

### anonymous@96:34

Source lines 96–96; nested in `WeekChipsBones`. Synchronous function; may return a Promise.

Inputs: `_`, `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L96: `<Bone key={i} className="h-9 w-20 shrink-0 rounded-full" />`

### DetailBones

Source lines 102–116. Synchronous function; may return a Promise.

Inputs: none.

Source comment: Overview card + a couple of content sections — course detail pages.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L103: `( <div className="space-y-6"> <div className="space-y-2"><Bone className="h-4 w-24" /><Bone className="h-8 w-4/5 max-w-lg" /><div className="flex gap-2"><Bone className="h-5 w-16" /><Bone className="h-5 w-16" /></div></div> <div className="rounded-2xl border border-gray-200 bg-white p-5 space-y-3"> <Bone className="h-5 w-24" /> <div className="grid grid-cols-1 sm:grid-cols-3 gap-3"><Bone className="h-10" /><Bone className="h-10" /><Bone className="h-10" /></div> <Bone className="h-4 w-full" /><B`

## src/features/e-learning/shared/components/SubmitButton.tsx

[Open source](../../../../../src/features/e-learning/shared/components/SubmitButton.tsx) · 32 lines · client component module

Dependencies: `react-dom`, `lucide-react`.

### SubmitButton

Source lines 11–31. Synchronous function; may return a Promise.

Inputs: `{ children, pendingLabel, className = "", disabled, ...rest }: Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "type"> & { pendingLabel?: string }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L18: `useFormStatus()`

Returns:

- L19: `( <button {...rest} type="submit" disabled={disabled \|\| pending} aria-busy={pending} className={`${className} ${pending ? "cursor-wait opacity-70" : ""}`}> {pending ? ( <span className="inline-flex items-center justify-center gap-1.5"> <Loader2 size={14} className="animate-spin shrink-0" aria-hidden /> <span>{pendingLabel ?? children}</span> </span> ) : ( children )} </button> )`

## src/features/e-learning/shared/components/classroom/ClassroomStuwart.tsx

[Open source](../../../../../src/features/e-learning/shared/components/classroom/ClassroomStuwart.tsx) · 67 lines · client component module

Dependencies: `react`, `framer-motion`, `lucide-react`, `@/services/e-learning/classroom/lesson`, `@/services/e-learning/ai-ingest/client`, `@/features/e-learning/shared/stuwart/components/LectureBoard`, `@/components/scroll/useFollowLatest`, `@/components/scroll/JumpToLatest`.

### ClassroomStuwart

Source lines 12–14. Synchronous function; may return a Promise.

Inputs: `props: Props`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L13: `<ClassroomLessonStuwart key={`${props.sessionId}:${props.lesson?.version ?? 0}`} {...props} />`

### ClassroomLessonStuwart

Source lines 15–66. Synchronous function; may return a Promise.

Inputs: `{ sessionId, lesson }: Props`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L16: `useState(false)`
- L16: `useState(false)`
- L16: `useState<Message[]>([])`
- L17: `useState("")`
- L17: `useState("")`
- L17: `useState(false)`
- L18: `useState<{ question: string; requestId: string } \| null>(null)`
- L19: `useState(0)`
- L20: `useRef<HTMLButtonElement>(null)`
- L20: `useRef<HTMLButtonElement>(null)`
- L22: `useRef<string \| null>(key)`
- L22: `useReducedMotion()`
- L23: `useFollowLatest<HTMLDivElement>(`${key}:${open}`)`
- L24: `encodeURIComponent(sessionId)`
- L25: `useEffect(() => { aliveContext.current = key; return () => { aliveContext.current = null; }; }, [key])`
- L26: `useEffect(() => { if (open) close.current?.focus(); }, [open])`
- L27: `useEffect(() => { if (!open) return; const controller = new AbortController(); void fetch(endpoint, { cache: "no-store", signal: controller.signal }).then(async res => { const data = await res.json(); if (!res.ok) throw new Error(data.error \|\| "Couldn't restore this lesson conversation."); if (data.lesson?.version !== lesson?.version) throw new Error("The lesson changed. Wait for the class to refr`
- L59: `messages.map(m => <div key={m.id} className={m.role === "USER" ? "rounded-lg bg-blue-50 p-3 text-sm" : "text-sm"}><p className="font-semibold">{m.role === "USER" ? "You" : "Stuart"}</p>{m.role === "USER" ? <p className="whitespace-pre-wrap">{m.content}</p> : <StuwartResponse text={m.content} sources={m.metadata?.sources} />}</div>)`
- L63: `draft.trim()`

Returns:

- L51: `<> <button ref={launcher} type="button" aria-label="Open Stuart lesson assistant" aria-expanded={open} aria-controls="classroom-stuwart" onClick={() => setOpen(v => !v)} className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-blue-800 px-4 py-3 font-semibold text-white shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"><MessageCircle size={20} aria-hidden /> Stuart</button> <AnimatePresence>{open && <motion.section id="c`

### anonymous@25:13

Source lines 25–25; nested in `ClassroomLessonStuwart`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L25: `() => { aliveContext.current = null; }`

### anonymous@25:56

Source lines 25–25; nested in `anonymous@25:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

### anonymous@26:13

Source lines 26–26; nested in `ClassroomLessonStuwart`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L26: `open` → `close.current?.focus();`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L26: `close.current?.focus()`

### anonymous@27:13

Source lines 27–36; nested in `ClassroomLessonStuwart`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **3**. These are syntactic counts, not runtime totals.

Branches and failures:

- L28: `!open` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L30: `fetch(endpoint, { cache: "no-store", signal: controller.signal }).then(async res => { const data = await res.json(); if (!res.ok) throw new Error(data.error \|\| "Couldn't restore this lesson conversation."); if (data.lesson?.version !== lesson?.version) throw new Error("The lesson changed. Wait for the class to refresh and reopen Stuart."); if (!controller.signal.aborted) { setMessages(data.message`
- L30: `fetch(endpoint, { cache: "no-store", signal: controller.signal }).then(async res => { const data = await res.json(); if (!res.ok) throw new Error(data.error \|\| "Couldn't restore this lesson conversation."); if (data.lesson?.version !== lesson?.version) throw new Error("The lesson changed. Wait for the class to refresh and reopen Stuart."); if (!controller.signal.aborted) { setMessages(data.message`
- L30: `fetch(endpoint, { cache: "no-store", signal: controller.signal })`

Returns:

- L28: `(void)`
- L35: `() => controller.abort()`

### anonymous@30:81

Source lines 30–34; nested in `anonymous@27:13`. Async function.

Inputs: `res`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L31: `!res.ok` → `throw new Error(data.error || "Couldn't restore this lesson conversation.");`
- L31: throws `new Error(data.error || "Couldn't restore this lesson conversation.")`
- L32: `data.lesson?.version !== lesson?.version` → `throw new Error("The lesson changed. Wait for the class to refresh and reopen Stuart.");`
- L32: throws `new Error("The lesson changed. Wait for the class to refresh and reopen Stuart.")`
- L33: `!controller.signal.aborted` → `{ setMessages(data.messages); setLoaded(true); setError(""); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L31: `res.json()`
- L33: `setMessages(data.messages)`
- L33: `setLoaded(true)`
- L33: `setError("")`

### anonymous@34:14

Source lines 34–34; nested in `anonymous@27:13`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L34: `!controller.signal.aborted` → `setError(e instanceof Error ? e.message : "Couldn't load Stuart.");`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L34: `setError(e instanceof Error ? e.message : "Couldn't load Stuart.")`

### anonymous@35:12

Source lines 35–35; nested in `anonymous@27:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L35: `controller.abort()`

Returns:

- L35: `controller.abort()`

### hide

Source lines 37–37; nested in `ClassroomLessonStuwart`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L37: `setOpen(false)`
- L37: `launcher.current?.focus()`

### send

Source lines 38–50; nested in `ClassroomLessonStuwart`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **1**. These are syntactic counts, not runtime totals.

Branches and failures:

- L39: `!loaded || !lesson || busy || !draft.trim()` → `return;`
- L44: `!res.ok` → `throw new Error(result.error || "Couldn't answer. Try again shortly.");`
- L44: throws `new Error(result.error || "Couldn't answer. Try again shortly.")`
- L45: `aliveContext.current !== currentKey` → `return;`
- L48: `aliveContext.current === currentKey` → `setError(e instanceof Error ? e.message : "Connection problem. Retry the same question.");`
- L49: `aliveContext.current === currentKey` → `setBusy(false);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L39: `draft.trim()`
- L40: `draft.trim()`
- L40: `crypto.randomUUID()`
- L41: `setRetry({ question, requestId })`
- L41: `setBusy(true)`
- L41: `setError("")`
- L43: `fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question, requestId, lessonVersion: lesson.version }) })`
- L43: `JSON.stringify({ question, requestId, lessonVersion: lesson.version })`
- L44: `res.json()`
- L46: `setMessages(previous => previous.some(m => m.id === result.messageId) ? previous : [...previous, { id: `${requestId}-user`, role: "USER", content: question }, { id: result.messageId, role: "ASSISTANT", content: result.answer, metadata: { sources: result.sources } }])`
- L47: `setDraft("")`
- L47: `setRetry(null)`
- L48: `setError(e instanceof Error ? e.message : "Connection problem. Retry the same question.")`
- L49: `setBusy(false)`

Returns:

- L39: `(void)`
- L45: `(void)`

### anonymous@46:19

Source lines 46–46; nested in `send`. Synchronous function; may return a Promise.

Inputs: `previous`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L46: `previous.some(m => m.id === result.messageId)`

Returns:

- L46: `previous.some(m => m.id === result.messageId) ? previous : [...previous, { id: `${requestId}-user`, role: "USER", content: question }, { id: result.messageId, role: "ASSISTANT", content: result.answer, metadata: { sources: result.sources } }]`

### anonymous@46:45

Source lines 46–46; nested in `anonymous@46:19`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L46: `m.id === result.messageId`

### anonymous@52:148

Source lines 52–52; nested in `ClassroomLessonStuwart`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L52: `setOpen(v => !v)`

Returns:

- L52: `setOpen(v => !v)`

### anonymous@52:162

Source lines 52–52; nested in `anonymous@52:148`. Synchronous function; may return a Promise.

Inputs: `v`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L52: `!v`

### anonymous@53:331

Source lines 53–53; nested in `ClassroomLessonStuwart`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L53: `e.key === "Escape"` → `{ e.stopPropagation(); hide(); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L53: `e.stopPropagation()`
- L53: `hide()`

### anonymous@59:23

Source lines 59–59; nested in `ClassroomLessonStuwart`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L59: `<div key={m.id} className={m.role === "USER" ? "rounded-lg bg-blue-50 p-3 text-sm" : "text-sm"}><p className="font-semibold">{m.role === "USER" ? "You" : "Stuart"}</p>{m.role === "USER" ? <p className="whitespace-pre-wrap">{m.content}</p> : <StuwartResponse text={m.content} sources={m.metadata?.sources} />}</div>`

### anonymous@61:47

Source lines 61–61; nested in `ClassroomLessonStuwart`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L61: `follow(true)`

Returns:

- L61: `follow(true)`

### anonymous@62:128

Source lines 62–62; nested in `ClassroomLessonStuwart`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L62: `setLoadAttempt(v => v + 1)`

Returns:

- L62: `setLoadAttempt(v => v + 1)`

### anonymous@62:149

Source lines 62–62; nested in `anonymous@62:128`. Synchronous function; may return a Promise.

Inputs: `v`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L62: `v + 1`

### anonymous@63:23

Source lines 63–63; nested in `ClassroomLessonStuwart`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L63: `e.preventDefault()`
- L63: `send()`

### anonymous@63:267

Source lines 63–63; nested in `ClassroomLessonStuwart`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L63: `setDraft(e.target.value)`

Returns:

- L63: `setDraft(e.target.value)`

## src/features/e-learning/shared/components/classroom/LessonEditor.tsx

[Open source](../../../../../src/features/e-learning/shared/components/classroom/LessonEditor.tsx) · 37 lines · client component module

Dependencies: `react`, `./actions`, `@/services/e-learning/classroom/lesson`.

### LessonEditor

Source lines 6–36. Synchronous function; may return a Promise.

Inputs: `{ sessionId, onSaved }: { sessionId: string; onSaved: () => Promise<void> }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L7: `useState<Options \| null>(null)`
- L8: `useState("")`
- L8: `useState(1)`
- L8: `useState("")`
- L9: `useState("")`
- L9: `useState(false)`
- L15: `useEffect(() => { let cancelled = false; void lessonOptionsAction(sessionId).then(result => { if (cancelled) return; if (!result.ok) { setError(result.error); return; } setOptions(result.options); setTopic(result.options.lesson?.topic ?? ""); setWeek(result.options.lesson?.week ?? 1); setDocumentId(result.options.lesson?.documentId ?? ""); }).catch(() => { if (!cancelled) setError("Couldn't load l`
- L30: `Array.from({ length: options?.totalWeeks ?? 1 }, (_, i) => <option key={i + 1} value={i + 1}>Week {i + 1}</option>)`
- L31: `options?.materials.filter(m => m.startWeek <= week && m.endWeek >= week).map(m => <option key={m.id} value={m.id}>{m.title}</option>)`
- L31: `options?.materials.filter(m => m.startWeek <= week && m.endWeek >= week)`

Returns:

- L20: `<form className="space-y-3 rounded-2xl border border-gray-200 bg-white p-4" onSubmit={async e => { e.preventDefault(); if (!options \|\| busy) return; setBusy(true); setError(""); try { const result = await setLessonAction(sessionId, { topic, week, documentId, version: options.lesson?.version ?? 0 }); if (!result.ok) { setError(result.error); await load(); } else { await load(); await onSaved(); } } catch { setError("Couldn't update the lesson. Your class can continue."); } finally { setBusy(false`

### load

Source lines 10–14; nested in `LessonEditor`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L12: `!result.ok` → `{ setError(result.error); return; }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L11: `lessonOptionsAction(sessionId)`
- L12: `setError(result.error)`
- L13: `setOptions(result.options)`
- L13: `setTopic(result.options.lesson?.topic ?? "")`
- L13: `setWeek(result.options.lesson?.week ?? 1)`
- L13: `setDocumentId(result.options.lesson?.documentId ?? "")`

Returns:

- L12: `(void)`

### anonymous@15:13

Source lines 15–19; nested in `LessonEditor`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L15: `lessonOptionsAction(sessionId).then(result => { if (cancelled) return; if (!result.ok) { setError(result.error); return; } setOptions(result.options); setTopic(result.options.lesson?.topic ?? ""); setWeek(result.options.lesson?.week ?? 1); setDocumentId(result.options.lesson?.documentId ?? ""); }).catch(() => { if (!cancelled) setError("Couldn't load lesson settings. Your class can continue."); })`
- L15: `lessonOptionsAction(sessionId).then(result => { if (cancelled) return; if (!result.ok) { setError(result.error); return; } setOptions(result.options); setTopic(result.options.lesson?.topic ?? ""); setWeek(result.options.lesson?.week ?? 1); setDocumentId(result.options.lesson?.documentId ?? ""); })`
- L15: `lessonOptionsAction(sessionId)`

Returns:

- L19: `() => { cancelled = true; }`

### anonymous@15:85

Source lines 15–19; nested in `anonymous@15:13`. Synchronous function; may return a Promise.

Inputs: `result`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L16: `cancelled` → `return;`
- L17: `!result.ok` → `{ setError(result.error); return; }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L17: `setError(result.error)`
- L18: `setOptions(result.options)`
- L18: `setTopic(result.options.lesson?.topic ?? "")`
- L18: `setWeek(result.options.lesson?.week ?? 1)`
- L18: `setDocumentId(result.options.lesson?.documentId ?? "")`

Returns:

- L16: `(void)`
- L17: `(void)`

### anonymous@19:12

Source lines 19–19; nested in `anonymous@15:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L19: `!cancelled` → `setError("Couldn't load lesson settings. Your class can continue.");`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `setError("Couldn't load lesson settings. Your class can continue.")`

### anonymous@19:116

Source lines 19–19; nested in `anonymous@15:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

### anonymous@20:96

Source lines 20–26; nested in `LessonEditor`. Async function.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L21: `!options || busy` → `return;`
- L24: `!result.ok` → `{ setError(result.error); await load(); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L21: `e.preventDefault()`
- L21: `setBusy(true)`
- L21: `setError("")`
- L23: `setLessonAction(sessionId, { topic, week, documentId, version: options.lesson?.version ?? 0 })`
- L24: `setError(result.error)`
- L24: `load()`
- L24: `load()`
- L24: `onSaved()`
- L25: `setError("Couldn't update the lesson. Your class can continue.")`
- L25: `setBusy(false)`

Returns:

- L21: `(void)`

### anonymous@29:99

Source lines 29–29; nested in `LessonEditor`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L29: `setTopic(e.target.value)`

Returns:

- L29: `setTopic(e.target.value)`

### anonymous@30:73

Source lines 30–30; nested in `LessonEditor`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L30: `setWeek(Number(e.target.value))`
- L30: `Number(e.target.value)`
- L30: `setDocumentId("")`

### anonymous@30:228

Source lines 30–30; nested in `LessonEditor`. Synchronous function; may return a Promise.

Inputs: `_`, `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L30: `<option key={i + 1} value={i + 1}>Week {i + 1}</option>`

### anonymous@31:94

Source lines 31–31; nested in `LessonEditor`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L31: `setDocumentId(e.target.value)`

Returns:

- L31: `setDocumentId(e.target.value)`

### anonymous@31:253

Source lines 31–31; nested in `LessonEditor`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L31: `m.startWeek <= week && m.endWeek >= week`

### anonymous@31:304

Source lines 31–31; nested in `LessonEditor`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L31: `<option key={m.id} value={m.id}>{m.title}</option>`

## src/features/e-learning/shared/components/classroom/LiveStage.tsx

[Open source](../../../../../src/features/e-learning/shared/components/classroom/LiveStage.tsx) · 364 lines · client component module

Dependencies: `react`, `@livekit/components-react`, `livekit-client`, `lucide-react`, `@livekit/components-styles`, `./livekit-logging`.

### LiveStage

Source lines 16–137. Synchronous function; may return a Promise.

Inputs: `{ sessionId, isTeacher, onEnded, controls, children, }: { sessionId: string; isTeacher: boolean; // Called if LiveKit drops us for good (e.g. the lecturer ended the class and the room was closed). onEnded?: () => void; // Extra buttons for the bottom bar beside mic/camera/share (the lecturer's End class). Inside the card, so they // stay available in full screen. controls?: React.ReactNode; // Overlays drawn over the video (the student's poll pop-up). children?: React.ReactNode; }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L75: `error` → `{ return ( <div className="min-w-0 flex-1"><Frame> <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-6 text-center text-sm text-gray-100"> <VideoOff size={28} aria-hidden /> {error} </div> </Frame></div> ); }`
- L85: `!conn` → `{ return ( <div className="min-w-0 flex-1"><Frame> <div className="absolute inset-0 flex items-center justify-center text-gray-300"><Loader2 className="animate-spin" size={28} aria-label="Connecting" /></div> </Frame></div> ); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L33: `useState<{ token: string; url: string } \| null>(null)`
- L34: `useState<string \| null>(null)`
- L35: `useState(false)`
- L36: `useRef<HTMLDivElement>(null)`
- L37: `useState(false)`
- L42: `useState(false)`
- L43: `useEffect(() => { if (!conn) return; const t = setTimeout(() => setConnectNow(true), 0); return () => clearTimeout(t); }, [conn])`
- L49: `useEffect(() => { // Also catches leaving full screen with Esc, which never goes through our button. const onChange = () => setIsFull(document.fullscreenElement !== null && document.fullscreenElement === cardRef.current); document.addEventListener("fullscreenchange", onChange); return () => document.removeEventListener("fullscreenchange", onChange); }, [])`
- L61: `useEffect(() => { let cancelled = false; fetch(`/api/e-learning/classroom/${sessionId}/token`, { cache: "no-store" }) .then(async (res) => { const data = await res.json(); if (!res.ok) throw new Error(data.error ?? "Couldn't join the class."); if (!cancelled) setConn(data); }) .catch((e) => !cancelled && setError(e instanceof Error ? e.message : "Couldn't join the class.")); return () => { cancell`

Returns:

- L76: `( <div className="min-w-0 flex-1"><Frame> <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-6 text-center text-sm text-gray-100"> <VideoOff size={28} aria-hidden /> {error} </div> </Frame></div> )`
- L86: `( <div className="min-w-0 flex-1"><Frame> <div className="absolute inset-0 flex items-center justify-center text-gray-300"><Loader2 className="animate-spin" size={28} aria-label="Connecting" /></div> </Frame></div> )`
- L93: `( // Full screen takes this whole card (video, control bar, overlays such as the poll pop-up), not just the video. <div ref={cardRef} className={isFull ? "flex h-full w-full flex-col bg-[#111]" : "min-w-0 flex-1 overflow-hidden rounded-2xl"} > <LiveKitRoom serverUrl={conn.url} token={conn.token} connect={connectNow} audio={isTeacher} video={isTeacher} onDisconnected={(reason) => { // Same account opened the class again elsewhere: LiveKit keeps the newest connection and drops this one. if (reason`

### anonymous@43:13

Source lines 43–47; nested in `LiveStage`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L44: `!conn` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L45: `setTimeout(() => setConnectNow(true), 0)`

Returns:

- L44: `(void)`
- L46: `() => clearTimeout(t)`

### anonymous@45:26

Source lines 45–45; nested in `anonymous@43:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L45: `setConnectNow(true)`

Returns:

- L45: `setConnectNow(true)`

### anonymous@46:12

Source lines 46–46; nested in `anonymous@43:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L46: `clearTimeout(t)`

Returns:

- L46: `clearTimeout(t)`

### anonymous@49:13

Source lines 49–54; nested in `LiveStage`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L52: `document.addEventListener("fullscreenchange", onChange)`

Returns:

- L53: `() => document.removeEventListener("fullscreenchange", onChange)`

### onChange

Source lines 51–51; nested in `anonymous@49:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L51: `setIsFull(document.fullscreenElement !== null && document.fullscreenElement === cardRef.current)`

Returns:

- L51: `setIsFull(document.fullscreenElement !== null && document.fullscreenElement === cardRef.current)`

### anonymous@53:12

Source lines 53–53; nested in `anonymous@49:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L53: `document.removeEventListener("fullscreenchange", onChange)`

Returns:

- L53: `document.removeEventListener("fullscreenchange", onChange)`

### toggleFullscreen

Source lines 56–59; nested in `LiveStage`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L57: `document.fullscreenElement` → `document.exitFullscreen().catch(() => {});`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L57: `document.exitFullscreen().catch(() => {})`
- L57: `document.exitFullscreen()`
- L58: `cardRef.current?.requestFullscreen().catch(() => {})`
- L58: `cardRef.current?.requestFullscreen()`

### anonymous@57:69

Source lines 57–57; nested in `toggleFullscreen`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

### anonymous@58:53

Source lines 58–58; nested in `toggleFullscreen`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

### anonymous@61:13

Source lines 61–73; nested in `LiveStage`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **3**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L63: `fetch(`/api/e-learning/classroom/${sessionId}/token`, { cache: "no-store" }) .then(async (res) => { const data = await res.json(); if (!res.ok) throw new Error(data.error ?? "Couldn't join the class."); if (!cancelled) setConn(data); }) .catch((e) => !cancelled && setError(e instanceof Error ? e.message : "Couldn't join the class."))`
- L63: `fetch(`/api/e-learning/classroom/${sessionId}/token`, { cache: "no-store" }) .then(async (res) => { const data = await res.json(); if (!res.ok) throw new Error(data.error ?? "Couldn't join the class."); if (!cancelled) setConn(data); })`
- L63: `fetch(`/api/e-learning/classroom/${sessionId}/token`, { cache: "no-store" })`

Returns:

- L70: `() => { cancelled = true; }`

### anonymous@64:13

Source lines 64–68; nested in `anonymous@61:13`. Async function.

Inputs: `res`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L66: `!res.ok` → `throw new Error(data.error ?? "Couldn't join the class.");`
- L66: throws `new Error(data.error ?? "Couldn't join the class.")`
- L67: `!cancelled` → `setConn(data);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L65: `res.json()`
- L67: `setConn(data)`

### anonymous@69:14

Source lines 69–69; nested in `anonymous@61:13`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L69: `setError(e instanceof Error ? e.message : "Couldn't join the class.")`

Returns:

- L69: `!cancelled && setError(e instanceof Error ? e.message : "Couldn't join the class.")`

### anonymous@70:12

Source lines 70–72; nested in `anonymous@61:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

### anonymous@105:25

Source lines 105–112; nested in `LiveStage`. Synchronous function; may return a Promise.

Inputs: `reason`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L107: `reason === DisconnectReason.DUPLICATE_IDENTITY` → `{ setError("You joined this class in another tab or window, so it was closed here. Reload this page to watch here instead."); return; }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L108: `setError("You joined this class in another tab or window, so it was closed here. Reload this page to watch here instead.")`
- L111: `onEnded?.()`

Returns:

- L109: `(void)`

### anonymous@113:31

Source lines 113–113; nested in `LiveStage`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L113: `setMediaError(true)`

Returns:

- L113: `setMediaError(true)`

### Frame

Source lines 141–165. Synchronous function; may return a Promise.

Inputs: `{ children, full = false, onToggleFullscreen }: { children: React.ReactNode; full?: boolean; onToggleFullscreen?: () => void }`.

Source comment: The video box. Normally 16:9 and capped in height so the side panels stay in view; in full screen it grows to fill
whatever the control bar leaves. The corner button (when given a handler) toggles full screen.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L142: `( <div className={ full ? "relative min-h-0 w-full flex-1 overflow-hidden bg-gray-900" : "relative mx-auto aspect-video w-full max-h-[70vh] min-w-0 overflow-hidden rounded-2xl bg-gray-900" } style={full ? undefined : { maxWidth: "calc(70vh * 16 / 9)" }} > {children} {onToggleFullscreen && ( <button type="button" onClick={onToggleFullscreen} aria-label={full ? "Exit full screen" : "Full screen"} title={full ? "Exit full screen" : "Full screen"} className="absolute right-3 top-3 z-20 flex h-9 w-9 `

### Stage

Source lines 167–236. Synchronous function; may return a Promise.

Inputs: `{ isTeacher }: { isTeacher: boolean }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L189: `!screen && !camera` → `{ // Like Meet: once the lecturer is in the class they're on stage, camera or not, so students can see who's // talking even when it's audio only. Only before they've joined is there nothing to show. if (!host) { return <div className="absolute inset-0 flex items-center justify-center px-6 text-center text-sm text-gray-300">Waiting for the lecturer to join…</div>; } const micOn = tracks.some((t) =`
- L192: `!host` → `{ return <div className="absolute inset-0 flex items-center justify-center px-6 text-center text-sm text-gray-300">Waiting for the lecturer to join…</div>; }`
- L200: `!screen` → `{ return ( <> {/* Mirror the camera consistently in the lecturer and student views. */} <VideoTrack trackRef={camera!} className="absolute inset-0 h-full w-full -scale-x-100 object-contain" /> <NameLabel className="bottom-3 left-3">{cameraLabel}</NameLabel> </> ); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L168: `useLocalParticipant()`
- L169: `useRemoteParticipants()`
- L170: `useTracks( [ { source: Track.Source.ScreenShare, withPlaceholder: false }, { source: Track.Source.Camera, withPlaceholder: false }, { source: Track.Source.Microphone, withPlaceholder: false }, ], { onlySubscribed: false }, ) .filter(isTrackReference) // A camera (or mic) switched off stays published but muted, and a muted camera renders as a black box: treat it as absent. .filter((t) => !t.publica`
- L170: `useTracks( [ { source: Track.Source.ScreenShare, withPlaceholder: false }, { source: Track.Source.Camera, withPlaceholder: false }, { source: Track.Source.Microphone, withPlaceholder: false }, ], { onlySubscribed: false }, ) .filter(isTrackReference)`
- L170: `useTracks( [ { source: Track.Source.ScreenShare, withPlaceholder: false }, { source: Track.Source.Camera, withPlaceholder: false }, { source: Track.Source.Microphone, withPlaceholder: false }, ], { onlySubscribed: false }, )`
- L183: `remotes.find((p) => p.permissions?.canPublish)`
- L184: `tracks.find((t) => t.source === Track.Source.ScreenShare)`
- L185: `tracks.find((t) => t.source === Track.Source.Camera)`
- L187: `isMine(camera)`
- L195: `tracks.some((t) => t.source === Track.Source.Microphone && t.participant.identity === host.identity)`
- L212: `isMine(screen)`

Returns:

- L193: `<div className="absolute inset-0 flex items-center justify-center px-6 text-center text-sm text-gray-300">Waiting for the lecturer to join…</div>`
- L196: `<AvatarTile participant={host} label={isTeacher ? "You" : host.name \|\| "Lecturer"} micOn={micOn} />`
- L201: `( <> {/* Mirror the camera consistently in the lecturer and student views. */} <VideoTrack trackRef={camera!} className="absolute inset-0 h-full w-full -scale-x-100 object-contain" /> <NameLabel className="bottom-3 left-3">{cameraLabel}</NameLabel> </> )`
- L210: `( <> {isMine(screen) ? ( // Like Meet, the presenter never sees their own share: sharing the whole screen (or this tab) would capture // the preview itself and collapse into a black hall of mirrors. Students still receive the real stream. <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center text-gray-100"> <MonitorUp size={32} aria-hidden /> <p className="text-base font-semibold">You&apos;re presenting to everyone</p> <button type="button" onClick={()`

### anonymous@180:13

Source lines 180–180; nested in `Stage`. Synchronous function; may return a Promise.

Inputs: `t`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L180: `!t.publication.isMuted`

### anonymous@183:85

Source lines 183–183; nested in `Stage`. Synchronous function; may return a Promise.

Inputs: `p`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L183: `p.permissions?.canPublish`

### anonymous@184:30

Source lines 184–184; nested in `Stage`. Synchronous function; may return a Promise.

Inputs: `t`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L184: `t.source === Track.Source.ScreenShare`

### anonymous@185:30

Source lines 185–185; nested in `Stage`. Synchronous function; may return a Promise.

Inputs: `t`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L185: `t.source === Track.Source.Camera`

### isMine

Source lines 186–186; nested in `Stage`. Synchronous function; may return a Promise.

Inputs: `t: TrackReference`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L186: `t.participant.identity === localParticipant.identity`

### anonymous@195:31

Source lines 195–195; nested in `Stage`. Synchronous function; may return a Promise.

Inputs: `t`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L195: `t.source === Track.Source.Microphone && t.participant.identity === host.identity`

### anonymous@220:22

Source lines 220–220; nested in `Stage`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L220: `localParticipant.setScreenShareEnabled(false).catch(() => {})`
- L220: `localParticipant.setScreenShareEnabled(false)`

Returns:

- L220: `localParticipant.setScreenShareEnabled(false).catch(() => {})`

### anonymous@220:80

Source lines 220–220; nested in `anonymous@220:22`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

### AvatarTile

Source lines 240–262. Synchronous function; may return a Promise.

Inputs: `{ participant, label, micOn }: { participant: Participant; label: string; micOn: boolean }`.

Source comment: LiveKit reconnects by itself when the network blips; say so instead of leaving a frozen picture unexplained.
The lecturer with no video: initials in a circle that rings while they speak (Meet's camera-off tile).

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L241: `useIsSpeaking(participant)`
- L243: `name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("")`
- L243: `name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase())`
- L243: `name.split(/\s+/).filter(Boolean).slice(0, 2)`
- L243: `name.split(/\s+/).filter(Boolean)`
- L243: `name.split(/\s+/)`

Returns:

- L244: `( <> <div className="absolute inset-0 flex items-center justify-center"> <div aria-hidden className={`flex aspect-square w-[22%] max-w-40 min-w-16 items-center justify-center rounded-full bg-blue-700 text-[clamp(1.25rem,4vw,3rem)] font-semibold text-white transition-shadow duration-150 ${ speaking ? "ring-4 ring-green-400 ring-offset-4 ring-offset-gray-900" : "" }`} > {initials} </div> </div> <NameLabel className="bottom-3 left-3 flex items-center gap-1.5"> {!micOn && <MicOff size={12} aria-labe`

### anonymous@243:70

Source lines 243–243; nested in `AvatarTile`. Synchronous function; may return a Promise.

Inputs: `w`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L243: `w[0]!.toUpperCase()`

Returns:

- L243: `w[0]!.toUpperCase()`

### ReconnectingNotice

Source lines 264–272. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L266: `state !== ConnectionState.Reconnecting && state !== ConnectionState.SignalReconnecting` → `return null;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L265: `useConnectionState()`

Returns:

- L266: `null`
- L267: `( <div role="status" className="absolute left-1/2 top-3 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full bg-amber-500 px-3 py-1.5 text-xs font-semibold text-gray-900 shadow-lg"> <Loader2 size={14} className="animate-spin" aria-hidden /> Connection weak, reconnecting… </div> )`

### NameLabel

Source lines 274–276. Synchronous function; may return a Promise.

Inputs: `{ children, className }: { children: React.ReactNode; className: string }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L275: `<span className={`pointer-events-none absolute z-10 max-w-[60%] truncate rounded-md bg-black/60 px-2 py-1 text-xs font-medium text-white ${className}`}>{children}</span>`

### readCorner

Source lines 283–290. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L285: `localStorage.getItem(CORNER_KEY)`

Returns:

- L286: `v === "tl" \|\| v === "tr" \|\| v === "bl" \|\| v === "br" ? v : "br"`
- L288: `"br"`

### FloatingCamera

Source lines 295–363. Synchronous function; may return a Promise.

Inputs: `{ trackRef, label }: { trackRef: TrackReference; label: string }`.

Source comment: The camera while a screen is being shared: a small floating card, like Meet's. Drag it anywhere and it snaps to the
nearest corner on release; arrow keys move it between corners too. The chosen corner is this viewer's own preference
(remembered on this device), so a student moving the lecturer's card changes nothing for anyone else.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L296: `useState<Corner>(readCorner)`
- L297: `useState<{ x: number; y: number } \| null>(null)`
- L298: `useRef<{ dx: number; dy: number } \| null>(null)`

Returns:

- L344: `( <div role="group" tabIndex={0} aria-label={`${label} camera. Drag, or use the arrow keys, to move it to another corner.`} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} onKeyDown={onKeyDown} style={drag ? { left: drag.x, top: drag.y } : undefined} className={`absolute z-10 aspect-video w-1/5 min-w-36 max-w-72 touch-none select-none overflow-hidden rounded-xl bg-gray-800 shadow-2xl ring-1 ring-white/20 focus-visible:outline-2 `

### settle

Source lines 300–305; nested in `FloatingCamera`. Synchronous function; may return a Promise.

Inputs: `c: Corner`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L301: `setCorner(c)`
- L303: `localStorage.setItem(CORNER_KEY, c)`

### onPointerDown

Source lines 307–311; nested in `FloatingCamera`. Synchronous function; may return a Promise.

Inputs: `e: React.PointerEvent<HTMLDivElement>`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L308: `e.currentTarget.getBoundingClientRect()`
- L310: `e.currentTarget.setPointerCapture(e.pointerId)`

### onPointerMove

Source lines 313–320; nested in `FloatingCamera`. Synchronous function; may return a Promise.

Inputs: `e: React.PointerEvent<HTMLDivElement>`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L314: `!grab.current` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L315: `e.currentTarget.parentElement!.getBoundingClientRect()`
- L316: `e.currentTarget.getBoundingClientRect()`
- L317: `Math.min(Math.max(e.clientX - parent.left - grab.current.dx, 0), parent.width - card.width)`
- L317: `Math.max(e.clientX - parent.left - grab.current.dx, 0)`
- L318: `Math.min(Math.max(e.clientY - parent.top - grab.current.dy, 0), parent.height - card.height)`
- L318: `Math.max(e.clientY - parent.top - grab.current.dy, 0)`
- L319: `setDrag({ x, y })`

Returns:

- L314: `(void)`

### onPointerUp

Source lines 322–333; nested in `FloatingCamera`. Synchronous function; may return a Promise.

Inputs: `e: React.PointerEvent<HTMLDivElement>`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L323: `!grab.current` → `return;`
- L325: `drag` → `{ const parent = e.currentTarget.parentElement!.getBoundingClientRect(); const card = e.currentTarget.getBoundingClientRect(); const top = drag.y + card.height / 2 < parent.height / 2; const left = drag.x + card.width / 2 < parent.width / 2; settle(`${top ? "t" : "b"}${left ? "l" : "r"}` as Corner); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L326: `e.currentTarget.parentElement!.getBoundingClientRect()`
- L327: `e.currentTarget.getBoundingClientRect()`
- L330: `settle(`${top ? "t" : "b"}${left ? "l" : "r"}` as Corner)`
- L332: `setDrag(null)`

Returns:

- L323: `(void)`

### onKeyDown

Source lines 335–342; nested in `FloatingCamera`. Synchronous function; may return a Promise.

Inputs: `e: React.KeyboardEvent<HTMLDivElement>`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L338: `next` → `{ e.preventDefault(); settle(next); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L336: `corner.split("")`
- L339: `e.preventDefault()`
- L340: `settle(next)`

## src/features/e-learning/shared/components/classroom/StartClassButton.tsx

[Open source](../../../../../src/features/e-learning/shared/components/classroom/StartClassButton.tsx) · 37 lines · client component module

Dependencies: `react`, `next/navigation`, `lucide-react`, `./actions`, `./callAction`.

### StartClassButton

Source lines 11–36. Synchronous function; may return a Promise.

Inputs: `{ offeringId, hrefBase }: { offeringId: string; hrefBase: string }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L12: `useRouter()`
- L13: `useTransition()`
- L14: `useState<string \| null>(null)`

Returns:

- L16: `( <div> <button type="button" disabled={pending} onClick={() => startTransition(async () => { const res = await callAction(() => startClassAction(offeringId)); if (res.ok) router.push(`${hrefBase}/${res.sessionId}`); else setError(res.error); }) } className="inline-flex items-center gap-1.5 rounded-lg bg-blue-800 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-900 disabled:opacity-60" > {pending ? <Loader2 size={14} className="animate-spin" aria-hidden /> : <Video size={14} aria-hidden `

### anonymous@21:18

Source lines 21–26; nested in `StartClassButton`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L22: `startTransition(async () => { const res = await callAction(() => startClassAction(offeringId)); if (res.ok) router.push(`${hrefBase}/${res.sessionId}`); else setError(res.error); })`

Returns:

- L22: `startTransition(async () => { const res = await callAction(() => startClassAction(offeringId)); if (res.ok) router.push(`${hrefBase}/${res.sessionId}`); else setError(res.error); })`

### anonymous@22:27

Source lines 22–26; nested in `anonymous@21:18`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L24: `res.ok` → `router.push(`${hrefBase}/${res.sessionId}`);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L23: `callAction(() => startClassAction(offeringId))`
- L24: `router.push(`${hrefBase}/${res.sessionId}`)`
- L25: `setError(res.error)`

### anonymous@23:42

Source lines 23–23; nested in `anonymous@22:27`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L23: `startClassAction(offeringId)`

Returns:

- L23: `startClassAction(offeringId)`

## src/features/e-learning/shared/components/classroom/StudentRoom.tsx

[Open source](../../../../../src/features/e-learning/shared/components/classroom/StudentRoom.tsx) · 156 lines · client component module

Dependencies: `next/dynamic`, `react`, `lucide-react`, `./LiveStage`, `./TeacherRoom`, `./useClassroomState`, `./callAction`, `./actions`.

### anonymous@15:34

Source lines 15–15. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L15: `import("./ClassroomStuwart")`

Returns:

- L15: `import("./ClassroomStuwart")`

### StudentRoom

Source lines 18–155. Synchronous function; may return a Promise.

Inputs: `{ sessionId, courseLabel, backHref }: { sessionId: string; courseLabel: string; backHref: string }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L36: `state && !state.live` → `return <Ended backHref={backHref} message="This class has ended." />;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `useClassroomState(sessionId)`
- L20: `useTransition()`
- L21: `useState<string \| null>(null)`
- L22: `useState(false)`
- L23: `useState("")`
- L56: `(["YES", "NO"] as const).map((answer) => { const chosen = poll.myAnswer === answer; return ( <button key={answer} type="button" disabled={pending} aria-pressed={chosen} onClick={() => run(() => respondToPollAction(sessionId, poll.id, answer))} className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold transition disabled:opacity-60 ${ chose`
- L108: `draft.trim()`
- L128: `state.questions.map((q) => ( <li key={q.id} className="flex items-start gap-3 rounded-xl bg-gray-50 p-3"> <p className="flex-1 text-sm text-gray-900"> {q.body} {q.mine && <span className="ml-2 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-900">You</span>} </p> <button type="button" disabled={pending \|\| q.mine} aria-pressed={q.votedByMe} aria-label={`Me too, ${q.votes} so far`}`

Returns:

- L36: `<Ended backHref={backHref} message="This class has ended." />`
- L40: `( <div className="space-y-4"> {state && <ClassroomStuwart sessionId={sessionId} lesson={state.lesson ?? null} />} <div> <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-red-700"> <span className="h-2 w-2 animate-pulse rounded-full bg-red-600" aria-hidden /> Live </p> <h1 className="text-xl font-bold text-gray-900">{courseLabel}</h1> </div> <div className="@container"><div className="flex flex-col gap-4 @3xl:flex-row @3xl:items-start"> <LiveStage sessionId=`

### run

Source lines 25–34; nested in `StudentRoom`. Synchronous function; may return a Promise.

Inputs: `fn: () => Promise<{ ok: boolean; error?: string }>`, `after?: () => void`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L26: `startTransition(async () => { const res = await callAction(fn); if (!res.ok) setError(res.error ?? "Something went wrong."); else { setError(null); after?.(); await refresh(); } })`

Returns:

- L26: `startTransition(async () => { const res = await callAction(fn); if (!res.ok) setError(res.error ?? "Something went wrong."); else { setError(null); after?.(); await refresh(); } })`

### anonymous@26:21

Source lines 26–34; nested in `run`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L28: `!res.ok` → `setError(res.error ?? "Something went wrong.");`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L27: `callAction(fn)`
- L28: `setError(res.error ?? "Something went wrong.")`
- L30: `setError(null)`
- L31: `after?.()`
- L32: `refresh()`

### anonymous@56:47

Source lines 56–73; nested in `StudentRoom`. Synchronous function; may return a Promise.

Inputs: `answer`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L58: `( <button key={answer} type="button" disabled={pending} aria-pressed={chosen} onClick={() => run(() => respondToPollAction(sessionId, poll.id, answer))} className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold transition disabled:opacity-60 ${ chosen ? (answer === "YES" ? "border-green-700 bg-green-700 text-white" : "border-red-700 bg-red-700 text-white") : "border-gray-300 text-gray-900 hover:bg-gray-50" }`} > {answer === "YES" ? <Thum`

### anonymous@64:32

Source lines 64–64; nested in `anonymous@56:47`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L64: `run(() => respondToPollAction(sessionId, poll.id, answer))`

Returns:

- L64: `run(() => respondToPollAction(sessionId, poll.id, answer))`

### anonymous@64:42

Source lines 64–64; nested in `anonymous@64:32`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L64: `respondToPollAction(sessionId, poll.id, answer)`

Returns:

- L64: `respondToPollAction(sessionId, poll.id, answer)`

### anonymous@84:27

Source lines 84–90; nested in `StudentRoom`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L85: `e.preventDefault()`
- L86: `run(() => askQuestionAction(sessionId, draft), () => { setDraft(""); setComposing(false); })`

### anonymous@86:23

Source lines 86–86; nested in `anonymous@84:27`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L86: `askQuestionAction(sessionId, draft)`

Returns:

- L86: `askQuestionAction(sessionId, draft)`

### anonymous@86:66

Source lines 86–89; nested in `anonymous@84:27`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L87: `setDraft("")`
- L88: `setComposing(false)`

### anonymous@98:29

Source lines 98–98; nested in `StudentRoom`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L98: `setDraft(e.target.value)`

Returns:

- L98: `setDraft(e.target.value)`

### anonymous@107:52

Source lines 107–107; nested in `StudentRoom`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L107: `setComposing(false)`
- L107: `setError(null)`

### anonymous@115:46

Source lines 115–115; nested in `StudentRoom`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L115: `setComposing(true)`

Returns:

- L115: `setComposing(true)`

### anonymous@128:38

Source lines 128–147; nested in `StudentRoom`. Synchronous function; may return a Promise.

Inputs: `q`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L128: `( <li key={q.id} className="flex items-start gap-3 rounded-xl bg-gray-50 p-3"> <p className="flex-1 text-sm text-gray-900"> {q.body} {q.mine && <span className="ml-2 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-900">You</span>} </p> <button type="button" disabled={pending \|\| q.mine} aria-pressed={q.votedByMe} aria-label={`Me too, ${q.votes} so far`} onClick={() => run(() => toggleVoteAction(sessionId, q.id))} className={`inline-flex shrink-0 items-center gap-1 rounded-lg bo`

### anonymous@139:32

Source lines 139–139; nested in `anonymous@128:38`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L139: `run(() => toggleVoteAction(sessionId, q.id))`

Returns:

- L139: `run(() => toggleVoteAction(sessionId, q.id))`

### anonymous@139:42

Source lines 139–139; nested in `anonymous@139:32`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L139: `toggleVoteAction(sessionId, q.id)`

Returns:

- L139: `toggleVoteAction(sessionId, q.id)`

## src/features/e-learning/shared/components/classroom/TeacherRoom.tsx

[Open source](../../../../../src/features/e-learning/shared/components/classroom/TeacherRoom.tsx) · 153 lines · client component module

Dependencies: `react`, `next/navigation`, `lucide-react`, `./LessonEditor`, `./LiveStage`, `./useClassroomState`, `./callAction`, `./actions`.

### TeacherRoom

Source lines 16–132. Synchronous function; may return a Promise.

Inputs: `{ sessionId, courseLabel, backHref }: { sessionId: string; courseLabel: string; backHref: string }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L34: `state && !state.live` → `{ return <Ended backHref={backHref} message="This class has ended." />; }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L17: `useRouter()`
- L18: `useClassroomState(sessionId)`
- L19: `useTransition()`
- L20: `useState<string \| null>(null)`
- L21: `useState(false)`
- L108: `state.questions.map((q) => ( <li key={q.id} className="rounded-xl bg-gray-50 p-3"> <p className="text-sm text-gray-900">{q.body}</p> <p className="mt-1 text-xs text-gray-700"> {q.askedBy} {q.votes > 0 && <span className="ml-2 inline-flex items-center gap-1 font-medium text-blue-800"><ThumbsUp size={12} aria-hidden />{q.votes} me too</span>} </p> <div className="mt-2 flex gap-2"> <button type="butt`

Returns:

- L35: `<Ended backHref={backHref} message="This class has ended." />`
- L41: `( <div className="space-y-4"> <div className="flex flex-wrap items-center justify-between gap-3"> <div> <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-red-700"> <span className="h-2 w-2 animate-pulse rounded-full bg-red-600" aria-hidden /> Live </p> <h1 className="text-xl font-bold text-gray-900">{courseLabel}</h1> </div> </div> {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>} <div className="@contain`

### run

Source lines 23–32; nested in `TeacherRoom`. Synchronous function; may return a Promise.

Inputs: `fn: () => Promise<{ ok: boolean; error?: string }>`, `after?: () => void`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L24: `startTransition(async () => { const res = await callAction(fn); if (!res.ok) setError(res.error ?? "Something went wrong."); else { setError(null); after?.(); await refresh(); } })`

Returns:

- L24: `startTransition(async () => { const res = await callAction(fn); if (!res.ok) setError(res.error ?? "Something went wrong."); else { setError(null); after?.(); await refresh(); } })`

### anonymous@24:21

Source lines 24–32; nested in `run`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L26: `!res.ok` → `setError(res.error ?? "Something went wrong.");`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L25: `callAction(fn)`
- L26: `setError(res.error ?? "Something went wrong.")`
- L28: `setError(null)`
- L29: `after?.()`
- L30: `refresh()`

### anonymous@62:67

Source lines 62–62; nested in `TeacherRoom`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L62: `run(() => endClassAction(sessionId), () => router.push(backHref))`

Returns:

- L62: `run(() => endClassAction(sessionId), () => router.push(backHref))`

### anonymous@62:77

Source lines 62–62; nested in `anonymous@62:67`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L62: `endClassAction(sessionId)`

Returns:

- L62: `endClassAction(sessionId)`

### anonymous@62:110

Source lines 62–62; nested in `anonymous@62:67`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L62: `router.push(backHref)`

Returns:

- L62: `router.push(backHref)`

### anonymous@65:48

Source lines 65–65; nested in `TeacherRoom`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L65: `setConfirmEnd(false)`

Returns:

- L65: `setConfirmEnd(false)`

### anonymous@68:46

Source lines 68–68; nested in `TeacherRoom`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L68: `setConfirmEnd(true)`

Returns:

- L68: `setConfirmEnd(true)`

### anonymous@88:65

Source lines 88–88; nested in `TeacherRoom`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L88: `run(() => startPollAction(sessionId))`

Returns:

- L88: `run(() => startPollAction(sessionId))`

### anonymous@88:75

Source lines 88–88; nested in `anonymous@88:65`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L88: `startPollAction(sessionId)`

Returns:

- L88: `startPollAction(sessionId)`

### anonymous@93:67

Source lines 93–93; nested in `TeacherRoom`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L93: `run(() => closePollAction(sessionId, poll.id))`

Returns:

- L93: `run(() => closePollAction(sessionId, poll.id))`

### anonymous@93:77

Source lines 93–93; nested in `anonymous@93:67`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L93: `closePollAction(sessionId, poll.id)`

Returns:

- L93: `closePollAction(sessionId, poll.id)`

### anonymous@108:38

Source lines 108–124; nested in `TeacherRoom`. Synchronous function; may return a Promise.

Inputs: `q`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L108: `( <li key={q.id} className="rounded-xl bg-gray-50 p-3"> <p className="text-sm text-gray-900">{q.body}</p> <p className="mt-1 text-xs text-gray-700"> {q.askedBy} {q.votes > 0 && <span className="ml-2 inline-flex items-center gap-1 font-medium text-blue-800"><ThumbsUp size={12} aria-hidden />{q.votes} me too</span>} </p> <div className="mt-2 flex gap-2"> <button type="button" disabled={pending} onClick={() => run(() => resolveQuestionAction(sessionId, q.id, "ANSWERED"))} className="inline-flex ite`

### anonymous@116:73

Source lines 116–116; nested in `anonymous@108:38`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L116: `run(() => resolveQuestionAction(sessionId, q.id, "ANSWERED"))`

Returns:

- L116: `run(() => resolveQuestionAction(sessionId, q.id, "ANSWERED"))`

### anonymous@116:83

Source lines 116–116; nested in `anonymous@116:73`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L116: `resolveQuestionAction(sessionId, q.id, "ANSWERED")`

Returns:

- L116: `resolveQuestionAction(sessionId, q.id, "ANSWERED")`

### anonymous@119:73

Source lines 119–119; nested in `anonymous@108:38`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L119: `run(() => resolveQuestionAction(sessionId, q.id, "DISMISSED"))`

Returns:

- L119: `run(() => resolveQuestionAction(sessionId, q.id, "DISMISSED"))`

### anonymous@119:83

Source lines 119–119; nested in `anonymous@119:73`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L119: `resolveQuestionAction(sessionId, q.id, "DISMISSED")`

Returns:

- L119: `resolveQuestionAction(sessionId, q.id, "DISMISSED")`

### Bar

Source lines 134–143. Synchronous function; may return a Promise.

Inputs: `{ label, count, total, color }: { label: string; count: number; total: number; color: string }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L135: `Math.round((count / total) * 100)`

Returns:

- L136: `( <div className="flex items-center gap-2 text-xs text-gray-900"> <span className="flex w-9 items-center gap-1">{label === "Yes" ? <ThumbsUp size={12} aria-hidden /> : <ThumbsDown size={12} aria-hidden />}{label}</span> <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100"><div className={`h-full ${color} transition-all`} style={{ width: `${pct}%` }} /></div> <span className="w-8 text-right tabular-nums">{count}</span> </div> )`

### Ended

Source lines 145–152. Synchronous function; may return a Promise.

Inputs: `{ backHref, message }: { backHref: string; message: string }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L146: `( <div className="mx-auto max-w-md rounded-2xl border border-gray-200 bg-white p-8 text-center"> <p className="text-base font-semibold text-gray-900">{message}</p> <a href={backHref} className="mt-4 inline-block rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800">Back to Classroom</a> </div> )`

## src/features/e-learning/shared/components/classroom/actions.ts

[Open source](../../../../../src/features/e-learning/shared/components/classroom/actions.ts) · 60 lines · server or shared module

Dependencies: `@/services/e-learning/shared/auth`, `@/services/e-learning/classroom/sessions`, `@/services/e-learning/classroom/questions`, `@/services/e-learning/classroom/polls`, `@/lib/service-error`.

### guard

Source lines 17–26. Async function.

Inputs: `role: "faculty" | "student"`, `fn: (userId: string) => Promise<T | void>`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L22: `e instanceof ServiceError` → `return { ok: false, error: e.message };`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `requireElearningRole([role])`
- L20: `fn(session.user.id)`
- L23: `console.error("[classroom]", e)`

Returns:

- L20: `{ ok: true, ...((await fn(session.user.id)) ?? {}) } as Result<T>`
- L22: `{ ok: false, error: e.message }`
- L24: `{ ok: false, error: "Something went wrong. Please try again." }`

### startClassAction

Source lines 28–30. Async function.

Inputs: `offeringId: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L29: `guard("faculty", async (id) => ({ sessionId: (await startClass(id, offeringId)).id }))`

Returns:

- L29: `guard("faculty", async (id) => ({ sessionId: (await startClass(id, offeringId)).id }))`

### anonymous@29:27

Source lines 29–29; nested in `startClassAction`. Async function.

Inputs: `id`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L29: `startClass(id, offeringId)`

Returns:

- L29: `({ sessionId: (await startClass(id, offeringId)).id })`

### endClassAction

Source lines 31–33. Async function.

Inputs: `sessionId: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L32: `guard("faculty", (id) => endClass(id, sessionId))`

Returns:

- L32: `guard("faculty", (id) => endClass(id, sessionId))`

### anonymous@32:27

Source lines 32–32; nested in `endClassAction`. Synchronous function; may return a Promise.

Inputs: `id`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L32: `endClass(id, sessionId)`

Returns:

- L32: `endClass(id, sessionId)`

### startPollAction

Source lines 34–36. Async function.

Inputs: `sessionId: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L35: `guard("faculty", (id) => startPoll(id, sessionId))`

Returns:

- L35: `guard("faculty", (id) => startPoll(id, sessionId))`

### anonymous@35:27

Source lines 35–35; nested in `startPollAction`. Synchronous function; may return a Promise.

Inputs: `id`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L35: `startPoll(id, sessionId)`

Returns:

- L35: `startPoll(id, sessionId)`

### closePollAction

Source lines 37–39. Async function.

Inputs: `sessionId: string`, `pollId: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L38: `guard("faculty", (id) => closePoll(id, sessionId, pollId))`

Returns:

- L38: `guard("faculty", (id) => closePoll(id, sessionId, pollId))`

### anonymous@38:27

Source lines 38–38; nested in `closePollAction`. Synchronous function; may return a Promise.

Inputs: `id`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L38: `closePoll(id, sessionId, pollId)`

Returns:

- L38: `closePoll(id, sessionId, pollId)`

### resolveQuestionAction

Source lines 40–42. Async function.

Inputs: `sessionId: string`, `questionId: string`, `status: "ANSWERED" | "DISMISSED"`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L41: `guard("faculty", (id) => resolveQuestion(id, sessionId, questionId, status))`

Returns:

- L41: `guard("faculty", (id) => resolveQuestion(id, sessionId, questionId, status))`

### anonymous@41:27

Source lines 41–41; nested in `resolveQuestionAction`. Synchronous function; may return a Promise.

Inputs: `id`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L41: `resolveQuestion(id, sessionId, questionId, status)`

Returns:

- L41: `resolveQuestion(id, sessionId, questionId, status)`

### askQuestionAction

Source lines 44–46. Async function.

Inputs: `sessionId: string`, `body: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L45: `guard("student", (id) => askQuestion(id, sessionId, body))`

Returns:

- L45: `guard("student", (id) => askQuestion(id, sessionId, body))`

### anonymous@45:27

Source lines 45–45; nested in `askQuestionAction`. Synchronous function; may return a Promise.

Inputs: `id`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L45: `askQuestion(id, sessionId, body)`

Returns:

- L45: `askQuestion(id, sessionId, body)`

### toggleVoteAction

Source lines 47–49. Async function.

Inputs: `sessionId: string`, `questionId: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L48: `guard("student", (id) => toggleVote(id, sessionId, questionId))`

Returns:

- L48: `guard("student", (id) => toggleVote(id, sessionId, questionId))`

### anonymous@48:27

Source lines 48–48; nested in `toggleVoteAction`. Synchronous function; may return a Promise.

Inputs: `id`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L48: `toggleVote(id, sessionId, questionId)`

Returns:

- L48: `toggleVote(id, sessionId, questionId)`

### respondToPollAction

Source lines 50–52. Async function.

Inputs: `sessionId: string`, `pollId: string`, `answer: "YES" | "NO"`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L51: `guard("student", (id) => respondToPoll(id, sessionId, pollId, answer))`

Returns:

- L51: `guard("student", (id) => respondToPoll(id, sessionId, pollId, answer))`

### anonymous@51:27

Source lines 51–51; nested in `respondToPollAction`. Synchronous function; may return a Promise.

Inputs: `id`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L51: `respondToPoll(id, sessionId, pollId, answer)`

Returns:

- L51: `respondToPoll(id, sessionId, pollId, answer)`

### lessonOptionsAction

Source lines 54–56. Async function.

Inputs: `sessionId: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L55: `guard("faculty", async (id) => ({ options: await (await import("@/services/e-learning/classroom/lesson")).lessonOptions(id, sessionId) }))`

Returns:

- L55: `guard("faculty", async (id) => ({ options: await (await import("@/services/e-learning/classroom/lesson")).lessonOptions(id, sessionId) }))`

### anonymous@55:27

Source lines 55–55; nested in `lessonOptionsAction`. Async function.

Inputs: `id`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L55: `(await import("@/services/e-learning/classroom/lesson")).lessonOptions(id, sessionId)`
- L55: `import("@/services/e-learning/classroom/lesson")`

Returns:

- L55: `({ options: await (await import("@/services/e-learning/classroom/lesson")).lessonOptions(id, sessionId) })`

### setLessonAction

Source lines 57–59. Async function.

Inputs: `sessionId: string`, `input: { topic: string; week: number; documentId: string; version: number }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L58: `guard("faculty", (id) => import("@/services/e-learning/classroom/lesson").then(m => m.setLesson(id, sessionId, input)))`

Returns:

- L58: `guard("faculty", (id) => import("@/services/e-learning/classroom/lesson").then(m => m.setLesson(id, sessionId, input)))`

### anonymous@58:27

Source lines 58–58; nested in `setLessonAction`. Synchronous function; may return a Promise.

Inputs: `id`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L58: `import("@/services/e-learning/classroom/lesson").then(m => m.setLesson(id, sessionId, input))`
- L58: `import("@/services/e-learning/classroom/lesson")`

Returns:

- L58: `import("@/services/e-learning/classroom/lesson").then(m => m.setLesson(id, sessionId, input))`

### anonymous@58:89

Source lines 58–58; nested in `anonymous@58:27`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L58: `m.setLesson(id, sessionId, input)`

Returns:

- L58: `m.setLesson(id, sessionId, input)`

## src/features/e-learning/shared/components/classroom/callAction.ts

[Open source](../../../../../src/features/e-learning/shared/components/classroom/callAction.ts) · 15 lines · server or shared module

### callAction

Source lines 7–14. Async function.

Inputs: `fn: () => Promise<T>`.

Source comment: Calls a classroom Server Action and turns a transport failure into the same { ok: false, error } shape the actions
already return for expected errors. A Server Action call THROWS (rather than returning) when the reply isn't an action
response: signed out or switched account in this browser (the request is redirected to a page), the page outlived a
redeploy/dev reload, or the network dropped. Without this, those surfaced as a crash ("An unexpected response was
received from the server") instead of a message.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L9: `fn()`
- L11: `console.error("[classroom] action failed", e)`

Returns:

- L9: `await fn()`
- L12: `{ ok: false, error: "Couldn't reach the server. Check you're still signed in to this account, then reload the page." }`

## src/features/e-learning/shared/components/classroom/livekit-logging.ts

[Open source](../../../../../src/features/e-learning/shared/components/classroom/livekit-logging.ts) · 26 lines · server or shared module

Dependencies: `livekit-client`.

### configureLiveKitLogging

Source lines 14–25. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L15: `configured || typeof window === "undefined"` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L17: `setLogLevel(LogLevel.warn)`
- L18: `Object.values(LoggerNames)`
- L19: `getLogger(name)`
- L23: `logger.setLevel(logger.getLevel())`
- L23: `logger.getLevel()`

Returns:

- L15: `(void)`

### anonymous@21:28

Source lines 21–21; nested in `configureLiveKitLogging`. Synchronous function; may return a Promise.

Inputs: `methodName`, `level`, `loggerName`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L21: `original(methodName === "error" ? "warn" : methodName, level, loggerName)`

Returns:

- L21: `original(methodName === "error" ? "warn" : methodName, level, loggerName)`

## src/features/e-learning/shared/components/classroom/useClassroomState.ts

[Open source](../../../../../src/features/e-learning/shared/components/classroom/useClassroomState.ts) · 44 lines · client component module

Dependencies: `react`, `@/services/e-learning/classroom/state`.

### useClassroomState

Source lines 11–43. Synchronous function; may return a Promise.

Inputs: `sessionId: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L12: `useState<ClassroomState \| null>(null)`
- L13: `useState<string \| null>(null)`
- L14: `useRef(false)`
- L16: `useCallback(async () => { if (ended.current) return; try { const res = await fetch(`/api/e-learning/classroom/${sessionId}/state`, { cache: "no-store" }); const data = await res.json(); if (!res.ok) throw new Error(data.error ?? "Couldn't load the class."); ended.current = !data.live; setState(data); setError(null); } catch (e) { // A dropped request is normal on mobile data; keep the last good st`
- L31: `useEffect(() => { const first = setTimeout(refresh, 0); const t = setInterval(() => { if (document.visibilityState === "visible") refresh(); }, POLL_MS); return () => { clearTimeout(first); clearInterval(t); }; }, [refresh])`

Returns:

- L42: `{ state, error, refresh }`

### anonymous@16:31

Source lines 16–29; nested in `useClassroomState`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **1**. These are syntactic counts, not runtime totals.

Branches and failures:

- L17: `ended.current` → `return;`
- L21: `!res.ok` → `throw new Error(data.error ?? "Couldn't load the class.");`
- L21: throws `new Error(data.error ?? "Couldn't load the class.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `fetch(`/api/e-learning/classroom/${sessionId}/state`, { cache: "no-store" })`
- L20: `res.json()`
- L23: `setState(data)`
- L24: `setError(null)`
- L27: `setError(e instanceof Error ? e.message : "Connection problem.")`

Returns:

- L17: `(void)`

### anonymous@31:13

Source lines 31–40; nested in `useClassroomState`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L32: `setTimeout(refresh, 0)`
- L33: `setInterval(() => { if (document.visibilityState === "visible") refresh(); }, POLL_MS)`

Returns:

- L36: `() => { clearTimeout(first); clearInterval(t); }`

### anonymous@33:27

Source lines 33–35; nested in `anonymous@31:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L34: `document.visibilityState === "visible"` → `refresh();`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L34: `refresh()`

### anonymous@36:12

Source lines 36–39; nested in `anonymous@31:13`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L37: `clearTimeout(first)`
- L38: `clearInterval(t)`

## src/features/e-learning/shared/components/nav-config.ts

[Open source](../../../../../src/features/e-learning/shared/components/nav-config.ts) · 195 lines · server or shared module

Dependencies: `lucide-react`, `lucide-react`.

### getDashboardHref

Source lines 49–51. Synchronous function; may return a Promise.

Inputs: `role: keyof typeof DASHBOARD_HREF`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L50: `DASHBOARD_HREF[role]`

### getStudentNav

Source lines 72–96. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L73: `[ { label: "Dashboard", icon: LayoutDashboard, href: DASHBOARD_HREF.student }, { label: "Academic Essentials", icon: BookOpen, children: [ { label: "Course Control", icon: ListChecks, children: [ { label: "Course Registration", href: "/e-learning/student/course-control/registration" }, { label: "Add / Drop Course", href: "/e-learning/student/course-control/add-drop" }, { label: "Registration Status", href: "/e-learning/student/course-control/registration-status" }, ], }, { label: "My Learning", `

### getFacultyNav

Source lines 98–121. Synchronous function; may return a Promise.

Inputs: `isLevelAdviser: boolean`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L109: `isLevelAdviser` → `{ nav.push({ label: "Level Adviser", icon: UserCheck, children: [ { label: "Course Registrations", href: "/e-learning/faculty/level-adviser/registrations" }, { label: "Approvals", href: "/e-learning/faculty/level-adviser/approvals" }, ], }); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L110: `nav.push({ label: "Level Adviser", icon: UserCheck, children: [ { label: "Course Registrations", href: "/e-learning/faculty/level-adviser/registrations" }, { label: "Approvals", href: "/e-learning/faculty/level-adviser/approvals" }, ], })`

Returns:

- L120: `nav`

### getHodNav

Source lines 123–154. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L124: `[ { label: "Dashboard", icon: LayoutDashboard, href: DASHBOARD_HREF.hod }, { label: "View Course Structures", icon: ClipboardList, href: "/e-learning/hod/curriculum" }, { label: "Assignments", icon: ClipboardList, children: [ { label: "Assign Lecturers", href: "/e-learning/hod/assignments/lecturers" }, { label: "Assign Level Advisers", href: "/e-learning/hod/assignments/level-advisers" }, { label: "Assignment History", href: "/e-learning/hod/assignments/history", icon: History }, ], }, { label: `

### getDapuNav

Source lines 156–183. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L157: `[ { label: "Dashboard", icon: LayoutDashboard, href: DASHBOARD_HREF.dapu }, { label: "Course Structure", icon: Inbox, href: "/e-learning/dapu/course-structure" }, { label: "Add Course", icon: ClipboardList, href: "/e-learning/dapu/add-course" }, { label: "Review Saved Courses", icon: CheckCircle2, href: "/e-learning/dapu/course-structure/review" }, { label: "Academic Time Frames", icon: CalendarClock, children: [ { label: "Course Registration", href: "/e-learning/dapu/timeframes/course-registrat`

### getDeanNav

Source lines 188–190. Synchronous function; may return a Promise.

Inputs: none.

Source comment: Dean/VC intentionally have no nav (AGENTS.md §29) — exported mainly so
Sidebar.tsx's role switch stays exhaustive and obviously-on-purpose
rather than silently falling through to an empty array.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L189: `[]`

### getVcNav

Source lines 192–194. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L193: `[]`

## src/app/e-learning/dean/page.tsx

[Open source](../../../../src/app/e-learning/dean/page.tsx) · 21 lines · server or shared module

Dependencies: `@/services/e-learning/shared/auth`, `../_components/ComingSoon`.

### DeanPage

Source lines 12–20. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L13: `requireElearningRole(["dean"])`

Returns:

- L14: `( <ComingSoon title="Dean Portal" description="Dean functionality hasn't been specified yet — this placeholder exists so the account has somewhere to land." /> )`

## src/features/e-learning/shared/layouts/views/ErrorBoundary.tsx

[Open source](../../../../../src/features/e-learning/shared/layouts/views/ErrorBoundary.tsx) · 36 lines · client component module

Dependencies: `next/link`, `lucide-react`, `react`, `next/navigation`.

### ElearningError

Source lines 13–35. Synchronous function; may return a Promise.

Inputs: `{ error, reset }: { error: Error & { digest?: string }; reset: () => void }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L14: `useRouter()`
- L15: `useTransition()`

Returns:

- L16: `( <div role="alert" className="mx-auto max-w-lg rounded-2xl border border-red-200 bg-red-50 p-6 text-center"> <AlertTriangle className="mx-auto text-red-700" size={28} aria-hidden /> <h1 className="mt-3 text-lg font-bold text-red-900">This page couldn&apos;t be loaded</h1> <p className="mt-1 text-sm text-red-900">Something went wrong on our side, or you may not have access to this page. Your data is safe.</p> {error.digest && <p className="mt-2 text-xs text-red-800">Reference: {error.digest}</p>`

### anonymous@26:20

Source lines 26–26; nested in `ElearningError`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L26: `startTransition(() => { router.refresh(); reset(); })`

Returns:

- L26: `startTransition(() => { router.refresh(); reset(); })`

### anonymous@26:42

Source lines 26–26; nested in `anonymous@26:20`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L26: `router.refresh()`
- L26: `reset()`

## src/features/e-learning/shared/layouts/views/Layout.tsx

[Open source](../../../../../src/features/e-learning/shared/layouts/views/Layout.tsx) · 50 lines · server or shared module

Dependencies: `next/headers`, `next/navigation`, `@/services/e-learning/shared/auth`, `@/lib/database/elearning`, `./_components/Shell`, `./_components/nav-config`.

### ElearningLayout

Source lines 26–49. Async function.

Inputs: `{ children }: { children: React.ReactNode }`.

Direct database API call sites: **1** (`elearningDb.facultyProfile.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L31: `!session || !isElearningRole(session.user.role)` → `{ redirect("/login"); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L27: `requireElearningSession().catch(() => null)`
- L27: `requireElearningSession()`
- L31: `isElearningRole(session.user.role)`
- L32: `redirect("/login")`
- L38: `elearningDb.facultyProfile.findUnique({ where: { userId: session.user.id } })`
- L42: `(await cookies()).get(SIDEBAR_COOKIE)`
- L42: `cookies()`

Returns:

- L44: `( <Shell role={role} name={session.user.firstName \|\| session.user.name} isLevelAdviser={isLevelAdviser} initialCollapsed={sidebarCollapsed}> {children} </Shell> )`

### anonymous@27:57

Source lines 27–27; nested in `ElearningLayout`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L27: `null`

## src/features/e-learning/shared/layouts/views/Loading.tsx

[Open source](../../../../../src/features/e-learning/shared/layouts/views/Loading.tsx) · 12 lines · server or shared module

Dependencies: `./_components/Skeletons`.

### Loading

Source lines 4–11. Synchronous function; may return a Promise.

Inputs: none.

Source comment: Fallback for any E-Learning page that has no more specific loading.tsx below it.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L5: `( <LoadingRegion label="Loading page"> <HeaderBones /> <CardGridBones count={6} /> </LoadingRegion> )`

## src/features/e-learning/shared/layouts/views/NotFound.tsx

[Open source](../../../../../src/features/e-learning/shared/layouts/views/NotFound.tsx) · 16 lines · server or shared module

Dependencies: `next/link`, `lucide-react`.

### ElearningNotFound

Source lines 6–15. Synchronous function; may return a Promise.

Inputs: none.

Source comment: Shown for notFound() inside E-Learning (e.g. a course the student isn't registered for, or an offering that isn't theirs).
It deliberately doesn't say which of those it was.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L7: `( <div className="mx-auto max-w-lg rounded-2xl border border-gray-200 bg-white p-6 text-center"> <SearchX className="mx-auto text-gray-700" size={28} aria-hidden /> <h1 className="mt-3 text-lg font-bold text-gray-900">We couldn&apos;t find that page</h1> <p className="mt-1 text-sm text-gray-800">It may not exist, or it may not be available to your account.</p> <Link href="/" className="mt-4 inline-block rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800">Go to my`

## src/app/e-learning/vc/page.tsx

[Open source](../../../../src/app/e-learning/vc/page.tsx) · 18 lines · server or shared module

Dependencies: `@/services/e-learning/shared/auth`, `../_components/ComingSoon`.

### VcPage

Source lines 9–17. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L10: `requireElearningRole(["vc"])`

Returns:

- L11: `( <ComingSoon title="VC Portal" description="VC functionality hasn't been specified yet — this placeholder exists so the account has somewhere to land." /> )`

