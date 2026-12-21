> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../../../README.md) and dated audit evidence for current paths and verification.

# E Learning service learning ai function reference

[Inspection guide](../README.md) · [Source inventory](../source-inventory.md)

Generated from TypeScript syntax. Entries include private helpers, components, event handlers, effects, and anonymous callbacks. Calls and guards are lexical source order, **not an execution trace**. Each function owns its immediate body; nested callbacks have separate entries. A database call site is not an SQL count. Imported helpers can add work. Full source links provide uncropped expressions.

## src/services/e-learning/learning-ai/capabilities.ts

[Open source](../../../../../src/services/e-learning/learning-ai/capabilities.ts) · 27 lines · server or shared module

### isObject

Source lines 2–2. Synchronous function; may return a Promise.

Inputs: `value: unknown`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L2: `Array.isArray(value)`

Returns:

- L2: `!!value && typeof value === "object" && !Array.isArray(value)`

### responseMetadata

Source lines 5–26. Synchronous function; may return a Promise.

Inputs: `body: JsonObject`.

Source comment: * Optional staged fields remain optional; absence is unknown, never a fabricated zero.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L8: `reported` → `{ const source = body.usage as JsonObject; if (typeof source.model === "string") usage.model = source.model.slice(0, 200); for (const key of ["input_tokens", "output_tokens", "embedding_tokens", "model_calls"] as const) { const value = source[key]; if (typeof value === "number" && Number.isSafeInteger(value) && value >= 0 && value <= 2_147_483_647) usage[key] = value; } }`
- L10: `typeof source.model === "string"` → `usage.model = source.model.slice(0, 200);`
- L13: `typeof value === "number" && Number.isSafeInteger(value) && value >= 0 && value <= 2_147_483_647` → `usage[key] = value;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L7: `isObject(body.usage)`
- L10: `source.model.slice(0, 200)`
- L13: `Number.isSafeInteger(value)`
- L22: `body.schema_version.slice(0, 100)`
- L23: `body.prompt_version.slice(0, 100)`
- L24: `body.model_version.slice(0, 100)`

Returns:

- L16: `{ status: body.status === "degraded" ? "degraded" : body.status === "ok" ? "ok" : undefined, cached: body.cached === true, usageReported: reported, usage, capabilities: { status: body.status === "ok" \|\| body.status === "degraded", usage: reported, requestId: typeof body.request_id === "string" }, schemaVersion: typeof body.schema_version === "string" ? body.schema_version.slice(0, 100) : undefined, promptVersion: typeof body.prompt_version === "string" ? body.prompt_version.slice(0, 100) : undef`

## src/services/e-learning/learning-ai/client.ts

[Open source](../../../../../src/services/e-learning/learning-ai/client.ts) · 125 lines · server or shared module

Dependencies: `node:crypto`, `../ai-ingest/client`, `./flags`, `./capabilities`.

### constructor

Source lines 14–14. Synchronous function; may return a Promise.

Inputs: `readonly code: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L14: `super(code)`

### canonical

Source lines 30–34. Synchronous function; may return a Promise.

Inputs: `value: unknown`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L31: `Array.isArray(value)` → `return `[${value.map(canonical).join(",")}]`;`
- L32: `isObject(value)` → `return `{${Object.keys(value).sort().map(key => `${JSON.stringify(key)}:${canonical(value[key])}`).join(",")}}`;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L31: `Array.isArray(value)`
- L31: `value.map(canonical).join(",")`
- L31: `value.map(canonical)`
- L32: `isObject(value)`
- L32: `Object.keys(value).sort().map(key => `${JSON.stringify(key)}:${canonical(value[key])}`).join(",")`
- L32: `Object.keys(value).sort().map(key => `${JSON.stringify(key)}:${canonical(value[key])}`)`
- L32: `Object.keys(value).sort()`
- L32: `Object.keys(value)`
- L33: `JSON.stringify(value)`

Returns:

- L31: ``[${value.map(canonical).join(",")}]``
- L32: ``{${Object.keys(value).sort().map(key => `${JSON.stringify(key)}:${canonical(value[key])}`).join(",")}}``
- L33: `JSON.stringify(value)`

### anonymous@32:65

Source lines 32–32; nested in `canonical`. Synchronous function; may return a Promise.

Inputs: `key`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L32: `JSON.stringify(key)`
- L32: `canonical(value[key])`

Returns:

- L32: ``${JSON.stringify(key)}:${canonical(value[key])}``

### boundedBody

Source lines 35–52. Async function.

Inputs: `response: Response`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L36: `!reader` → `throw new LearningAiError("INVALID_RESPONSE");`
- L36: throws `new LearningAiError("INVALID_RESPONSE")`
- L40: `done` → `break;`
- L42: `size > 1024 * 1024` → `{ await reader.cancel(); throw new LearningAiError("RESPONSE_TOO_LARGE"); }`
- L42: throws `new LearningAiError("RESPONSE_TOO_LARGE")`
- L46: `!isObject(body)` → `throw new LearningAiError("INVALID_RESPONSE");`
- L46: throws `new LearningAiError("INVALID_RESPONSE")`
- L49: `error instanceof LearningAiError` → `throw error;`
- L49: throws `error`
- L50: throws `new LearningAiError("INVALID_RESPONSE")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L36: `response.body?.getReader()`
- L40: `reader.read()`
- L42: `reader.cancel()`
- L43: `chunks.push(value)`
- L45: `JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(Buffer.concat(chunks)))`
- L45: `new TextDecoder("utf-8", { fatal: true }).decode(Buffer.concat(chunks))`
- L45: `Buffer.concat(chunks)`
- L46: `isObject(body)`
- L51: `reader.releaseLock()`

Returns:

- L47: `body`

### unsafeLegacyResponse

Source lines 53–63. Synchronous function; may return a Promise.

Inputs: `operation: Operation`, `body: JsonObject`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L54: `body.status === "degraded"` → `return true;`
- L55: `operation === "NEXT_ACTION"` → `return body.decision == null;`
- L56: `["GENERATE_PRACTICE", "EVALUATE_PRACTICE", "GENERATE_HINT"].includes(operation) && body.needs_review === true` → `return true;`
- L57: `operation === "GENERATE_HINT"` → `return body.level_given === -1 || body.hint_type === "NO_HINT";`
- L58: `operation === "GENERATE_PRACTICE"` → `return !Array.isArray(body.questions) || body.questions.length === 0;`
- L59: `operation === "GENERATE_EXAMPLE_TASKS"` → `return !Array.isArray(body.tasks) || body.tasks.length <= 1;`
- L60: `operation === "EXPLAIN"` → `return typeof body.answer !== "string" || /^(No course material has been ingested|The course material for Week)/.test(body.answer) || !Array.isArray(body.sources) || !body.sources.some(source => isObject(source) && source.source_type !== "attachment" && !source.attachment_id && source.source_type !== "ai_generated" && source.material_type !== "AI_GENERATED" && typeof source.document_id === "string`
- L61: `operation === "ANALYSE_MATERIAL" && isObject(body.lesson_plan)` → `return typeof body.lesson_plan.notes === "string" && /fallback/i.test(body.lesson_plan.notes);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L56: `["GENERATE_PRACTICE", "EVALUATE_PRACTICE", "GENERATE_HINT"].includes(operation)`
- L58: `Array.isArray(body.questions)`
- L59: `Array.isArray(body.tasks)`
- L60: `/^(No course material has been ingested\|The course material for Week)/.test(body.answer)`
- L60: `Array.isArray(body.sources)`
- L60: `body.sources.some(source => isObject(source) && source.source_type !== "attachment" && !source.attachment_id && source.source_type !== "ai_generated" && source.material_type !== "AI_GENERATED" && typeof source.document_id === "string" && source.document_id.length > 0)`
- L61: `isObject(body.lesson_plan)`
- L61: `/fallback/i.test(body.lesson_plan.notes)`

Returns:

- L54: `true`
- L55: `body.decision == null`
- L56: `true`
- L57: `body.level_given === -1 \|\| body.hint_type === "NO_HINT"`
- L58: `!Array.isArray(body.questions) \|\| body.questions.length === 0`
- L59: `!Array.isArray(body.tasks) \|\| body.tasks.length <= 1`
- L60: `typeof body.answer !== "string" \|\| /^(No course material has been ingested\|The course material for Week)/.test(body.answer) \|\| !Array.isArray(body.sources) \|\| !body.sources.some(source => isObject(source) && source.source_type !== "attachment" && !source.attachment_id && source.source_type !== "ai_generated" && source.material_type !== "AI_GENERATED" && typeof source.document_id === "string" && source.document_id.length > 0)`
- L61: `typeof body.lesson_plan.notes === "string" && /fallback/i.test(body.lesson_plan.notes)`
- L62: `false`

### anonymous@60:217

Source lines 60–60; nested in `unsafeLegacyResponse`. Synchronous function; may return a Promise.

Inputs: `source`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L60: `isObject(source)`

Returns:

- L60: `isObject(source) && source.source_type !== "attachment" && !source.attachment_id && source.source_type !== "ai_generated" && source.material_type !== "AI_GENERATED" && typeof source.document_id === "string" && source.document_id.length > 0`

### createLearningAiClient

Source lines 65–117. Synchronous function; may return a Promise.

Inputs: `deps: ClientDependencies`.

Source comment: * Internal server API. Callers must supply authorized scope and reuse the persisted logical action's requestId.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L66: `async function callAi(operation: Operation, payload: JsonObject, options: CallOptions = {}) { const flags = (deps.flags ?? learningAiFlags)(); if (!flags.AI_V2_ENABLED \|\| (operation === "NEXT_ACTION" && flags.orchestratorMode === "off") \|\| (operation === "GENERATE_HINT" && !flags.HINTS_ENABLED) \|\| (operation === "GENERATE_REVISION_QUESTIONS" && !flags.REVISION_PIPELINE_ENABLED)) throw new LearningAiError("FEATURE_DISABLED"); if (operation === "NEXT_ACTION" && (!Array.isArray(payload.allowed_acti`

### callAi

Source lines 66–116; nested in `createLearningAiClient`. Async function.

Inputs: `operation: Operation`, `payload: JsonObject`, `options: CallOptions = {}`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L68: `!flags.AI_V2_ENABLED || (operation === "NEXT_ACTION" && flags.orchestratorMode === "off") || (operation === "GENERATE_HINT" && !flags.HINTS_ENABLED) || (operation === "GENERATE_REVISION_QUESTIONS" && !flags.REVISION_PIPELINE_ENABLED)` → `throw new LearningAiError("FEATURE_DISABLED");`
- L70: throws `new LearningAiError("FEATURE_DISABLED")`
- L71: `operation === "NEXT_ACTION" && (!Array.isArray(payload.allowed_actions) || payload.allowed_actions.length === 0)` → `throw new LearningAiError("EMPTY_ALLOWED_ACTIONS");`
- L71: throws `new LearningAiError("EMPTY_ALLOWED_ACTIONS")`
- L73: `!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId)` → `throw new LearningAiError("INVALID_REQUEST_ID");`
- L73: throws `new LearningAiError("INVALID_REQUEST_ID")`
- L76: throws `new LearningAiError("INVALID_REQUEST")`
- L77: `!isObject(wire)` → `throw new LearningAiError("INVALID_REQUEST");`
- L77: throws `new LearningAiError("INVALID_REQUEST")`
- L78: `wire.request_id !== undefined && wire.request_id !== requestId` → `throw new LearningAiError("REQUEST_ID_CONFLICT");`
- L78: throws `new LearningAiError("REQUEST_ID_CONFLICT")`
- L83: `!claimed.claimed` → `{ const old = claimed.record; if (old.requestHash !== requestHash || old.operation !== operation || old.studentId !== record.studentId || old.courseId !== record.courseId) throw new LearningAiError("REQUEST_ID_CONFLICT"); if (["SUCCEEDED", "DEGRADED"].includes(old.status) && isObject(old.responseRef)) return { requestId, body: old.responseRef, replayed: true, metadata: { ...responseMetadata(old.re`
- L85: `old.requestHash !== requestHash || old.operation !== operation || old.studentId !== record.studentId || old.courseId !== record.courseId` → `throw new LearningAiError("REQUEST_ID_CONFLICT");`
- L85: throws `new LearningAiError("REQUEST_ID_CONFLICT")`
- L86: `["SUCCEEDED", "DEGRADED"].includes(old.status) && isObject(old.responseRef)` → `return { requestId, body: old.responseRef, replayed: true, metadata: { ...responseMetadata(old.responseRef), ...(old.status === "DEGRADED" ? { status: "degraded" as const } : {}) } };`
- L87: throws `new LearningAiError(old.status === "PENDING" ? "REQUEST_IN_PROGRESS" : "REQUEST_NOT_REPLAYABLE")`
- L95: `!response.ok` → `{ await response.body?.cancel(); throw new LearningAiError("UPSTREAM_REJECTED"); }`
- L95: throws `new LearningAiError("UPSTREAM_REJECTED")`
- L97: `body.request_id !== undefined && body.request_id !== requestId` → `throw new LearningAiError("REQUEST_ID_MISMATCH");`
- L97: throws `new LearningAiError("REQUEST_ID_MISMATCH")`
- L99: `unsafeLegacyResponse(operation, body)` → `metadata.status = "degraded";`
- L100: `body.status !== undefined && metadata.status === undefined` → `throw new LearningAiError("INVALID_RESPONSE_STATUS");`
- L100: throws `new LearningAiError("INVALID_RESPONSE_STATUS")`
- L104: throws `new LearningAiError(code)`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L67: `(deps.flags ?? learningAiFlags)()`
- L71: `Array.isArray(payload.allowed_actions)`
- L72: `randomUUID()`
- L73: `/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId)`
- L76: `JSON.parse(JSON.stringify(payload))`
- L76: `JSON.stringify(payload)`
- L77: `isObject(wire)`
- L80: `createHash("sha256").update(canonical(wire)).digest("hex")`
- L80: `createHash("sha256").update(canonical(wire))`
- L80: `createHash("sha256")`
- L80: `canonical(wire)`
- L82: `deps.store.claim(record)`
- L86: `["SUCCEEDED", "DEGRADED"].includes(old.status)`
- L86: `isObject(old.responseRef)`
- L86: `responseMetadata(old.responseRef)`
- L89: `Date.now()`
- L93: `(deps.transport ?? requestLearningAi)(path, { ...wire, request_id: requestId }, timeout)`
- L95: `response.body?.cancel()`
- L96: `boundedBody(response)`
- L98: `responseMetadata(body)`
- L99: `unsafeLegacyResponse(operation, body)`
- L103: `deps.store.complete(requestId, { status: received ? "FAILED" : "UNCERTAIN", httpStatus, latencyMs: Date.now() - started, errorCode: code, creditsCharged: 0, completedAt: new Date() })`
- L103: `Date.now()`
- L107: `deps.store.complete(requestId, { status: metadata.status === "degraded" ? "DEGRADED" : "SUCCEEDED", httpStatus, latencyMs: Date.now() - started, usageReported: metadata.usageReported, cached: metadata.cached, model: metadata.usage.model, inputTokens: metadata.usage.input_tokens, outputTokens: metadata.usage.output_tokens, embeddingTokens: metadata.usage.embedding_tokens, modelCalls: metadata.usage`
- L108: `Date.now()`

Returns:

- L86: `{ requestId, body: old.responseRef, replayed: true, metadata: { ...responseMetadata(old.responseRef), ...(old.status === "DEGRADED" ? { status: "degraded" as const } : {}) } }`
- L115: `{ requestId, body, metadata, replayed: false }`

### callAi

Source lines 119–124. Async function.

Inputs: `operation: Operation`, `payload: JsonObject`, `options?: CallOptions`.

Source comment: * Lazy import keeps database initialization out of disabled paths.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L120: `!learningAiFlags().AI_V2_ENABLED` → `throw new LearningAiError("FEATURE_DISABLED");`
- L120: throws `new LearningAiError("FEATURE_DISABLED")`
- L121: `!isLearningAiConfigured()` → `throw new LearningAiError("AI_NOT_CONFIGURED");`
- L121: throws `new LearningAiError("AI_NOT_CONFIGURED")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L120: `learningAiFlags()`
- L121: `isLearningAiConfigured()`
- L122: `import("./metering")`
- L123: `createLearningAiClient({ store: learningCallStore })(operation, payload, options)`
- L123: `createLearningAiClient({ store: learningCallStore })`

Returns:

- L123: `createLearningAiClient({ store: learningCallStore })(operation, payload, options)`

## src/services/e-learning/learning-ai/executor.ts

[Open source](../../../../../src/services/e-learning/learning-ai/executor.ts) · 78 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/generated/prisma-elearning`, `./capabilities`, `./client`, `./flags`, `./policy`, `./lessons`, `../revision-questions/students`.

### validText

Source lines 16–16. Synchronous function; may return a Promise.

Inputs: `value: unknown`, `max = 16000`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L16: `value.trim()`

Returns:

- L16: `typeof value === "string" && !!value.trim() && value.length <= max`

### executeLearningAction

Source lines 17–77. Async function.

Inputs: `scope: Scope`, `queued: LearningLessonAction`, `action: Action | "EVALUATE_PRACTICE"`, `target: string`.

Direct database API call sites: **3** (`elearningDb.learningHintEvent.findMany`, `elearningDb.learningHintEvent.findMany`, `elearningDb.learningEvaluation.findFirst`). Recognized external service call sites: **5**. These are syntactic counts, not runtime totals.

Branches and failures:

- L20: `!concept` → `return problem("CONCEPT_UNAVAILABLE", "This concept is unavailable.");`
- L24: `action === "FLAG_FOR_REVIEW"` → `return { ...base, pause: true, result: { message: "This concept needs review. You can ask Stuart a question while progression is paused." } };`
- L25: `action === "COMPLETE_LESSON"` → `return { ...base, complete: true, result: { message: "Lesson complete. Eligible revision questions will appear in Revisions when ready." } };`
- L26: `action === "ADVANCE_TO_NEXT_CONCEPT"` → `return { ...base, moveTo: target, result: { message: `Next concept: ${concept.title}.`, openedConcept: true } };`
- L27: `action === "EVALUATE_PRACTICE"` → `{ const attempt = state.attempt; if (!attempt || queued.attemptId !== attempt.id || !validText(input.answer, 4000)) return problem("ATTEMPT_UNAVAILABLE", "This practice attempt is no longer active."); const q = isObject(attempt.question) ? attempt.question : {}; const response = await callAi("EVALUATE_PRACTICE", { concept_id: concept.id, concept_description: concept.description, question: q.questi`
- L29: `!attempt || queued.attemptId !== attempt.id || !validText(input.answer, 4000)` → `return problem("ATTEMPT_UNAVAILABLE", "This practice attempt is no longer active.");`
- L42: `action === "GIVE_HINT"` → `{ if (!learningAiFlags().HINTS_ENABLED || !state.attempt || state.attempt.id !== queued.attemptId || !validText(input.answer, 4000)) return problem("HINT_UNAVAILABLE", "Make an attempt before requesting a hint."); const hints = await elearningDb.learningHintEvent.findMany({ where: { studentId: run.studentId, attemptId: state.attempt.id }, orderBy: { createdAt: "asc" } }); const level = hintLevel(h`
- L43: `!learningAiFlags().HINTS_ENABLED || !state.attempt || state.attempt.id !== queued.attemptId || !validText(input.answer, 4000)` → `return problem("HINT_UNAVAILABLE", "Make an attempt before requesting a hint.");`
- L48: `response.metadata.status === "degraded" || b.level_given !== level || b.hint_type !== ["L1_METACOGNITIVE", "L2_DIRECTIONAL", "L3_CONCEPT_REMINDER", "L4_ANALOGOUS_EXAMPLE", "L5_PARTIAL_SOLUTION", "L6_FULL_SOLUTION"][level - 1] || b.needs_review !== false || !validText(b.hint_content, 8000) || !validText(b.rationale, 8000)` → `return problem("HINT_REQUIRES_REVIEW", "This hint could not be verified.", 502);`
- L51: `["GENERATE_PRACTICE", "REASONING_EXERCISE", "TRANSFER_TASK"].includes(action)` → `{ if (!state.state.explained) return problem("UNTOLD_CONCEPT", "Read the concept explanation before practicing."); const focus = action === "TRANSFER_TASK" ? "\nUse a new applied context to test transfer of this concept." : action === "REASONING_EXERCISE" ? "\nAsk the student to explain their reasoning step by step." : ""; const response = await callAi("GENERATE_PRACTICE", { concept_id: concept.id`
- L52: `!state.state.explained` → `return problem("UNTOLD_CONCEPT", "Read the concept explanation before practicing.");`
- L56: `response.metadata.status === "degraded" || b.concept_id !== concept.id || b.needs_review !== false || !isObject(q) || q.concept_id !== concept.id || !validText(q.question_id, 200) || !validText(q.question_text, 8000) || !validText(q.expected_answer, 8000) || !Array.isArray(q.evaluation_criteria) || q.evaluation_criteria.length > 20 || q.evaluation_criteria.some(c => !validText(c, 2000)) || !["short_answer", "step"].includes(String(q.question_type))` → `return problem("PRACTICE_REQUIRES_REVIEW", "This practice activity could not be verified.", 502);`
- L59: `action === "SHOW_GUIDED_EXAMPLE"` → `{ const response = await callAi("GENERATE_EXAMPLE_TASKS", { concept_id: concept.id, concept_description: concept.description, document_id: run.materialId, max_tasks: 3 }, opts); const b = response.body; if (response.metadata.status === "degraded" || b.concept_id !== concept.id || !isObject(b.example) || !validText(b.example.text) || !["LECTURE_NOTE", "AI_GENERATED"].includes(String(b.example.sourc`
- L62: `response.metadata.status === "degraded" || b.concept_id !== concept.id || !isObject(b.example) || !validText(b.example.text) || !["LECTURE_NOTE", "AI_GENERATED"].includes(String(b.example.source)) || !Array.isArray(b.tasks) || b.tasks.length < 3` → `return problem("GUIDED_REQUIRES_REVIEW", "This example could not be verified.", 502);`
- L69: `action === "ADDRESS_MISCONCEPTION" && !labels.length` → `return problem("NO_MISCONCEPTION_EVIDENCE", "There is no assessed misconception to address.");`
- L73: `response.metadata.status === "degraded" || !validText(b.answer, 100_000) || !Array.isArray(b.sources)` → `return problem("EXPLANATION_REQUIRES_REVIEW", "No verified course explanation was returned.", 502);`
- L75: `!sources.some(s => s.document_id === run.materialId)` → `return problem("UNGROUNDED_EXPLANATION", "The explanation did not cite this material.", 502);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L18: `lessonState(run)`
- L19: `state.concepts.find(c => c.id === target)`
- L20: `problem("CONCEPT_UNAVAILABLE", "This concept is unavailable.")`
- L21: `isObject(queued.input)`
- L29: `validText(input.answer, 4000)`
- L29: `problem("ATTEMPT_UNAVAILABLE", "This practice attempt is no longer active.")`
- L30: `isObject(attempt.question)`
- L31: `callAi("EVALUATE_PRACTICE", { concept_id: concept.id, concept_description: concept.description, question: q.question_text, expected_answer: q.expected_answer, evaluation_criteria: q.evaluation_criteria, student_answer: input.answer, student_reasoning: input.reasoning ?? "", response_type: q.question_type === "step" ? "step" : "text" }, opts)`
- L32: `validateEvaluation(response.body, concept.id)`
- L33: `elearningDb.learningHintEvent.findMany({ where: { studentId: run.studentId, attemptId: attempt.id }, select: { level: true } })`
- L34: `hints.some(h => h.level >= 5)`
- L35: `Array.isArray(response.body.misconceptions)`
- L35: `response.body.misconceptions.filter(isObject).flatMap(m => typeof m.label === "string" ? [{ code: typeof m.code === "string" && m.code.trim() ? m.code.slice(0, 60) : misconceptionCode(m.label), label: m.label.slice(0, 500) }] : []).slice(0, 20)`
- L35: `response.body.misconceptions.filter(isObject).flatMap(m => typeof m.label === "string" ? [{ code: typeof m.code === "string" && m.code.trim() ? m.code.slice(0, 60) : misconceptionCode(m.label), label: m.label.slice(0, 500) }] : [])`
- L35: `response.body.misconceptions.filter(isObject)`
- L36: `misconceptions.map(m => m.code)`
- L40: `misconceptions.map(m => m.label)`
- L43: `learningAiFlags()`
- L43: `validText(input.answer, 4000)`
- L43: `problem("HINT_UNAVAILABLE", "Make an attempt before requesting a hint.")`
- L44: `elearningDb.learningHintEvent.findMany({ where: { studentId: run.studentId, attemptId: state.attempt.id }, orderBy: { createdAt: "asc" } })`
- L45: `hintLevel(hints.map(h => h.level), input.explicit === true)`
- L45: `hints.map(h => h.level)`
- L46: `callAi("GENERATE_HINT", { concept_id: concept.id, concept_description: concept.description, question: q.question_text, expected_answer: q.expected_answer, evaluation_criteria: q.evaluation_criteria, student_attempt: input.answer, target_level: level, previous_hints: hints.map(h => h.content) }, opts)`
- L46: `hints.map(h => h.content)`
- L48: `validText(b.hint_content, 8000)`
- L48: `validText(b.rationale, 8000)`
- L48: `problem("HINT_REQUIRES_REVIEW", "This hint could not be verified.", 502)`
- L51: `["GENERATE_PRACTICE", "REASONING_EXERCISE", "TRANSFER_TASK"].includes(action)`
- L52: `problem("UNTOLD_CONCEPT", "Read the concept explanation before practicing.")`
- L54: `callAi("GENERATE_PRACTICE", { concept_id: concept.id, concept_description: concept.description + focus, document_id: run.materialId, question_type: action === "REASONING_EXERCISE" ? "step" : "short_answer", max_questions: 1 }, opts)`
- L55: `Array.isArray(b.questions)`
- L56: `isObject(q)`
- L56: `validText(q.question_id, 200)`
- L56: `validText(q.question_text, 8000)`
- L56: `validText(q.expected_answer, 8000)`
- L56: `Array.isArray(q.evaluation_criteria)`
- L56: `q.evaluation_criteria.some(c => !validText(c, 2000))`
- L56: `["short_answer", "step"].includes(String(q.question_type))`
- L56: `String(q.question_type)`
- L56: `problem("PRACTICE_REQUIRES_REVIEW", "This practice activity could not be verified.", 502)`
- L60: `callAi("GENERATE_EXAMPLE_TASKS", { concept_id: concept.id, concept_description: concept.description, document_id: run.materialId, max_tasks: 3 }, opts)`
- L62: `isObject(b.example)`
- L62: `validText(b.example.text)`
- L62: `["LECTURE_NOTE", "AI_GENERATED"].includes(String(b.example.source))`
- L62: `String(b.example.source)`
- L62: `Array.isArray(b.tasks)`
- L62: `problem("GUIDED_REQUIRES_REVIEW", "This example could not be verified.", 502)`
- L67: `elearningDb.learningEvaluation.findFirst({ where: { studentId: run.studentId, planId: run.planId, conceptId: concept.id }, orderBy: { createdAt: "desc" }, select: { evaluation: true } })`
- L68: `isObject(latest.evaluation)`
- L68: `Array.isArray(latest.evaluation.misconceptions)`
- L68: `(latest.evaluation.misconceptions as unknown[]).filter(isObject).flatMap(m => typeof m.label === "string" ? [m.label] : [])`
- L68: `(latest.evaluation.misconceptions as unknown[]).filter(isObject)`
- L69: `problem("NO_MISCONCEPTION_EVIDENCE", "There is no assessed misconception to address.")`
- L70: `validText(input.question, 4000)`
- L70: ``${intent}: ${concept.title}. ${concept.description}${labels.length ? `\nAssessed misconceptions: ${labels.join("; ")}` : ""}`.slice(0, 4000)`
- L70: `labels.join("; ")`
- L71: `callAi("EXPLAIN", { question, course_offering_id: run.offeringId, week: run.week, concept_id: concept.id, concept_description: concept.description }, opts)`
- L73: `validText(b.answer, 100_000)`
- L73: `Array.isArray(b.sources)`
- L73: `problem("EXPLANATION_REQUIRES_REVIEW", "No verified course explanation was returned.", 502)`
- L74: `b.sources.filter(isObject).filter(s => ctx.week.documents.some(d => d.id === s.document_id) && !s.attachment_id && s.source_type !== "attachment" && s.source_type !== "ai_generated" && s.material_type !== "AI_GENERATED").map(s => ({ title: typeof s.title === "string" ? s.title.slice(0, 300) : "Lecturer material", document_id: s.document_id, source_type: "course_material" }))`
- L74: `b.sources.filter(isObject).filter(s => ctx.week.documents.some(d => d.id === s.document_id) && !s.attachment_id && s.source_type !== "attachment" && s.source_type !== "ai_generated" && s.material_type !== "AI_GENERATED")`
- L74: `b.sources.filter(isObject)`
- L75: `sources.some(s => s.document_id === run.materialId)`
- L75: `problem("UNGROUNDED_EXPLANATION", "The explanation did not cite this material.", 502)`

Returns:

- L20: `problem("CONCEPT_UNAVAILABLE", "This concept is unavailable.")`
- L24: `{ ...base, pause: true, result: { message: "This concept needs review. You can ask Stuart a question while progression is paused." } }`
- L25: `{ ...base, complete: true, result: { message: "Lesson complete. Eligible revision questions will appear in Revisions when ready." } }`
- L26: `{ ...base, moveTo: target, result: { message: `Next concept: ${concept.title}.`, openedConcept: true } }`
- L29: `problem("ATTEMPT_UNAVAILABLE", "This practice attempt is no longer active.")`
- L39: `{ ...base, evaluation: normalized, evidence, privateResult: response.body, pause: evidence.needsReview, result: evidence.needsReview ? { message: "This evaluation needs review. No mastery credit was applied.", needsReview: true } : { evaluation: { correct: result.answer_correct, answerFeedback: result.answer_feedback, reasoningFeedback: result.reasoning_feedback, assistance, misconceptions: misconceptions.map(m => m.label) } } }`
- L43: `problem("HINT_UNAVAILABLE", "Make an attempt before requesting a hint.")`
- L48: `problem("HINT_REQUIRES_REVIEW", "This hint could not be verified.", 502)`
- L49: `{ ...base, hint: { level, content: b.hint_content, rationale: b.rationale, attemptDraft: input.answer }, result: { hint: b.hint_content, level, assistance: level >= 5 ? "heavy" : "light" } }`
- L52: `problem("UNTOLD_CONCEPT", "Read the concept explanation before practicing.")`
- L56: `problem("PRACTICE_REQUIRES_REVIEW", "This practice activity could not be verified.", 502)`
- L57: `{ ...base, question: { ...q, _kind: action === "TRANSFER_TASK" ? "transfer" : "practice" }, result: { question: { text: q.question_text, type: q.question_type }, message: "Try this question and explain your reasoning." } }`
- L62: `problem("GUIDED_REQUIRES_REVIEW", "This example could not be verified.", 502)`
- L63: `{ ...base, privateResult: b, result: { text: b.example.text, sourceLabel: b.example.source === "LECTURE_NOTE" ? "Lecturer material" : "AI-generated example" } }`
- L69: `problem("NO_MISCONCEPTION_EVIDENCE", "There is no assessed misconception to address.")`
- L73: `problem("EXPLANATION_REQUIRES_REVIEW", "No verified course explanation was returned.", 502)`
- L75: `problem("UNGROUNDED_EXPLANATION", "The explanation did not cite this material.", 502)`
- L76: `{ ...base, ...(action === "TEACH_PREREQUISITE" ? { moveTo: target } : {}), result: { text: b.answer, sources } }`

### anonymous@19:39

Source lines 19–19; nested in `executeLearningAction`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L19: `c.id === target`

### anonymous@34:35

Source lines 34–34; nested in `executeLearningAction`. Synchronous function; may return a Promise.

Inputs: `h`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L34: `h.level >= 5`

### anonymous@35:128

Source lines 35–35; nested in `executeLearningAction`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L35: `m.code.trim()`
- L35: `m.code.slice(0, 60)`
- L35: `misconceptionCode(m.label)`
- L35: `m.label.slice(0, 500)`

Returns:

- L35: `typeof m.label === "string" ? [{ code: typeof m.code === "string" && m.code.trim() ? m.code.slice(0, 60) : misconceptionCode(m.label), label: m.label.slice(0, 500) }] : []`

### anonymous@36:227

Source lines 36–36; nested in `executeLearningAction`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L36: `m.code`

### anonymous@40:316

Source lines 40–40; nested in `executeLearningAction`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L40: `m.label`

### anonymous@45:39

Source lines 45–45; nested in `executeLearningAction`. Synchronous function; may return a Promise.

Inputs: `h`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L45: `h.level`

### anonymous@46:305

Source lines 46–46; nested in `executeLearningAction`. Synchronous function; may return a Promise.

Inputs: `h`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L46: `h.content`

### anonymous@56:373

Source lines 56–56; nested in `executeLearningAction`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L56: `validText(c, 2000)`

Returns:

- L56: `!validText(c, 2000)`

### anonymous@68:182

Source lines 68–68; nested in `executeLearningAction`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L68: `typeof m.label === "string" ? [m.label] : []`

### anonymous@74:53

Source lines 74–74; nested in `executeLearningAction`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L74: `ctx.week.documents.some(d => d.id === s.document_id)`

Returns:

- L74: `ctx.week.documents.some(d => d.id === s.document_id) && !s.attachment_id && s.source_type !== "attachment" && s.source_type !== "ai_generated" && s.material_type !== "AI_GENERATED"`

### anonymous@74:82

Source lines 74–74; nested in `anonymous@74:53`. Synchronous function; may return a Promise.

Inputs: `d`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L74: `d.id === s.document_id`

### anonymous@74:244

Source lines 74–74; nested in `executeLearningAction`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L74: `s.title.slice(0, 300)`

Returns:

- L74: `({ title: typeof s.title === "string" ? s.title.slice(0, 300) : "Lecturer material", document_id: s.document_id, source_type: "course_material" })`

### anonymous@75:21

Source lines 75–75; nested in `executeLearningAction`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L75: `s.document_id === run.materialId`

## src/services/e-learning/learning-ai/flags.ts

[Open source](../../../../../src/services/e-learning/learning-ai/flags.ts) · 9 lines · server or shared module

### learningAiFlags

Source lines 3–8. Synchronous function; may return a Promise.

Inputs: `env: Record<string, string | undefined> = process.env`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L4: `Object.fromEntries(names.map(name => [name, env[name] === "true"]))`
- L4: `names.map(name => [name, env[name] === "true"])`

Returns:

- L7: `{ ...enabled, orchestratorMode } as const`

### anonymous@4:48

Source lines 4–4; nested in `learningAiFlags`. Synchronous function; may return a Promise.

Inputs: `name`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L4: `[name, env[name] === "true"]`

## src/services/e-learning/learning-ai/lessons.ts

[Open source](../../../../../src/services/e-learning/learning-ai/lessons.ts) · 126 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `../student/stewart/attachment-context`, `../revision-questions/errors`, `../revision-questions/policy`, `../revision-questions/eligibility`, `./flags`, `./plans`, `./policy`, `./snapshot`.

### problem

Source lines 10–10. Synchronous function; may return a Promise.

Inputs: `code: string`, `message: string`, `status = 409`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L10: throws `new RevisionWebhookError(status, code, message)`

### requireLearning

Source lines 11–11. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L11: `!learningAiFlags().AI_V2_ENABLED` → `problem("LEARNING_DISABLED", "Personalized learning is not enabled.", 503);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L11: `learningAiFlags()`
- L11: `problem("LEARNING_DISABLED", "Personalized learning is not enabled.", 503)`

### strings

Source lines 12–12. Synchronous function; may return a Promise.

Inputs: `value: unknown`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L12: `Array.isArray(value)`
- L12: `value.filter((v): v is string => typeof v === "string")`

Returns:

- L12: `Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : []`

### anonymous@12:90

Source lines 12–12; nested in `strings`. Synchronous function; may return a Promise.

Inputs: `v`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L12: `typeof v === "string"`

### ownedRun

Source lines 13–21. Async function.

Inputs: `studentId: string`, `runId: string`.

Direct database API call sites: **2** (`elearningDb.learningLessonRun.findFirst`, `elearningDb.courseMaterial.findUniqueOrThrow`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L16: `!run` → `return problem("RUN_UNAVAILABLE", "This lesson is unavailable.", 404);`
- L19: `ctx.workspace.offeringId !== run.offeringId || material.aiIngestStatus !== "INGESTED" || sourceFingerprint(material) !== run.plan.version.fingerprint || run.plan.status !== "READY"` → `return problem("MATERIAL_CHANGED", "This material changed. Start a lesson for the current version.");`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L14: `requireLearning()`
- L15: `elearningDb.learningLessonRun.findFirst({ where: { id: runId, studentId }, include: { plan: { include: { version: true, concepts: { orderBy: { position: "asc" } } } } } })`
- L16: `problem("RUN_UNAVAILABLE", "This lesson is unavailable.", 404)`
- L17: `attachmentContext(studentId, { courseId: run.courseId, weekNumber: run.week, documentId: run.materialId })`
- L18: `elearningDb.courseMaterial.findUniqueOrThrow({ where: { id: run.materialId } })`
- L19: `sourceFingerprint(material)`
- L19: `problem("MATERIAL_CHANGED", "This material changed. Start a lesson for the current version.")`

Returns:

- L16: `problem("RUN_UNAVAILABLE", "This lesson is unavailable.", 404)`
- L19: `problem("MATERIAL_CHANGED", "This material changed. Start a lesson for the current version.")`
- L20: `{ run, ctx, material }`

### lessonState

Source lines 22–44. Async function.

Inputs: `run: Awaited<ReturnType<typeof ownedRun>>["run"]`.

Direct database API call sites: **5** (`elearningDb.revisionConcept.findMany`, `elearningDb.learningMastery.findMany`, `elearningDb.learningCoverage.findMany`, `elearningDb.learningLessonAction.findFirst`, `elearningDb.revisionPracticeAttempt.findFirst`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L30: `concepts.length !== ids.length` → `return problem("PLAN_UNAVAILABLE", "A concept in this lesson is unavailable.");`
- L32: `!node` → `return problem("PLAN_INVALID", "This lesson needs review.");`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L23: `run.plan.concepts.map(c => c.conceptId)`
- L24: `Promise.all([ elearningDb.revisionConcept.findMany({ where: { id: { in: ids }, active: true } }), elearningDb.learningMastery.findMany({ where: { studentId: run.studentId, planId: run.planId } }), elearningDb.learningCoverage.findMany({ where: { studentId: run.studentId, planId: run.planId } }), elearningDb.learningLessonAction.findFirst({ where: { runId: run.id, conceptId: run.currentConceptId, a`
- L25: `elearningDb.revisionConcept.findMany({ where: { id: { in: ids }, active: true } })`
- L26: `elearningDb.learningMastery.findMany({ where: { studentId: run.studentId, planId: run.planId } })`
- L27: `elearningDb.learningCoverage.findMany({ where: { studentId: run.studentId, planId: run.planId } })`
- L28: `elearningDb.learningLessonAction.findFirst({ where: { runId: run.id, conceptId: run.currentConceptId, attemptId: { not: null }, action: { in: ["GENERATE_PRACTICE", "REASONING_EXERCISE", "TRANSFER_TASK"] }, status: "COMPLETED" }, orderBy: { createdAt: "desc" } })`
- L30: `problem("PLAN_UNAVAILABLE", "A concept in this lesson is unavailable.")`
- L31: `run.plan.concepts.findIndex(c => c.conceptId === run.currentConceptId)`
- L32: `problem("PLAN_INVALID", "This lesson needs review.")`
- L33: `elearningDb.revisionPracticeAttempt.findFirst({ where: { id: latest.attemptId, studentId: run.studentId, conceptId: run.currentConceptId, evaluatedAt: null } })`
- L34: `mastery.find(m => m.conceptId === run.currentConceptId)`
- L35: `strings(node.prerequisites)`
- L38: `coverage.some(c => c.conceptId === run.currentConceptId)`
- L39: `strings(run.plan.missingPrerequisites)`
- L39: `prerequisites.every(id => mastery.some(m => m.conceptId === id && developed(m.status) && !m.pendingReview))`
- L40: `ids.every(id => coverage.some(c => c.conceptId === id) && mastery.some(m => m.conceptId === id && developed(m.status) && !m.pendingReview))`
- L43: `allowedActions(state).filter(a => a !== "GIVE_HINT" \|\| learningAiFlags().HINTS_ENABLED)`
- L43: `allowedActions(state)`

Returns:

- L30: `problem("PLAN_UNAVAILABLE", "A concept in this lesson is unavailable.")`
- L32: `problem("PLAN_INVALID", "This lesson needs review.")`
- L43: `{ state, concepts, mastery, coverage, attempt, allowed: allowedActions(state).filter(a => a !== "GIVE_HINT" \|\| learningAiFlags().HINTS_ENABLED) }`

### anonymous@23:37

Source lines 23–23; nested in `lessonState`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L23: `c.conceptId`

### anonymous@31:52

Source lines 31–31; nested in `lessonState`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L31: `c.conceptId === run.currentConceptId`

### anonymous@34:39

Source lines 34–34; nested in `lessonState`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L34: `m.conceptId === run.currentConceptId`

### anonymous@38:30

Source lines 38–38; nested in `lessonState`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L38: `c.conceptId === run.currentConceptId`

### anonymous@39:100

Source lines 39–39; nested in `lessonState`. Synchronous function; may return a Promise.

Inputs: `id`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L39: `mastery.some(m => m.conceptId === id && developed(m.status) && !m.pendingReview)`

Returns:

- L39: `mastery.some(m => m.conceptId === id && developed(m.status) && !m.pendingReview)`

### anonymous@39:119

Source lines 39–39; nested in `anonymous@39:100`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L39: `developed(m.status)`

Returns:

- L39: `m.conceptId === id && developed(m.status) && !m.pendingReview`

### anonymous@40:27

Source lines 40–40; nested in `lessonState`. Synchronous function; may return a Promise.

Inputs: `id`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L40: `coverage.some(c => c.conceptId === id)`
- L40: `mastery.some(m => m.conceptId === id && developed(m.status) && !m.pendingReview)`

Returns:

- L40: `coverage.some(c => c.conceptId === id) && mastery.some(m => m.conceptId === id && developed(m.status) && !m.pendingReview)`

### anonymous@40:47

Source lines 40–40; nested in `anonymous@40:27`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L40: `c.conceptId === id`

### anonymous@40:88

Source lines 40–40; nested in `anonymous@40:27`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L40: `developed(m.status)`

Returns:

- L40: `m.conceptId === id && developed(m.status) && !m.pendingReview`

### anonymous@43:95

Source lines 43–43; nested in `lessonState`. Synchronous function; may return a Promise.

Inputs: `a`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L43: `learningAiFlags()`

Returns:

- L43: `a !== "GIVE_HINT" \|\| learningAiFlags().HINTS_ENABLED`

### lessonView

Source lines 45–54. Async function.

Inputs: `studentId: string`, `runId: string`.

Direct database API call sites: **1** (`elearningDb.learningLessonAction.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L46: `ownedRun(studentId, runId)`
- L46: `lessonState(run)`
- L47: `elearningDb.learningLessonAction.findMany({ where: { runId }, orderBy: { createdAt: "desc" }, take: 8 })`
- L48: `learningAiFlags()`
- L49: `run.plan.concepts.map(node => ({ id: node.conceptId, title: state.concepts.find(c => c.id === node.conceptId)!.title, coverage: state.coverage.some(c => c.conceptId === node.conceptId) ? "EXPLAINED" : "NOT_EXPLAINED", mastery: state.mastery.find(m => m.conceptId === node.conceptId)?.status ?? "UNKNOWN" }))`
- L52: `actions.reverse().map(a => ({ id: a.id, status: a.status, action: a.action, result: a.result, errorCode: a.errorCode, delivered: !!a.deliveredAt }))`
- L52: `actions.reverse()`

Returns:

- L48: `{ id: run.id, status: run.status, busy: run.busy, currentConceptId: run.currentConceptId, mode: learningAiFlags().orchestratorMode, concepts: run.plan.concepts.map(node => ({ id: node.conceptId, title: state.concepts.find(c => c.id === node.conceptId)!.title, coverage: state.coverage.some(c => c.conceptId === node.conceptId) ? "EXPLAINED" : "NOT_EXPLAINED", mastery: state.mastery.find(m => m.conceptId === node.conceptId)?.status ?? "UNKNOWN" })), activeQuestion: state.attempt ? { id: state.attem`

### anonymous@49:37

Source lines 49–49; nested in `lessonView`. Synchronous function; may return a Promise.

Inputs: `node`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L49: `state.concepts.find(c => c.id === node.conceptId)`
- L49: `state.coverage.some(c => c.conceptId === node.conceptId)`
- L49: `state.mastery.find(m => m.conceptId === node.conceptId)`

Returns:

- L49: `({ id: node.conceptId, title: state.concepts.find(c => c.id === node.conceptId)!.title, coverage: state.coverage.some(c => c.conceptId === node.conceptId) ? "EXPLAINED" : "NOT_EXPLAINED", mastery: state.mastery.find(m => m.conceptId === node.conceptId)?.status ?? "UNKNOWN" })`

### anonymous@49:95

Source lines 49–49; nested in `anonymous@49:37`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L49: `c.id === node.conceptId`

### anonymous@49:163

Source lines 49–49; nested in `anonymous@49:37`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L49: `c.conceptId === node.conceptId`

### anonymous@49:261

Source lines 49–49; nested in `anonymous@49:37`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L49: `m.conceptId === node.conceptId`

### anonymous@52:36

Source lines 52–52; nested in `lessonView`. Synchronous function; may return a Promise.

Inputs: `a`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L52: `({ id: a.id, status: a.status, action: a.action, result: a.result, errorCode: a.errorCode, delivered: !!a.deliveredAt })`

### startLesson

Source lines 55–73. Async function.

Inputs: `studentId: string`, `input: Record<string, unknown>`.

Direct database API call sites: **2** (`elearningDb.learningPlanConcept.findFirst`, `elearningDb.$transaction`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L58: `typeof input.documentId !== "string" || !ctx.week.documents.some(d => d.id === input.documentId)` → `return problem("MATERIAL_UNAVAILABLE", "Select an available material.", 404);`
- L59: `!learningAiFlags().AI_INGEST_PIPELINE_ENABLED` → `return problem("PLANS_DISABLED", "Learning plan preparation is not enabled.", 503);`
- L61: `!plan` → `return { status: "PREPARING", message: "Preparing this material's learning plan." };`
- L63: `!first` → `return problem("PLAN_EMPTY", "This learning plan needs review.");`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L56: `requireLearning()`
- L57: `attachmentContext(studentId, input)`
- L58: `ctx.week.documents.some(d => d.id === input.documentId)`
- L58: `problem("MATERIAL_UNAVAILABLE", "Select an available material.", 404)`
- L59: `learningAiFlags()`
- L59: `problem("PLANS_DISABLED", "Learning plan preparation is not enabled.", 503)`
- L60: `prepareLearningPlan(input.documentId)`
- L62: `elearningDb.learningPlanConcept.findFirst({ where: { planId: plan.id }, orderBy: { position: "asc" } })`
- L63: `problem("PLAN_EMPTY", "This learning plan needs review.")`
- L64: `elearningDb.$transaction(async tx => { let r = await tx.learningLessonRun.upsert({ where: { studentId_planId: { studentId, planId: plan.id } }, update: { studentId }, create: { studentId, courseId: ctx.workspace.course.id, offeringId: ctx.workspace.offeringId!, materialId: input.documentId as string, week: ctx.week.weekNumber, planId: plan.id, currentConceptId: first.conceptId } }); if (r.status =`
- L72: `lessonView(studentId, run.id)`

Returns:

- L58: `problem("MATERIAL_UNAVAILABLE", "Select an available material.", 404)`
- L59: `problem("PLANS_DISABLED", "Learning plan preparation is not enabled.", 503)`
- L61: `{ status: "PREPARING", message: "Preparing this material's learning plan." }`
- L63: `problem("PLAN_EMPTY", "This learning plan needs review.")`
- L72: `{ status: "READY", run: await lessonView(studentId, run.id) }`

### anonymous@58:72

Source lines 58–58; nested in `startLesson`. Synchronous function; may return a Promise.

Inputs: `d`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L58: `d.id === input.documentId`

### anonymous@64:46

Source lines 64–71; nested in `startLesson`. Async function.

Inputs: `tx`.

Direct database API call sites: **3** (`tx.learningLessonRun.upsert`, `tx.learningMastery.findFirst`, `tx.learningLessonRun.update`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L66: `r.status === "COMPLETED" && !r.busy` → `{ const needsStudy = await tx.learningMastery.findFirst({ where: { studentId, planId: plan.id, status: "NEEDS_REINFORCEMENT" }, orderBy: { updatedAt: "desc" } }); if (needsStudy) r = await tx.learningLessonRun.update({ where: { id: r.id }, data: { status: "ACTIVE", currentConceptId: needsStudy.conceptId, version: { increment: 1 } } }); }`
- L68: `needsStudy` → `r = await tx.learningLessonRun.update({ where: { id: r.id }, data: { status: "ACTIVE", currentConceptId: needsStudy.conceptId, version: { increment: 1 } } });`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L65: `tx.learningLessonRun.upsert({ where: { studentId_planId: { studentId, planId: plan.id } }, update: { studentId }, create: { studentId, courseId: ctx.workspace.course.id, offeringId: ctx.workspace.offeringId!, materialId: input.documentId as string, week: ctx.week.weekNumber, planId: plan.id, currentConceptId: first.conceptId } })`
- L67: `tx.learningMastery.findFirst({ where: { studentId, planId: plan.id, status: "NEEDS_REINFORCEMENT" }, orderBy: { updatedAt: "desc" } })`
- L68: `tx.learningLessonRun.update({ where: { id: r.id }, data: { status: "ACTIVE", currentConceptId: needsStudy.conceptId, version: { increment: 1 } } })`
- L70: `dirtySnapshot(tx, studentId, r.offeringId)`

Returns:

- L70: `r`

### queueLessonCommand

Source lines 75–103. Async function.

Inputs: `studentId: string`, `runId: string`, `input: Record<string, unknown>`.

Direct database API call sites: **4** (`elearningDb.learningLessonAction.findUnique`, `elearningDb.learningLessonAction.findFirst`, `elearningDb.learningEvaluation.findFirst`, `elearningDb.$transaction`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L78: `typeof command !== "string" || ![...Object.keys(commands), "next", "answer"].includes(command)` → `return problem("INVALID_COMMAND", "Choose a supported learning action.", 400);`
- L80: `typeof requestId !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId)` → `return problem("INVALID_REQUEST_ID", "A valid request identifier is required.", 400);`
- L85: `old` → `{ if (old.runId !== run.id || old.requestHash !== requestHash) return problem("REQUEST_CONFLICT", "That request identifier is already in use."); return { actionId: old.id, status: old.status }; }`
- L85: `old.runId !== run.id || old.requestHash !== requestHash` → `return problem("REQUEST_CONFLICT", "That request identifier is already in use.");`
- L86: `run.status === "COMPLETED"` → `return problem("LESSON_COMPLETED", "This lesson is complete. Open Revisions to continue practicing.");`
- L88: `command === "next" && learningAiFlags().orchestratorMode === "off"` → `return problem("ORCHESTRATOR_DISABLED", "Choose a learning activity to continue.");`
- L89: `command === "hint" && !learningAiFlags().HINTS_ENABLED` → `return problem("HINTS_DISABLED", "Hints are not enabled.", 503);`
- L90: `command === "answer" && state.state.pendingReview` → `return problem("REVIEW_REQUIRED", "A reviewer must check this concept before another evaluation.");`
- L91: `command === "answer" && !state.attempt` → `return problem("ATTEMPT_UNAVAILABLE", "Start a practice activity before submitting an answer.");`
- L92: `command !== "next" && command !== "answer" && !state.allowed.includes(commands[command as keyof typeof commands])` → `return problem("ACTION_NOT_ALLOWED", "Complete the required learning steps before this activity.");`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L76: `ownedRun(studentId, runId)`
- L78: `[...Object.keys(commands), "next", "answer"].includes(command)`
- L78: `Object.keys(commands)`
- L78: `problem("INVALID_COMMAND", "Choose a supported learning action.", 400)`
- L80: `/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId)`
- L80: `problem("INVALID_REQUEST_ID", "A valid request identifier is required.", 400)`
- L82: `text("question", command === "question")`
- L82: `text("answer", command === "answer" \|\| command === "hint")`
- L82: `text("reasoning")`
- L83: `hash([runId, command, payload])`
- L84: `elearningDb.learningLessonAction.findUnique({ where: { requestId } })`
- L85: `problem("REQUEST_CONFLICT", "That request identifier is already in use.")`
- L86: `problem("LESSON_COMPLETED", "This lesson is complete. Open Revisions to continue practicing.")`
- L87: `lessonState(run)`
- L88: `learningAiFlags()`
- L88: `problem("ORCHESTRATOR_DISABLED", "Choose a learning activity to continue.")`
- L89: `learningAiFlags()`
- L89: `problem("HINTS_DISABLED", "Hints are not enabled.", 503)`
- L90: `problem("REVIEW_REQUIRED", "A reviewer must check this concept before another evaluation.")`
- L91: `problem("ATTEMPT_UNAVAILABLE", "Start a practice activity before submitting an answer.")`
- L92: `state.allowed.includes(commands[command as keyof typeof commands])`
- L92: `problem("ACTION_NOT_ALLOWED", "Complete the required learning steps before this activity.")`
- L93: `elearningDb.learningLessonAction.findFirst({ where: { runId, status: "COMPLETED", deliveredAt: { not: null } }, orderBy: { completedAt: "desc" } })`
- L94: `elearningDb.learningEvaluation.findFirst({ where: { studentId, planId: run.planId, conceptId: run.currentConceptId }, orderBy: { createdAt: "desc" }, select: { evidence: true, createdAt: true } })`
- L96: `["EXPLAIN_CONCEPT", "REINFORCE_CONCEPT", "TEACH_PREREQUISITE"].includes(last.action ?? "")`
- L97: `elearningDb.$transaction(async tx => { const fenced = await tx.learningLessonRun.updateMany({ where: { id: run.id, studentId, version: run.version, busy: false, status: { in: ["ACTIVE", "PAUSED"] } }, data: { busy: true, version: { increment: 1 } } }); if (!fenced.count) return problem("LESSON_BUSY", "Wait for the current activity to finish, then refresh."); const action = await tx.learningLessonA`

Returns:

- L78: `problem("INVALID_COMMAND", "Choose a supported learning action.", 400)`
- L80: `problem("INVALID_REQUEST_ID", "A valid request identifier is required.", 400)`
- L85: `problem("REQUEST_CONFLICT", "That request identifier is already in use.")`
- L85: `{ actionId: old.id, status: old.status }`
- L86: `problem("LESSON_COMPLETED", "This lesson is complete. Open Revisions to continue practicing.")`
- L88: `problem("ORCHESTRATOR_DISABLED", "Choose a learning activity to continue.")`
- L89: `problem("HINTS_DISABLED", "Hints are not enabled.", 503)`
- L90: `problem("REVIEW_REQUIRED", "A reviewer must check this concept before another evaluation.")`
- L91: `problem("ATTEMPT_UNAVAILABLE", "Start a practice activity before submitting an answer.")`
- L92: `problem("ACTION_NOT_ALLOWED", "Complete the required learning steps before this activity.")`
- L97: `elearningDb.$transaction(async tx => { const fenced = await tx.learningLessonRun.updateMany({ where: { id: run.id, studentId, version: run.version, busy: false, status: { in: ["ACTIVE", "PAUSED"] } }, data: { busy: true, version: { increment: 1 } } }); if (!fenced.count) return problem("LESSON_BUSY", "Wait for the current activity to finish, then refresh."); const action = await tx.learningLessonAction.create({ data: { requestId, requestHash, runId, runVersion: run.version + 1, conceptId: run.cu`

### text

Source lines 81–81; nested in `queueLessonCommand`. Synchronous function; may return a Promise.

Inputs: `key: string`, `required = false`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L81: `(required && (typeof value !== "string" || !value.trim())) || (value !== undefined && (typeof value !== "string" || value.length > 4000))` → `return problem("INVALID_INPUT", "Provide a valid answer or question.", 400);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L81: `value.trim()`
- L81: `problem("INVALID_INPUT", "Provide a valid answer or question.", 400)`

Returns:

- L81: `problem("INVALID_INPUT", "Provide a valid answer or question.", 400)`
- L81: `typeof value === "string" ? value : ""`

### anonymous@97:35

Source lines 97–102; nested in `queueLessonCommand`. Async function.

Inputs: `tx`.

Direct database API call sites: **2** (`tx.learningLessonRun.updateMany`, `tx.learningLessonAction.create`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L99: `!fenced.count` → `return problem("LESSON_BUSY", "Wait for the current activity to finish, then refresh.");`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L98: `tx.learningLessonRun.updateMany({ where: { id: run.id, studentId, version: run.version, busy: false, status: { in: ["ACTIVE", "PAUSED"] } }, data: { busy: true, version: { increment: 1 } } })`
- L99: `problem("LESSON_BUSY", "Wait for the current activity to finish, then refresh.")`
- L100: `tx.learningLessonAction.create({ data: { requestId, requestHash, runId, runVersion: run.version + 1, conceptId: run.currentConceptId, command, trigger, action: command === "answer" ? "EVALUATE_PRACTICE" : command === "next" ? null : commands[command as keyof typeof commands], input: json(payload), attemptId: command === "answer" \|\| command === "hint" ? state.attempt?.id : undefined } })`
- L100: `json(payload)`

Returns:

- L99: `problem("LESSON_BUSY", "Wait for the current activity to finish, then refresh.")`
- L101: `{ actionId: action.id, status: action.status }`

### acknowledgeDelivery

Source lines 105–124. Async function.

Inputs: `studentId: string`, `runId: string`, `actionId: string`.

Source comment: * Delivery is an explicit owned browser acknowledgement, never a generation-side effect.

Direct database API call sites: **1** (`elearningDb.$transaction`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L106: `ownedRun(studentId, runId)`
- L107: `elearningDb.$transaction(async tx => { await tx.$queryRaw`SELECT "id" FROM "LearningLessonAction" WHERE "id" = ${actionId} AND "runId" = ${runId} FOR UPDATE`; const action = await tx.learningLessonAction.findFirst({ where: { id: actionId, runId, status: "COMPLETED" } }); if (!action) return problem("ACTION_UNAVAILABLE", "This activity is unavailable.", 404); if (action.deliveredAt) return { delive`

Returns:

- L107: `elearningDb.$transaction(async tx => { await tx.$queryRaw`SELECT "id" FROM "LearningLessonAction" WHERE "id" = ${actionId} AND "runId" = ${runId} FOR UPDATE`; const action = await tx.learningLessonAction.findFirst({ where: { id: actionId, runId, status: "COMPLETED" } }); if (!action) return problem("ACTION_UNAVAILABLE", "This activity is unavailable.", 404); if (action.deliveredAt) return { delivered: true }; const result = action.result as Record<string, unknown> \| null; const sources = Array.i`

### anonymous@107:35

Source lines 107–123; nested in `acknowledgeDelivery`. Async function.

Inputs: `tx`.

Direct database API call sites: **6** (`tx.$queryRaw`, `tx.learningLessonAction.findFirst`, `tx.learningLessonAction.update`, `tx.learningCoverage.upsert`, `tx.learningMastery.upsert`, `tx.learningMastery.updateMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L110: `!action` → `return problem("ACTION_UNAVAILABLE", "This activity is unavailable.", 404);`
- L111: `action.deliveredAt` → `return { delivered: true };`
- L116: `qualifies` → `{ await tx.learningCoverage.upsert({ where: { studentId_planId_conceptId: { studentId, planId: run.planId, conceptId: action.conceptId } }, update: { conceptId: action.conceptId }, create: { studentId, offeringId: run.offeringId, planId: run.planId, conceptId: action.conceptId, actionId: action.id, sources: json(sources) } }); await tx.learningMastery.upsert({ where: { studentId_planId_conceptId: `
- L120: `qualifies` → `await tx.learningMastery.updateMany({ where: { studentId, planId: run.planId, conceptId: action.conceptId, status: "UNKNOWN" }, data: { status: "INTRODUCED" } });`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L108: `tx.$queryRaw`SELECT "id" FROM "LearningLessonAction" WHERE "id" = ${actionId} AND "runId" = ${runId} FOR UPDATE``
- L109: `tx.learningLessonAction.findFirst({ where: { id: actionId, runId, status: "COMPLETED" } })`
- L110: `problem("ACTION_UNAVAILABLE", "This activity is unavailable.", 404)`
- L113: `Array.isArray(result?.sources)`
- L113: `result.sources.filter((s): s is Record<string, unknown> => !!s && typeof s === "object" && (s as Record<string, unknown>).document_id === run.materialId && (s as Record<string, unknown>).source_type === "course_material")`
- L114: `["EXPLAIN_CONCEPT", "REINFORCE_CONCEPT", "RECAP", "TEACH_PREREQUISITE"].includes(action.action ?? "")`
- L115: `tx.learningLessonAction.update({ where: { id: action.id }, data: { deliveredAt: new Date() } })`
- L117: `tx.learningCoverage.upsert({ where: { studentId_planId_conceptId: { studentId, planId: run.planId, conceptId: action.conceptId } }, update: { conceptId: action.conceptId }, create: { studentId, offeringId: run.offeringId, planId: run.planId, conceptId: action.conceptId, actionId: action.id, sources: json(sources) } })`
- L117: `json(sources)`
- L118: `tx.learningMastery.upsert({ where: { studentId_planId_conceptId: { studentId, planId: run.planId, conceptId: action.conceptId } }, update: { conceptId: action.conceptId }, create: { studentId, planId: run.planId, conceptId: action.conceptId, status: "INTRODUCED" } })`
- L120: `tx.learningMastery.updateMany({ where: { studentId, planId: run.planId, conceptId: action.conceptId, status: "UNKNOWN" }, data: { status: "INTRODUCED" } })`
- L121: `dirtySnapshot(tx, studentId, run.offeringId)`

Returns:

- L110: `problem("ACTION_UNAVAILABLE", "This activity is unavailable.", 404)`
- L111: `{ delivered: true }`
- L122: `{ delivered: true }`

### anonymous@113:76

Source lines 113–113; nested in `anonymous@107:35`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L113: `!!s && typeof s === "object" && (s as Record<string, unknown>).document_id === run.materialId && (s as Record<string, unknown>).source_type === "course_material"`

### actionForCommand

Source lines 125–125. Synchronous function; may return a Promise.

Inputs: `command: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L125: `commands[command as keyof typeof commands]`

## src/services/e-learning/learning-ai/metering.ts

[Open source](../../../../../src/services/e-learning/learning-ai/metering.ts) · 22 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/generated/prisma-elearning`, `./client`.

### claim

Source lines 7–16. Async function.

Inputs: `record`.

Direct database API call sites: **2** (`elearningDb.aiCallLog.create`, `elearningDb.aiCallLog.findUniqueOrThrow`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L12: `(error as { code?: string }).code !== "P2002"` → `throw error;`
- L12: throws `error`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L9: `elearningDb.aiCallLog.create({ data: { requestId: record.requestId, operation: record.operation, requestHash: record.requestHash, studentId: record.studentId, courseId: record.courseId, status: "PENDING" } })`
- L13: `elearningDb.aiCallLog.findUniqueOrThrow({ where: { requestId: record.requestId } })`

Returns:

- L10: `{ claimed: true }`
- L14: `{ claimed: false, record: existing as CallRecord }`

### complete

Source lines 17–20. Async function.

Inputs: `requestId`, `data`.

Direct database API call sites: **1** (`elearningDb.aiCallLog.update`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `elearningDb.aiCallLog.update({ where: { requestId }, data: data as Prisma.AiCallLogUpdateInput })`

## src/services/e-learning/learning-ai/plans.ts

[Open source](../../../../../src/services/e-learning/learning-ai/plans.ts) · 89 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/generated/prisma-elearning`, `../revision-questions/eligibility`, `../revision-questions/analysis-contract`, `../revision-questions/policy`, `../revision-questions/errors`, `./flags`, `./client`.

### json

Source lines 9–9. Synchronous function; may return a Promise.

Inputs: `value: unknown`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L9: `JSON.parse(JSON.stringify(value))`
- L9: `JSON.stringify(value)`

Returns:

- L9: `JSON.parse(JSON.stringify(value))`

### orderedConcepts

Source lines 11–28. Synchronous function; may return a Promise.

Inputs: `result: AnalysisResult`, `maxConcepts = 12`.

Source comment: * Validate the complete graph before any official concept/plan rows are written.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L13: `(plan.concepts.length === 1 && result.chunks_analysed > 1 && maxConcepts >= 3) || /fallback/i.test(plan.notes ?? "") || plan.concepts.length > 20` → `throw new Error("SUSPECT_ANALYSIS");`
- L13: throws `new Error("SUSPECT_ANALYSIS")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L13: `/fallback/i.test(plan.notes ?? "")`
- L14: `plan.concepts.map(c => [c.concept_id, c])`
- L25: `visit(id)`
- L26: `visit(concept.concept_id)`
- L27: `resultIds.map(id => byId.get(id)!)`

Returns:

- L27: `resultIds.map(id => byId.get(id)!)`

### anonymous@14:42

Source lines 14–14; nested in `orderedConcepts`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L14: `[c.concept_id, c]`

### visit

Source lines 16–24; nested in `orderedConcepts`. Synchronous function; may return a Promise.

Inputs: `id: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L17: `visited.has(id)` → `return;`
- L18: `visiting.has(id)` → `throw new Error("CYCLIC_PREREQUISITES");`
- L18: throws `new Error("CYCLIC_PREREQUISITES")`
- L19: `!concept` → `throw new Error("UNKNOWN_PREREQUISITE");`
- L19: throws `new Error("UNKNOWN_PREREQUISITE")`
- L20: `concept.title.length > 200 || concept.description.length > 2000 || concept.learning_objective.length > 2000` → `throw new Error("ANALYSIS_TOO_LARGE");`
- L20: throws `new Error("ANALYSIS_TOO_LARGE")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L17: `visited.has(id)`
- L18: `visiting.has(id)`
- L19: `byId.get(id)`
- L21: `visiting.add(id)`
- L22: `visit(prerequisite)`
- L23: `visiting.delete(id)`
- L23: `visited.add(id)`
- L23: `resultIds.push(id)`

Returns:

- L17: `(void)`

### anonymous@27:24

Source lines 27–27; nested in `orderedConcepts`. Synchronous function; may return a Promise.

Inputs: `id`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L27: `byId.get(id)`

Returns:

- L27: `byId.get(id)!`

### prepareLearningPlan

Source lines 29–45. Async function.

Inputs: `materialId: string`.

Direct database API call sites: **6** (`elearningDb.courseMaterial.findUniqueOrThrow`, `elearningDb.learningMaterialVersion.upsert`, `elearningDb.learningPlan.findUnique`, `elearningDb.revisionConceptAnalysisJob.upsert`, `elearningDb.revisionConceptAnalysisJob.updateMany`, `elearningDb.revisionConceptAnalysisJob.updateMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L31: `material.aiIngestStatus !== "INGESTED"` → `throw new RevisionWebhookError(409, "MATERIAL_NOT_INGESTED", "Wait for this material to finish ingestion.");`
- L31: throws `new RevisionWebhookError(409, "MATERIAL_NOT_INGESTED", "Wait for this material to finish ingestion.")`
- L38: `!plan` → `{ const job = await elearningDb.revisionConceptAnalysisJob.upsert({ where: { materialId }, update: { materialId }, create: { materialId, learningV2: true } }); if (job.status === "COMPLETED") await elearningDb.revisionConceptAnalysisJob.updateMany({ where: { id: job.id, status: "COMPLETED" }, data: { status: "PENDING", learningV2: true, nextAttemptAt: new Date(), completedAt: null } }); if (job.st`
- L40: `job.status === "COMPLETED"` → `await elearningDb.revisionConceptAnalysisJob.updateMany({ where: { id: job.id, status: "COMPLETED" }, data: { status: "PENDING", learningV2: true, nextAttemptAt: new Date(), completedAt: null } });`
- L41: `job.status === "PENDING" && !job.learningV2` → `await elearningDb.revisionConceptAnalysisJob.updateMany({ where: { id: job.id, status: "PENDING", claimToken: null }, data: { learningV2: true } });`
- L42: `job.status === "FAILED"` → `throw new RevisionWebhookError(409, "PLAN_REQUIRES_REVIEW", "This material's learning plan needs review before study can start.");`
- L42: throws `new RevisionWebhookError(409, "PLAN_REQUIRES_REVIEW", "This material's learning plan needs review before study can start.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L30: `elearningDb.courseMaterial.findUniqueOrThrow({ where: { id: materialId } })`
- L32: `elearningDb.learningMaterialVersion.upsert({ where: { materialId_fingerprint: { materialId, fingerprint: sourceFingerprint(material) } }, update: { fingerprint: sourceFingerprint(material) }, create: { materialId, offeringId: material.courseOfferingId, fingerprint: sourceFingerprint(material), source: json(sourceSnapshot(material)) }, })`
- L33: `sourceFingerprint(material)`
- L33: `sourceFingerprint(material)`
- L34: `sourceFingerprint(material)`
- L34: `json(sourceSnapshot(material))`
- L34: `sourceSnapshot(material)`
- L36: `elearningDb.learningPlan.findUnique({ where: { materialVersionId: version.id } })`
- L39: `elearningDb.revisionConceptAnalysisJob.upsert({ where: { materialId }, update: { materialId }, create: { materialId, learningV2: true } })`
- L40: `elearningDb.revisionConceptAnalysisJob.updateMany({ where: { id: job.id, status: "COMPLETED" }, data: { status: "PENDING", learningV2: true, nextAttemptAt: new Date(), completedAt: null } })`
- L41: `elearningDb.revisionConceptAnalysisJob.updateMany({ where: { id: job.id, status: "PENDING", claimToken: null }, data: { learningV2: true } })`

Returns:

- L44: `{ version, plan }`

### analyseLearningPlan

Source lines 46–81. Async function.

Inputs: `job: RevisionConceptAnalysisJob`.

Direct database API call sites: **3** (`elearningDb.courseMaterial.findUniqueOrThrow`, `elearningDb.learningMaterialVersion.upsert`, `elearningDb.$transaction`). Recognized external service call sites: **1**. These are syntactic counts, not runtime totals.

Branches and failures:

- L48: `material.aiIngestStatus !== "INGESTED"` → `throw new RevisionWebhookError(409, "MATERIAL_NOT_INGESTED", "Material is not ready.");`
- L48: throws `new RevisionWebhookError(409, "MATERIAL_NOT_INGESTED", "Material is not ready.")`
- L54: `response.metadata.status === "degraded"` → `throw new Error("SUSPECT_ANALYSIS");`
- L54: throws `new Error("SUSPECT_ANALYSIS")`
- L57: `error instanceof LearningAiError && ["UPSTREAM_UNCERTAIN", "REQUEST_NOT_REPLAYABLE", "REQUEST_IN_PROGRESS"].includes(error.code)` → `throw new RevisionWebhookError(503, "AI_REQUEST_UNCERTAIN", "Analysis outcome requires reconciliation.");`
- L57: throws `new RevisionWebhookError(503, "AI_REQUEST_UNCERTAIN", "Analysis outcome requires reconciliation.")`
- L58: throws `error`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L47: `elearningDb.courseMaterial.findUniqueOrThrow({ where: { id: job.materialId }, include: { courseOffering: { include: { curriculumCourse: { include: { course: true, curriculum: true } } } } } })`
- L49: `sourceFingerprint(material)`
- L50: `elearningDb.learningMaterialVersion.upsert({ where: { materialId_fingerprint: { materialId: material.id, fingerprint } }, update: {}, create: { materialId: material.id, offeringId: material.courseOfferingId, fingerprint, source: json(sourceSnapshot(material)) } })`
- L50: `json(sourceSnapshot(material))`
- L50: `sourceSnapshot(material)`
- L53: `callAi("ANALYSE_MATERIAL", { document_id: material.id, max_concepts: 12 }, { requestId: immutableVersion.id, courseId: material.courseOfferingId })`
- L57: `["UPSTREAM_UNCERTAIN", "REQUEST_NOT_REPLAYABLE", "REQUEST_IN_PROGRESS"].includes(error.code)`
- L60: `validateAnalysis(raw, material.id)`
- L60: `orderedConcepts(analysis)`
- L61: `elearningDb.$transaction(async tx => { const current = await tx.courseMaterial.findUniqueOrThrow({ where: { id: material.id } }); if (current.aiIngestStatus !== "INGESTED" \|\| sourceFingerprint(current) !== fingerprint) throw new Error("MATERIAL_CHANGED"); const fence = await tx.revisionConceptAnalysisJob.updateMany({ where: { id: job.id, claimToken: job.claimToken, status: "PROCESSING", leaseUntil`

### anonymous@61:34

Source lines 61–80; nested in `analyseLearningPlan`. Async function.

Inputs: `tx`.

Direct database API call sites: **6** (`tx.courseMaterial.findUniqueOrThrow`, `tx.revisionConceptAnalysisJob.updateMany`, `tx.learningMaterialVersion.upsert`, `tx.learningPlan.findUnique`, `tx.revisionConcept.create`, `tx.learningPlan.create`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L63: `current.aiIngestStatus !== "INGESTED" || sourceFingerprint(current) !== fingerprint` → `throw new Error("MATERIAL_CHANGED");`
- L63: throws `new Error("MATERIAL_CHANGED")`
- L65: `!fence.count` → `throw new Error("ANALYSIS_LEASE_LOST");`
- L65: throws `new Error("ANALYSIS_LEASE_LOST")`
- L67: `await tx.learningPlan.findUnique({ where: { materialVersionId: version.id } })` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L62: `tx.courseMaterial.findUniqueOrThrow({ where: { id: material.id } })`
- L63: `sourceFingerprint(current)`
- L64: `tx.revisionConceptAnalysisJob.updateMany({ where: { id: job.id, claimToken: job.claimToken, status: "PROCESSING", leaseUntil: { gt: new Date() } }, data: { status: "COMPLETED", completedAt: new Date(), claimToken: null, leaseUntil: null, lastErrorCode: null } })`
- L66: `tx.learningMaterialVersion.upsert({ where: { materialId_fingerprint: { materialId: material.id, fingerprint } }, update: {}, create: { materialId: material.id, offeringId: material.courseOfferingId, fingerprint, source: json(sourceSnapshot(material)) } })`
- L66: `json(sourceSnapshot(material))`
- L66: `sourceSnapshot(material)`
- L67: `tx.learningPlan.findUnique({ where: { materialVersionId: version.id } })`
- L73: `tx.revisionConcept.create({ data: { materialId: material.id, externalId, title: c.title, description: c.description, learningObjective: c.learning_objective, conceptKey: conceptKey({ subject: cc.course.title, curriculum: cc.curriculum.name, level: String(cc.level), title: c.title, learningObjective: c.learning_objective }), subject: cc.course.title, curriculum: cc.curriculum.name, level: String(cc`
- L74: `conceptKey({ subject: cc.course.title, curriculum: cc.curriculum.name, level: String(cc.level), title: c.title, learningObjective: c.learning_objective })`
- L74: `String(cc.level)`
- L75: `String(cc.level)`
- L76: `mapped.set(c.concept_id, concept.id)`
- L78: `tx.learningPlan.create({ data: { materialVersionId: version.id, sections: json(analysis.lesson_plan.sections.map(s => ({ id: s.section_id, title: s.title, conceptIds: s.concept_ids.map(id => mapped.get(id)) }))), missingPrerequisites: json(analysis.lesson_plan.missing_prerequisites), concepts: { create: ordered.map((c, position) => ({ conceptId: mapped.get(c.concept_id)!, sourceLocalId: c.concept_`
- L78: `json(analysis.lesson_plan.sections.map(s => ({ id: s.section_id, title: s.title, conceptIds: s.concept_ids.map(id => mapped.get(id)) })))`
- L78: `analysis.lesson_plan.sections.map(s => ({ id: s.section_id, title: s.title, conceptIds: s.concept_ids.map(id => mapped.get(id)) }))`
- L78: `json(analysis.lesson_plan.missing_prerequisites)`
- L79: `ordered.map((c, position) => ({ conceptId: mapped.get(c.concept_id)!, sourceLocalId: c.concept_id, position, prerequisites: json(c.prerequisite_concept_ids.map(id => mapped.get(id)!)), sourceChunks: json(c.source_chunk_ids) }))`

Returns:

- L67: `(void)`

### anonymous@78:124

Source lines 78–78; nested in `anonymous@61:34`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L78: `s.concept_ids.map(id => mapped.get(id))`

Returns:

- L78: `({ id: s.section_id, title: s.title, conceptIds: s.concept_ids.map(id => mapped.get(id)) })`

### anonymous@78:196

Source lines 78–78; nested in `anonymous@78:124`. Synchronous function; may return a Promise.

Inputs: `id`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L78: `mapped.get(id)`

Returns:

- L78: `mapped.get(id)`

### anonymous@79:39

Source lines 79–79; nested in `anonymous@61:34`. Synchronous function; may return a Promise.

Inputs: `c`, `position`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L79: `mapped.get(c.concept_id)`
- L79: `json(c.prerequisite_concept_ids.map(id => mapped.get(id)!))`
- L79: `c.prerequisite_concept_ids.map(id => mapped.get(id)!)`
- L79: `json(c.source_chunk_ids)`

Returns:

- L79: `({ conceptId: mapped.get(c.concept_id)!, sourceLocalId: c.concept_id, position, prerequisites: json(c.prerequisite_concept_ids.map(id => mapped.get(id)!)), sourceChunks: json(c.source_chunk_ids) })`

### anonymous@79:187

Source lines 79–79; nested in `anonymous@79:39`. Synchronous function; may return a Promise.

Inputs: `id`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L79: `mapped.get(id)`

Returns:

- L79: `mapped.get(id)!`

### queueIngestedLearningPlan

Source lines 84–88. Async function.

Inputs: `tx: Prisma.TransactionClient`, `materialId: string`.

Source comment: * Queue only; ingestion callback/reconciliation never performs analysis inline.

Direct database API call sites: **1** (`tx.revisionConceptAnalysisJob.upsert`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L86: `!flags.AI_V2_ENABLED || !flags.AI_INGEST_PIPELINE_ENABLED` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L85: `learningAiFlags()`
- L87: `tx.revisionConceptAnalysisJob.upsert({ where: { materialId }, update: { materialId }, create: { materialId, learningV2: true } })`

Returns:

- L86: `(void)`

## src/services/e-learning/learning-ai/policy.ts

[Open source](../../../../../src/services/e-learning/learning-ai/policy.ts) · 86 lines · server or shared module

Dependencies: `./capabilities`.

### misconceptionCode

Source lines 13–13. Synchronous function; may return a Promise.

Inputs: `label: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L13: `label.toLowerCase().trim().replace(/[^a-z0-9]+/g, "_").replace(/^_\|_$/g, "").slice(0, 60)`
- L13: `label.toLowerCase().trim().replace(/[^a-z0-9]+/g, "_").replace(/^_\|_$/g, "")`
- L13: `label.toLowerCase().trim().replace(/[^a-z0-9]+/g, "_")`
- L13: `label.toLowerCase().trim()`
- L13: `label.toLowerCase()`

Returns:

- L13: `label.toLowerCase().trim().replace(/[^a-z0-9]+/g, "_").replace(/^_\|_$/g, "").slice(0, 60)`

### computeMastery

Source lines 15–25. Synchronous function; may return a Promise.

Inputs: `evidence: Evidence[]`, `delivered: boolean`.

Source comment: * Chronological evidence; FSRS retention and model confidence are deliberately absent.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L16: `!evidence.length` → `return delivered ? "INTRODUCED" : "UNKNOWN";`
- L18: `(!last.correct && last.kind === "revision") || evidence.slice(-2).filter(e => !e.correct).length === 2 || recent.some(e => e.misconceptions.some(code => recent.filter(other => other.misconceptions.includes(code)).length >= 2))` → `return "NEEDS_REINFORCEMENT";`
- L21: `independent.length >= 2 && recent.every(e => !e.needsReview && e.misconceptions.length === 0)` → `{ return independent.some(e => e.kind === "transfer" || e.kind === "revision") ? "STRONG" : "UNDERSTOOD"; }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L17: `evidence.slice(-3)`
- L17: `evidence.at(-1)`
- L18: `evidence.slice(-2).filter(e => !e.correct)`
- L18: `evidence.slice(-2)`
- L19: `recent.some(e => e.misconceptions.some(code => recent.filter(other => other.misconceptions.includes(code)).length >= 2))`
- L20: `evidence.filter(e => e.correct && e.assistance === "independent" && ["adequate", "strong"].includes(e.reasoning) && !e.needsReview)`
- L21: `recent.every(e => !e.needsReview && e.misconceptions.length === 0)`
- L22: `independent.some(e => e.kind === "transfer" \|\| e.kind === "revision")`

Returns:

- L16: `delivered ? "INTRODUCED" : "UNKNOWN"`
- L19: `"NEEDS_REINFORCEMENT"`
- L22: `independent.some(e => e.kind === "transfer" \|\| e.kind === "revision") ? "STRONG" : "UNDERSTOOD"`
- L24: `"DEVELOPING"`

### anonymous@18:80

Source lines 18–18; nested in `computeMastery`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L18: `!e.correct`

### anonymous@19:17

Source lines 19–19; nested in `computeMastery`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `e.misconceptions.some(code => recent.filter(other => other.misconceptions.includes(code)).length >= 2)`

Returns:

- L19: `e.misconceptions.some(code => recent.filter(other => other.misconceptions.includes(code)).length >= 2)`

### anonymous@19:44

Source lines 19–19; nested in `anonymous@19:17`. Synchronous function; may return a Promise.

Inputs: `code`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `recent.filter(other => other.misconceptions.includes(code))`

Returns:

- L19: `recent.filter(other => other.misconceptions.includes(code)).length >= 2`

### anonymous@19:66

Source lines 19–19; nested in `anonymous@19:44`. Synchronous function; may return a Promise.

Inputs: `other`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `other.misconceptions.includes(code)`

Returns:

- L19: `other.misconceptions.includes(code)`

### anonymous@20:39

Source lines 20–20; nested in `computeMastery`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L20: `["adequate", "strong"].includes(e.reasoning)`

Returns:

- L20: `e.correct && e.assistance === "independent" && ["adequate", "strong"].includes(e.reasoning) && !e.needsReview`

### anonymous@21:47

Source lines 21–21; nested in `computeMastery`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L21: `!e.needsReview && e.misconceptions.length === 0`

### anonymous@22:29

Source lines 22–22; nested in `computeMastery`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L22: `e.kind === "transfer" \|\| e.kind === "revision"`

### developed

Source lines 26–26. Synchronous function; may return a Promise.

Inputs: `value: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L26: `["DEVELOPING", "UNDERSTOOD", "STRONG"].includes(value)`

Returns:

- L26: `["DEVELOPING", "UNDERSTOOD", "STRONG"].includes(value)`

### allowedActions

Source lines 32–44. Synchronous function; may return a Promise.

Inputs: `s: LearningState`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L33: `s.pendingReview` → `return ["FLAG_FOR_REVIEW", "CONTINUE_CONVERSATION", ...(s.attemptActive ? ["GIVE_HINT" as const] : [])];`
- L35: `s.consecutiveReinforce < 2` → `allowed.push("REINFORCE_CONCEPT", "ADDRESS_MISCONCEPTION");`
- L36: `s.explained` → `allowed.push("SHOW_GUIDED_EXAMPLE");`
- L37: `s.explained && !s.attemptActive` → `allowed.push("GENERATE_PRACTICE", "REASONING_EXERCISE");`
- L38: `s.explained && !s.attemptActive && developed(s.mastery)` → `allowed.push("TRANSFER_TASK");`
- L39: `s.attemptActive` → `allowed.push("GIVE_HINT");`
- L40: `s.prerequisites.length` → `allowed.push("TEACH_PREREQUISITE");`
- L41: `s.explained && developed(s.mastery) && s.prerequisitesReady && s.next` → `allowed.push("ADVANCE_TO_NEXT_CONCEPT");`
- L42: `s.allHandled && s.prerequisitesReady` → `allowed.push("COMPLETE_LESSON");`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L35: `allowed.push("REINFORCE_CONCEPT", "ADDRESS_MISCONCEPTION")`
- L36: `allowed.push("SHOW_GUIDED_EXAMPLE")`
- L37: `allowed.push("GENERATE_PRACTICE", "REASONING_EXERCISE")`
- L38: `developed(s.mastery)`
- L38: `allowed.push("TRANSFER_TASK")`
- L39: `allowed.push("GIVE_HINT")`
- L40: `allowed.push("TEACH_PREREQUISITE")`
- L41: `developed(s.mastery)`
- L41: `allowed.push("ADVANCE_TO_NEXT_CONCEPT")`
- L42: `allowed.push("COMPLETE_LESSON")`

Returns:

- L33: `["FLAG_FOR_REVIEW", "CONTINUE_CONVERSATION", ...(s.attemptActive ? ["GIVE_HINT" as const] : [])]`
- L43: `allowed`

### guardDecision

Source lines 47–58. Synchronous function; may return a Promise.

Inputs: `body: unknown`, `allowed: Action[]`, `state: LearningState`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L49: `!isObject(body) || !["ok", "degraded"].includes(String(body.status))` → `return fail("structure_invalid");`
- L50: `body.status === "degraded" || body.decision == null` → `return fail("upstream_degraded");`
- L52: `!isObject(d) || !actions.includes(d.action as Action) || typeof d.target_concept_id !== "string" || typeof d.reason_code !== "string" || typeof d.rationale !== "string" || typeof d.confidence !== "number" || !Number.isFinite(d.confidence) || d.confidence < 0 || d.confidence > 1 || (d.params !== undefined && !isObject(d.params))` → `return fail("structure_invalid");`
- L53: `!allowed.includes(d.action as Action)` → `return fail("action_not_allowed");`
- L54: `![state.current, ...state.prerequisites, ...(state.next ? [state.next] : [])].includes(d.target_concept_id) || (d.action === "TEACH_PREREQUISITE" ? !state.prerequisites.includes(d.target_concept_id) : d.action === "ADVANCE_TO_NEXT_CONCEPT" ? d.target_concept_id !== state.next : d.target_concept_id !== state.current)` → `return fail("target_not_reachable");`
- L56: `!/[\p{L}\p{N}]/u.test(d.rationale)` → `return fail("rationale_empty");`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L49: `isObject(body)`
- L49: `["ok", "degraded"].includes(String(body.status))`
- L49: `String(body.status)`
- L49: `fail("structure_invalid")`
- L50: `fail("upstream_degraded")`
- L52: `isObject(d)`
- L52: `actions.includes(d.action as Action)`
- L52: `Number.isFinite(d.confidence)`
- L52: `isObject(d.params)`
- L52: `fail("structure_invalid")`
- L53: `allowed.includes(d.action as Action)`
- L53: `fail("action_not_allowed")`
- L54: `[state.current, ...state.prerequisites, ...(state.next ? [state.next] : [])].includes(d.target_concept_id)`
- L55: `state.prerequisites.includes(d.target_concept_id)`
- L55: `fail("target_not_reachable")`
- L56: `/[\p{L}\p{N}]/u.test(d.rationale)`
- L56: `fail("rationale_empty")`
- L57: `isObject(d.params)`

Returns:

- L49: `fail("structure_invalid")`
- L50: `fail("upstream_degraded")`
- L52: `fail("structure_invalid")`
- L53: `fail("action_not_allowed")`
- L55: `fail("target_not_reachable")`
- L56: `fail("rationale_empty")`
- L57: `{ ok: true, decision: { action: d.action as Action, target_concept_id: d.target_concept_id, reason_code: d.reason_code, rationale: d.rationale, confidence: d.confidence, params: isObject(d.params) ? d.params : {} } }`

### fail

Source lines 48–48; nested in `guardDecision`. Synchronous function; may return a Promise.

Inputs: `reason: GuardReason`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L48: `({ ok: false as const, reason, status: "degraded" as const, decision: null, usage: { model_calls: 0 as const } })`

### fallback

Source lines 60–80. Synchronous function; may return a Promise.

Inputs: `trigger: Trigger`, `state: LearningState`, `allowed: Action[]`, `evidence?: Evidence`.

Source comment: * Supplied Study Zone §12.4. Guard the fallback exactly like a model decision.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L75: `!allowed.includes(action)` → `action = "FLAG_FOR_REVIEW";`
- L76: `!allowed.includes(action)` → `return null;`
- L78: `!target` → `return null;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L67: `["adequate", "strong"].includes(evidence.reasoning)`
- L68: `developed(state.mastery)`
- L75: `allowed.includes(action)`
- L76: `allowed.includes(action)`

Returns:

- L76: `null`
- L78: `null`
- L79: `{ action, target_concept_id: target, params: {}, reason_code: "LOCAL_FALLBACK", rationale: "Local learning policy selected the next permitted activity.", confidence: 0 }`

### hintLevel

Source lines 81–85. Synchronous function; may return a Promise.

Inputs: `previous: number[]`, `explicit: boolean`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L83: `level > 6 || (level === 5 && previous.length < 3 && !explicit) || (level === 6 && !explicit)` → `throw new Error("HINT_ESCALATION_REQUIRES_CONFIRMATION");`
- L83: throws `new Error("HINT_ESCALATION_REQUIRES_CONFIRMATION")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L82: `Math.max(0, ...previous)`

Returns:

- L84: `level`

## src/services/e-learning/learning-ai/review-evidence.ts

[Open source](../../../../../src/services/e-learning/learning-ai/review-evidence.ts) · 25 lines · server or shared module

Dependencies: `@/generated/prisma-elearning`, `./flags`, `./policy`, `./plans`, `./snapshot`, `./capabilities`.

### recordLearningRevision

Source lines 8–24. Async function.

Inputs: `tx: Prisma.TransactionClient`, `studentId: string`, `reviewLogId: string`, `itemId: string`.

Source comment: * Evaluated revision results affect mastery; a student's FSRS self-rating never does.

Direct database API call sites: **6** (`tx.revisionSessionItem.findFirst`, `tx.learningCoverage.findUnique`, `tx.$queryRaw`, `tx.learningEvaluation.create`, `tx.learningEvaluation.findMany`, `tx.learningMastery.upsert`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L9: `!learningAiFlags().AI_V2_ENABLED` → `return;`
- L12: `!item || !isObject(context) || typeof context._learningPlanId !== "string" || !isObject(item.evaluation) || item.evaluation.needs_review !== false` → `return;`
- L15: `!coverage` → `return;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L9: `learningAiFlags()`
- L10: `tx.revisionSessionItem.findFirst({ where: { id: itemId, session: { studentId } }, include: { coverageEvent: true } })`
- L12: `isObject(context)`
- L12: `isObject(item.evaluation)`
- L14: `tx.learningCoverage.findUnique({ where: { studentId_planId_conceptId: { studentId, planId, conceptId } } })`
- L16: `tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${`mastery:${studentId}:${planId}:${conceptId}`}))::text``
- L18: `["strong", "adequate", "weak", "absent"].includes(String(e.reasoning_quality))`
- L18: `String(e.reasoning_quality)`
- L18: `Array.isArray(e.misconceptions)`
- L18: `(e.misconceptions as unknown[]).filter(isObject).flatMap(m => typeof m.label === "string" ? [misconceptionCode(m.label)] : [])`
- L18: `(e.misconceptions as unknown[]).filter(isObject)`
- L19: `tx.learningEvaluation.create({ data: { reviewLogId, studentId, planId, conceptId, attemptId: item.coverageEvent.practiceAttemptId, answer: item.answer ?? "", reasoning: item.reasoning ?? "", evidence: json(evidence), evaluation: json(e) } })`
- L19: `json(evidence)`
- L19: `json(e)`
- L20: `tx.learningEvaluation.findMany({ where: { studentId, planId, conceptId }, select: { evidence: true }, orderBy: { createdAt: "desc" }, take: 100 })`
- L21: `computeMastery(history.reverse().map(r => r.evidence as unknown as Evidence), true)`
- L21: `history.reverse().map(r => r.evidence as unknown as Evidence)`
- L21: `history.reverse()`
- L22: `tx.learningMastery.upsert({ where: { studentId_planId_conceptId: { studentId, planId, conceptId } }, create: { studentId, planId, conceptId, status }, update: { status } })`
- L23: `dirtySnapshot(tx, studentId, coverage.offeringId)`

Returns:

- L9: `(void)`
- L12: `(void)`
- L15: `(void)`

### anonymous@18:389

Source lines 18–18; nested in `recordLearningRevision`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L18: `misconceptionCode(m.label)`

Returns:

- L18: `typeof m.label === "string" ? [misconceptionCode(m.label)] : []`

### anonymous@21:55

Source lines 21–21; nested in `recordLearningRevision`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L21: `r.evidence as unknown as Evidence`

## src/services/e-learning/learning-ai/revision.ts

[Open source](../../../../../src/services/e-learning/learning-ai/revision.ts) · 31 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `./flags`, `./lessons`, `../revision-questions/policy`.

### queueEligibleLearningRevision

Source lines 6–30. Async function.

Inputs: `studentId: string`, `runId: string`.

Source comment: * Readiness signals are advisory. Reuse the existing job, bank and FSRS paths; never generate here.

Direct database API call sites: **3** (`elearningDb.learningCoverage.findMany`, `elearningDb.revisionTeachingEvent.findMany`, `elearningDb.$transaction`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L7: `!learningAiFlags().REVISION_PIPELINE_ENABLED` → `return { queued: 0 };`
- L10: `!coverage.length` → `return { queued: 0 };`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L7: `learningAiFlags()`
- L8: `ownedRun(studentId, runId)`
- L9: `elearningDb.learningCoverage.findMany({ where: { studentId, planId: run.planId }, select: { conceptId: true } })`
- L11: `elearningDb.revisionTeachingEvent.findMany({ where: { studentId, conceptId: { in: coverage.map(c => c.conceptId) } }, include: { practiceAttempt: true }, orderBy: { passedAt: "desc" }, take: 100 })`
- L11: `coverage.map(c => c.conceptId)`
- L12: `events.filter(e => teachingPassed(e.practiceAttempt.evaluation as unknown as Evaluation) && (e.context as Record<string, unknown>)._learningPlanId === run.planId)`
- L13: `new Map(eligible.reverse().map(e => [e.conceptId, e])).values()`
- L13: `eligible.reverse().map(e => [e.conceptId, e])`
- L13: `eligible.reverse()`
- L14: `Number(process.env.LEARNING_DAILY_NEW_QUESTION_LIMIT ?? "10")`
- L15: `Number.isSafeInteger(configured)`
- L16: `elearningDb.$transaction(async tx => { await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${`learning-revision:${studentId}`}))::text`; const now = new Date(); now.setUTCHours(0, 0, 0, 0); const cards = await tx.revisionStudentCard.count({ where: { studentId, createdAt: { gte: now } } }); const reserved = await tx.revisionGenerationJob.count({ where: { teachingEvent: { studentId }, status: {`

Returns:

- L7: `{ queued: 0 }`
- L10: `{ queued: 0 }`
- L16: `elearningDb.$transaction(async tx => { await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${`learning-revision:${studentId}`}))::text`; const now = new Date(); now.setUTCHours(0, 0, 0, 0); const cards = await tx.revisionStudentCard.count({ where: { studentId, createdAt: { gte: now } } }); const reserved = await tx.revisionGenerationJob.count({ where: { teachingEvent: { studentId }, status: { in: ["PENDING", "PROCESSING", "NEEDS_REVIEW"] } } }); let capacity = Math.max(0, limit - cards - re`

### anonymous@11:119

Source lines 11–11; nested in `queueEligibleLearningRevision`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L11: `c.conceptId`

### anonymous@12:34

Source lines 12–12; nested in `queueEligibleLearningRevision`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L12: `teachingPassed(e.practiceAttempt.evaluation as unknown as Evaluation)`

Returns:

- L12: `teachingPassed(e.practiceAttempt.evaluation as unknown as Evaluation) && (e.context as Record<string, unknown>)._learningPlanId === run.planId`

### anonymous@13:55

Source lines 13–13; nested in `queueEligibleLearningRevision`. Synchronous function; may return a Promise.

Inputs: `e`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L13: `[e.conceptId, e]`

### anonymous@16:35

Source lines 16–29; nested in `queueEligibleLearningRevision`. Async function.

Inputs: `tx`.

Direct database API call sites: **5** (`tx.$queryRaw`, `tx.revisionStudentCard.count`, `tx.revisionGenerationJob.count`, `tx.revisionGenerationJob.findUnique`, `tx.revisionGenerationJob.create`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L23: `!capacity` → `break;`
- L25: `existing` → `continue;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L17: `tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${`learning-revision:${studentId}`}))::text``
- L18: `now.setUTCHours(0, 0, 0, 0)`
- L19: `tx.revisionStudentCard.count({ where: { studentId, createdAt: { gte: now } } })`
- L20: `tx.revisionGenerationJob.count({ where: { teachingEvent: { studentId }, status: { in: ["PENDING", "PROCESSING", "NEEDS_REVIEW"] } } })`
- L21: `Math.max(0, limit - cards - reserved)`
- L24: `tx.revisionGenerationJob.findUnique({ where: { teachingEventId: event.id } })`
- L26: `tx.revisionGenerationJob.create({ data: { teachingEventId: event.id, learningV2: true } })`

Returns:

- L28: `{ queued }`

## src/services/e-learning/learning-ai/snapshot.ts

[Open source](../../../../../src/services/e-learning/learning-ai/snapshot.ts) · 38 lines · server or shared module

Dependencies: `@/lib/database/elearning`, `@/generated/prisma-elearning`, `./capabilities`, `./plans`.

### dirtySnapshot

Source lines 6–8. Async function.

Inputs: `tx: Prisma.TransactionClient`, `studentId: string`, `offeringId: string`.

Direct database API call sites: **1** (`tx.learningSnapshot.upsert`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L7: `tx.learningSnapshot.upsert({ where: { studentId_offeringId: { studentId, offeringId } }, create: { studentId, offeringId, snapshot: {}, version: 1 }, update: { dirty: true, version: { increment: 1 } } })`

### boundedSnapshot

Source lines 9–14. Synchronous function; may return a Promise.

Inputs: `value: Record<string, unknown>`, `max = SNAPSHOT_MAX_BYTES`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L12: `Buffer.byteLength(JSON.stringify(result), "utf8") > max` → `return { schema_version: "1", stale: true, concepts: [] };`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L10: `Array.isArray(value.concepts)`
- L11: `Buffer.byteLength(JSON.stringify(result), "utf8")`
- L11: `JSON.stringify(result)`
- L11: `result.concepts.pop()`
- L12: `Buffer.byteLength(JSON.stringify(result), "utf8")`
- L12: `JSON.stringify(result)`

Returns:

- L12: `{ schema_version: "1", stale: true, concepts: [] }`
- L13: `result`

### preparedLearningSnapshot

Source lines 16–20. Async function.

Inputs: `studentId: string`, `offeringId: string`.

Source comment: * Single indexed lookup only; never rebuild from history on a chat request.

Direct database API call sites: **1** (`elearningDb.learningSnapshot.findUnique`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L17: `elearningDb.learningSnapshot.findUnique({ where: { studentId_offeringId: { studentId, offeringId } } })`
- L18: `Date.now()`
- L18: `row.preparedAt.getTime()`
- L19: `isObject(row.snapshot)`

Returns:

- L19: `{ ...(row && isObject(row.snapshot) ? row.snapshot : { schema_version: "1", concepts: [] }), stale }`

### refreshLearningSnapshots

Source lines 21–37. Async function.

Inputs: `limit = 5`.

Direct database API call sites: **5** (`elearningDb.learningSnapshot.findMany`, `elearningDb.learningLessonRun.findMany`, `elearningDb.learningMastery.findMany`, `elearningDb.learningCoverage.findMany`, `elearningDb.learningSnapshot.updateMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L22: `elearningDb.learningSnapshot.findMany({ where: { dirty: true }, orderBy: { updatedAt: "asc" }, take: limit })`
- L25: `elearningDb.learningLessonRun.findMany({ where: { studentId: row.studentId, offeringId: row.offeringId }, select: { planId: true, currentConceptId: true, status: true, updatedAt: true }, orderBy: { updatedAt: "desc" }, take: 5 })`
- L26: `runs.map(r => r.planId)`
- L27: `Promise.all([ elearningDb.learningMastery.findMany({ where: { studentId: row.studentId, planId: { in: plans } }, orderBy: { updatedAt: "desc" }, take: 30, select: { conceptId: true, planId: true, status: true, pendingReview: true, policyVersion: true } }), elearningDb.learningCoverage.findMany({ where: { studentId: row.studentId, planId: { in: plans } }, orderBy: { deliveredAt: "desc" }, take: 30,`
- L28: `elearningDb.learningMastery.findMany({ where: { studentId: row.studentId, planId: { in: plans } }, orderBy: { updatedAt: "desc" }, take: 30, select: { conceptId: true, planId: true, status: true, pendingReview: true, policyVersion: true } })`
- L29: `elearningDb.learningCoverage.findMany({ where: { studentId: row.studentId, planId: { in: plans } }, orderBy: { deliveredAt: "desc" }, take: 30, select: { conceptId: true, planId: true } })`
- L31: `mastery.sort((a, b) => Number(runs.some(r => r.currentConceptId === b.conceptId)) - Number(runs.some(r => r.currentConceptId === a.conceptId)) \|\| a.conceptId.localeCompare(b.conceptId)).map(m => ({ concept_id: m.conceptId, plan_id: m.planId, mastery: m.status, needs_review: m.pendingReview, policy_version: m.policyVersion, coverage: coverage.some(c => c.planId === m.planId && c.conceptId === m.con`
- L31: `mastery.sort((a, b) => Number(runs.some(r => r.currentConceptId === b.conceptId)) - Number(runs.some(r => r.currentConceptId === a.conceptId)) \|\| a.conceptId.localeCompare(b.conceptId))`
- L32: `boundedSnapshot({ schema_version: "1", scope: row.offeringId, version: row.version, stale: false, retention_is_mastery: false, runs: runs.map(r => ({ plan_id: r.planId, current_concept_id: r.currentConceptId, status: r.status })), concepts })`
- L32: `runs.map(r => ({ plan_id: r.planId, current_concept_id: r.currentConceptId, status: r.status }))`
- L33: `elearningDb.learningSnapshot.updateMany({ where: { id: row.id, version: row.version }, data: { snapshot: json(snapshot), dirty: false, preparedVersion: row.version, preparedAt: new Date() } })`
- L33: `json(snapshot)`

Returns:

- L36: `refreshed`

### anonymous@26:28

Source lines 26–26; nested in `refreshLearningSnapshots`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L26: `r.planId`

### anonymous@31:35

Source lines 31–31; nested in `refreshLearningSnapshots`. Synchronous function; may return a Promise.

Inputs: `a`, `b`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L31: `Number(runs.some(r => r.currentConceptId === b.conceptId))`
- L31: `runs.some(r => r.currentConceptId === b.conceptId)`
- L31: `Number(runs.some(r => r.currentConceptId === a.conceptId))`
- L31: `runs.some(r => r.currentConceptId === a.conceptId)`
- L31: `a.conceptId.localeCompare(b.conceptId)`

Returns:

- L31: `Number(runs.some(r => r.currentConceptId === b.conceptId)) - Number(runs.some(r => r.currentConceptId === a.conceptId)) \|\| a.conceptId.localeCompare(b.conceptId)`

### anonymous@31:62

Source lines 31–31; nested in `anonymous@31:35`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L31: `r.currentConceptId === b.conceptId`

### anonymous@31:123

Source lines 31–31; nested in `anonymous@31:35`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L31: `r.currentConceptId === a.conceptId`

### anonymous@31:212

Source lines 31–31; nested in `refreshLearningSnapshots`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L31: `coverage.some(c => c.planId === m.planId && c.conceptId === m.conceptId)`

Returns:

- L31: `({ concept_id: m.conceptId, plan_id: m.planId, mastery: m.status, needs_review: m.pendingReview, policy_version: m.policyVersion, coverage: coverage.some(c => c.planId === m.planId && c.conceptId === m.conceptId) ? "EXPLAINED" : "NOT_EXPLAINED" })`

### anonymous@31:371

Source lines 31–31; nested in `anonymous@31:212`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L31: `c.planId === m.planId && c.conceptId === m.conceptId`

### anonymous@32:164

Source lines 32–32; nested in `refreshLearningSnapshots`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L32: `({ plan_id: r.planId, current_concept_id: r.currentConceptId, status: r.status })`

## src/services/e-learning/learning-ai/worker.ts

[Open source](../../../../../src/services/e-learning/learning-ai/worker.ts) · 154 lines · server or shared module

Dependencies: `node:crypto`, `@/lib/database/elearning`, `@/generated/prisma-elearning`, `../revision-questions/worker`, `../revision-questions/policy`, `../revision-questions/eligibility`, `./client`, `./capabilities`, `./flags`, `./lessons`, `./policy`, `./executor`, `./plans`, `./snapshot`, `./revision`.

### claimLessonAction

Source lines 17–32. Async function.

Inputs: `studentId?: string`.

Direct database API call sites: **1** (`elearningDb.$transaction`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L18: `elearningDb.$transaction(async tx => { await tx.$queryRaw`SELECT pg_advisory_xact_lock(72419039)::text`; const stale = await tx.learningLessonAction.findMany({ where: { status: "PROCESSING", leaseUntil: { lt: new Date() } }, take: 20 }); for (const action of stale) { await tx.learningLessonAction.update({ where: { id: action.id }, data: { status: "UNCERTAIN", errorCode: "WORKER_OUTCOME_UNCERTAIN" `

Returns:

- L18: `elearningDb.$transaction(async tx => { await tx.$queryRaw`SELECT pg_advisory_xact_lock(72419039)::text`; const stale = await tx.learningLessonAction.findMany({ where: { status: "PROCESSING", leaseUntil: { lt: new Date() } }, take: 20 }); for (const action of stale) { await tx.learningLessonAction.update({ where: { id: action.id }, data: { status: "UNCERTAIN", errorCode: "WORKER_OUTCOME_UNCERTAIN" } }); await tx.learningLessonRun.updateMany({ where: { id: action.runId, version: action.runVersion `

### anonymous@18:35

Source lines 18–31; nested in `claimLessonAction`. Async function.

Inputs: `tx`.

Direct database API call sites: **9** (`tx.$queryRaw`, `tx.learningLessonAction.findMany`, `tx.learningLessonAction.update`, `tx.learningLessonRun.updateMany`, `tx.learningLessonAction.count`, `tx.revisionGenerationJob.count`, `tx.revisionConceptAnalysisJob.count`, `tx.learningLessonAction.findFirst`, `tx.learningLessonAction.update`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L27: `occupied >= 2` → `return null;`
- L29: `!row` → `return null;`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `tx.$queryRaw`SELECT pg_advisory_xact_lock(72419039)::text``
- L20: `tx.learningLessonAction.findMany({ where: { status: "PROCESSING", leaseUntil: { lt: new Date() } }, take: 20 })`
- L22: `tx.learningLessonAction.update({ where: { id: action.id }, data: { status: "UNCERTAIN", errorCode: "WORKER_OUTCOME_UNCERTAIN" } })`
- L23: `tx.learningLessonRun.updateMany({ where: { id: action.runId, version: action.runVersion }, data: { busy: false } })`
- L26: `tx.learningLessonAction.count({ where: { leaseToken: { not: null } } })`
- L26: `tx.revisionGenerationJob.count({ where: { claimToken: { not: null } } })`
- L26: `tx.revisionConceptAnalysisJob.count({ where: { claimToken: { not: null } } })`
- L28: `tx.learningLessonAction.findFirst({ where: { status: "PENDING", ...(studentId ? { run: { studentId } } : {}) }, orderBy: { createdAt: "asc" } })`
- L30: `tx.learningLessonAction.update({ where: { id: row.id }, data: { status: "PROCESSING", leaseToken: randomUUID(), leaseUntil: new Date(Date.now() + 210_000) } })`
- L30: `randomUUID()`
- L30: `Date.now()`

Returns:

- L27: `null`
- L29: `null`
- L30: `tx.learningLessonAction.update({ where: { id: row.id }, data: { status: "PROCESSING", leaseToken: randomUUID(), leaseUntil: new Date(Date.now() + 210_000) } })`

### decide

Source lines 33–60. Async function.

Inputs: `scope: Scope`, `queued: LearningLessonAction`.

Direct database API call sites: **4** (`elearningDb.learningEvaluation.findMany`, `elearningDb.learningHintEvent.count`, `elearningDb.revisionPracticeAttempt.count`, `elearningDb.orchestratorDecision.upsert`). Recognized external service call sites: **1**. These are syntactic counts, not runtime totals.

Branches and failures:

- L42: `info.allowed.length` → `{ try { body = (await callAi("NEXT_ACTION", { schema_version: "1", operation: "NEXT_ACTION", trigger: queued.trigger, student_context: snapshot, current: { course_offering_id: scope.run.offeringId, lesson_run_id: scope.run.id, stage: "LEARNING", concept: { concept_id: current.id, title: current.title, description: current.description, coverage: info.state.explained ? "EXPLAINED" : "NOT_EXPLAINED",`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L34: `lessonState(scope.run)`
- L34: `learningAiFlags()`
- L35: `elearningDb.learningEvaluation.findMany({ where: { studentId: scope.run.studentId, planId: scope.run.planId, conceptId: info.state.current }, select: { evidence: true, evaluation: true }, orderBy: { createdAt: "desc" }, take: 3 })`
- L37: `preparedLearningSnapshot(scope.run.studentId, scope.run.offeringId)`
- L38: `elearningDb.learningHintEvent.count({ where: { studentId: scope.run.studentId, attemptId: info.attempt.id } })`
- L39: `elearningDb.revisionPracticeAttempt.count({ where: { studentId: scope.run.studentId, conceptId: info.state.current } })`
- L40: `info.concepts.find(c => c.id === info.state.current)`
- L44: `callAi("NEXT_ACTION", { schema_version: "1", operation: "NEXT_ACTION", trigger: queued.trigger, student_context: snapshot, current: { course_offering_id: scope.run.offeringId, lesson_run_id: scope.run.id, stage: "LEARNING", concept: { concept_id: current.id, title: current.title, description: current.description, coverage: info.state.explained ? "EXPLAINED" : "NOT_EXPLAINED", mastery: info.state.m`
- L46: `info.state.prerequisites.map(id => { const c = info.concepts.find(c => c.id === id)!; return { concept_id: id, title: c.title, coverage: info.coverage.some(c => c.conceptId === id) ? "EXPLAINED" : "NOT_EXPLAINED", mastery: info.mastery.find(m => m.conceptId === id)?.status ?? "UNKNOWN" }; })`
- L47: `info.concepts.find(c => c.id === info.state.next)`
- L49: `evidenceRows.map(r => { const e = r.evidence as unknown as Evidence; return { result: e.correct ? "correct" : "incorrect", reasoning_quality: e.reasoning, misconceptions: isObject(r.evaluation) && Array.isArray(r.evaluation.misconceptions) ? (r.evaluation.misconceptions as unknown[]).filter(isObject).map(m => ({ code: m.code, label: m.label })) : [], needs_review: e.needsReview, assistance: { assi`
- L54: `guardDecision(body, info.allowed, info.state)`
- L55: `fallback(queued.trigger as Trigger, info.state, info.allowed, latest)`
- L56: `isObject(body)`
- L56: `Array.isArray(body.signals)`
- L56: `body.signals.filter((s): s is string => typeof s === "string").slice(0, 20)`
- L56: `body.signals.filter((s): s is string => typeof s === "string")`
- L58: `elearningDb.orchestratorDecision.upsert({ where: { actionId: queued.id }, update: {}, create: { actionId: queued.id, requestId: queued.requestId, mode: flags.orchestratorMode, trigger: queued.trigger, allowed: json(info.allowed), decision: guarded.ok ? json(guarded.decision) : undefined, signals: json(signals), status: guarded.ok ? "ok" : "degraded", guardReason: transportReason ?? (!guarded.ok ? `
- L58: `json(info.allowed)`
- L58: `json(guarded.decision)`
- L58: `json(signals)`
- L59: `signals.includes("CONCEPT_READY_FOR_REVISION")`

Returns:

- L59: `{ decision, shadow, signal: guarded.ok && signals.includes("CONCEPT_READY_FOR_REVISION") }`

### anonymous@40:38

Source lines 40–40; nested in `decide`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L40: `c.id === info.state.current`

### anonymous@46:55

Source lines 46–46; nested in `decide`. Synchronous function; may return a Promise.

Inputs: `id`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L46: `info.concepts.find(c => c.id === id)`
- L46: `info.coverage.some(c => c.conceptId === id)`
- L46: `info.mastery.find(m => m.conceptId === id)`

Returns:

- L46: `{ concept_id: id, title: c.title, coverage: info.coverage.some(c => c.conceptId === id) ? "EXPLAINED" : "NOT_EXPLAINED", mastery: info.mastery.find(m => m.conceptId === id)?.status ?? "UNKNOWN" }`

### anonymous@46:92

Source lines 46–46; nested in `anonymous@46:55`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L46: `c.id === id`

### anonymous@46:182

Source lines 46–46; nested in `anonymous@46:55`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L46: `c.conceptId === id`

### anonymous@46:267

Source lines 46–46; nested in `anonymous@46:55`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L46: `m.conceptId === id`

### anonymous@47:102

Source lines 47–47; nested in `decide`. Synchronous function; may return a Promise.

Inputs: `c`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L47: `c.id === info.state.next`

### anonymous@49:43

Source lines 49–49; nested in `decide`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L49: `isObject(r.evaluation)`
- L49: `Array.isArray(r.evaluation.misconceptions)`
- L49: `(r.evaluation.misconceptions as unknown[]).filter(isObject).map(m => ({ code: m.code, label: m.label }))`
- L49: `(r.evaluation.misconceptions as unknown[]).filter(isObject)`

Returns:

- L49: `{ result: e.correct ? "correct" : "incorrect", reasoning_quality: e.reasoning, misconceptions: isObject(r.evaluation) && Array.isArray(r.evaluation.misconceptions) ? (r.evaluation.misconceptions as unknown[]).filter(isObject).map(m => ({ code: m.code, label: m.label })) : [], needs_review: e.needsReview, assistance: { assisted: e.assistance !== "independent", bucket: e.assistance } }`

### anonymous@49:332

Source lines 49–49; nested in `anonymous@49:43`. Synchronous function; may return a Promise.

Inputs: `m`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L49: `({ code: m.code, label: m.label })`

### anonymous@56:87

Source lines 56–56; nested in `decide`. Synchronous function; may return a Promise.

Inputs: `s`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L56: `typeof s === "string"`

### publish

Source lines 61–102. Async function.

Inputs: `scope: Scope`, `queued: LearningLessonAction`, `output: Execution`.

Direct database API call sites: **1** (`elearningDb.$transaction`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L63: `elearningDb.$transaction(async tx => { const currentMaterial = await tx.courseMaterial.findUniqueOrThrow({ where: { id: material.id } }); if (currentMaterial.aiIngestStatus !== "INGESTED" \|\| sourceFingerprint(currentMaterial) !== run.plan.version.fingerprint) throw new Error("MATERIAL_CHANGED"); const owned = await tx.learningLessonRun.findFirst({ where: { id: run.id, version: queued.runVersion, s`

Returns:

- L63: `elearningDb.$transaction(async tx => { const currentMaterial = await tx.courseMaterial.findUniqueOrThrow({ where: { id: material.id } }); if (currentMaterial.aiIngestStatus !== "INGESTED" \|\| sourceFingerprint(currentMaterial) !== run.plan.version.fingerprint) throw new Error("MATERIAL_CHANGED"); const owned = await tx.learningLessonRun.findFirst({ where: { id: run.id, version: queued.runVersion, studentId: run.studentId, busy: true } }); if (!owned) throw new Error("RUN_VERSION_CHANGED"); const `

### anonymous@63:35

Source lines 63–101; nested in `publish`. Async function.

Inputs: `tx`.

Direct database API call sites: **17** (`tx.courseMaterial.findUniqueOrThrow`, `tx.learningLessonRun.findFirst`, `tx.learningLessonAction.updateMany`, `tx.revisionConcept.findUniqueOrThrow`, `tx.revisionPracticeAttempt.create`, `tx.learningLessonAction.update`, `tx.learningHintEvent.create`, `tx.$queryRaw`, `tx.learningEvaluation.create`, `tx.revisionPracticeAttempt.updateMany`, `tx.learningEvaluation.findMany`, `tx.learningCoverage.findUnique`, `tx.revisionTeachingEvent.create`, `tx.learningMastery.upsert`, `tx.learningLessonRun.update`, `tx.learningLessonRun.update`, `tx.learningLessonAction.create`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L65: `currentMaterial.aiIngestStatus !== "INGESTED" || sourceFingerprint(currentMaterial) !== run.plan.version.fingerprint` → `throw new Error("MATERIAL_CHANGED");`
- L65: throws `new Error("MATERIAL_CHANGED")`
- L67: `!owned` → `throw new Error("RUN_VERSION_CHANGED");`
- L67: throws `new Error("RUN_VERSION_CHANGED")`
- L69: `!fence.count` → `throw new Error("ACTION_LEASE_LOST");`
- L69: throws `new Error("ACTION_LEASE_LOST")`
- L71: `output.question` → `{ const attempt = await tx.revisionPracticeAttempt.create({ data: { studentId: run.studentId, conceptId: output.conceptId, requestKey: queued.requestId, requestHash: queued.requestHash, question: json({ ...output.question, _sourceFingerprint: sourceFingerprint(material) }) } }); await tx.learningLessonAction.update({ where: { id: queued.id }, data: { attemptId: attempt.id } }); }`
- L75: `output.hint && queued.attemptId` → `await tx.learningHintEvent.create({ data: { studentId: run.studentId, attemptId: queued.attemptId, actionId: queued.id, ...output.hint } });`
- L77: `output.evaluation && output.evidence && !output.evidence.needsReview && queued.attemptId` → `{ await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${`mastery:${run.studentId}:${run.planId}:${output.conceptId}`}))::text`; const input = queued.input as Record<string, string>; await tx.learningEvaluation.create({ data: { actionId: queued.id, studentId: run.studentId, planId: run.planId, conceptId: output.conceptId, attemptId: queued.attemptId, answer: input.answer, reasoning: input.reas`
- L82: `!evaluated.count` → `throw new Error("ATTEMPT_ALREADY_EVALUATED");`
- L82: throws `new Error("ATTEMPT_ALREADY_EVALUATED")`
- L86: `covered && teachingPassed(output.evaluation as unknown as Evaluation)` → `await tx.revisionTeachingEvent.create({ data: { studentId: run.studentId, conceptId: concept.id, practiceAttemptId: queued.attemptId, taughtSummary: `${concept.description.slice(0, 1400)}\nLearning objective: ${concept.learningObjective.slice(0, 500)}`, context: json({ _learningPlanId: run.planId, _learningCourseId: run.courseId, _sourceFingerprint: sourceFingerprint(material), subject: concept.su`
- L90: `mastery || output.pause || ["REINFORCE_CONCEPT", "GENERATE_PRACTICE", "SHOW_GUIDED_EXAMPLE"].includes(output.action)` → `{ const key = { studentId: run.studentId, planId: run.planId, conceptId: output.conceptId }; await tx.learningMastery.upsert({ where: { studentId_planId_conceptId: key }, create: { ...key, status: mastery ?? "UNKNOWN", pendingReview: output.pause ?? false, consecutiveReinforce: output.action === "REINFORCE_CONCEPT" ? 1 : 0 }, update: { ...(mastery ? { status: mastery } : {}), ...(output.pause ? { `
- L97: `output.action === "ADVANCE_TO_NEXT_CONCEPT" && output.moveTo` → `{ await tx.learningLessonRun.update({ where: { id: run.id }, data: { busy: true, version: { increment: 1 } } }); await tx.learningLessonAction.create({ data: { requestId: randomUUID(), requestHash: queued.requestHash, runId: run.id, runVersion: queued.runVersion + 1, conceptId: output.moveTo, command: "explain", trigger: "CONCEPT_OPENED", action: "EXPLAIN_CONCEPT", input: {} } }); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L64: `tx.courseMaterial.findUniqueOrThrow({ where: { id: material.id } })`
- L65: `sourceFingerprint(currentMaterial)`
- L66: `tx.learningLessonRun.findFirst({ where: { id: run.id, version: queued.runVersion, studentId: run.studentId, busy: true } })`
- L68: `tx.learningLessonAction.updateMany({ where: { id: queued.id, leaseToken: queued.leaseToken, status: "PROCESSING", leaseUntil: { gt: new Date() } }, data: { status: "COMPLETED", completedAt: new Date(), leaseToken: null, leaseUntil: null, action: output.action, conceptId: output.conceptId, result: json(output.result), ...(output.privateResult ? { privateResult: json(output.privateResult) } : {}) } `
- L68: `json(output.result)`
- L68: `json(output.privateResult)`
- L70: `tx.revisionConcept.findUniqueOrThrow({ where: { id: output.conceptId } })`
- L72: `tx.revisionPracticeAttempt.create({ data: { studentId: run.studentId, conceptId: output.conceptId, requestKey: queued.requestId, requestHash: queued.requestHash, question: json({ ...output.question, _sourceFingerprint: sourceFingerprint(material) }) } })`
- L72: `json({ ...output.question, _sourceFingerprint: sourceFingerprint(material) })`
- L72: `sourceFingerprint(material)`
- L73: `tx.learningLessonAction.update({ where: { id: queued.id }, data: { attemptId: attempt.id } })`
- L75: `tx.learningHintEvent.create({ data: { studentId: run.studentId, attemptId: queued.attemptId, actionId: queued.id, ...output.hint } })`
- L78: `tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${`mastery:${run.studentId}:${run.planId}:${output.conceptId}`}))::text``
- L80: `tx.learningEvaluation.create({ data: { actionId: queued.id, studentId: run.studentId, planId: run.planId, conceptId: output.conceptId, attemptId: queued.attemptId, answer: input.answer, reasoning: input.reasoning, evaluation: json(output.evaluation), evidence: json(output.evidence) } })`
- L80: `json(output.evaluation)`
- L80: `json(output.evidence)`
- L81: `tx.revisionPracticeAttempt.updateMany({ where: { id: queued.attemptId, studentId: run.studentId, evaluatedAt: null }, data: { evaluation: json(output.evaluation), answerHash: queued.requestHash, evaluatedAt: new Date() } })`
- L81: `json(output.evaluation)`
- L83: `tx.learningEvaluation.findMany({ where: { studentId: run.studentId, planId: run.planId, conceptId: output.conceptId }, orderBy: { createdAt: "desc" }, take: 100, select: { evidence: true } })`
- L84: `tx.learningCoverage.findUnique({ where: { studentId_planId_conceptId: { studentId: run.studentId, planId: run.planId, conceptId: output.conceptId } } })`
- L85: `computeMastery(history.reverse().map(r => r.evidence as unknown as Evidence), !!covered)`
- L85: `history.reverse().map(r => r.evidence as unknown as Evidence)`
- L85: `history.reverse()`
- L86: `teachingPassed(output.evaluation as unknown as Evaluation)`
- L86: `tx.revisionTeachingEvent.create({ data: { studentId: run.studentId, conceptId: concept.id, practiceAttemptId: queued.attemptId, taughtSummary: `${concept.description.slice(0, 1400)}\nLearning objective: ${concept.learningObjective.slice(0, 500)}`, context: json({ _learningPlanId: run.planId, _learningCourseId: run.courseId, _sourceFingerprint: sourceFingerprint(material), subject: concept.subject,`
- L87: `concept.description.slice(0, 1400)`
- L87: `concept.learningObjective.slice(0, 500)`
- L88: `json({ _learningPlanId: run.planId, _learningCourseId: run.courseId, _sourceFingerprint: sourceFingerprint(material), subject: concept.subject, curriculum: concept.curriculum, level: concept.level, topic: concept.topic, concept_id: concept.id, concept_title: concept.description.slice(0, 2000), language: concept.language })`
- L88: `sourceFingerprint(material)`
- L88: `concept.description.slice(0, 2000)`
- L90: `["REINFORCE_CONCEPT", "GENERATE_PRACTICE", "SHOW_GUIDED_EXAMPLE"].includes(output.action)`
- L92: `tx.learningMastery.upsert({ where: { studentId_planId_conceptId: key }, create: { ...key, status: mastery ?? "UNKNOWN", pendingReview: output.pause ?? false, consecutiveReinforce: output.action === "REINFORCE_CONCEPT" ? 1 : 0 }, update: { ...(mastery ? { status: mastery } : {}), ...(output.pause ? { pendingReview: true } : {}), consecutiveReinforce: output.action === "REINFORCE_CONCEPT" ? { increm`
- L94: `tx.learningLessonRun.update({ where: { id: run.id }, data: { busy: false, ...(output.moveTo ? { currentConceptId: output.moveTo } : {}), ...(output.complete ? { status: "COMPLETED" } : output.pause ? { status: "PAUSED" } : {}) } })`
- L95: `dirtySnapshot(tx, run.studentId, run.offeringId)`
- L98: `tx.learningLessonRun.update({ where: { id: run.id }, data: { busy: true, version: { increment: 1 } } })`
- L99: `tx.learningLessonAction.create({ data: { requestId: randomUUID(), requestHash: queued.requestHash, runId: run.id, runVersion: queued.runVersion + 1, conceptId: output.moveTo, command: "explain", trigger: "CONCEPT_OPENED", action: "EXPLAIN_CONCEPT", input: {} } })`
- L99: `randomUUID()`

### anonymous@85:54

Source lines 85–85; nested in `anonymous@63:35`. Synchronous function; may return a Promise.

Inputs: `r`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L85: `r.evidence as unknown as Evidence`

### processLessonAction

Source lines 103–136. Async function.

Inputs: `queued: LearningLessonAction`.

Direct database API call sites: **2** (`elearningDb.learningLessonRun.findUniqueOrThrow`, `elearningDb.$transaction`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L107: `scope.run.version !== queued.runVersion` → `throw new Error("RUN_VERSION_CHANGED");`
- L107: throws `new Error("RUN_VERSION_CHANGED")`
- L110: `queued.command === "next"` → `{ if (learningAiFlags().orchestratorMode === "off") return problem("ORCHESTRATOR_DISABLED", "The orchestrator was disabled before this activity ran."); const selected = await decide(scope, queued); if (selected.shadow) { await publish(scope, queued, { action: "CONTINUE_CONVERSATION", conceptId: target, result: { message: "Recommendation recorded in shadow mode. Choose an activity to continue.", sh`
- L111: `learningAiFlags().orchestratorMode === "off"` → `return problem("ORCHESTRATOR_DISABLED", "The orchestrator was disabled before this activity ran.");`
- L113: `selected.shadow` → `{ await publish(scope, queued, { action: "CONTINUE_CONVERSATION", conceptId: target, result: { message: "Recommendation recorded in shadow mode. Choose an activity to continue.", shadow: true } }); return; }`
- L116: `!selected.decision` → `return problem("NO_SAFE_ACTION", "No safe learning activity is available.");`
- L119: `!action` → `throw new Error("UNKNOWN_ACTION");`
- L119: throws `new Error("UNKNOWN_ACTION")`
- L121: `action !== "EVALUATE_PRACTICE" && !current.allowed.includes(action)` → `return problem("ACTION_NOT_ALLOWED", "This activity is no longer permitted.");`
- L124: `fresh.run.version !== queued.runVersion` → `throw new Error("RUN_VERSION_CHANGED");`
- L124: throws `new Error("RUN_VERSION_CHANGED")`
- L126: `readiness || output.complete` → `await queueEligibleLearningRevision(scope.run.studentId, scope.run.id);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L105: `elearningDb.learningLessonRun.findUniqueOrThrow({ where: { id: queued.runId }, select: { studentId: true } })`
- L106: `ownedRun(row.studentId, queued.runId)`
- L108: `actionForCommand(queued.command)`
- L111: `learningAiFlags()`
- L111: `problem("ORCHESTRATOR_DISABLED", "The orchestrator was disabled before this activity ran.")`
- L112: `decide(scope, queued)`
- L114: `publish(scope, queued, { action: "CONTINUE_CONVERSATION", conceptId: target, result: { message: "Recommendation recorded in shadow mode. Choose an activity to continue.", shadow: true } })`
- L116: `problem("NO_SAFE_ACTION", "No safe learning activity is available.")`
- L120: `lessonState(scope.run)`
- L121: `current.allowed.includes(action)`
- L121: `problem("ACTION_NOT_ALLOWED", "This activity is no longer permitted.")`
- L122: `executeLearningAction(scope, queued, action, target)`
- L123: `ownedRun(scope.run.studentId, scope.run.id)`
- L125: `publish(fresh, queued, output)`
- L126: `queueEligibleLearningRevision(scope.run.studentId, scope.run.id)`
- L128: `["UPSTREAM_UNCERTAIN", "REQUEST_NOT_REPLAYABLE", "REQUEST_IN_PROGRESS"].includes(error.code)`
- L129: `isObject(error)`
- L129: `error.code.slice(0, 80)`
- L130: `elearningDb.$transaction(async tx => { const fenced = await tx.learningLessonAction.updateMany({ where: { id: queued.id, leaseToken: queued.leaseToken, status: "PROCESSING" }, data: { status: uncertain ? "UNCERTAIN" : "FAILED", errorCode: code, ...(!uncertain ? { leaseToken: null, leaseUntil: null } : {}) } }); if (fenced.count) await tx.learningLessonRun.updateMany({ where: { id: queued.runId, ve`
- L134: `console.warn("[learning-ai] activity failed", { actionId: queued.id, code })`

Returns:

- L111: `problem("ORCHESTRATOR_DISABLED", "The orchestrator was disabled before this activity ran.")`
- L114: `(void)`
- L116: `problem("NO_SAFE_ACTION", "No safe learning activity is available.")`
- L121: `problem("ACTION_NOT_ALLOWED", "This activity is no longer permitted.")`

### anonymous@130:36

Source lines 130–133; nested in `processLessonAction`. Async function.

Inputs: `tx`.

Direct database API call sites: **2** (`tx.learningLessonAction.updateMany`, `tx.learningLessonRun.updateMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L132: `fenced.count` → `await tx.learningLessonRun.updateMany({ where: { id: queued.runId, version: queued.runVersion }, data: { busy: false } });`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L131: `tx.learningLessonAction.updateMany({ where: { id: queued.id, leaseToken: queued.leaseToken, status: "PROCESSING" }, data: { status: uncertain ? "UNCERTAIN" : "FAILED", errorCode: code, ...(!uncertain ? { leaseToken: null, leaseUntil: null } : {}) } })`
- L132: `tx.learningLessonRun.updateMany({ where: { id: queued.runId, version: queued.runVersion }, data: { busy: false } })`

### runLearningSweep

Source lines 137–153. Async function.

Inputs: `studentId?: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L139: `!flags.AI_V2_ENABLED` → `return { disabled: true };`
- L141: `action` → `await processLessonAction(action);`
- L144: `work?.type === "analysis"` → `await processConceptAnalysis(work.job);`
- L145: `flags.REVISION_PIPELINE_ENABLED` → `{ const revision = await claimRevisionWork({ learningOnly: true }); if (revision?.type === "generation") await processRevisionGeneration(revision.job); else if (revision?.type === "analysis") await processConceptAnalysis(revision.job); }`
- L147: `revision?.type === "generation"` → `await processRevisionGeneration(revision.job);`
- L148: `revision?.type === "analysis"` → `await processConceptAnalysis(revision.job);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L138: `learningAiFlags()`
- L140: `claimLessonAction(studentId)`
- L141: `processLessonAction(action)`
- L143: `claimRevisionWork({ analysisOnly: true, learningOnly: true })`
- L144: `processConceptAnalysis(work.job)`
- L146: `claimRevisionWork({ learningOnly: true })`
- L147: `processRevisionGeneration(revision.job)`
- L148: `processConceptAnalysis(revision.job)`
- L151: `refreshLearningSnapshots()`

Returns:

- L139: `{ disabled: true }`
- L152: `{ processed: action ? 1 : 0, snapshotsRefreshed: refreshed }`

