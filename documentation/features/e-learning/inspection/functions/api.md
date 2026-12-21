> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../../../README.md) and dated audit evidence for current paths and verification.

# E Learning api function reference

[Inspection guide](../README.md) · [Source inventory](../source-inventory.md)

Generated from TypeScript syntax. Entries include private helpers, components, event handlers, effects, and anonymous callbacks. Calls and guards are lexical source order, **not an execution trace**. Each function owns its immediate body; nested callbacks have separate entries. A database call site is not an SQL count. Imported helpers can add work. Full source links provide uncropped expressions.

## src/app/api/e-learning/admin/learning/route.ts

[Open source](../../../../src/app/api/e-learning/admin/learning/route.ts) · 49 lines · server or shared module

Dependencies: `node:crypto`, `next/navigation`, `@/lib/admin`, `@/lib/database/elearning`, `@/lib/service-error`, `../../stewart/shared`, `@/services/e-learning/learning-ai/lessons`, `@/services/e-learning/learning-ai/plans`, `@/services/e-learning/learning-ai/snapshot`.

### handle

Source lines 13–16. Async function.

Inputs: `work: (admin: Awaited<ReturnType<typeof requireAdmin>>) => Promise<unknown>`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L14: `requireAdmin()`
- L14: `requireLearning()`
- L14: `Response.json({ result: await work(admin) }, { headers })`
- L14: `work(admin)`
- L15: `unstable_rethrow(error)`
- L15: `Response.json({ error: error instanceof ServiceError ? error.message : "Learning operations are unavailable." }, { status: error instanceof ServiceError ? error.status : 503, headers })`

Returns:

- L14: `Response.json({ result: await work(admin) }, { headers })`
- L15: `Response.json({ error: error instanceof ServiceError ? error.message : "Learning operations are unavailable." }, { status: error instanceof ServiceError ? error.status : 503, headers })`

### GET

Source lines 17–23. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L18: `handle(async () => ({ pending: await elearningDb.learningLessonAction.groupBy({ by: ["status"], _count: true }), recent: await elearningDb.learningLessonAction.findMany({ where: { status: { in: ["FAILED", "UNCERTAIN"] } }, orderBy: { createdAt: "desc" }, take: 30, select: { id: true, runId: true, status: true, errorCode: true, leaseUntil: true, createdAt: true } }), reviews: await elearningDb.lear`

Returns:

- L18: `handle(async () => ({ pending: await elearningDb.learningLessonAction.groupBy({ by: ["status"], _count: true }), recent: await elearningDb.learningLessonAction.findMany({ where: { status: { in: ["FAILED", "UNCERTAIN"] } }, orderBy: { createdAt: "desc" }, take: 30, select: { id: true, runId: true, status: true, errorCode: true, leaseUntil: true, createdAt: true } }), reviews: await elearningDb.learningMastery.findMany({ where: { pendingReview: true }, take: 30, select: { studentId: true, planId: `

### anonymous@18:17

Source lines 18–22; nested in `GET`. Async function.

Inputs: none.

Direct database API call sites: **3** (`elearningDb.learningLessonAction.groupBy`, `elearningDb.learningLessonAction.findMany`, `elearningDb.learningMastery.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `elearningDb.learningLessonAction.groupBy({ by: ["status"], _count: true })`
- L20: `elearningDb.learningLessonAction.findMany({ where: { status: { in: ["FAILED", "UNCERTAIN"] } }, orderBy: { createdAt: "desc" }, take: 30, select: { id: true, runId: true, status: true, errorCode: true, leaseUntil: true, createdAt: true } })`
- L21: `elearningDb.learningMastery.findMany({ where: { pendingReview: true }, take: 30, select: { studentId: true, planId: true, conceptId: true, updatedAt: true } })`

Returns:

- L18: `({ pending: await elearningDb.learningLessonAction.groupBy({ by: ["status"], _count: true }), recent: await elearningDb.learningLessonAction.findMany({ where: { status: { in: ["FAILED", "UNCERTAIN"] } }, orderBy: { createdAt: "desc" }, take: 30, select: { id: true, runId: true, status: true, errorCode: true, leaseUntil: true, createdAt: true } }), reviews: await elearningDb.learningMastery.findMany({ where: { pendingReview: true }, take: 30, select: { studentId: true, planId: true, conceptId: tr`

### POST

Source lines 24–48. Async function.

Inputs: `request: Request`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L25: `handle(async admin => { const origin = request.headers.get("origin"); if (origin && origin !== new URL(request.url).origin) throw new ServiceError(403, "Cross-origin requests are not allowed."); if (request.headers.get("content-type")?.split(";")[0] !== "application/json") throw new ServiceError(415, "Send JSON."); const input = await (await boundedStewartRequest(request, 8192)).json(); if (!input`

Returns:

- L25: `handle(async admin => { const origin = request.headers.get("origin"); if (origin && origin !== new URL(request.url).origin) throw new ServiceError(403, "Cross-origin requests are not allowed."); if (request.headers.get("content-type")?.split(";")[0] !== "application/json") throw new ServiceError(415, "Send JSON."); const input = await (await boundedStewartRequest(request, 8192)).json(); if (!input \|\| !["resolve_review", "reconcile_uncertain"].includes(input.action) \|\| typeof input.runId !== "str`

### anonymous@25:17

Source lines 25–47; nested in `POST`. Async function.

Inputs: `admin`.

Direct database API call sites: **1** (`elearningDb.$transaction`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L26: `origin && origin !== new URL(request.url).origin` → `throw new ServiceError(403, "Cross-origin requests are not allowed.");`
- L26: throws `new ServiceError(403, "Cross-origin requests are not allowed.")`
- L27: `request.headers.get("content-type")?.split(";")[0] !== "application/json"` → `throw new ServiceError(415, "Send JSON.");`
- L27: throws `new ServiceError(415, "Send JSON.")`
- L29: `!input || !["resolve_review", "reconcile_uncertain"].includes(input.action) || typeof input.runId !== "string" || typeof input.reason !== "string" || !input.reason.trim() || input.reason.length > 1000` → `throw new ServiceError(400, "Provide the lesson, operation and review reason.");`
- L29: throws `new ServiceError(400, "Provide the lesson, operation and review reason.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L26: `request.headers.get("origin")`
- L27: `request.headers.get("content-type")?.split(";")`
- L27: `request.headers.get("content-type")`
- L28: `(await boundedStewartRequest(request, 8192)).json()`
- L28: `boundedStewartRequest(request, 8192)`
- L29: `["resolve_review", "reconcile_uncertain"].includes(input.action)`
- L29: `input.reason.trim()`
- L30: `elearningDb.$transaction(async tx => { await tx.$queryRaw`SELECT "id" FROM "LearningLessonRun" WHERE "id" = ${input.runId} FOR UPDATE`; const run = await tx.learningLessonRun.findUnique({ where: { id: input.runId } }); if (!run \|\| run.busy) throw new ServiceError(409, "Select an idle lesson."); if (input.action === "reconcile_uncertain") { if (input.providerStopped !== true \|\| typeof input.actionI`

Returns:

- L30: `elearningDb.$transaction(async tx => { await tx.$queryRaw`SELECT "id" FROM "LearningLessonRun" WHERE "id" = ${input.runId} FOR UPDATE`; const run = await tx.learningLessonRun.findUnique({ where: { id: input.runId } }); if (!run \|\| run.busy) throw new ServiceError(409, "Select an idle lesson."); if (input.action === "reconcile_uncertain") { if (input.providerStopped !== true \|\| typeof input.actionId !== "string") throw new ServiceError(400, "Confirm the provider operation has stopped before relea`

### anonymous@30:37

Source lines 30–46; nested in `anonymous@25:17`. Async function.

Inputs: `tx`.

Direct database API call sites: **6** (`tx.$queryRaw`, `tx.learningLessonRun.findUnique`, `tx.learningLessonAction.updateMany`, `tx.learningMastery.updateMany`, `tx.learningLessonAction.create`, `tx.learningLessonRun.update`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L33: `!run || run.busy` → `throw new ServiceError(409, "Select an idle lesson.");`
- L33: throws `new ServiceError(409, "Select an idle lesson.")`
- L34: `input.action === "reconcile_uncertain"` → `{ if (input.providerStopped !== true || typeof input.actionId !== "string") throw new ServiceError(400, "Confirm the provider operation has stopped before releasing its slot."); const released = await tx.learningLessonAction.updateMany({ where: { id: input.actionId, runId: run.id, status: "UNCERTAIN" }, data: { status: "FAILED", leaseToken: null, leaseUntil: null, errorCode: "OPERATOR_RECONCILED" `
- L35: `input.providerStopped !== true || typeof input.actionId !== "string"` → `throw new ServiceError(400, "Confirm the provider operation has stopped before releasing its slot.");`
- L35: throws `new ServiceError(400, "Confirm the provider operation has stopped before releasing its slot.")`
- L37: `!released.count` → `throw new ServiceError(409, "This activity is no longer awaiting reconciliation.");`
- L37: throws `new ServiceError(409, "This activity is no longer awaiting reconciliation.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L31: `tx.$queryRaw`SELECT "id" FROM "LearningLessonRun" WHERE "id" = ${input.runId} FOR UPDATE``
- L32: `tx.learningLessonRun.findUnique({ where: { id: input.runId } })`
- L36: `tx.learningLessonAction.updateMany({ where: { id: input.actionId, runId: run.id, status: "UNCERTAIN" }, data: { status: "FAILED", leaseToken: null, leaseUntil: null, errorCode: "OPERATOR_RECONCILED" } })`
- L39: `tx.learningMastery.updateMany({ where: { studentId: run.studentId, planId: run.planId, conceptId: run.currentConceptId, pendingReview: true }, data: { pendingReview: false } })`
- L42: `tx.learningLessonAction.create({ data: { requestId: randomUUID(), requestHash: randomUUID(), runId: run.id, runVersion: run.version + 1, conceptId: run.currentConceptId, command: "review", trigger: "RETURN_VISIT", status: "COMPLETED", result: { message: "A reviewer checked this lesson. You may continue with a new learning activity." }, input: {}, privateResult: json({ operatorId: admin.user.id, re`
- L42: `randomUUID()`
- L42: `randomUUID()`
- L42: `json({ operatorId: admin.user.id, reason: input.reason, operation: input.action, reconciledActionId: input.actionId ?? null })`
- L43: `tx.learningLessonRun.update({ where: { id: run.id }, data: { version: { increment: 1 }, status: run.status === "COMPLETED" ? "COMPLETED" : "ACTIVE" } })`
- L44: `dirtySnapshot(tx, run.studentId, run.offeringId)`

Returns:

- L45: `{ reviewed: true }`

## src/app/api/e-learning/admin/revision-generation/route.ts

[Open source](../../../../src/app/api/e-learning/admin/revision-generation/route.ts) · 72 lines · server or shared module

Dependencies: `node:crypto`, `@/services/e-learning/revision-questions/handler`, `@/app/api/e-learning/stewart/shared`, `@/lib/admin`, `@/services/e-learning/revision-questions/readiness`, `@/lib/service-error`, `@/services/e-learning/revision-questions/errors`, `@/services/e-learning/revision-questions/eligibility`, `@/lib/database/elearning`.

### respond

Source lines 14–17. Async function.

Inputs: `work: () => Promise<unknown>`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L15: `requireAdmin()`
- L15: `Response.json({ result: await work() }, { headers })`
- L15: `work()`
- L16: `Response.json({ error: known ? error.message : "Operational status is unavailable." }, { status: known ? error.status : 503, headers })`

Returns:

- L15: `Response.json({ result: await work() }, { headers })`
- L16: `Response.json({ error: known ? error.message : "Operational status is unavailable." }, { status: known ? error.status : 503, headers })`

### GET

Source lines 18–37. Async function.

Inputs: `request: Request`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `respond(async () => { const params = new URL(request.url).searchParams; if (params.has("questions")) { if (!workspaceEnabled()) throw new ServiceError(503, "Revisions workspace is disabled."); return elearningDb.revisionQuestion.findMany({ orderBy: { createdAt: "desc" }, take: 30, select: { id: true, stem: true, type: true, governance: true, concept: { select: { title: true, materialId: true } } }`

Returns:

- L19: `respond(async () => { const params = new URL(request.url).searchParams; if (params.has("questions")) { if (!workspaceEnabled()) throw new ServiceError(503, "Revisions workspace is disabled."); return elearningDb.revisionQuestion.findMany({ orderBy: { createdAt: "desc" }, take: 30, select: { id: true, stem: true, type: true, governance: true, concept: { select: { title: true, materialId: true } } } }); } const id = params.get("event"); const [counts, totals, recent, pendingAlerts, analysis, alert`

### anonymous@19:18

Source lines 19–36; nested in `GET`. Async function.

Inputs: none.

Direct database API call sites: **8** (`elearningDb.revisionQuestion.findMany`, `elearningDb.revisionGenerationJob.groupBy`, `elearningDb.revisionGenerationJob.aggregate`, `elearningDb.revisionGenerationJob.findMany`, `elearningDb.revisionAdminAlert.count`, `elearningDb.revisionConceptAnalysisJob.findMany`, `elearningDb.revisionAdminAlert.findMany`, `elearningDb.$queryRaw`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L21: `params.has("questions")` → `{ if (!workspaceEnabled()) throw new ServiceError(503, "Revisions workspace is disabled."); return elearningDb.revisionQuestion.findMany({ orderBy: { createdAt: "desc" }, take: 30, select: { id: true, stem: true, type: true, governance: true, concept: { select: { title: true, materialId: true } } } }); }`
- L22: `!workspaceEnabled()` → `throw new ServiceError(503, "Revisions workspace is disabled.");`
- L22: throws `new ServiceError(503, "Revisions workspace is disabled.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L21: `params.has("questions")`
- L22: `workspaceEnabled()`
- L23: `elearningDb.revisionQuestion.findMany({ orderBy: { createdAt: "desc" }, take: 30, select: { id: true, stem: true, type: true, governance: true, concept: { select: { title: true, materialId: true } } } })`
- L25: `params.get("event")`
- L26: `Promise.all([ elearningDb.revisionGenerationJob.groupBy({ by: ["status"], _count: true }), elearningDb.revisionGenerationJob.aggregate({ _sum: { generatedCount: true, createdCount: true, reusedCount: true, rejectedCount: true, cardsCreated: true } }), elearningDb.revisionGenerationJob.findMany({ where: id ? { teachingEventId: id } : { status: { in: ["FAILED", "NEEDS_REVIEW"] } }, orderBy: { update`
- L27: `elearningDb.revisionGenerationJob.groupBy({ by: ["status"], _count: true })`
- L28: `elearningDb.revisionGenerationJob.aggregate({ _sum: { generatedCount: true, createdCount: true, reusedCount: true, rejectedCount: true, cardsCreated: true } })`
- L29: `elearningDb.revisionGenerationJob.findMany({ where: id ? { teachingEventId: id } : { status: { in: ["FAILED", "NEEDS_REVIEW"] } }, orderBy: { updatedAt: "desc" }, take: 30, select: { id: true, teachingEventId: true, status: true, attempts: true, errorCode: true, needsReview: true, startedAt: true, completedAt: true, lastAttemptAt: true, generatedCount: true, acceptedCount: true, rejectedCount: tru`
- L30: `elearningDb.revisionAdminAlert.count({ where: { status: "PENDING" } })`
- L31: `elearningDb.revisionConceptAnalysisJob.findMany({ where: id ? { id } : { status: { not: "COMPLETED" } }, orderBy: { updatedAt: "desc" }, take: 30, select: { id: true, materialId: true, status: true, attempts: true, lastErrorCode: true, leaseUntil: true, updatedAt: true } })`
- L32: `elearningDb.revisionAdminAlert.findMany({ where: { status: "PENDING" }, orderBy: { createdAt: "asc" }, take: 30, select: { id: true, category: true, correlationId: true, attempts: true, nextAttemptAt: true } })`
- L34: `elearningDb.$queryRaw<{ averageMs: number \| null }[]>`SELECT AVG(EXTRACT(EPOCH FROM ("completedAt" - "startedAt")) * 1000)::float8 AS "averageMs" FROM "RevisionGenerationJob" WHERE "completedAt" IS NOT NULL AND "startedAt" IS NOT NULL``
- L35: `revisionReadiness()`

Returns:

- L23: `elearningDb.revisionQuestion.findMany({ orderBy: { createdAt: "desc" }, take: 30, select: { id: true, stem: true, type: true, governance: true, concept: { select: { title: true, materialId: true } } } })`
- L35: `{ ...revisionReadiness(), counts, totals: totals._sum, averageGenerationProcessingMs: times[0]?.averageMs ?? null, recent, pendingAlerts, analysis, alertQueue }`

### POST

Source lines 38–71. Async function.

Inputs: `request: Request`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L39: `respond(async () => { const origin = request.headers.get("origin"); if (origin && origin !== new URL(request.url).origin) throw new ServiceError(403, "Invalid origin."); const input = await (await boundedStewartRequest(request, 2048)).json().catch(() => null); if (!input \|\| typeof input !== "object") throw new ServiceError(400, "Invalid operational request."); if (input.action === "publication") {`

Returns:

- L39: `respond(async () => { const origin = request.headers.get("origin"); if (origin && origin !== new URL(request.url).origin) throw new ServiceError(403, "Invalid origin."); const input = await (await boundedStewartRequest(request, 2048)).json().catch(() => null); if (!input \|\| typeof input !== "object") throw new ServiceError(400, "Invalid operational request."); if (input.action === "publication") { if (!workspaceEnabled()) throw new ServiceError(503, "Revisions workspace is disabled."); if (typeo`

### anonymous@39:18

Source lines 39–70; nested in `POST`. Async function.

Inputs: none.

Direct database API call sites: **5** (`elearningDb.revisionQuestion.findUnique`, `elearningDb.revisionQuestionGovernance.upsert`, `elearningDb.revisionWebhookIdempotency.findUnique`, `elearningDb.revisionConceptAnalysisJob.updateMany`, `elearningDb.revisionGenerationJob.updateMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L40: `origin && origin !== new URL(request.url).origin` → `throw new ServiceError(403, "Invalid origin.");`
- L40: throws `new ServiceError(403, "Invalid origin.")`
- L42: `!input || typeof input !== "object"` → `throw new ServiceError(400, "Invalid operational request.");`
- L42: throws `new ServiceError(400, "Invalid operational request.")`
- L43: `input.action === "publication"` → `{ if (!workspaceEnabled()) throw new ServiceError(503, "Revisions workspace is disabled."); if (typeof input.questionId !== "string" || !["PUBLISHED", "SUSPENDED", "RETIRED"].includes(input.status) || (input.status === "PUBLISHED" && input.confirmProvenanceReviewed !== true)) throw new ServiceError(400, "Provide a valid publication status and confirm provenance review before publication."); const `
- L44: `!workspaceEnabled()` → `throw new ServiceError(503, "Revisions workspace is disabled.");`
- L44: throws `new ServiceError(503, "Revisions workspace is disabled.")`
- L45: `typeof input.questionId !== "string" || !["PUBLISHED", "SUSPENDED", "RETIRED"].includes(input.status) || (input.status === "PUBLISHED" && input.confirmProvenanceReviewed !== true)` → `throw new ServiceError(400, "Provide a valid publication status and confirm provenance review before publication.");`
- L45: throws `new ServiceError(400, "Provide a valid publication status and confirm provenance review before publication.")`
- L47: `!q` → `throw new ServiceError(404, "Question unavailable.");`
- L47: throws `new ServiceError(404, "Question unavailable.")`
- L48: `input.status === "PUBLISHED" && (!q.concept.active || q.concept.material.aiIngestStatus !== "INGESTED")` → `throw new ServiceError(409, "This question's source is not available for publication.");`
- L48: throws `new ServiceError(409, "This question's source is not available for publication.")`
- L51: `input.action === "replay_delivery" && input.confirmReplay === true && typeof input.teachingEventId === "string"` → `{ const receipt = await elearningDb.revisionWebhookIdempotency.findUnique({ where: { idempotencyKey: `teach_${input.teachingEventId}` } }); if (!receipt?.requestBody) throw new ServiceError(409, "No authenticated original delivery bytes are available."); const secret = process.env.AI_WEBHOOK_SECRET?.trim(); if (!secret) throw new ServiceError(503, "Webhook signing is not configured."); const raw =`
- L53: `!receipt?.requestBody` → `throw new ServiceError(409, "No authenticated original delivery bytes are available.");`
- L53: throws `new ServiceError(409, "No authenticated original delivery bytes are available.")`
- L54: `!secret` → `throw new ServiceError(503, "Webhook signing is not configured.");`
- L54: throws `new ServiceError(503, "Webhook signing is not configured.")`
- L57: `!response.ok` → `throw new ServiceError(response.status, "Original delivery replay did not complete. Review its receipt and retry guidance.");`
- L57: throws `new ServiceError(response.status, "Original delivery replay did not complete. Review its receipt and retry guidance.")`
- L60: `input.action !== "release_confirmed_stopped" || input.confirmRemoteStopped !== true || typeof input.jobId !== "string"` → `throw new ServiceError(400, "Explicit remote-stop confirmation and job ID are required.");`
- L60: throws `new ServiceError(400, "Explicit remote-stop confirmation and job ID are required.")`
- L61: `input.kind === "analysis"` → `{ const changed = await elearningDb.revisionConceptAnalysisJob.updateMany({ where: { id: input.jobId, status: "FAILED", attempts: { lt: 3 } }, data: { status: "PENDING", claimToken: null, leaseUntil: null, nextAttemptAt: new Date() } }); if (!changed.count) throw new ServiceError(409, "This analysis cannot be released for retry."); }`
- L63: `!changed.count` → `throw new ServiceError(409, "This analysis cannot be released for retry.");`
- L63: throws `new ServiceError(409, "This analysis cannot be released for retry.")`
- L64: `input.kind === "generation"` → `{ // Release capacity, not a regeneration permission. Original payload replay is still required. const changed = await elearningDb.revisionGenerationJob.updateMany({ where: { id: input.jobId, status: "NEEDS_REVIEW" }, data: { status: "FAILED", claimToken: null, leaseUntil: null, errorCode: "ORIGINAL_DELIVERY_REPLAY_REQUIRED" } }); if (!changed.count) throw new ServiceError(409, "This generation ca`
- L67: `!changed.count` → `throw new ServiceError(409, "This generation cannot be released.");`
- L67: throws `new ServiceError(409, "This generation cannot be released.")`
- L68: throws `new ServiceError(400, "Select analysis or generation.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L40: `request.headers.get("origin")`
- L41: `(await boundedStewartRequest(request, 2048)).json().catch(() => null)`
- L41: `(await boundedStewartRequest(request, 2048)).json()`
- L41: `boundedStewartRequest(request, 2048)`
- L44: `workspaceEnabled()`
- L45: `["PUBLISHED", "SUSPENDED", "RETIRED"].includes(input.status)`
- L46: `elearningDb.revisionQuestion.findUnique({ where: { id: input.questionId }, include: { concept: { include: { material: true } } } })`
- L49: `elearningDb.revisionQuestionGovernance.upsert({ where: { questionId: q.id }, create: { questionId: q.id, publicationStatus: input.status, sourceFingerprint: sourceFingerprint(q.concept.material), sourceSnapshot: sourceSnapshot(q.concept.material) }, update: { publicationStatus: input.status, ...(input.status === "PUBLISHED" ? { sourceFingerprint: sourceFingerprint(q.concept.material), sourceSnapsh`
- L49: `sourceFingerprint(q.concept.material)`
- L49: `sourceSnapshot(q.concept.material)`
- L49: `sourceFingerprint(q.concept.material)`
- L49: `sourceSnapshot(q.concept.material)`
- L52: `elearningDb.revisionWebhookIdempotency.findUnique({ where: { idempotencyKey: `teach_${input.teachingEventId}` } })`
- L54: `process.env.AI_WEBHOOK_SECRET?.trim()`
- L56: `handleRevisionWebhook(new Request(new URL("/api/webhooks/tutor/questions", request.url), { method: "POST", headers: { "content-type": "application/json", "idempotency-key": receipt.idempotencyKey, "x-akadverse-timestamp": new Date().toISOString(), "x-akadverse-signature": createHmac("sha256", secret).update(raw).digest("hex") }, body: raw }))`
- L56: `new Date().toISOString()`
- L56: `createHmac("sha256", secret).update(raw).digest("hex")`
- L56: `createHmac("sha256", secret).update(raw)`
- L56: `createHmac("sha256", secret)`
- L57: `response.json()`
- L62: `elearningDb.revisionConceptAnalysisJob.updateMany({ where: { id: input.jobId, status: "FAILED", attempts: { lt: 3 } }, data: { status: "PENDING", claimToken: null, leaseUntil: null, nextAttemptAt: new Date() } })`
- L66: `elearningDb.revisionGenerationJob.updateMany({ where: { id: input.jobId, status: "NEEDS_REVIEW" }, data: { status: "FAILED", claimToken: null, leaseUntil: null, errorCode: "ORIGINAL_DELIVERY_REPLAY_REQUIRED" } })`

Returns:

- L49: `elearningDb.revisionQuestionGovernance.upsert({ where: { questionId: q.id }, create: { questionId: q.id, publicationStatus: input.status, sourceFingerprint: sourceFingerprint(q.concept.material), sourceSnapshot: sourceSnapshot(q.concept.material) }, update: { publicationStatus: input.status, ...(input.status === "PUBLISHED" ? { sourceFingerprint: sourceFingerprint(q.concept.material), sourceSnapshot: sourceSnapshot(q.concept.material) } : {}) } })`
- L58: `result`
- L69: `{ released: true }`

### anonymous@41:83

Source lines 41–41; nested in `anonymous@39:18`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L41: `null`

## src/app/api/e-learning/classroom/[sessionId]/state/route.ts

[Open source](../../../../src/app/api/e-learning/classroom/[sessionId]/state/route.ts) · 23 lines · server or shared module

Dependencies: `next/server`, `@/services/e-learning/shared/auth`, `@/services/e-learning/classroom/state`, `@/lib/service-error`.

### GET

Source lines 11–22. Async function.

Inputs: `_req: Request`, `{ params }: { params: Promise<{ sessionId: string }> }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L18: `e instanceof ServiceError` → `return NextResponse.json({ error: e.message }, { status: e.status });`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L14: `requireElearningRole(["student", "faculty"])`
- L15: `getClassroomState({ id: session.user.id, role: session.user.role }, sessionId)`
- L16: `NextResponse.json(state, { headers: { "Cache-Control": "no-store" } })`
- L18: `NextResponse.json({ error: e.message }, { status: e.status })`
- L19: `console.error("[classroom state]", e)`
- L20: `NextResponse.json({ error: "Couldn't load the class." }, { status: 500 })`

Returns:

- L16: `NextResponse.json(state, { headers: { "Cache-Control": "no-store" } })`
- L18: `NextResponse.json({ error: e.message }, { status: e.status })`
- L20: `NextResponse.json({ error: "Couldn't load the class." }, { status: 500 })`

## src/app/api/e-learning/classroom/[sessionId]/stuwart/route.ts

[Open source](../../../../src/app/api/e-learning/classroom/[sessionId]/stuwart/route.ts) · 27 lines · server or shared module

Dependencies: `next/server`, `@/lib/service-error`, `@/app/api/e-learning/stewart/shared`, `@/services/e-learning/classroom/stuwart`, `@/services/e-learning/student/stewart/rate-limit`, `@/services/e-learning/ai-ingest/client`.

### GET

Source lines 10–15. Async function.

Inputs: `_req: Request`, `context: Context`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L12: `requireStewartStudent()`
- L13: `NextResponse.json(await classroomHistory(id, (await context.params).sessionId), { headers: { "Cache-Control": "no-store" } })`
- L13: `classroomHistory(id, (await context.params).sessionId)`
- L14: `stewartErrorResponse("classroom-history", e)`

Returns:

- L13: `NextResponse.json(await classroomHistory(id, (await context.params).sessionId), { headers: { "Cache-Control": "no-store" } })`
- L14: `stewartErrorResponse("classroom-history", e)`

### POST

Source lines 16–26. Async function.

Inputs: `req: Request`, `context: Context`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L21: `!body || typeof body !== "object" || Array.isArray(body)` → `throw badRequest("Invalid question.");`
- L21: throws `badRequest("Invalid question.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L18: `requireStewartStudent()`
- L19: `enforceRateLimit(`chat:${id}`, { limit: 20, windowMs: 5 * 60 * 1000 })`
- L20: `(await boundedStewartRequest(req, 16000)).json().catch(() => { throw badRequest("Invalid JSON."); })`
- L20: `(await boundedStewartRequest(req, 16000)).json()`
- L20: `boundedStewartRequest(req, 16000)`
- L21: `Array.isArray(body)`
- L21: `badRequest("Invalid question.")`
- L22: `NextResponse.json(await askClassroomStuwart(id, (await context.params).sessionId, body), { headers: { "Cache-Control": "no-store" } })`
- L22: `askClassroomStuwart(id, (await context.params).sessionId, body)`
- L24: `stewartErrorResponse("classroom-chat", e instanceof AiServiceError ? new ServiceError(503, "Stuart is temporarily unavailable. Your class is still live. Try this question again shortly.") : e)`

Returns:

- L22: `NextResponse.json(await askClassroomStuwart(id, (await context.params).sessionId, body), { headers: { "Cache-Control": "no-store" } })`
- L24: `stewartErrorResponse("classroom-chat", e instanceof AiServiceError ? new ServiceError(503, "Stuart is temporarily unavailable. Your class is still live. Try this question again shortly.") : e)`

### anonymous@20:79

Source lines 20–20; nested in `POST`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L20: throws `badRequest("Invalid JSON.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L20: `badRequest("Invalid JSON.")`

## src/app/api/e-learning/classroom/[sessionId]/token/route.ts

[Open source](../../../../src/app/api/e-learning/classroom/[sessionId]/token/route.ts) · 24 lines · server or shared module

Dependencies: `next/server`, `@/services/e-learning/shared/auth`, `@/services/e-learning/classroom/token`, `@/lib/service-error`.

### GET

Source lines 12–23. Async function.

Inputs: `_req: Request`, `{ params }: { params: Promise<{ sessionId: string }> }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L19: `e instanceof ServiceError` → `return NextResponse.json({ error: e.message }, { status: e.status });`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L15: `requireElearningRole(["student", "faculty"])`
- L16: `createJoinToken({ id: session.user.id, role: session.user.role }, sessionId)`
- L17: `NextResponse.json(joined, { headers: { "Cache-Control": "no-store" } })`
- L19: `NextResponse.json({ error: e.message }, { status: e.status })`
- L20: `console.error("[classroom token]", e)`
- L21: `NextResponse.json({ error: "Couldn't join the class." }, { status: 500 })`

Returns:

- L17: `NextResponse.json(joined, { headers: { "Cache-Control": "no-store" } })`
- L19: `NextResponse.json({ error: e.message }, { status: e.status })`
- L21: `NextResponse.json({ error: "Couldn't join the class." }, { status: 500 })`

## src/app/api/e-learning/documents/[id]/access/route.ts

[Open source](../../../../src/app/api/e-learning/documents/[id]/access/route.ts) · 34 lines · server or shared module

Dependencies: `next/server`, `@/services/e-learning/shared/auth`, `@/services/e-learning/shared/course-materials/resolve-download`, `@/lib/database/availability`, `@/lib/service-error`.

### GET

Source lines 17–33. Async function.

Inputs: `req: Request`, `{ params }: { params: Promise<{ id: string }> }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L25: `e instanceof ServiceError` → `return NextResponse.json({ error: e.message }, { status: e.status });`
- L26: `isDatabaseUnavailable(e)` → `{ console.warn("[document access] database temporarily unavailable"); return NextResponse.json({ error: "The academic database is temporarily unreachable. Please try again shortly." }, { status: 503, headers: { "Cache-Control": "no-store" } }); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L19: `new URL(req.url).searchParams.get("inline")`
- L21: `requireElearningSession()`
- L22: `resolveDownload({ id: session.user.id, role: session.user.role }, id, { inline })`
- L23: `NextResponse.json({ url, fileName }, { headers: { "Cache-Control": "no-store" } })`
- L25: `NextResponse.json({ error: e.message }, { status: e.status })`
- L26: `isDatabaseUnavailable(e)`
- L27: `console.warn("[document access] database temporarily unavailable")`
- L28: `NextResponse.json({ error: "The academic database is temporarily unreachable. Please try again shortly." }, { status: 503, headers: { "Cache-Control": "no-store" } })`
- L30: `console.error("[document access]", e)`
- L31: `NextResponse.json({ error: "Couldn't open that file." }, { status: 500 })`

Returns:

- L23: `NextResponse.json({ url, fileName }, { headers: { "Cache-Control": "no-store" } })`
- L25: `NextResponse.json({ error: e.message }, { status: e.status })`
- L28: `NextResponse.json({ error: "The academic database is temporarily unreachable. Please try again shortly." }, { status: 503, headers: { "Cache-Control": "no-store" } })`
- L31: `NextResponse.json({ error: "Couldn't open that file." }, { status: 500 })`

## src/app/api/e-learning/learning/route.ts

[Open source](../../../../src/app/api/e-learning/learning/route.ts) · 48 lines · server or shared module

Dependencies: `next/server`, `next/navigation`, `../stewart/shared`, `@/lib/service-error`, `@/services/e-learning/revision-questions/errors`, `@/services/e-learning/learning-ai/lessons`, `@/services/e-learning/learning-ai/worker`, `@/services/e-learning/student/stewart/rate-limit`.

### handle

Source lines 13–20. Async function.

Inputs: `work: () => Promise<unknown>`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L14: `requireLearning()`
- L14: `Response.json({ result: await work() }, { headers })`
- L14: `work()`
- L16: `unstable_rethrow(error)`
- L18: `Response.json({ error: known ? error.message : "This learning activity is temporarily unavailable.", code: error instanceof RevisionWebhookError ? error.code : "LEARNING_UNAVAILABLE" }, { status: known ? error.status : 503, headers })`

Returns:

- L14: `Response.json({ result: await work() }, { headers })`
- L18: `Response.json({ error: known ? error.message : "This learning activity is temporarily unavailable.", code: error instanceof RevisionWebhookError ? error.code : "LEARNING_UNAVAILABLE" }, { status: known ? error.status : 503, headers })`

### kick

Source lines 21–21. Synchronous function; may return a Promise.

Inputs: `studentId: string`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L21: `after(async () => { try { await runLearningSweep(studentId); } catch { console.warn("[learning-ai] background sweep unavailable"); } })`

### anonymous@21:42

Source lines 21–21; nested in `kick`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L21: `runLearningSweep(studentId)`
- L21: `console.warn("[learning-ai] background sweep unavailable")`

### GET

Source lines 22–30. Async function.

Inputs: `request: Request`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L23: `handle(async () => { const studentId = await requireStewartStudent(); enforceRateLimit(`learning:read:${studentId}`, { limit: 60, windowMs: 60_000 }); const runId = new URL(request.url).searchParams.get("run"); if (!runId \|\| runId.length > 200) throw new ServiceError(400, "Select a valid lesson."); const view = await lessonView(studentId, runId); if (view.busy) kick(studentId); return view; })`

Returns:

- L23: `handle(async () => { const studentId = await requireStewartStudent(); enforceRateLimit(`learning:read:${studentId}`, { limit: 60, windowMs: 60_000 }); const runId = new URL(request.url).searchParams.get("run"); if (!runId \|\| runId.length > 200) throw new ServiceError(400, "Select a valid lesson."); const view = await lessonView(studentId, runId); if (view.busy) kick(studentId); return view; })`

### anonymous@23:17

Source lines 23–29; nested in `GET`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L27: `!runId || runId.length > 200` → `throw new ServiceError(400, "Select a valid lesson.");`
- L27: throws `new ServiceError(400, "Select a valid lesson.")`
- L28: `view.busy` → `kick(studentId);`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L24: `requireStewartStudent()`
- L25: `enforceRateLimit(`learning:read:${studentId}`, { limit: 60, windowMs: 60_000 })`
- L26: `new URL(request.url).searchParams.get("run")`
- L28: `lessonView(studentId, runId)`
- L28: `kick(studentId)`

Returns:

- L28: `view`

### POST

Source lines 31–47. Async function.

Inputs: `request: Request`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L32: `handle(async () => { const origin = request.headers.get("origin"); if (origin && origin !== new URL(request.url).origin) throw new ServiceError(403, "Cross-origin learning requests are not allowed."); if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") throw new ServiceError(415, "Send JSON."); const studentId = await requireStewartStudent(); enforce`

Returns:

- L32: `handle(async () => { const origin = request.headers.get("origin"); if (origin && origin !== new URL(request.url).origin) throw new ServiceError(403, "Cross-origin learning requests are not allowed."); if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") throw new ServiceError(415, "Send JSON."); const studentId = await requireStewartStudent(); enforceRateLimit(`learning:write:${studentId}`, { limit: 60, windowMs: 10 * 60_000 }); const input: unknown`

### anonymous@32:17

Source lines 32–46; nested in `POST`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L34: `origin && origin !== new URL(request.url).origin` → `throw new ServiceError(403, "Cross-origin learning requests are not allowed.");`
- L34: throws `new ServiceError(403, "Cross-origin learning requests are not allowed.")`
- L35: `request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json"` → `throw new ServiceError(415, "Send JSON.");`
- L35: throws `new ServiceError(415, "Send JSON.")`
- L39: `!input || typeof input !== "object" || Array.isArray(input)` → `throw new ServiceError(400, "Invalid learning request.");`
- L39: throws `new ServiceError(400, "Invalid learning request.")`
- L41: `body.action === "start"` → `{ const result = await startLesson(studentId, body); if (result.status === "PREPARING") kick(studentId); return result; }`
- L41: `result.status === "PREPARING"` → `kick(studentId);`
- L42: `typeof body.runId !== "string" || body.runId.length > 200` → `throw new ServiceError(400, "Select a valid lesson.");`
- L42: throws `new ServiceError(400, "Select a valid lesson.")`
- L43: `body.action === "deliver" && typeof body.actionId === "string"` → `{ const result = await acknowledgeDelivery(studentId, body.runId, body.actionId); kick(studentId); return result; }`
- L44: `body.action === "command"` → `{ const result = await queueLessonCommand(studentId, body.runId, body); kick(studentId); return result; }`
- L45: throws `new ServiceError(400, "Choose a supported learning action.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L33: `request.headers.get("origin")`
- L35: `request.headers.get("content-type")?.split(";")[0].trim().toLowerCase()`
- L35: `request.headers.get("content-type")?.split(";")[0].trim()`
- L35: `request.headers.get("content-type")?.split(";")`
- L35: `request.headers.get("content-type")`
- L36: `requireStewartStudent()`
- L37: `enforceRateLimit(`learning:write:${studentId}`, { limit: 60, windowMs: 10 * 60_000 })`
- L38: `(await boundedStewartRequest(request, 16384)).json().catch(() => null)`
- L38: `(await boundedStewartRequest(request, 16384)).json()`
- L38: `boundedStewartRequest(request, 16384)`
- L39: `Array.isArray(input)`
- L41: `startLesson(studentId, body)`
- L41: `kick(studentId)`
- L43: `acknowledgeDelivery(studentId, body.runId, body.actionId)`
- L43: `kick(studentId)`
- L44: `queueLessonCommand(studentId, body.runId, body)`
- L44: `kick(studentId)`

Returns:

- L41: `result`
- L43: `result`
- L44: `result`

### anonymous@38:93

Source lines 38–38; nested in `anonymous@32:17`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L38: `null`

## src/app/api/e-learning/pdfjs/[...asset]/route.ts

[Open source](../../../../src/app/api/e-learning/pdfjs/[...asset]/route.ts) · 23 lines · server or shared module

Dependencies: `node:fs/promises`, `node:path`.

### GET

Source lines 8–22. Async function.

Inputs: `_request: Request`, `{ params }: { params: Promise<{ asset: string[] }> }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L10: `asset.length !== 2 || !["build", "cmaps", "standard_fonts", "wasm"].includes(asset[0]) || !/^[\w.-]+$/.test(asset[1]) || (asset[0] === "build" && asset[1] !== "pdf.worker.min.mjs")` → `return new Response(null, { status: 404 });`
- L16: `asset[0] === "build" || (code !== "ENOENT" && code !== "EISDIR")` → `{ console.error("[pdfjs-assets] Failed to read packaged asset", { asset: asset.join("/"), code }); return new Response("PDF viewer assets are unavailable.", { status: 503 }); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L10: `["build", "cmaps", "standard_fonts", "wasm"].includes(asset[0])`
- L10: `/^[\w.-]+$/.test(asset[1])`
- L12: `readFile(path.join(assetRoot, ...asset))`
- L12: `path.join(assetRoot, ...asset)`
- L13: `asset[1].endsWith(".mjs")`
- L13: `asset[1].endsWith(".wasm")`
- L17: `console.error("[pdfjs-assets] Failed to read packaged asset", { asset: asset.join("/"), code })`
- L17: `asset.join("/")`

Returns:

- L10: `new Response(null, { status: 404 })`
- L13: `new Response(bytes, { headers: { "Content-Type": asset[1].endsWith(".mjs") ? "text/javascript" : asset[1].endsWith(".wasm") ? "application/wasm" : "application/octet-stream", "Cache-Control": "public, max-age=3600", "X-Content-Type-Options": "nosniff" } })`
- L18: `new Response("PDF viewer assets are unavailable.", { status: 503 })`
- L20: `new Response(null, { status: 404 })`

## src/app/api/e-learning/revision/route.ts

[Open source](../../../../src/app/api/e-learning/revision/route.ts) · 58 lines · server or shared module

Dependencies: `@/app/api/e-learning/stewart/shared`, `@/lib/service-error`, `@/services/e-learning/revision-questions/students`, `@/services/e-learning/revision-questions/errors`, `@/services/e-learning/student/stewart/rate-limit`, `@/services/e-learning/revision-questions/workspace`, `@/services/e-learning/revision-questions/eligibility`, `@/lib/database/elearning`.

### handle

Source lines 13–19. Async function.

Inputs: `work: () => Promise<unknown>`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L15: `process.env.REVISION_QUESTIONS_ENABLED !== "true" && !(process.env.AI_V2_ENABLED === "true" && process.env.REVISIONS_UI_ENABLED === "true")` → `throw new RevisionWebhookError(503, "REVISION_DISABLED", "Practice and revision have not been enabled for this deployment.");`
- L15: throws `new RevisionWebhookError(503, "REVISION_DISABLED", "Practice and revision have not been enabled for this deployment.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L16: `Response.json({ result: await work() }, { headers })`
- L16: `work()`
- L18: `Response.json({ error: known ? error.message : "The learning service is temporarily unavailable.", code: error instanceof RevisionWebhookError ? error.code : "LEARNING_UNAVAILABLE" }, { status: known ? error.status : 503, headers })`

Returns:

- L16: `Response.json({ result: await work() }, { headers })`
- L18: `Response.json({ error: known ? error.message : "The learning service is temporarily unavailable.", code: error instanceof RevisionWebhookError ? error.code : "LEARNING_UNAVAILABLE" }, { status: known ? error.status : 503, headers })`

### GET

Source lines 20–35. Async function.

Inputs: `request: Request`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L21: `handle(async () => { const studentId = await requireStewartStudent(); await currentStudent(studentId); const params = new URL(request.url).searchParams; if (params.has("workspace") \|\| params.has("session")) { if (!workspaceEnabled()) throw new RevisionWebhookError(503, "WORKSPACE_DISABLED", "The Revisions workspace is not enabled yet."); return params.has("session") ? revisionSessionView(studentId`

Returns:

- L21: `handle(async () => { const studentId = await requireStewartStudent(); await currentStudent(studentId); const params = new URL(request.url).searchParams; if (params.has("workspace") \|\| params.has("session")) { if (!workspaceEnabled()) throw new RevisionWebhookError(503, "WORKSPACE_DISABLED", "The Revisions workspace is not enabled yet."); return params.has("session") ? revisionSessionView(studentId, params.get("session")!) : revisionHome(studentId); } const id = params.get("event"); if (id) { con`

### anonymous@21:17

Source lines 21–34; nested in `GET`. Async function.

Inputs: none.

Direct database API call sites: **1** (`elearningDb.revisionTeachingEvent.findFirst`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L24: `params.has("workspace") || params.has("session")` → `{ if (!workspaceEnabled()) throw new RevisionWebhookError(503, "WORKSPACE_DISABLED", "The Revisions workspace is not enabled yet."); return params.has("session") ? revisionSessionView(studentId, params.get("session")!) : revisionHome(studentId); }`
- L25: `!workspaceEnabled()` → `throw new RevisionWebhookError(503, "WORKSPACE_DISABLED", "The Revisions workspace is not enabled yet.");`
- L25: throws `new RevisionWebhookError(503, "WORKSPACE_DISABLED", "The Revisions workspace is not enabled yet.")`
- L29: `id` → `{ const event = await elearningDb.revisionTeachingEvent.findFirst({ where: { id, studentId }, select: { id: true, generation: { select: { status: true, needsReview: true, acceptedCount: true, rejectedCount: true } } } }); if (!event) throw new RevisionWebhookError(404, "EVENT_UNAVAILABLE", "This teaching event is unavailable."); return event; }`
- L31: `!event` → `throw new RevisionWebhookError(404, "EVENT_UNAVAILABLE", "This teaching event is unavailable.");`
- L31: throws `new RevisionWebhookError(404, "EVENT_UNAVAILABLE", "This teaching event is unavailable.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L22: `requireStewartStudent()`
- L22: `currentStudent(studentId)`
- L24: `params.has("workspace")`
- L24: `params.has("session")`
- L25: `workspaceEnabled()`
- L26: `params.has("session")`
- L26: `revisionSessionView(studentId, params.get("session")!)`
- L26: `params.get("session")`
- L26: `revisionHome(studentId)`
- L28: `params.get("event")`
- L30: `elearningDb.revisionTeachingEvent.findFirst({ where: { id, studentId }, select: { id: true, generation: { select: { status: true, needsReview: true, acceptedCount: true, rejectedCount: true } } } })`
- L33: `dueRevisionCards(studentId)`

Returns:

- L26: `params.has("session") ? revisionSessionView(studentId, params.get("session")!) : revisionHome(studentId)`
- L31: `event`
- L33: `dueRevisionCards(studentId)`

### POST

Source lines 36–57. Async function.

Inputs: `request: Request`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L37: `handle(async () => { const origin = request.headers.get("origin"); if (origin && origin !== new URL(request.url).origin) throw new ServiceError(403, "Cross-origin learning requests are not allowed."); if (!request.headers.get("content-type")?.startsWith("application/json")) throw new ServiceError(400, "Send JSON."); const studentId = await requireStewartStudent(); await currentStudent(studentId); `

Returns:

- L37: `handle(async () => { const origin = request.headers.get("origin"); if (origin && origin !== new URL(request.url).origin) throw new ServiceError(403, "Cross-origin learning requests are not allowed."); if (!request.headers.get("content-type")?.startsWith("application/json")) throw new ServiceError(400, "Send JSON."); const studentId = await requireStewartStudent(); await currentStudent(studentId); const input = await (await boundedStewartRequest(request, 16384)).json().catch(() => null); if (!inp`

### anonymous@37:17

Source lines 37–56; nested in `POST`. Async function.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L38: `origin && origin !== new URL(request.url).origin` → `throw new ServiceError(403, "Cross-origin learning requests are not allowed.");`
- L38: throws `new ServiceError(403, "Cross-origin learning requests are not allowed.")`
- L39: `!request.headers.get("content-type")?.startsWith("application/json")` → `throw new ServiceError(400, "Send JSON.");`
- L39: throws `new ServiceError(400, "Send JSON.")`
- L42: `!input || typeof input !== "object" || Array.isArray(input)` → `throw new ServiceError(400, "Invalid learning request.");`
- L42: throws `new ServiceError(400, "Invalid learning request.")`
- L44: `["start_session", "answer_item", "rate_item"].includes(input.action) && !workspaceEnabled()` → `throw new RevisionWebhookError(503, "WORKSPACE_DISABLED", "The Revisions workspace is not enabled yet.");`
- L44: throws `new RevisionWebhookError(503, "WORKSPACE_DISABLED", "The Revisions workspace is not enabled yet.")`
- L52: `typeof input.cardId === "string"` → `return revealRevisionCard(studentId, input.cardId);`
- L55: throws `new ServiceError(400, "Unsupported learning action.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L38: `request.headers.get("origin")`
- L39: `request.headers.get("content-type")?.startsWith("application/json")`
- L39: `request.headers.get("content-type")`
- L40: `requireStewartStudent()`
- L40: `currentStudent(studentId)`
- L41: `(await boundedStewartRequest(request, 16384)).json().catch(() => null)`
- L41: `(await boundedStewartRequest(request, 16384)).json()`
- L41: `boundedStewartRequest(request, 16384)`
- L42: `Array.isArray(input)`
- L43: `enforceRateLimit(`revision:${studentId}`, { limit: 30, windowMs: 600000 })`
- L44: `["start_session", "answer_item", "rate_item"].includes(input.action)`
- L44: `workspaceEnabled()`
- L46: `startRevisionSession(studentId, input)`
- L47: `answerRevisionItem(studentId, input)`
- L48: `rateRevisionItem(studentId, input)`
- L49: `prepareConcepts(studentId, input)`
- L50: `createPractice(studentId, input)`
- L51: `evaluatePractice(studentId, input)`
- L52: `revealRevisionCard(studentId, input.cardId)`
- L53: `reviewRevisionCard(studentId, input)`

Returns:

- L46: `startRevisionSession(studentId, input)`
- L47: `answerRevisionItem(studentId, input)`
- L48: `rateRevisionItem(studentId, input)`
- L49: `prepareConcepts(studentId, input)`
- L50: `createPractice(studentId, input)`
- L51: `evaluatePractice(studentId, input)`
- L52: `revealRevisionCard(studentId, input.cardId)`
- L53: `reviewRevisionCard(studentId, input)`

### anonymous@41:84

Source lines 41–41; nested in `anonymous@37:17`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L41: `null`

## src/app/api/e-learning/stewart/attachments/route.ts

[Open source](../../../../src/app/api/e-learning/stewart/attachments/route.ts) · 43 lines · server or shared module

Dependencies: `next/server`, `@/lib/service-error`, `@/lib/stewart/config`, `@/services/e-learning/ai-ingest/client`, `@/services/e-learning/student/stewart/attachment-context`, `@/services/e-learning/student/stewart/attachment-store`, `@/services/e-learning/student/stewart/validate-attachment`, `@/services/e-learning/student/stewart/rate-limit`, `../shared`.

### uploadError

Source lines 13–19. Synchronous function; may return a Promise.

Inputs: `error: unknown`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L14: `error instanceof AiServiceError` → `{ const status = error.status === 413 ? 413 : error.status === 422 ? 422 : 503; return stewartErrorResponse("attachment", new AttachmentError(status, status === 413 ? "The maximum file size is 4 MiB." : status === 422 ? "This file could not be read. Choose a supported, nonempty file." : "We couldn't upload this file. Please retry.", "ATTACHMENT_UPLOAD_FAILED")); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L16: `stewartErrorResponse("attachment", new AttachmentError(status, status === 413 ? "The maximum file size is 4 MiB." : status === 422 ? "This file could not be read. Choose a supported, nonempty file." : "We couldn't upload this file. Please retry.", "ATTACHMENT_UPLOAD_FAILED"))`
- L18: `stewartErrorResponse("attachment", error)`

Returns:

- L16: `stewartErrorResponse("attachment", new AttachmentError(status, status === 413 ? "The maximum file size is 4 MiB." : status === 422 ? "This file could not be read. Choose a supported, nonempty file." : "We couldn't upload this file. Please retry.", "ATTACHMENT_UPLOAD_FAILED"))`
- L18: `stewartErrorResponse("attachment", error)`

### POST

Source lines 20–32. Async function.

Inputs: `req: Request`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L28: `!(file instanceof File) || form.getAll("file").length !== 1` → `throw badRequest("Upload one file per request.");`
- L28: throws `badRequest("Upload one file per request.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L22: `requireStewartStudent()`
- L23: `enforceRateLimit(`upload-v2:${userId}`, { limit: 60, windowMs: 10 * 60 * 1000 })`
- L24: `boundedStewartRequest(req, STEWART_MAX_ATTACHMENT_BYTES + 64 * 1024)`
- L25: `limited.formData().catch(() => { throw badRequest("That upload couldn't be read."); })`
- L25: `limited.formData()`
- L26: `attachmentContext(userId, { courseId: form.get("courseId"), weekNumber: form.get("weekNumber"), documentId: form.get("documentId"), ...(form.get("conversationId") ? { conversationId: form.get("conversationId") } : {}) })`
- L26: `form.get("courseId")`
- L26: `form.get("weekNumber")`
- L26: `form.get("documentId")`
- L26: `form.get("conversationId")`
- L26: `form.get("conversationId")`
- L27: `form.get("file")`
- L28: `form.getAll("file")`
- L28: `badRequest("Upload one file per request.")`
- L29: `storeAttachment(userId, sessionId, await validateAttachment(file), typeof form.get("conversationId") === "string" ? form.get("conversationId") as string : undefined)`
- L29: `validateAttachment(file)`
- L29: `form.get("conversationId")`
- L29: `form.get("conversationId")`
- L30: `NextResponse.json({ success: true, attachment, session_id: sessionId }, { headers: { "Cache-Control": "no-store" } })`
- L31: `uploadError(error)`

Returns:

- L30: `NextResponse.json({ success: true, attachment, session_id: sessionId }, { headers: { "Cache-Control": "no-store" } })`
- L31: `uploadError(error)`

### anonymous@25:49

Source lines 25–25; nested in `POST`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L25: throws `badRequest("That upload couldn't be read.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L25: `badRequest("That upload couldn't be read.")`

### DELETE

Source lines 33–42. Async function.

Inputs: `req: Request`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L37: `!body` → `throw badRequest("Choose an attachment to remove.");`
- L37: throws `badRequest("Choose an attachment to remove.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L35: `requireStewartStudent()`
- L36: `(await boundedStewartRequest(req, 8192)).json().catch(() => null)`
- L36: `(await boundedStewartRequest(req, 8192)).json()`
- L36: `boundedStewartRequest(req, 8192)`
- L37: `badRequest("Choose an attachment to remove.")`
- L38: `attachmentContext(userId, body)`
- L39: `removeAttachment(userId, sessionId, body.attachment_id)`
- L40: `NextResponse.json({ removed: true }, { headers: { "Cache-Control": "no-store" } })`
- L41: `uploadError(error)`

Returns:

- L40: `NextResponse.json({ removed: true }, { headers: { "Cache-Control": "no-store" } })`
- L41: `uploadError(error)`

### anonymous@36:78

Source lines 36–36; nested in `DELETE`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L36: `null`

## src/app/api/e-learning/stewart/chat/route.ts

[Open source](../../../../src/app/api/e-learning/stewart/chat/route.ts) · 28 lines · server or shared module

Dependencies: `next/server`, `@/lib/service-error`, `@/services/e-learning/student/stewart/chat`, `@/services/e-learning/student/stewart/rate-limit`, `@/services/e-learning/student/stewart/attachment-context`, `@/services/e-learning/student/stewart/attachment-store`, `@/services/e-learning/student/stewart/explain`, `../shared`.

### POST

Source lines 11–27. Async function.

Inputs: `req: Request`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L15: `!body` → `throw badRequest("That request couldn't be read. Please try again.");`
- L15: throws `badRequest("That request couldn't be read. Please try again.")`
- L16: `body.conversationId !== undefined` → `throw badRequest("Use the conversation message endpoint to continue a saved chat.");`
- L16: throws `badRequest("Use the conversation message endpoint to continue a saved chat.")`
- L18: `body.grounded !== undefined && typeof body.grounded !== "boolean"` → `throw badRequest("Invalid explanation mode.");`
- L18: throws `badRequest("Invalid explanation mode.")`
- L19: `body.attachment || body.attachments?.length` → `throw new AttachmentError(422, "Please select these files again to use them with Stuart.", "ATTACHMENT_EXPIRED");`
- L19: throws `new AttachmentError(422, "Please select these files again to use them with Stuart.", "ATTACHMENT_EXPIRED")`
- L21: `body.grounded === true && (!Array.isArray(ids) || ids.length)` → `throw badRequest("Remove attachments to use external grounding, or turn grounding off.");`
- L21: throws `badRequest("Remove attachments to use external grounding, or turn grounding off.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L13: `requireStewartStudent()`
- L14: `(await boundedStewartRequest(req, 1024 * 1024)).json().catch(() => null)`
- L14: `(await boundedStewartRequest(req, 1024 * 1024)).json()`
- L14: `boundedStewartRequest(req, 1024 * 1024)`
- L15: `badRequest("That request couldn't be read. Please try again.")`
- L16: `badRequest("Use the conversation message endpoint to continue a saved chat.")`
- L17: `attachmentContext(userId, body)`
- L18: `badRequest("Invalid explanation mode.")`
- L21: `Array.isArray(ids)`
- L21: `badRequest("Remove attachments to use external grounding, or turn grounding off.")`
- L22: `normalizeHistory(body.messages)`
- L23: `enforceRateLimit(`chat:${userId}`, { limit: 20, windowMs: 5 * 60 * 1000 })`
- L24: `explainStewart(userId, ctx, history[history.length - 1].text, ids, body.grounded === true)`
- L25: `NextResponse.json(result, { headers: { "Cache-Control": "no-store" } })`
- L26: `stewartErrorResponse("chat", error)`

Returns:

- L25: `NextResponse.json(result, { headers: { "Cache-Control": "no-store" } })`
- L26: `stewartErrorResponse("chat", error)`

### anonymous@14:85

Source lines 14–14; nested in `POST`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L14: `null`

## src/app/api/e-learning/stewart/conversations/[id]/messages/route.ts

[Open source](../../../../src/app/api/e-learning/stewart/conversations/[id]/messages/route.ts) · 47 lines · server or shared module

Dependencies: `next/server`, `@/lib/service-error`, `@/lib/database/elearning`, `@/services/e-learning/student/stewart/attachment-context`, `@/services/e-learning/student/stewart/explain`, `@/services/e-learning/student/stewart/conversations`, `@/services/e-learning/student/stewart/timing`, `@/services/e-learning/student/stewart/rate-limit`, `../../../shared`.

### POST

Source lines 11–46. Async function.

Inputs: `req: Request`, `context: { params: Promise<{ id: string }> }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L18: `!body || !isRequestId(body.requestId)` → `throw badRequest("A valid message request ID is required.");`
- L18: throws `badRequest("A valid message request ID is required.")`
- L20: `body.grounded !== undefined && typeof body.grounded !== "boolean"` → `throw badRequest("Invalid explanation mode.");`
- L20: throws `badRequest("Invalid explanation mode.")`
- L22: `!Array.isArray(ids) || ids.length > 8 || new Set(ids).size !== ids.length || ids.some((value: unknown) => !isRequestId(value))` → `throw badRequest("Choose up to eight valid attachments.");`
- L22: throws `badRequest("Choose up to eight valid attachments.")`
- L23: `body.grounded === true && ids.length` → `throw badRequest("Remove attachments to use external grounding, or turn grounding off.");`
- L23: throws `badRequest("Remove attachments to use external grounding, or turn grounding off.")`
- L32: `reserved.cached` → `{ const saved = messageMetadata(reserved.assistant.metadata); return NextResponse.json({ reply: reserved.assistant.content, truncated: false, ...saved, userMessage: reserved.user, assistantMessage: reserved.assistant, conversation: conversationSummary(reserved.conversation), session_id: reserved.conversation.sessionId }, { headers: { "Cache-Control": "no-store" } }); }`
- L43: `claim` → `await failMessage(claim.userId, claim.id, claim.requestId, claim.token).catch(() => console.warn("[stewart] failed to release message claim; lease will expire"));`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L12: `crypto.randomUUID()`
- L15: `stewartTiming("authorize", referenceId, () => requireStewartStudent())`
- L16: `stewartTiming("conversation", referenceId, () => ownedConversation(userId, id))`
- L17: `(await boundedStewartRequest(req, 32768)).json().catch(() => null)`
- L17: `(await boundedStewartRequest(req, 32768)).json()`
- L17: `boundedStewartRequest(req, 32768)`
- L18: `isRequestId(body.requestId)`
- L18: `badRequest("A valid message request ID is required.")`
- L19: `validQuestion(body.content)`
- L20: `badRequest("Invalid explanation mode.")`
- L22: `Array.isArray(ids)`
- L22: `ids.some((value: unknown) => !isRequestId(value))`
- L22: `badRequest("Choose up to eight valid attachments.")`
- L23: `badRequest("Remove attachments to use external grounding, or turn grounding off.")`
- L26: `stewartTiming("context", referenceId, () => Promise.all([ attachmentContext(userId, { courseId: conversation.courseId, weekNumber: conversation.weekNumber, documentId: conversation.documentId, conversationId: conversation.id }), ids.length ? elearningDb.stewartAttachment.findMany({ where: { userId, sessionId: conversation.sessionId, attachmentId: { in: ids } }, select: { attachmentId: true, filena`
- L30: `attachments.map((a) => ({ attachment_id: a.attachmentId, name: a.filename, mime_type: a.mimeType, size_bytes: a.sizeBytes, expires_at: a.expiresAt.toISOString() }))`
- L31: `stewartTiming("reserve", referenceId, () => reserveMessage(userId, id, body.requestId, question, metadata))`
- L33: `messageMetadata(reserved.assistant.metadata)`
- L34: `NextResponse.json({ reply: reserved.assistant.content, truncated: false, ...saved, userMessage: reserved.user, assistantMessage: reserved.assistant, conversation: conversationSummary(reserved.conversation), session_id: reserved.conversation.sessionId }, { headers: { "Cache-Control": "no-store" } })`
- L34: `conversationSummary(reserved.conversation)`
- L37: `enforceRateLimit(`chat:${userId}`, { limit: 20, windowMs: 5 * 60 * 1000 })`
- L38: `explainStewart(userId, ctx, question, ids, body.grounded === true, reserved.history, referenceId)`
- L39: `stewartTiming("persist", referenceId, () => completeMessage(userId, id, body.requestId, reserved.token, question, result.reply, jsonMetadata({ sources: result.sources, ...(result.retrieval_info ? { retrieval_info: result.retrieval_info } : {}), grounded: body.grounded === true })))`
- L41: `NextResponse.json({ ...result, userMessage: complete.user, assistantMessage: complete.assistant, conversation: conversationSummary(complete.conversation) }, { headers: { "Cache-Control": "no-store" } })`
- L41: `conversationSummary(complete.conversation)`
- L43: `failMessage(claim.userId, claim.id, claim.requestId, claim.token).catch(() => console.warn("[stewart] failed to release message claim; lease will expire"))`
- L43: `failMessage(claim.userId, claim.id, claim.requestId, claim.token)`
- L44: `stewartErrorResponse("conversation message", error)`

Returns:

- L34: `NextResponse.json({ reply: reserved.assistant.content, truncated: false, ...saved, userMessage: reserved.user, assistantMessage: reserved.assistant, conversation: conversationSummary(reserved.conversation), session_id: reserved.conversation.sessionId }, { headers: { "Cache-Control": "no-store" } })`
- L41: `NextResponse.json({ ...result, userMessage: complete.user, assistantMessage: complete.assistant, conversation: conversationSummary(complete.conversation) }, { headers: { "Cache-Control": "no-store" } })`
- L44: `stewartErrorResponse("conversation message", error)`

### anonymous@15:66

Source lines 15–15; nested in `POST`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L15: `requireStewartStudent()`

Returns:

- L15: `requireStewartStudent()`

### anonymous@16:75

Source lines 16–16; nested in `POST`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L16: `ownedConversation(userId, id)`

Returns:

- L16: `ownedConversation(userId, id)`

### anonymous@17:79

Source lines 17–17; nested in `POST`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L17: `null`

### anonymous@22:95

Source lines 22–22; nested in `POST`. Synchronous function; may return a Promise.

Inputs: `value: unknown`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L22: `isRequestId(value)`

Returns:

- L22: `!isRequestId(value)`

### anonymous@26:76

Source lines 26–29; nested in `POST`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **1** (`elearningDb.stewartAttachment.findMany`). Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L26: `Promise.all([ attachmentContext(userId, { courseId: conversation.courseId, weekNumber: conversation.weekNumber, documentId: conversation.documentId, conversationId: conversation.id }), ids.length ? elearningDb.stewartAttachment.findMany({ where: { userId, sessionId: conversation.sessionId, attachmentId: { in: ids } }, select: { attachmentId: true, filename: true, mimeType: true, sizeBytes: true, e`
- L27: `attachmentContext(userId, { courseId: conversation.courseId, weekNumber: conversation.weekNumber, documentId: conversation.documentId, conversationId: conversation.id })`
- L28: `elearningDb.stewartAttachment.findMany({ where: { userId, sessionId: conversation.sessionId, attachmentId: { in: ids } }, select: { attachmentId: true, filename: true, mimeType: true, sizeBytes: true, expiresAt: true } })`
- L28: `Promise.resolve([])`

Returns:

- L26: `Promise.all([ attachmentContext(userId, { courseId: conversation.courseId, weekNumber: conversation.weekNumber, documentId: conversation.documentId, conversationId: conversation.id }), ids.length ? elearningDb.stewartAttachment.findMany({ where: { userId, sessionId: conversation.sessionId, attachmentId: { in: ids } }, select: { attachmentId: true, filename: true, mimeType: true, sizeBytes: true, expiresAt: true } }) : Promise.resolve([]), ])`

### anonymous@30:108

Source lines 30–30; nested in `POST`. Synchronous function; may return a Promise.

Inputs: `a`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L30: `a.expiresAt.toISOString()`

Returns:

- L30: `({ attachment_id: a.attachmentId, name: a.filename, mime_type: a.mimeType, size_bytes: a.sizeBytes, expires_at: a.expiresAt.toISOString() })`

### anonymous@31:66

Source lines 31–31; nested in `POST`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L31: `reserveMessage(userId, id, body.requestId, question, metadata)`

Returns:

- L31: `reserveMessage(userId, id, body.requestId, question, metadata)`

### anonymous@39:66

Source lines 39–39; nested in `POST`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L39: `completeMessage(userId, id, body.requestId, reserved.token, question, result.reply, jsonMetadata({ sources: result.sources, ...(result.retrieval_info ? { retrieval_info: result.retrieval_info } : {}), grounded: body.grounded === true }))`
- L39: `jsonMetadata({ sources: result.sources, ...(result.retrieval_info ? { retrieval_info: result.retrieval_info } : {}), grounded: body.grounded === true })`

Returns:

- L39: `completeMessage(userId, id, body.requestId, reserved.token, question, result.reply, jsonMetadata({ sources: result.sources, ...(result.retrieval_info ? { retrieval_info: result.retrieval_info } : {}), grounded: body.grounded === true }))`

### anonymous@43:94

Source lines 43–43; nested in `POST`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L43: `console.warn("[stewart] failed to release message claim; lease will expire")`

Returns:

- L43: `console.warn("[stewart] failed to release message claim; lease will expire")`

## src/app/api/e-learning/stewart/conversations/[id]/route.ts

[Open source](../../../../src/app/api/e-learning/stewart/conversations/[id]/route.ts) · 19 lines · server or shared module

Dependencies: `next/server`, `@/services/e-learning/student/stewart/conversations`, `../../shared`.

### GET

Source lines 6–11. Async function.

Inputs: `req: Request`, `context: { params: Promise<{ id: string }> }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L8: `requireStewartStudent()`
- L9: `NextResponse.json(await getConversation(userId, id, new URL(req.url).searchParams.get("before") ?? undefined), { headers })`
- L9: `getConversation(userId, id, new URL(req.url).searchParams.get("before") ?? undefined)`
- L9: `new URL(req.url).searchParams.get("before")`
- L10: `stewartErrorResponse("conversation read", error)`

Returns:

- L9: `NextResponse.json(await getConversation(userId, id, new URL(req.url).searchParams.get("before") ?? undefined), { headers })`
- L10: `stewartErrorResponse("conversation read", error)`

### DELETE

Source lines 12–18. Async function.

Inputs: `_req: Request`, `context: { params: Promise<{ id: string }> }`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L14: `requireStewartStudent()`
- L15: `deleteConversation(userId, id)`
- L16: `NextResponse.json({ deleted: true }, { headers })`
- L17: `stewartErrorResponse("conversation delete", error)`

Returns:

- L16: `NextResponse.json({ deleted: true }, { headers })`
- L17: `stewartErrorResponse("conversation delete", error)`

## src/app/api/e-learning/stewart/conversations/route.ts

[Open source](../../../../src/app/api/e-learning/stewart/conversations/route.ts) · 25 lines · server or shared module

Dependencies: `next/server`, `@/lib/service-error`, `@/services/e-learning/student/stewart/conversations`, `@/services/e-learning/student/stewart/rate-limit`, `../shared`.

### GET

Source lines 7–14. Async function.

Inputs: `req: Request`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L11: `!Number.isSafeInteger(limit) || limit < 1 || limit > 50` → `throw badRequest("Choose a page size from 1 to 50.");`
- L11: throws `badRequest("Choose a page size from 1 to 50.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L9: `requireStewartStudent()`
- L10: `Number(url.searchParams.get("limit") ?? 20)`
- L10: `url.searchParams.get("limit")`
- L11: `Number.isSafeInteger(limit)`
- L11: `badRequest("Choose a page size from 1 to 50.")`
- L12: `NextResponse.json(await listConversations(userId, { courseId: url.searchParams.get("courseId") ?? undefined, before: url.searchParams.get("before") ?? undefined, limit }), { headers })`
- L12: `listConversations(userId, { courseId: url.searchParams.get("courseId") ?? undefined, before: url.searchParams.get("before") ?? undefined, limit })`
- L12: `url.searchParams.get("courseId")`
- L12: `url.searchParams.get("before")`
- L13: `stewartErrorResponse("conversation list", error)`

Returns:

- L12: `NextResponse.json(await listConversations(userId, { courseId: url.searchParams.get("courseId") ?? undefined, before: url.searchParams.get("before") ?? undefined, limit }), { headers })`
- L13: `stewartErrorResponse("conversation list", error)`

### POST

Source lines 15–24. Async function.

Inputs: `req: Request`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L20: `!body` → `throw badRequest("That conversation request couldn't be read.");`
- L20: throws `badRequest("That conversation request couldn't be read.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L17: `requireStewartStudent()`
- L18: `enforceRateLimit(`conversation:${userId}`, { limit: 40, windowMs: 10 * 60 * 1000 })`
- L19: `(await boundedStewartRequest(req, 16384)).json().catch(() => null)`
- L19: `(await boundedStewartRequest(req, 16384)).json()`
- L19: `boundedStewartRequest(req, 16384)`
- L20: `badRequest("That conversation request couldn't be read.")`
- L21: `createConversation(userId, body)`
- L22: `NextResponse.json({ conversation: conversationSummary(conversation) }, { status: 201, headers })`
- L22: `conversationSummary(conversation)`
- L23: `stewartErrorResponse("conversation create", error)`

Returns:

- L22: `NextResponse.json({ conversation: conversationSummary(conversation) }, { status: 201, headers })`
- L23: `stewartErrorResponse("conversation create", error)`

### anonymous@19:79

Source lines 19–19; nested in `POST`. Synchronous function; may return a Promise.

Inputs: none.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Returns:

- L19: `null`

## src/app/api/e-learning/stewart/shared.ts

[Open source](../../../../src/app/api/e-learning/stewart/shared.ts) · 48 lines · server or shared module

Dependencies: `next/server`, `@/lib/database/availability`, `@/lib/service-error`, `@/services/e-learning/shared/auth`.

### requireStewartStudent

Source lines 13–17. Async function.

Inputs: none.

Source comment: Stuart is part of the student Study Zone: a signed-in student with an E-Learning profile. Anyone else gets
401/403 before any upload is read or any model call is made.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L14: `requireElearningRole(["student"])`
- L15: `requireStudentProfile(session)`

Returns:

- L16: `session.user.id`

### stewartErrorResponse

Source lines 19–27. Synchronous function; may return a Promise.

Inputs: `scope: string`, `err: unknown`.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L20: `err instanceof ServiceError` → `return NextResponse.json({ error: err.message, ...("code" in err ? { code: err.code } : {}) }, { status: err.status, headers: { "Cache-Control": "no-store" } });`
- L21: `isDatabaseUnavailable(err)` → `{ console.warn(`[stewart ${scope}] database temporarily unavailable`); return NextResponse.json({ error: "The academic database is temporarily unreachable. Please try again shortly." }, { status: 503, headers: { "Cache-Control": "no-store" } }); }`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L20: `NextResponse.json({ error: err.message, ...("code" in err ? { code: err.code } : {}) }, { status: err.status, headers: { "Cache-Control": "no-store" } })`
- L21: `isDatabaseUnavailable(err)`
- L22: `console.warn(`[stewart ${scope}] database temporarily unavailable`)`
- L23: `NextResponse.json({ error: "The academic database is temporarily unreachable. Please try again shortly." }, { status: 503, headers: { "Cache-Control": "no-store" } })`
- L25: `console.error(`[stewart ${scope}]`, err)`
- L26: `NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500, headers: { "Cache-Control": "no-store" } })`

Returns:

- L20: `NextResponse.json({ error: err.message, ...("code" in err ? { code: err.code } : {}) }, { status: err.status, headers: { "Cache-Control": "no-store" } })`
- L23: `NextResponse.json({ error: "The academic database is temporarily unreachable. Please try again shortly." }, { status: 503, headers: { "Cache-Control": "no-store" } })`
- L26: `NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500, headers: { "Cache-Control": "no-store" } })`

### boundedStewartRequest

Source lines 30–47. Async function.

Inputs: `req: Request`, `maxBytes: number`.

Source comment: Enforce limits even for chunked requests or a missing/misleading Content-Length.

Direct database API call sites: **0**. Recognized external service call sites: **0**. These are syntactic counts, not runtime totals.

Branches and failures:

- L31: `Number(req.headers.get("content-length") ?? 0) > maxBytes` → `throw new ServiceError(413, "That request is too large.");`
- L31: throws `new ServiceError(413, "That request is too large.")`
- L35: `reader` → `{ try { for (;;) { const { value, done } = await reader.read(); if (done) break; size += value.byteLength; if (size > maxBytes) { await reader.cancel(); throw new ServiceError(413, "That request is too large."); } chunks.push(value); } } finally { reader.releaseLock(); } }`
- L39: `done` → `break;`
- L41: `size > maxBytes` → `{ await reader.cancel(); throw new ServiceError(413, "That request is too large."); }`
- L41: throws `new ServiceError(413, "That request is too large.")`

Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):

- L31: `Number(req.headers.get("content-length") ?? 0)`
- L31: `req.headers.get("content-length")`
- L32: `req.body?.getReader()`
- L38: `reader.read()`
- L41: `reader.cancel()`
- L42: `chunks.push(value)`
- L44: `reader.releaseLock()`
- L46: `Buffer.concat(chunks)`

Returns:

- L46: `new Request(req.url, { method: req.method, headers: req.headers, body: Buffer.concat(chunks) })`

