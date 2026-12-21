> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../../README.md) and dated audit evidence for current paths and verification.

# E Learning materials study workspace and Stuwart

## Before a lecturer can upload a note

A reusable Course alone is insufficient. DAPU must save a curriculum placement, submit its structure and obtain HOD publication. The HOD assigns the lecturer to the placement's CourseOffering. Faculty subject pages read that relationship; `requireMySubject` and `requireLecturer` enforce it when accessing an offering. A caller-supplied offering ID is not proof of assignment.

The configured semester dates determine the available week count through `weeksInSemester`. Materials have `startWeek` and `endWeek`, not one row per week. One note covering weeks 2–4 is one storage object and one CourseMaterial row shown in each matching week. Notes, Assignments and Quizzes are document categories; uploading a Quiz here does not create an interactive quiz engine, grading or student submission workflow.

Allowed course files are PDF, DOCX, PPTX and ZIP up to 8 MiB. `course-materials/config.ts` defines canonical MIME types, extension handling, filename sanitation, metadata validation, labels, byte formatting and week labels. Keeping those functions shared gives the browser a fast validation message and lets the server enforce the same metadata rules. The database and storage bucket can enforce independent size limits when their setup has been applied.

## Complete upload sequence

```mermaid
sequenceDiagram
  participant F as Faculty browser
  participant A as Next Server Actions
  participant D as Academic database
  participant S as Supabase Storage
  participant W as Ingestion worker
  F->>F: Validate file metadata and lock form
  F->>A: requestUploadAction(meta)
  A->>D: Verify offering assignment and load semester
  A->>S: Request signed upload URL
  A-->>F: uploadUrl and generated path
  F->>S: PUT file with upload progress
  F->>A: confirmUploadAction(meta and path)
  A->>D: Recheck assignment and offering
  A->>S: Read actual object size
  A->>D: Create CourseMaterial and eligible AiIngestTask atomically
  A-->>F: Saved result
  F->>A: Refresh subject page
  W->>D: Claim durable ingestion task later
```

`UploadMaterial.submit` builds metadata from the form and selected week. `checkFileMeta` rejects invalid metadata before any network call. `useTransition`, a disabled fieldset and an early pending check prevent accidental duplicate submission. The UI shows Preparing, Uploading with actual percentage, and Saving.

`requestUploadAction` reauthenticates faculty and calls `requestUpload`. That service runs `requireLecturer`, `loadOffering` and private `validate`. Validation checks category, trimmed nonempty title up to 200 characters, description up to 2,000, integer ordered weeks within the semester and allowed file metadata. It generates an offering-specific path under session/semester using `slug`, `randomUUID` and `safeFileName`. It requests a signed upload URL from private Supabase Storage and returns URL/path/maximum bytes.

`putWithProgress` uses XMLHttpRequest PUT because upload progress is available there. It sends the canonical MIME and `x-upsert:false`; each generated object path is unique and does not overwrite existing notes. It classifies completion as ok, rejected or network. This transfer goes directly from browser to storage, avoiding Next's upload body limits and server memory costs.

`confirmUploadAction` authenticates again. `confirmUpload` repeats lecturer, offering and metadata checks; verifies the path is inside that offering's folder and contains no `..`; asks storage for the actual size; refuses missing, empty or oversized objects and attempts cleanup where needed. It writes sanitized metadata with actual size. For eligible NOTES, it creates an AiIngestTask atomically through a nested create and sets PENDING. Unsupported note formats get UNSUPPORTED_FORMAT; assignments/quizzes are not queued.

If persistence fails it attempts to delete the uploaded object; a duplicate key becomes a conflict message. Cleanup errors are intentionally swallowed so the original failure can return. This is not an atomic transaction spanning storage and Postgres. If the browser closes after PUT but before confirmation, no confirmation cleanup runs and an orphan object can remain.

On success the browser resets file/title fields, preserves the selected week, shows the uploaded title and refreshes the subject page. Material ingestion can still be pending; the upload has succeeded independently of the AI service.

## Making the note searchable by AI

`ai-ingest/policy.ts#eligibility` requires NOTES, a supported PDF/DOCX/PPTX MIME and positive size at most 20 MiB. That 20 MiB policy does not raise the normal uploader's 8 MiB limit. ZIP can be downloaded but is not ingested.

The durable task is the outbox: upload does not call the AI provider inline. `sendMaterialForIngestion` is an enqueue-only compatibility/backfill entry point. It avoids silently resubmitting a previously known remote identity. `buildIngestPayload` includes document ID, signed binary URL, original metadata, course code/title/offering, session/semester and all covered weeks.

`runAiIngestSweep` is gated by AI_INGEST_ENABLED. It first reconciles remote outcomes, marks expired ingest claims for attention rather than blindly reposting, makes expired deletion claims retryable, selects due READY/RETRY tasks and conditionally claims each with a token and lease. For INGEST it reloads material, rechecks eligibility/configuration/callback URL, obtains a one-hour signed download URL, verifies metadata and records submission before POST. For DELETE it calls remote deletion. It records accepted/done or a classified retry/attention outcome.

An ingest HTTP timeout is ambiguous: the remote service may have accepted the job. Retrying an arbitrary non-idempotent POST can duplicate work/spend. The worker therefore distinguishes failure before submission from uncertain submission and uses status reconciliation. `retryDelay` provides bounded exponential backoff with jitter; `safeProcessingError` stores known safe classifications instead of arbitrary upstream error text.

`parseIngestCallback` validates document ID, terminal status and positive bounded chunk count. `recordIngestCallback` transactionally loads the durable task, refuses deleted/non-submitted identities, treats repeat terminal callbacks as replay and conditionally updates task plus material. When personalized pipeline flags allow it, successful ingestion queues concept analysis without analyzing in the callback.

`reconcileAiIngestion` checks remote document status rather than resubmitting; it updates material state/chunk count and can queue analysis. DAPU's ingestion page and `retryReviewedTask` support administrative review; submitted ambiguous ingestion identities cannot simply be reset to generate again.

The cron is scheduled daily at `0 0 * * *` UTC in `vercel.json` (01:00 in Africa/Lagos). A deployed scheduler or additional triggering can affect actual delay. This daily schedule alone does not provide prompt processing of frequent uploads; the relevant caller inventory should be checked before expecting a PENDING note to become INGESTED in seconds.

## Before a student sees a note

Student course access requires an APPROVED registration. `getRegisteredCourses` loads the registration and items for the current session/semester, then loads course placements restricted to the student's own programme. It batch-resolves lecturer names unless explicitly disabled. A registered course without a corresponding offering is returned with `offeringId:null`; registration and teaching readiness are distinct.

`getStudyCourses` maps those rows to course cards. `getStudyWorkspace` reloads that approved course set and finds the selected Course ID. A missing course returns null for a 404. A course with no offering produces no weeks. Otherwise `getOfferingDetail` reads the offering, materials, lecturer assignments, placement, academic context and linked CCMAS reference.

`getOfferingDetail` derives totalWeeks from semester dates but never hides an existing material ending beyond that number. It produces an overview, placement units/level/type, programme/session/semester, coordinator-first lecturer labels and optional reference contents/outcomes/prerequisites. It is a read-model helper; authorization must happen before calling it.

`getStudyWorkspace` builds each numbered week, includes materials whose range covers it, sorts categories Notes → Assignments → Quizzes and maps MIME to viewer kind. A week topic is taken from its first document title; weeks do not have an independently stored topic model. Multiweek material reappears by reference, without duplicating the file in storage.

The server page checks role/profile/current context, builds the workspace and passes course/weeks plus a learning feature flag into `StudyWorkspace`. `initialWeek` chooses the first nonempty week, otherwise the first week. `resolveSelection` uses stable document IDs and a per-week remembered pick; if a chosen document disappeared it falls back and exposes `chosenIsGone`. `documentOptionLabels` adds category and, where labels collide, filename. Duplicate titles do not identify a document.

`WeekTabs`, `WeekSlider`, `StudyWorkspace` and `LectureBoard` coordinate the active week/document. `DocumentViewer` mounts one selected document; its keyed lifecycle tears down the previous viewer when switching. No storage download occurs merely because a material's metadata appears in the course list.

## Complete note opening sequence

1. The selected viewer asks `requestDocumentUrl(id, true)` for `/api/e-learning/documents/[id]/access?inline=1` with no-store.
2. The route awaits params, gets the session and calls `resolveDownload`.
3. `resolveDownload` loads CourseMaterial, then `loadOffering` with placement/programme/academic context.
4. Faculty must have an exact offering lecturer relationship. HOD must have a profile for the offering's programme department. Students run `assertStudentRegistered`: their programme must match the offering and an APPROVED registration in its session/semester must contain its course.
5. `createSignedDownloadUrl` requests a 60-second signed URL from storage. It can retry once after transport failure, with a ten-second timeout per attempt; a missing object has a specific error.
6. The access route returns JSON URL/filename with no-store; it does not stream the binary or expose the service key.
7. The browser fetches the binary directly from Supabase. PDF.js can issue its own range/resource requests. Office viewers fetch an ArrayBuffer and parse locally.
8. The viewer renders loading, ready or error state. Retry obtains a new signed URL and tries again; Download/Open uses access authorization too.

The access endpoint can authorize an older offering's document if that student's programme and approved registration still match it. Study workspace navigation is current-context based. These are different access scopes. A signed URL is a short-lived bearer capability: dropping a course cannot retract a URL already issued until its expiry.

For a student opening a binary, this core access path is four academic operations (material, offering, profile, registration), one storage signing HTTP request, then browser binary requests. The page's earlier queries, PDF assets, ranges, retries and navigation prefetch are additional work. See the request ledger for complete boundaries.

## PDF Word and PowerPoint rendering

`PdfViewer` gets the authorized URL and dynamically imports pdfjs-dist. `getDocument` uses the app's `/api/e-learning/pdfjs/...` routes for character maps, standard fonts and WASM; evaluation is disabled. It creates canvas pages at display/device-pixel scale and cleans up loading/render tasks on unmount. Canvas rendering consumes browser CPU/memory independently of database time. Large documents, high pixel ratios and many rendered pages warrant separate profiling.

Each `PdfPage` already uses IntersectionObserver with a nearby-page margin and bounds the rendering pixel budget. All page wrappers exist, but distant pages are not eagerly rendered. A memory improvement should measure retained canvas buffers, not assume visibility-based rendering is absent.

`requestDocumentUrl` distinguishes refusal messages from generic server errors. `fetchDocumentBytes` downloads an authorized Office binary. `useOfficeDocument` manages loading/retry/cancellation and revokes object URLs when results arrive after cancellation or when unmounting.

`office/zip.ts` reads the ZIP container used by OOXML; `ooxml.ts` provides shared XML/path/text/color/relationship helpers. `docx.ts` reconstructs document structure/text/images/tables supported by the parser; `pptx.ts` reconstructs slides, shapes/text/images/layout data. `WordViewer` and `PowerPointViewer` render that parsed representation. These parsers implement a subset of Office layout, not Microsoft Word or PowerPoint's full rendering engine. Unsupported content should retain a download escape route. Every parser helper and render component is listed in the [student UI reference](functions/ui-student.md).

`ViewerStates` provides shared status/error/retry controls. ZIP uses `DownloadOnlyViewer`. Fonts, embedded images, tables and complex slides can have different client costs; database optimization alone will not make an expensive browser layout fast.

## Deleting a material

`deleteMaterial` loads the row and checks the caller's offering lecturer relationship. It deletes the exact storage object first, queues durable AI removal, deletes the material row and reads the remaining cleanup task to report whether remote cleanup is pending. It is not restricted to the original uploader; any assigned lecturer passing the offering check can perform it.

`removeMaterialFromAi` locks the task, preserves its stable remote document identity and queues DELETE, respecting an active posting lease and recording uncertainty. The task survives nullable material linkage. Later worker cleanup can succeed locally but remain ATTENTION if an unfinished remote worker might recreate data.

Deleting storage first avoids removing a database row when storage deletion fails. Conversely, if the later database/task write fails, metadata can remain for a binary already removed. Cross-service workflows need reconciliation rather than an assumption that the whole deletion is atomic.

## Stuwart context and conversation ownership

`attachmentContext` validates the current approved workspace on every request and selects an available week. It does not trust an offering ID or provider session ID from the browser. For an unsaved context it derives an HMAC session identity from student + offering + week + document with NEXTAUTH_SECRET. For a saved conversation it verifies ownership and matching course/offering/week/document and uses its persisted session ID.

`createConversation` validates a UUID clientKey, optional first question/requestId and workspace context. It replays an existing matching clientKey, conflicts if its context/first question differs, or creates the owned conversation and optional first USER placeholder. That placeholder is FAILED with awaitingSubmission metadata until a message request reserves it. A duplicate create race reloads the existing conversation.

`listConversations` excludes the server-owned `classroom:` namespace, supports course filtering and cursor pagination up to 50. `ownedConversation` checks user ownership and refuses classroom conversations through generic routes. `getConversation` loads a page of 50 messages plus owned attachment metadata; expired pending message leases appear failed so the UI can offer retry.

The conversation API supports list/create, read/delete and message submission. The old `/stewart/chat` endpoint still supports text/history requests but refuses `conversationId`; saved chats use the persistent message endpoint. `normalizeHistory` bounds/validates browser history for the compatibility path. `contextualQuestion` can construct a bounded transcript for upstream request formats. These helpers are not a license to trust arbitrary browser-provided assistant content as persisted history.

## Sending one saved message

`validQuestion` requires nonblank text up to 4,000 characters. `reserveMessage` locks the owned conversation row, verifies a repeated requestId still has the same question/mode, returns an existing assistant result for replay and refuses another active pending message. It creates/updates the USER message as PENDING, sets a random owner token and 210-second lease, and reads ten recent completed messages for server-side history.

The route revalidates conversation context and explanation mode, checks attachment IDs and rate limits, then calls `explainStewart`. That function acquires an attachment lease, optionally reads a prepared learning snapshot or revision context and calls `requestExplanation` for the trusted offering/week/session. Source filtering distinguishes grounded external sources, authorized course documents, verified attachments and AI-generated sources. A remote attachment rejection marks attachments failed and asks the student to reattach.

`completeMessage` relocks the conversation, checks the pending token/request, creates the ASSISTANT response, marks the USER complete, generates the local title if needed and clears the pending lease. `failMessage` only clears/marks failure if it still owns the token, so an older response cannot overwrite a newer request's state. `conversationTitle` and `temporaryConversationTitle` derive titles locally; title generation itself does not require another AI call.

The `finally` block releases attachment leases. A release failure relies on expiry. `stewartTiming` measures stages without logging raw student content. `enforceRateLimit` uses a process-local sliding-window map; it is not a distributed rate or billing limit across server instances.

## Attachments and screenshot flow

Course materials and Stuwart attachments are different pipelines. Attachments are limited to 4 MiB and eight active per context; they include supported documents, text and images. `cleanAttachmentName` strips paths/control characters. `validateAttachment` examines bytes independently of browser MIME: PDF signature, bounded OOXML ZIP/XML, image decode through sharp with pixel limits, or strict text decode. It forwards the original readable file with canonical MIME.

`storeAttachment` hashes name/type/content for deduplication. An advisory transaction lock serializes reservations for the provider session; it validates an optional conversation, cleans sufficiently old unattached metadata, reuses existing valid uploads, checks active capacity and creates an uploading reservation. HTTP upload happens **outside** the DB transaction. It validates remote metadata and saves the remote ID/expiry; failure attempts remote cleanup and marks failed.

`acquireAttachments` validates unique UUIDs, checks all ownership/session/state/expiry and sets a three-minute in-use lease under the same lock. `releaseAttachments` clears it. `removeAttachment` refuses removal during use, marks deleting, performs remote deletion, then marks deleted. `publicAttachment` only exposes public metadata, never provider/storage credentials.

`capture-region.ts` and DocumentViewer translate a dragged visible rectangle into image bytes using html-to-image and canvas handling, then preview it before attachment. Pointer capture, Escape/cancel, clipping, pixel sizing, focus return and object URL cleanup are client work, not database work. Confirming a screenshot adds a File to the same attachment path as a picked image.

`LearningMarkdown` and `learning-markdown.ts` render learning-oriented Markdown and math with fenced content handling; `LearningSources` groups source references. `lecture-content.ts` turns supported structured lecture content into renderable segments. These are presentation utilities, not grading/authorization decisions.

`deleteConversation` verifies ownership, locks conversation and attachment session, refuses active message/upload/use leases, marks attachments deleting and deletes local history. Remote deletes run in bounded batches of four; failed cleanup relies on provider expiry. Local deletion does not prove immediate remote binary deletion. The function reference includes every UI action/effect responsible for conversation selection, fetch cancellation, pending/retry state, attachment previews and source display.

## Voice input and draft preservation

Stuwart's `useSpeechToText` and `VoiceInputControls` use a shared speech pipeline. `VoiceSession` checks secure-context/microphone/Web Audio/AudioWorklet/WebSocket support, resumes audio within the user's click activation, obtains microphone permission and loads `/audio/pcm-processor.js`. It requests a temporary token from `/api/speech/token`; that route checks origin, authenticates a current Core student through the shared productivity auth helper and applies a process-local rate limit.

`createSpeechToken` performs one server request to AssemblyAI for a short-lived streaming-only token; the permanent provider key remains on the server. The browser opens the configured AssemblyAI WebSocket, validates the provider Begin/model response and streams bounded PCM signed-16-bit audio at 16 kHz from the worklet. It stops on duration/silence limits, hidden page, disconnection or user control and cleans up audio tracks/context/socket/timers. `SpeechDraft` merges interim/final transcript turns with the existing typed draft and preserves edits rather than blindly replacing text.

Voice produces editable composer text; it does not itself submit a Stuwart question. Sending is disabled while recording. Completion/cancel/error can send a small `/api/speech/usage` diagnostic; the server validates fields and logs client-reported duration/status without persisting audio/transcript or treating it as billing authority. Neither speech route writes academic tables. `useFollowLatest` and `JumpToLatest` manage transcript/chat scrolling without forcing the reader away from content they scrolled back to inspect.
