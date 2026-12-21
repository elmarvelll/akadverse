> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../../../README.md) and dated audit evidence for current paths and verification.

# E Learning service ai ingest function reference

[Inspection guide](../README.md) · [Source inventory](../source-inventory.md)

Generated from TypeScript syntax. Entries include private helpers, components, event handlers, effects, and anonymous callbacks. Calls and guards are lexical source order, **not an execution trace**. Each function owns its immediate body; nested callbacks have separate entries. A database call site is not an SQL count. Imported helpers can add work. Full source links provide uncropped expressions.

## src/services/e-learning/ai-ingest/client.ts

[Open source](../../../../../src/services/e-learning/ai-ingest/client.ts) · 218 lines · server or shared module

### constructor

Source lines 46–49. Synchronous function; may return a Promise.

Inputs: `message: string`, `readonly status: number | null`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L47: `super(message)`

### config

Source lines 52–61. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L55: `!url || !key` → `return null;`
- L58: `!["https:", "http:"].includes(parsed.protocol) || parsed.username || parsed.password || parsed.search || parsed.hash` → `return null;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L53: `(process.env.CONCEPT_EXPLAINER_API_URL \|\| process.env.AI_SERVICE_URL)?.trim().replace(/\/+$/, "")`
- L53: `(process.env.CONCEPT_EXPLAINER_API_URL \|\| process.env.AI_SERVICE_URL)?.trim()`
- L54: `process.env.AI_SERVICE_API_KEY?.trim()`
- L58: `["https:", "http:"].includes(parsed.protocol)`

Returns:

- L55: `null`
- L58: `null`
- L59: `{ url, key }`
- L60: `null`

### isAiIngestConfigured

Source lines 63–65. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L64: `config()`

Returns:

- L64: `config() !== null`

### aiIngestCallbackUrl

Source lines 67–70. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L68: `(process.env.APP_BASE_URL \|\| process.env.NEXTAUTH_URL \|\| "").trim().replace(/\/+$/, "")`
- L68: `(process.env.APP_BASE_URL \|\| process.env.NEXTAUTH_URL \|\| "").trim()`

Returns:

- L69: `base ? `${base}${AI_INGEST_CALLBACK_PATH}` : null`

### send

Source lines 72–88. Async function.

Inputs: `method: "POST" | "DELETE" | "GET"`, `path: string`, `body?: unknown`, `timeoutMs = TIMEOUT_MS`.

Direct database API call sites: **0**. Recognized external service call sites: **1**. These are syntactic counts, not runtime totals.

Branches and failures:

- L74: `!cfg` → `throw new AiServiceError("The AI service isn't configured.", null);`
- L74: throws `new AiServiceError("The AI service isn't configured.", null)`
- L86: throws `new AiServiceError(timedOut ? "The AI service didn't respond in time." : "The AI service couldn't be reached.", null)`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L73: `config()`
- L76: `fetch(`${cfg.url}${path}`, { method, headers: { Authorization: `Bearer ${cfg.key}`, ...(body === undefined \|\| body instanceof FormData ? {} : { "Content-Type": "application/json" }) }, body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body), signal: AbortSignal.timeout(timeoutMs), cache: "no-store", redirect: "error", })`
- L79: `JSON.stringify(body)`
- L80: `AbortSignal.timeout(timeoutMs)`

Returns:

- L76: `await fetch(`${cfg.url}${path}`, { method, headers: { Authorization: `Bearer ${cfg.key}`, ...(body === undefined \|\| body instanceof FormData ? {} : { "Content-Type": "application/json" }) }, body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body), signal: AbortSignal.timeout(timeoutMs), cache: "no-store", redirect: "error", })`

### requestIngest

Source lines 91–99. Async function.

Inputs: `payload: AiIngestPayload`.

Source comment: POST /ingest — hand the microservice one document to (re)ingest. Existing IDs cannot safely be resubmitted under the current service contract.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L93: `res.status !== 202` → `throw new AiServiceError(`AI queue admission was not confirmed (HTTP ${res.status}).`, res.status);`
- L93: throws `new AiServiceError(`AI queue admission was not confirmed (HTTP ${res.status}).`, res.status)`
- L95: `body?.status !== "queued" || body.document_id !== payload.document_id` → `{ throw new AiServiceError("AI queue admission response was invalid; reconciliation required.", null); }`
- L96: throws `new AiServiceError("AI queue admission response was invalid; reconciliation required.", null)`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L92: `send("POST", "/ingest", payload)`
- L94: `res.json().catch(() => null)`
- L94: `res.json()`

Returns:

- L98: `{ done: null }`

### anonymous@94:39

Source lines 94–94; nested in `requestIngest`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L94: `null`

### requestDelete

Source lines 102–105. Async function.

Inputs: `documentId: string`.

Source comment: DELETE /documents/{id} — remove every chunk of a document. 404 = already gone, which is what we wanted.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L104: `res.status !== 204 && res.status !== 404` → `throw new AiServiceError(`The AI service couldn't remove the document (HTTP ${res.status}).`, res.status);`
- L104: throws `new AiServiceError(`The AI service couldn't remove the document (HTTP ${res.status}).`, res.status)`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L103: `send("DELETE", `/documents/${encodeURIComponent(documentId)}`)`
- L103: `encodeURIComponent(documentId)`

### requestDocumentStatus

Source lines 113–122. Async function.

Inputs: `id: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L115: `!res.ok` → `throw new AiServiceError(`AI status unavailable (HTTP ${res.status}).`, res.status);`
- L115: throws `new AiServiceError(`AI status unavailable (HTTP ${res.status}).`, res.status)`
- L117: `b?.document_id !== id || !["queued", "processing", "done", "failed"].includes(b.status) || (b.status === "done" && (!Number.isSafeInteger(b.chunk_count) || b.chunk_count <= 0))` → `{ throw new AiServiceError("Invalid AI status response.", null); }`
- L119: throws `new AiServiceError("Invalid AI status response.", null)`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L114: `send("GET", `/documents/${encodeURIComponent(id)}/status`)`
- L114: `encodeURIComponent(id)`
- L116: `res.json().catch(() => null)`
- L116: `res.json()`
- L117: `["queued", "processing", "done", "failed"].includes(b.status)`
- L118: `Number.isSafeInteger(b.chunk_count)`

Returns:

- L121: `b`

### anonymous@116:36

Source lines 116–116; nested in `requestDocumentStatus`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L116: `null`

### nonempty

Source lines 128–128. Synchronous function; may return a Promise.

Inputs: `v: unknown`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L128: `v.trim()`

Returns:

- L128: `typeof v === "string" && v.trim().length > 0`

### safeSourceUrl

Source lines 129–132. Synchronous function; may return a Promise.

Inputs: `value: unknown`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L130: `typeof value !== "string"` → `return;`
- L131: `["https:", "http:"].includes(u.protocol) && !u.username && !u.password` → `return u.href;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L131: `["https:", "http:"].includes(u.protocol)`

Returns:

- L130: `(void)`
- L131: `u.href`

### requestExplanation

Source lines 133–161. Async function.

Inputs: `question: string`, `offeringId: string`, `week: number`, `grounded: boolean`, `context?: { sessionId: string; attachmentIds: string[]; studentContext?: Record<string, unknown>; history?: import("../student/stewart/chat").StewartTurn[] }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L134: `!nonempty(question) || question.length > 4000 || !offeringId || !Number.isSafeInteger(week) || week < 1` → `throw new AiServiceError("Invalid explanation context.", 422);`
- L134: throws `new AiServiceError("Invalid explanation context.", 422)`
- L135: `context?.history?.length` → `{ const { contextualQuestion } = await import("../student/stewart/chat"); question = contextualQuestion(question, context.history); }`
- L141: `!res.ok` → `throw new AiServiceError(`Explanation unavailable (HTTP ${res.status}).`, res.status);`
- L141: throws `new AiServiceError(`Explanation unavailable (HTTP ${res.status}).`, res.status)`
- L144: `!b || (grounded ? fields.some((f) => !nonempty(b[f])) : !nonempty(b.answer)) || !Array.isArray(b.sources)` → `throw new AiServiceError("Invalid explanation response.", null);`
- L144: throws `new AiServiceError("Invalid explanation response.", null)`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L134: `nonempty(question)`
- L134: `Number.isSafeInteger(week)`
- L136: `import("../student/stewart/chat")`
- L137: `contextualQuestion(question, context.history)`
- L139: `form.set("question", question)`
- L140: `send("POST", grounded ? "/explain-with-grounding" : "/explain", grounded ? form : { question, course_offering_id: offeringId, week, ...(context ? { session_id: context.sessionId, ...(context.studentContext ? { student_context: context.studentContext } : {}), ...(context.attachmentIds.length ? { attachment_ids: context.attachmentIds } : {}) } : {}) }, 150_000)`
- L142: `res.json().catch(() => null)`
- L142: `res.json()`
- L144: `fields.some((f) => !nonempty(b[f]))`
- L144: `nonempty(b.answer)`
- L144: `Array.isArray(b.sources)`
- L145: `b.sources.flatMap((s: Record<string, unknown>) => { if (!s \|\| !nonempty(s.title)) return []; if (grounded) { const url = safeSourceUrl(s.url); return url ? [{ title: s.title, url }] : []; } const common = { title: s.title, document_id: nonempty(s.document_id) ? s.document_id : null, material_type: typeof s.material_type === "string" ? s.material_type : undefined, chunk_preview: typeof s.chunk_prev`
- L154: `fields.filter((field) => { if (field !== "example" && field !== "worked_problem") return true; const key = (b[field] as string).replace(/\s+/g, " ").trim(); if (exampleTexts.has(key)) return false; exampleTexts.add(key); return true; })`
- L160: `sections.map((f) => `## ${f.replaceAll("_", " ").replace(/^./, (letter) => letter.toUpperCase())}\n\n${b[f]}`).join("\n\n")`
- L160: `sections.map((f) => `## ${f.replaceAll("_", " ").replace(/^./, (letter) => letter.toUpperCase())}\n\n${b[f]}`)`
- L160: `Array.isArray(b.retrieval_info)`
- L160: `Object.fromEntries(Object.entries(b.retrieval_info).filter(([, v]) => typeof v === "number" && Number.isFinite(v)))`
- L160: `Object.entries(b.retrieval_info).filter(([, v]) => typeof v === "number" && Number.isFinite(v))`
- L160: `Object.entries(b.retrieval_info)`

Returns:

- L160: `{ text: grounded ? sections.map((f) => `## ${f.replaceAll("_", " ").replace(/^./, (letter) => letter.toUpperCase())}\n\n${b[f]}`).join("\n\n") : b.answer, sources, ...(b.retrieval_info && typeof b.retrieval_info === "object" && !Array.isArray(b.retrieval_info) ? { retrieval_info: Object.fromEntries(Object.entries(b.retrieval_info).filter(([, v]) => typeof v === "number" && Number.isFinite(v))) as Record<string, number> } : {}) }`

### anonymous@142:36

Source lines 142–142; nested in `requestExplanation`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L142: `null`

### anonymous@144:37

Source lines 144–144; nested in `requestExplanation`. Synchronous function; may return a Promise.

Inputs: `f`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L144: `nonempty(b[f])`

Returns:

- L144: `!nonempty(b[f])`

### anonymous@145:58

Source lines 145–152; nested in `requestExplanation`. Synchronous function; may return a Promise.

Inputs: `s: Record<string, unknown>`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L146: `!s || !nonempty(s.title)` → `return [];`
- L147: `grounded` → `{ const url = safeSourceUrl(s.url); return url ? [{ title: s.title, url }] : []; }`
- L149: `s.source_type === "attachment" && nonempty(s.attachment_id) && nonempty(s.filename)` → `return [{ ...common, source_type: "attachment" as const, attachment_id: s.attachment_id, filename: s.filename }];`
- L150: `s.source_type === "ai_generated"` → `return [{ ...common, source_type: "ai_generated" as const }];`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L146: `nonempty(s.title)`
- L147: `safeSourceUrl(s.url)`
- L148: `nonempty(s.document_id)`
- L149: `nonempty(s.attachment_id)`
- L149: `nonempty(s.filename)`
- L151: `nonempty(s.document_id)`

Returns:

- L146: `[]`
- L147: `url ? [{ title: s.title, url }] : []`
- L149: `[{ ...common, source_type: "attachment" as const, attachment_id: s.attachment_id, filename: s.filename }]`
- L150: `[{ ...common, source_type: "ai_generated" as const }]`
- L151: `nonempty(s.document_id) ? [{ ...common, ...(s.source_type === "course_material" ? { source_type: "course_material" as const } : {}) }] : []`

### anonymous@154:45

Source lines 154–159; nested in `requestExplanation`. Synchronous function; may return a Promise.

Inputs: `field`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L155: `field !== "example" && field !== "worked_problem"` → `return true;`
- L157: `exampleTexts.has(key)` → `return false;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L156: `(b[field] as string).replace(/\s+/g, " ").trim()`
- L156: `(b[field] as string).replace(/\s+/g, " ")`
- L157: `exampleTexts.has(key)`
- L158: `exampleTexts.add(key)`

Returns:

- L155: `true`
- L157: `false`
- L158: `true`

### anonymous@160:42

Source lines 160–160; nested in `requestExplanation`. Synchronous function; may return a Promise.

Inputs: `f`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L160: `f.replaceAll("_", " ").replace(/^./, (letter) => letter.toUpperCase())`
- L160: `f.replaceAll("_", " ")`

Returns:

- L160: ``## ${f.replaceAll("_", " ").replace(/^./, (letter) => letter.toUpperCase())}\n\n${b[f]}``

### anonymous@160:92

Source lines 160–160; nested in `anonymous@160:42`. Synchronous function; may return a Promise.

Inputs: `letter`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L160: `letter.toUpperCase()`

Returns:

- L160: `letter.toUpperCase()`

### anonymous@160:350

Source lines 160–160; nested in `requestExplanation`. Synchronous function; may return a Promise.

Inputs: `[, v]`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L160: `Number.isFinite(v)`

Returns:

- L160: `typeof v === "number" && Number.isFinite(v)`

### requestHealth

Source lines 162–171. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **1**. These are syntactic counts, not runtime totals.

Branches and failures:

- L164: `!cfg` → `throw new AiServiceError("AI service configuration missing.", null);`
- L164: throws `new AiServiceError("AI service configuration missing.", null)`
- L168: `!res.ok || !body || typeof body !== "object" || Array.isArray(body)` → `throw new Error();`
- L168: throws `new Error()`
- L170: throws `new AiServiceError("AI health unavailable.", null)`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L163: `config()`
- L166: `fetch(`${cfg.url}/health`, { signal: AbortSignal.timeout(TIMEOUT_MS), cache: "no-store", redirect: "error" })`
- L166: `AbortSignal.timeout(TIMEOUT_MS)`
- L167: `res.json()`
- L168: `Array.isArray(body)`

Returns:

- L169: `body`

### attachmentMetadata

Source lines 178–188. Synchronous function; may return a Promise.

Inputs: `value: unknown`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L180: `!b || typeof b.attachment_id !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(b.attachment_id) || !nonempty(b.filename) || !nonempty(b.mime_type) || !Number.isSafeInteger(b.size_bytes) || b.size_bytes <= 0 || b.size_bytes > 4 * 1024 * 1024 || typeof b.created_at !== "string" || typeof b.expires_at !== "string" || !Number.isFinite(Date.parse(b.created_at)) || !Number.isFinite(Date.parse(b.expires_at)) || Date.parse(b.expires_at) <= Date.now() || Date.parse(b` → `{ throw new AiServiceError("Invalid attachment response.", null); }`
- L185: throws `new AiServiceError("Invalid attachment response.", null)`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L180: `/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(b.attachment_id)`
- L181: `nonempty(b.filename)`
- L181: `nonempty(b.mime_type)`
- L181: `Number.isSafeInteger(b.size_bytes)`
- L183: `Number.isFinite(Date.parse(b.created_at))`
- L183: `Date.parse(b.created_at)`
- L183: `Number.isFinite(Date.parse(b.expires_at))`
- L183: `Date.parse(b.expires_at)`
- L184: `Date.parse(b.expires_at)`
- L184: `Date.now()`
- L184: `Date.parse(b.expires_at)`
- L184: `Date.parse(b.created_at)`

Returns:

- L187: `{ attachment_id: b.attachment_id, filename: b.filename, mime_type: b.mime_type, size_bytes: b.size_bytes, created_at: b.created_at, expires_at: b.expires_at }`

### requestAttachmentUpload

Source lines 189–194. Async function.

Inputs: `file: File`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L192: `res.status !== 200` → `throw new AiServiceError("Attachment upload failed.", res.status);`
- L192: throws `new AiServiceError("Attachment upload failed.", res.status)`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L190: `form.set("file", file)`
- L191: `send("POST", "/attachments", form, 30_000)`
- L193: `attachmentMetadata(await res.json().catch(() => null))`
- L193: `res.json().catch(() => null)`
- L193: `res.json()`

Returns:

- L193: `attachmentMetadata(await res.json().catch(() => null))`

### anonymous@193:52

Source lines 193–193; nested in `requestAttachmentUpload`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L193: `null`

### requestAttachmentMetadata

Source lines 195–201. Async function.

Inputs: `id: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L197: `!res.ok` → `throw new AiServiceError("Attachment unavailable.", res.status);`
- L197: throws `new AiServiceError("Attachment unavailable.", res.status)`
- L199: `metadata.attachment_id !== id` → `throw new AiServiceError("Invalid attachment response.", null);`
- L199: throws `new AiServiceError("Invalid attachment response.", null)`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L196: `send("GET", `/attachments/${encodeURIComponent(id)}`)`
- L196: `encodeURIComponent(id)`
- L198: `attachmentMetadata(await res.json().catch(() => null))`
- L198: `res.json().catch(() => null)`
- L198: `res.json()`

Returns:

- L200: `metadata`

### anonymous@198:62

Source lines 198–198; nested in `requestAttachmentMetadata`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L198: `null`

### requestAttachmentDelete

Source lines 202–205. Async function.

Inputs: `id: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L204: `res.status !== 204 && res.status !== 404` → `throw new AiServiceError("Attachment cleanup failed.", res.status);`
- L204: throws `new AiServiceError("Attachment cleanup failed.", res.status)`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L203: `send("DELETE", `/attachments/${encodeURIComponent(id)}`)`
- L203: `encodeURIComponent(id)`

### isLearningAiConfigured

Source lines 208–212. Synchronous function; may return a Promise.

Inputs: none.

Source comment: * Stricter origin policy for the additive workflow; legacy configuration semantics stay unchanged.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L209: `!cfg` → `return false;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L209: `config()`
- L211: `["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)`

Returns:

- L209: `false`
- L211: `url.protocol === "https:" \|\| (url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname))`

### requestLearningAi

Source lines 214–217. Async function.

Inputs: `path: "/next-action" | "/generate-hint" | "/explain" | "/analyse-material" | "/generate-example-tasks" | "/generate-practice" | "/evaluate-practice" | "/generate-revision-questions"`, `body: unknown`, `timeoutMs: number`.

Source comment: * Shared transport for the flag-gated learning foundation; legacy callers retain their behavior.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L215: `!isLearningAiConfigured()` → `throw new AiServiceError("The learning AI service is not configured.", 503);`
- L215: throws `new AiServiceError("The learning AI service is not configured.", 503)`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L215: `isLearningAiConfigured()`
- L216: `send("POST", path, body, timeoutMs)`

Returns:

- L216: `send("POST", path, body, timeoutMs)`

## src/services/e-learning/ai-ingest/ingest-material.ts

[Open source](../../../../../src/services/e-learning/ai-ingest/ingest-material.ts) · 126 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/lib/service-error`, `@/services/e-learning/shared/course-materials/offering-access`, `./client`, `./policy`.

### loadMaterialForIngestion

Source lines 9–14. Async function.

Inputs: `materialId: string`.

Direct database API call sites: **1** (`elearningDb.courseMaterial.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L10: `elearningDb.courseMaterial.findUnique({ where: { id: materialId }, include: { courseOffering: { include: { curriculumCourse: { include: { course: true, curriculum: { include: { academicSession: true, semester: true } } } } } } }, })`

Returns:

- L10: `elearningDb.courseMaterial.findUnique({ where: { id: materialId }, include: { courseOffering: { include: { curriculumCourse: { include: { course: true, curriculum: { include: { academicSession: true, semester: true } } } } } } }, })`

### buildIngestPayload

Source lines 18–40. Synchronous function; may return a Promise.

Inputs: `m: MaterialForIngestion`, `fileUrl: string`.

Source comment: Exported for tests: exactly what the microservice receives. `metadata` is copied onto every chunk.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L25: `aiIngestCallbackUrl()`
- L34: `Array.from({ length: m.endWeek - m.startWeek + 1 }, (_, i) => m.startWeek + i)`

Returns:

- L20: `{ document_id: m.id, file_url: fileUrl, file_name: m.fileName, mime_type: m.mimeType, callback_url: aiIngestCallbackUrl(), metadata: { course_code: course.code, course_title: course.title, course_offering_id: m.courseOfferingId, academic_session: curriculum.academicSession.name, semester: curriculum.semester.name, start_week: m.startWeek, end_week: m.endWeek, weeks: Array.from({ length: m.endWeek - m.startWeek + 1 }, (_, i) => m.startWeek + i), material_type: m.type, title: m.title, document_id:`

### anonymous@34:66

Source lines 34–34; nested in `buildIngestPayload`. Synchronous function; may return a Promise.

Inputs: `_`, `i`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L34: `m.startWeek + i`

### sendMaterialForIngestion

Source lines 44–60. Async function.

Inputs: `materialId: string`.

Source comment: Compatibility entry point for backfill/manual actions: enqueue, never POST from a request.

Direct database API call sites: **1** (`elearningDb.$transaction`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L45: `elearningDb.$transaction(async (tx) => { const m = await tx.courseMaterial.findUnique({ where: { id: materialId } }); if (!m) return null; const eligible = eligibility(m); if (eligible === "ineligible") return null; if (eligible === "unsupported") { await tx.courseMaterial.update({ where: { id: m.id }, data: { aiIngestStatus: "UNSUPPORTED_FORMAT" } }); return "UNSUPPORTED_FORMAT" as const; } // Hi`

Returns:

- L45: `elearningDb.$transaction(async (tx) => { const m = await tx.courseMaterial.findUnique({ where: { id: materialId } }); if (!m) return null; const eligible = eligibility(m); if (eligible === "ineligible") return null; if (eligible === "unsupported") { await tx.courseMaterial.update({ where: { id: m.id }, data: { aiIngestStatus: "UNSUPPORTED_FORMAT" } }); return "UNSUPPORTED_FORMAT" as const; } // Historical submissions have unknown remote state. Never silently requeue them. if (m.aiIngestStatus !=`

### anonymous@45:35

Source lines 45–59; nested in `sendMaterialForIngestion`. Async function.

Inputs: `tx`.

Direct database API call sites: **4** (`tx.courseMaterial.findUnique`, `tx.courseMaterial.update`, `tx.aiIngestTask.upsert`, `tx.courseMaterial.update`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L47: `!m` → `return null;`
- L49: `eligible === "ineligible"` → `return null;`
- L50: `eligible === "unsupported"` → `{ await tx.courseMaterial.update({ where: { id: m.id }, data: { aiIngestStatus: "UNSUPPORTED_FORMAT" } }); return "UNSUPPORTED_FORMAT" as const; }`
- L55: `m.aiIngestStatus !== null` → `return m.aiIngestStatus;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L46: `tx.courseMaterial.findUnique({ where: { id: materialId } })`
- L48: `eligibility(m)`
- L51: `tx.courseMaterial.update({ where: { id: m.id }, data: { aiIngestStatus: "UNSUPPORTED_FORMAT" } })`
- L56: `tx.aiIngestTask.upsert({ where: { documentId: m.id }, create: { documentId: m.id, materialId: m.id }, update: {} })`
- L57: `tx.courseMaterial.update({ where: { id: m.id }, data: { aiIngestStatus: "PENDING", aiIngestUpdatedAt: new Date() } })`

Returns:

- L47: `null`
- L49: `null`
- L52: `"UNSUPPORTED_FORMAT" as const`
- L55: `m.aiIngestStatus`
- L58: `"PENDING" as const`

### parseIngestCallback

Source lines 69–77. Synchronous function; may return a Promise.

Inputs: `raw: unknown`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L70: `!raw || typeof raw !== "object"` → `return null;`
- L72: `typeof b.document_id !== "string" || !b.document_id.trim() || b.document_id.length > 100` → `return null;`
- L73: `b.status !== "ingested" && b.status !== "failed"` → `return null;`
- L74: `b.status === "ingested" && !(Number.isSafeInteger(b.chunk_count) && (b.chunk_count as number) > 0 && (b.chunk_count as number) <= 2147483647)` → `return null;`
- L75: `b.error != null && typeof b.error !== "string"` → `return null;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L72: `b.document_id.trim()`
- L74: `Number.isSafeInteger(b.chunk_count)`

Returns:

- L70: `null`
- L72: `null`
- L73: `null`
- L74: `null`
- L75: `null`
- L76: `{ document_id: b.document_id, status: b.status, chunk_count: b.chunk_count as number \| undefined, error: b.error as string \| undefined }`

### recordIngestCallback

Source lines 79–100. Async function.

Inputs: `cb: IngestCallback`.

Direct database API call sites: **1** (`elearningDb.$transaction`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L80: `elearningDb.$transaction(async (tx) => { const task = await tx.aiIngestTask.findUnique({ where: { documentId: cb.document_id } }); if (!task?.materialId \|\| task.operation !== "INGEST") return false; // First terminal callback wins. No new attempts are allowed for a remotely submitted ID. if (task.callbackAt) return true; if (!task.submittedAt) return false; const error = cb.status === "failed" ? s`

Returns:

- L80: `elearningDb.$transaction(async (tx) => { const task = await tx.aiIngestTask.findUnique({ where: { documentId: cb.document_id } }); if (!task?.materialId \|\| task.operation !== "INGEST") return false; // First terminal callback wins. No new attempts are allowed for a remotely submitted ID. if (task.callbackAt) return true; if (!task.submittedAt) return false; const error = cb.status === "failed" ? safeProcessingError(cb.error) : null; const claimed = await tx.aiIngestTask.updateMany({ where: { id:`

### anonymous@80:35

Source lines 80–99; nested in `recordIngestCallback`. Async function.

Inputs: `tx`.

Direct database API call sites: **3** (`tx.aiIngestTask.findUnique`, `tx.aiIngestTask.updateMany`, `tx.courseMaterial.updateMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L82: `!task?.materialId || task.operation !== "INGEST"` → `return false;`
- L84: `task.callbackAt` → `return true;`
- L85: `!task.submittedAt` → `return false;`
- L91: `!claimed.count` → `return true;`
- L97: `cb.status === "ingested" && process.env.AI_V2_ENABLED === "true" && process.env.AI_INGEST_PIPELINE_ENABLED === "true"` → `await (await import("../learning-ai/plans")).queueIngestedLearningPlan(tx, task.materialId);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L81: `tx.aiIngestTask.findUnique({ where: { documentId: cb.document_id } })`
- L86: `safeProcessingError(cb.error)`
- L87: `tx.aiIngestTask.updateMany({ where: { id: task.id, operation: "INGEST", callbackAt: null }, data: { state: cb.status === "ingested" ? "DONE" : "ATTENTION", callbackAt: new Date(), lastError: error, claimToken: null, leaseUntil: null }, })`
- L92: `tx.courseMaterial.updateMany({ where: { id: task.materialId }, data: { aiIngestStatus: cb.status === "ingested" ? "INGESTED" : "FAILED", aiChunkCount: cb.status === "ingested" ? cb.chunk_count : null, aiIngestError: error, aiIngestUpdatedAt: new Date(), } })`
- L97: `(await import("../learning-ai/plans")).queueIngestedLearningPlan(tx, task.materialId)`
- L97: `import("../learning-ai/plans")`

Returns:

- L82: `false`
- L84: `true`
- L85: `false`
- L91: `true`
- L98: `true`

### retryMaterialIngestion

Source lines 102–108. Async function.

Inputs: `facultyUserId: string`, `materialId: string`.

Direct database API call sites: **1** (`elearningDb.courseMaterial.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L104: `!m` → `throw notFound("That material doesn't exist.");`
- L104: throws `notFound("That material doesn't exist.")`
- L106: `m.aiIngestStatus !== null` → `throw new ServiceError(409, "This task requires administrator review before reprocessing.");`
- L106: throws `new ServiceError(409, "This task requires administrator review before reprocessing.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L103: `elearningDb.courseMaterial.findUnique({ where: { id: materialId } })`
- L104: `notFound("That material doesn't exist.")`
- L105: `requireLecturer(facultyUserId, m.courseOfferingId)`
- L107: `sendMaterialForIngestion(m.id)`

Returns:

- L107: `sendMaterialForIngestion(m.id)`

### removeMaterialFromAi

Source lines 112–125. Async function.

Inputs: `material: { id: string; aiIngestStatus: string | null }`.

Source comment: Persist cleanup BEFORE the original record can disappear. An active POST's lease is
retained so cleanup waits until the bounded local HTTP request has ended.

Direct database API call sites: **1** (`elearningDb.$transaction`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L113: `elearningDb.$transaction(async (tx) => { // Serialize against the worker's final pre-POST update before inspecting remote state. await tx.$queryRaw`SELECT "id" FROM "AiIngestTask" WHERE "documentId" = ${material.id} FOR UPDATE`; const old = await tx.aiIngestTask.findUnique({ where: { documentId: material.id } }); if (!old && (material.aiIngestStatus === null \|\| material.aiIngestStatus === "UNSUPPO`

### anonymous@113:34

Source lines 113–124; nested in `removeMaterialFromAi`. Async function.

Inputs: `tx`.

Direct database API call sites: **3** (`tx.$queryRaw`, `tx.aiIngestTask.findUnique`, `tx.aiIngestTask.upsert`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L117: `!old && (material.aiIngestStatus === null || material.aiIngestStatus === "UNSUPPORTED_FORMAT")` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L115: `tx.$queryRaw`SELECT "id" FROM "AiIngestTask" WHERE "documentId" = ${material.id} FOR UPDATE``
- L116: `tx.aiIngestTask.findUnique({ where: { documentId: material.id } })`
- L118: `tx.aiIngestTask.upsert({ where: { documentId: material.id }, create: { documentId: material.id, materialId: material.id, operation: "DELETE", cleanupUncertain: true }, update: { operation: "DELETE", state: "READY", attempts: 0, claimToken: null, cleanupUncertain: old?.cleanupUncertain \|\| Boolean(old?.submittedAt && !old?.callbackAt), nextAttemptAt: old?.leaseUntil && old.leaseUntil > new Date() ? `
- L121: `Boolean(old?.submittedAt && !old?.callbackAt)`

Returns:

- L117: `(void)`

## src/services/e-learning/ai-ingest/policy.ts

[Open source](../../../../../src/services/e-learning/ai-ingest/policy.ts) · 28 lines · server or shared module

### eligibility

Source lines 7–10. Synchronous function; may return a Promise.

Inputs: `m: { type: string; mimeType: string; fileSize: number }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L8: `m.type !== "NOTES"` → `return "ineligible";`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L9: `MIME_TYPES.has(m.mimeType)`

Returns:

- L8: `"ineligible"`
- L9: `MIME_TYPES.has(m.mimeType) && m.fileSize > 0 && m.fileSize <= 20 * 1024 * 1024 ? "eligible" : "unsupported"`

### positiveSetting

Source lines 11–14. Synchronous function; may return a Promise.

Inputs: `name: string`, `fallback: number`, `max: number`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L12: `Number(process.env[name])`
- L13: `Number.isSafeInteger(n)`
- L13: `Math.min(n, max)`

Returns:

- L13: `Number.isSafeInteger(n) && n > 0 ? Math.min(n, max) : fallback`

### retryDelay

Source lines 15–19. Synchronous function; may return a Promise.

Inputs: `attempt: number`, `random = Math.random()`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L15: `Math.random()`
- L16: `positiveSetting("AI_INGEST_RETRY_BASE_SECONDS", 60, 3600)`
- L17: `positiveSetting("AI_INGEST_RETRY_MAX_SECONDS", 3600, 86400)`
- L18: `Math.round(Math.min(cap, base * 2 ** Math.min(20, Math.max(0, attempt - 1))) * (0.5 + random * 0.5) * 1000)`
- L18: `Math.min(cap, base * 2 ** Math.min(20, Math.max(0, attempt - 1)))`
- L18: `Math.min(20, Math.max(0, attempt - 1))`
- L18: `Math.max(0, attempt - 1)`

Returns:

- L18: `Math.round(Math.min(cap, base * 2 ** Math.min(20, Math.max(0, attempt - 1))) * (0.5 + random * 0.5) * 1000)`

### safeProcessingError

Source lines 22–27. Synchronous function; may return a Promise.

Inputs: `message?: string | null`.

Source comment: Arbitrary upstream text can contain tokens, URLs, stack traces or document content.
Persist only a classification from known processing errors.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L23: `/scanned|ocr|no extractable|empty document/i.test(message ?? "")` → `return "No extractable text. Scanned documents require OCR, which is unavailable.";`
- L24: `/corrupt|invalid file|unsupported/i.test(message ?? "")` → `return "The document is corrupt or unsupported.";`
- L25: `/quota|rate limit|provider/i.test(message ?? "")` → `return "AI provider processing failed. Administrator review required.";`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L23: `/scanned\|ocr\|no extractable\|empty document/i.test(message ?? "")`
- L24: `/corrupt\|invalid file\|unsupported/i.test(message ?? "")`
- L25: `/quota\|rate limit\|provider/i.test(message ?? "")`

Returns:

- L23: `"No extractable text. Scanned documents require OCR, which is unavailable."`
- L24: `"The document is corrupt or unsupported."`
- L25: `"AI provider processing failed. Administrator review required."`
- L26: `"AI processing failed. Administrator review required."`

## src/services/e-learning/ai-ingest/worker.ts

[Open source](../../../../../src/services/e-learning/ai-ingest/worker.ts) · 153 lines · server or shared module

Dependencies: `node:crypto`, `@/lib/database/elearning`, `@/lib/storage/supabase-storage`, `./client`, `./ingest-material`, `./policy`.

### runAiIngestSweep

Source lines 11–98. Async function.

Inputs: `limit = 10`.

Direct database API call sites: **7** (`elearningDb.aiIngestTask.updateMany`, `elearningDb.aiIngestTask.updateMany`, `elearningDb.aiIngestTask.findMany`, `elearningDb.aiIngestTask.updateMany`, `elearningDb.$transaction`, `elearningDb.aiIngestTask.updateMany`, `elearningDb.$transaction`). Recognized external service call sites: **3**. These are syntactic counts, not runtime totals.

Branches and failures:

- L12: `process.env.AI_INGEST_ENABLED !== "true"` → `return { processed: 0, disabled: true };`
- L30: `Date.now() > deadline` → `break;`
- L36: `!claim.count` → `continue;`
- L40: `!isAiIngestConfigured()` → `throw new AiServiceError("AI service configuration missing.", 401);`
- L40: throws `new AiServiceError("AI service configuration missing.", 401)`
- L41: `task.operation === "DELETE"` → `{ await requestDelete(task.documentId); }`
- L45: `!material || eligibility(material) !== "eligible"` → `throw new AiServiceError("Material is unavailable or ineligible.", 422);`
- L45: throws `new AiServiceError("Material is unavailable or ineligible.", 422)`
- L47: `!callbackUrl || new URL(callbackUrl).protocol !== "https:"` → `throw new AiServiceError("Public HTTPS callback URL required.", 422);`
- L47: throws `new AiServiceError("Public HTTPS callback URL required.", 422)`
- L50: `Object.values(payload.metadata).some((v) => v == null || v === "")` → `throw new AiServiceError("Required academic metadata missing.", 422);`
- L50: throws `new AiServiceError("Required academic metadata missing.", 422)`
- L61: `!active.count` → `continue;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L14: `Date.now()`
- L15: `reconcileAiIngestion(limit, deadline)`
- L16: `elearningDb.aiIngestTask.updateMany({ where: { operation: "INGEST", state: "CLAIMED", leaseUntil: { lt: now } }, data: { state: "ATTENTION", lastError: "Submission or callback outcome uncertain. Remote reconciliation required.", claimToken: null, leaseUntil: null }, })`
- L20: `elearningDb.aiIngestTask.updateMany({ where: { operation: "DELETE", state: "CLAIMED", leaseUntil: { lt: now } }, data: { state: "RETRY", claimToken: null, leaseUntil: null }, })`
- L24: `elearningDb.aiIngestTask.findMany({ where: { state: { in: ["READY", "RETRY"] }, nextAttemptAt: { lte: now } }, orderBy: { nextAttemptAt: "asc" }, take: Math.min(20, Math.max(1, limit)), })`
- L26: `Math.min(20, Math.max(1, limit))`
- L26: `Math.max(1, limit)`
- L30: `Date.now()`
- L31: `randomUUID()`
- L32: `elearningDb.aiIngestTask.updateMany({ where: { id: task.id, operation: task.operation, state: task.state, updatedAt: task.updatedAt }, data: { state: "CLAIMED", claimToken: token, leaseUntil: new Date(Date.now() + LEASE_MS), attempts: { increment: 1 }, lastAttemptAt: new Date() }, })`
- L34: `Date.now()`
- L40: `isAiIngestConfigured()`
- L42: `requestDelete(task.documentId)`
- L44: `loadMaterialForIngestion(task.documentId)`
- L45: `eligibility(material)`
- L46: `aiIngestCallbackUrl()`
- L48: `createSignedDownloadUrl(material.storageBucket, material.storagePath, null, 3600)`
- L49: `buildIngestPayload(material, url)`
- L50: `Object.values(payload.metadata).some((v) => v == null \|\| v === "")`
- L50: `Object.values(payload.metadata)`
- L52: `elearningDb.$transaction(async (tx) => { const result = await tx.aiIngestTask.updateMany({ where: { id: task.id, claimToken: token, operation: "INGEST" }, data: { submittedAt: new Date() }, }); if (result.count) await tx.courseMaterial.updateMany({ where: { id: material.id }, data: { aiIngestStatus: "PENDING", aiIngestError: null, aiIngestUpdatedAt: new Date(), } }); return result; })`
- L63: `requestIngest(payload)`
- L65: `elearningDb.aiIngestTask.updateMany({ where: { id: task.id, claimToken: token, operation: task.operation, callbackAt: task.operation === "INGEST" ? null : undefined }, data: { state: task.operation === "DELETE" ? (task.cleanupUncertain ? "ATTENTION" : "DONE") : "ACCEPTED", claimToken: null, leaseUntil: null, ...(task.operation === "INGEST" ? { nextAttemptAt: new Date(Date.now() + 10_000) } : {}), `
- L67: `Date.now()`
- L70: `console.info("[ai-ingest] accepted", { documentId: task.documentId, operation: task.operation })`
- L77: `positiveSetting("AI_INGEST_MAX_ATTEMPTS", 5, 20)`
- L78: `[401, 403, 422].includes(status)`
- L82: `elearningDb.$transaction(async (tx) => { const changed = await tx.aiIngestTask.updateMany({ where: { id: task.id, claimToken: token, operation: task.operation }, data: { state: retry ? "RETRY" : "ATTENTION", claimToken: null, leaseUntil: null, lastError: error, nextAttemptAt: new Date(Date.now() + retryDelay(attempts)), // Explicit pre-admission rejections can be retried manually after correction.`
- L94: `console.warn("[ai-ingest] task failed", { documentId: task.documentId, retry, status })`

Returns:

- L12: `{ processed: 0, disabled: true }`
- L97: `{ processed, reconciled }`

### anonymous@50:50

Source lines 50–50; nested in `runAiIngestSweep`. Synchronous function; may return a Promise.

Inputs: `v`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L50: `v == null \|\| v === ""`

### anonymous@52:55

Source lines 52–60; nested in `runAiIngestSweep`. Async function.

Inputs: `tx`.

Direct database API call sites: **2** (`tx.aiIngestTask.updateMany`, `tx.courseMaterial.updateMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L56: `result.count` → `await tx.courseMaterial.updateMany({ where: { id: material.id }, data: { aiIngestStatus: "PENDING", aiIngestError: null, aiIngestUpdatedAt: new Date(), } });`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L53: `tx.aiIngestTask.updateMany({ where: { id: task.id, claimToken: token, operation: "INGEST" }, data: { submittedAt: new Date() }, })`
- L56: `tx.courseMaterial.updateMany({ where: { id: material.id }, data: { aiIngestStatus: "PENDING", aiIngestError: null, aiIngestUpdatedAt: new Date(), } })`

Returns:

- L59: `result`

### anonymous@82:38

Source lines 82–93; nested in `runAiIngestSweep`. Async function.

Inputs: `tx`.

Direct database API call sites: **2** (`tx.aiIngestTask.updateMany`, `tx.courseMaterial.updateMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L90: `changed.count && task.materialId && task.operation === "INGEST"` → `await tx.courseMaterial.updateMany({ where: { id: task.materialId }, data: { aiIngestStatus: retry ? "RETRY_PENDING" : "FAILED", aiIngestError: error, aiIngestUpdatedAt: new Date() }, });`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L83: `tx.aiIngestTask.updateMany({ where: { id: task.id, claimToken: token, operation: task.operation }, data: { state: retry ? "RETRY" : "ATTENTION", claimToken: null, leaseUntil: null, lastError: error, nextAttemptAt: new Date(Date.now() + retryDelay(attempts)), // Explicit pre-admission rejections can be retried manually after correction. ...(posting && status !== null && [401, 403, 422].includes(sta`
- L85: `Date.now()`
- L85: `retryDelay(attempts)`
- L87: `[401, 403, 422].includes(status)`
- L90: `tx.courseMaterial.updateMany({ where: { id: task.materialId }, data: { aiIngestStatus: retry ? "RETRY_PENDING" : "FAILED", aiIngestError: error, aiIngestUpdatedAt: new Date() }, })`

### retryReviewedTask

Source lines 101–107. Async function.

Inputs: `id: string`.

Source comment: DAPU action only. Existing remote identities cannot be reset under the v1 API.

Direct database API call sites: **1** (`elearningDb.aiIngestTask.updateMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L106: `!changed.count` → `throw new Error("This task needs remote reconciliation; safe re-ingestion is not supported by the AI API.");`
- L106: throws `new Error("This task needs remote reconciliation; safe re-ingestion is not supported by the AI API.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L102: `elearningDb.aiIngestTask.updateMany({ where: { id, state: "ATTENTION", OR: [{ operation: "DELETE" }, { operation: "INGEST", submittedAt: null, callbackAt: null }] }, data: { state: "READY", attempts: 0, nextAttemptAt: new Date(), lastError: null }, })`

### reconcileAiIngestion

Source lines 110–152. Async function.

Inputs: `limit = 10`, `deadline = Date.now() + 240_000`.

Source comment: Reuse durable task scheduling fields; a poll never re-submits an ingestion job.

Direct database API call sites: **4** (`elearningDb.aiIngestTask.findMany`, `elearningDb.aiIngestTask.updateMany`, `elearningDb.$transaction`, `elearningDb.aiIngestTask.updateMany`). Recognized external service call sites: **1**. These are syntactic counts, not runtime totals.

Branches and failures:

- L119: `Date.now() > deadline` → `break;`
- L123: `!claim.count` → `continue;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L110: `Date.now()`
- L112: `elearningDb.aiIngestTask.findMany({ where: { operation: "INGEST", materialId: { not: null }, submittedAt: { not: null }, callbackAt: null, state: { in: ["ACCEPTED", "ATTENTION"] }, nextAttemptAt: { lte: now }, OR: [{ leaseUntil: null }, { leaseUntil: { lt: now } }], }, orderBy: { nextAttemptAt: "asc" }, take: Math.min(20, Math.max(1, limit)) })`
- L116: `Math.min(20, Math.max(1, limit))`
- L116: `Math.max(1, limit)`
- L119: `Date.now()`
- L120: `randomUUID()`
- L121: `elearningDb.aiIngestTask.updateMany({ where: { id: task.id, updatedAt: task.updatedAt, operation: "INGEST", callbackAt: null }, data: { claimToken: token, leaseUntil: new Date(Date.now() + LEASE_MS), lastAttemptAt: new Date() } })`
- L122: `Date.now()`
- L126: `requestDocumentStatus(task.documentId)`
- L128: `elearningDb.$transaction(async (tx) => { const changed = await tx.aiIngestTask.updateMany({ where: { id: task.id, claimToken: token, operation: "INGEST", callbackAt: null }, data: { state: terminal ? "DONE" : "ACCEPTED", claimToken: null, leaseUntil: null, lastError: remote.status === "failed" ? "AI processing failed. Administrator review required." : null, nextAttemptAt: new Date(Date.now() + (Da`
- L143: `Date.now()`
- L144: `elearningDb.aiIngestTask.updateMany({ where: { id: task.id, claimToken: token, operation: "INGEST", callbackAt: null }, data: { claimToken: null, leaseUntil: null, state: "ATTENTION", lastError: missing ? "Remote status record missing; reconciliation anomaly." : "Status check unavailable; retry scheduled.", nextAttemptAt: new Date(Date.now() + (missing && recent ? 5_000 : 300_000)), } })`
- L147: `Date.now()`

Returns:

- L151: `processed`

### anonymous@128:38

Source lines 128–140; nested in `reconcileAiIngestion`. Async function.

Inputs: `tx`.

Direct database API call sites: **2** (`tx.aiIngestTask.updateMany`, `tx.courseMaterial.updateMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L134: `changed.count` → `await tx.courseMaterial.updateMany({ where: { id: task.materialId! }, data: { aiIngestStatus: remote.status === "done" ? "INGESTED" : remote.status === "failed" ? "FAILED" : "PENDING", aiChunkCount: remote.status === "done" ? remote.chunk_count : null, aiIngestError: remote.status === "failed" ? "AI processing failed. Administrator review required." : null, aiIngestUpdatedAt: new Date(), } });`
- L139: `changed.count && remote.status === "done" && process.env.AI_V2_ENABLED === "true" && process.env.AI_INGEST_PIPELINE_ENABLED === "true"` → `await (await import("../learning-ai/plans")).queueIngestedLearningPlan(tx, task.materialId!);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L129: `tx.aiIngestTask.updateMany({ where: { id: task.id, claimToken: token, operation: "INGEST", callbackAt: null }, data: { state: terminal ? "DONE" : "ACCEPTED", claimToken: null, leaseUntil: null, lastError: remote.status === "failed" ? "AI processing failed. Administrator review required." : null, nextAttemptAt: new Date(Date.now() + (Date.now() - +task.submittedAt! < 300_000 ? 10_000 : 300_000)), }`
- L132: `Date.now()`
- L132: `Date.now()`
- L134: `tx.courseMaterial.updateMany({ where: { id: task.materialId! }, data: { aiIngestStatus: remote.status === "done" ? "INGESTED" : remote.status === "failed" ? "FAILED" : "PENDING", aiChunkCount: remote.status === "done" ? remote.chunk_count : null, aiIngestError: remote.status === "failed" ? "AI processing failed. Administrator review required." : null, aiIngestUpdatedAt: new Date(), } })`
- L139: `(await import("../learning-ai/plans")).queueIngestedLearningPlan(tx, task.materialId!)`
- L139: `import("../learning-ai/plans")`

