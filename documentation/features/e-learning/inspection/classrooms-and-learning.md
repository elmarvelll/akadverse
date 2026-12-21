> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../../README.md) and dated audit evidence for current paths and verification.

# E Learning classrooms revisions and personalized learning

## Joining and running a classroom

Live media and classroom state use separate transports. LiveKit carries video/audio/screen sharing. Next routes and the academic database carry class lifecycle, lesson context, questions, votes and comprehension polls. A student cannot become a presenter by changing a browser prop: the server-generated LiveKit grant disables student publication.

`listTeacherClassrooms` gets current assigned subjects and LIVE sessions for their offerings. `listStudentClassrooms` gets approved registered offerings and LIVE sessions. `startClass` requires exact offering lecturer assignment, ends sessions older than twelve hours, returns an existing LIVE session or creates one. The lookup/create is not a database-enforced single-live-session transaction; two simultaneous callers can race.

`loadClassroom` reads a session by ID. `requireClassroomRole` allows assigned faculty as teacher or approved registered students in that offering's programme as student; other roles are refused. `requireTeacher` additionally requires teacher status. `requireLiveStudentClassroom` adds a LIVE check for student actions. A department HOD is not automatically a teacher here.

`createJoinToken` requires configured LIVEKIT_URL/key/secret, verifies participation and a live session, resolves the caller's Core name and signs a four-hour token for the session room. Teachers may publish/subscribe; students only subscribe; data publication is disabled. The token is locally signed, so generating it is not itself an HTTP request to LiveKit. The browser's connection/media traffic is additional external work.

`TeacherRoom`, `StudentRoom` and `LiveStage` handle media connection, presentation and permission/error states. `livekit-logging.ts` classifies expected disconnect behavior. `endClass` verifies the teacher and transactionally marks ENDED and closes open polls. It deliberately does not forcibly delete the LiveKit room; clients see the ended state, unmount and leave cleanly, and new tokens are refused.

## Classroom state polling and interaction

`useClassroomState` immediately requests `/classroom/[sessionId]/state` and repeats every three seconds while the tab is visible. It preserves the last good state after a network error, stops sending once it observes an ended class and exposes `refresh` for immediate updates after actions. Visibility checks pause regular ticks rather than holding a database subscription.

`getClassroomState` reauthorizes on **every poll**. If ended it returns early. If live it concurrently loads OPEN questions with all vote user IDs and the latest relevant poll with response user IDs/answers. Teachers see the latest poll even after closure plus question authors from a batch Core lookup; students see only open polls and their own response. DTOs omit other students' answer details, although the server loads the underlying rows. Questions are sorted by vote count then arrival.

The comment claiming three cheap queries describes neither the full student authorization chain nor teacher name lookups. A normal student state poll is six academic delegate operations before relation expansion: classroom, offering, student profile, approved registration, question list and poll. A teacher poll is four academic operations plus an optional Core identity batch. This repeated work is a major scaling consideration.

`askQuestion` trims and limits text to 300 characters, requires live enrollment, counts the student's open questions and refuses three or more, then creates. Because count/create is separate, concurrent submissions can exceed this soft limit. `toggleVote` requires the same participation, loads an open question, forbids voting on one's own question, then looks up the unique vote and creates/deletes it. Duplicate concurrent toggles can conflict; the unique key prevents duplicate votes.

`resolveQuestion` checks teacher scope and conditionally updates an OPEN question in that exact session to ANSWERED or DISMISSED. `startPoll` checks teacher/live status, closes previous open polls and creates a round transactionally. `closePoll` closes the matching round. `respondToPoll` validates YES/NO, verifies live student scope, loads the open round and upserts the student's unique response. Answering again changes the answer. Some question/poll checks and writes occur separately, so a concurrent close/end can win between them.

## Classroom lesson context and Stuwart

`lessonView` returns topic/week/document/version when configured. `lessonOptions` verifies the teacher and loads semester/material choices. `setLesson` validates topic length, valid week and a document belonging to that offering/week. It conditionally updates a LIVE classroom at the supplied lessonVersion and increments the version. A stale editor gets a conflict rather than overwriting a co-lecturer.

`studentLesson` rechecks live enrollment, loads the trusted offering and materials for the configured week. `classroomConversation` uses a server-only `classroom:<id>:lesson:<version>` namespace, so a new lesson version has a distinct owned conversation. It upserts that conversation with trusted context. `classroomHistory` reads up to 50 completed messages; `askClassroomStuwart` validates question/request/lesson version, uses the same message reservation/completion machinery and calls explanation with the trusted live lesson. Generic Study Zone conversation routes reject this namespace.

Changing a lesson version prevents a student's old question from silently attaching to a new topic. Querying lesson chat can create its conversation on first access: this is another read-looking endpoint with an intentional persistence side effect.

## Three learning pipelines

There are overlapping generations of learning features. Follow runtime flags and call sites rather than assuming every file is the active path.

| Pipeline | Entry | Main behavior |
|---|---|---|
| Course explanations | Stuwart chat/message APIs | Explain the trusted week/course context, optionally with attachments/grounding and prepared evidence |
| Practice and shared revisions | `/api/e-learning/revision` | Analyze concepts, generate/evaluate practice, create passed teaching events, build eligible question bank/cards and run revision sessions |
| Personalized lessons | `/api/e-learning/learning` | Prepare versioned learning plan, queue governed lesson activities, assess mastery, acknowledge delivery and integrate eligible revisions |

`learningAiFlags` enables features only for the exact string `true`. AI_V2_ENABLED is the master personalized flag; AI_INGEST_PIPELINE_ENABLED, HINTS_ENABLED, SNAPSHOT_ENABLED, REVISION_PIPELINE_ENABLED, REVISIONS_UI_ENABLED and AI_EXPLAIN_CONTEXT_SUPPORTED gate capabilities. ORCHESTRATOR_MODE is off unless the master is on and mode is shadow or active. Earlier revision controls also include REVISION_QUESTIONS_ENABLED and REVISION_WORKSPACE_ENABLED.

Neither a flag declaration nor a code path proves a deployed feature is on. No deployment secrets/flag values were read for this inspection.

## Practice before revisions

The revision route authenticates a student, verifies their current Core role, enforces feature flags, body limits/content type/origin conditions and a process-local rate limit. POST dispatches prepare_concepts, practice, evaluate, reveal, review, start_session, answer_item or rate_item. GET returns due cards, generation event status, revision home or an owned session.

`studyContext` derives approved workspace and a selected ingested material. `prepareConcepts` requests/prepares durable concept analysis rather than accepting arbitrary concept definitions from the client. `createPractice` creates an owned attempt from a generated question. Private expected answers/evaluation criteria remain backend data. `evaluatePractice` validates attempt ownership/source and request identity, calls the evaluator and persists a validated evaluation. See the [revision service reference](functions/service-revision-questions.md) for its exact retries, branches and calls.

`teachingPassed` requires all of: correct answer, independent evidence, adequate or strong reasoning, no review required and next step progress. Merely reading a note, receiving an explanation, giving a correct assisted answer or getting a positive model confidence does not meet this rule. Passing creates a RevisionTeachingEvent and permits generation scheduling.

`RevisionConceptAnalysisJob` and `RevisionGenerationJob` have durable claim/lease state. `claimRevisionWork`, `processConceptAnalysis` and `processRevisionGeneration` select and process work with capacity/ownership rules. Worker recovery treats uncertain remote work differently from safe pre-submission failures. Alerts are queued for administrative attention. The cron and admin routes are distinct trigger/control paths; they are in the route catalog.

## Signed question delivery and the shared bank

The external AI service delivers generated questions to `/api/webhooks/tutor/questions`. `handleRevisionWebhook` performs authentication, contract parsing, trusted teaching-event validation, delivery reservation, deduplication preparation and an atomic persistence/replay step.

`authenticateRevisionRequest` reads at most 256 KiB of exact body bytes, requires application/json, validates a strict UTC timestamp within five minutes past/30 seconds future, computes HMAC-SHA256 over the raw bytes and compares in constant time. A body-byte change invalidates a signature even if parsed JSON means the same thing. The timestamp is freshness-checked separately; it is not part of the HMAC input. Failure diagnostics currently log signatures/body hashes and configuration lengths, not the secret or body.

`parseRevisionPayload` validates the full contract, not just the event ID. `validateTeachingDelivery` verifies student identity/current role, concept/attempt linkage, independently passed evaluation, context, taught summary, event timing, generation request and, for personalized contexts, current coverage/source/registration.

`reserveRevisionDelivery` requires idempotency key `teach_<teachingEventId>` and stores bodyHash/raw bytes/lease. A duplicate completed body replays the stored response; a different body under the same key conflicts; an active claim asks the sender to retry later; an expired lease can be conditionally reclaimed. `renewRevisionClaim` extends only an owned valid lease; `releaseRevisionClaim` permits recovery after a classified failure.

`canonicalQuestion`, `conceptKey` and `scopeKey` define normalized identities while preserving meaningful mathematical/code/option content. `prepareRevisionBatch` first checks source version, compares exact canonical hashes and recognizes duplicates within the incoming batch. Exact matches do not need another embedding. New unique texts are embedded with gemini-embedding-2 at 1,536 dimensions. pgvector cosine similarity finds candidates in the same semantic scope; similarity at least 0.85 triggers duplicate/validity judgments, with dense-cluster caps and bounded input.

`judgePairs` uses the configured judge model (`gemini-3.5-flash-lite` in policy), then validates the result. A numeric similarity alone does not decide semantic equivalence. Invalid questions can be rejected; equivalent questions can reuse existing bank entries; legitimate variants can retain parent linkage. These are code configuration names, not assertions about current external model availability.

`persistRevisionBatch` uses `commitRevisionDelivery` to fence the receipt lease, persist prepared questions/embeddings/provenance/cards/governance and store a completed response atomically. Remote embedding/judge calls are prepared before the persistence transaction. Scope locks and a snapshot check protect against a competing bank update invalidating a prepared decision; a delivery that loses ownership cannot commit partial official results.

## Revision eligibility and sessions

`revisionCourses` gets approved current courses without lecturer name reads. `coveragePool` loads up to 500 recent teaching events for registered ingested offerings, requires independently passed evidence and verifies source fingerprints; it derives semantic scopes by question type. `eligibleFromPool` requires current course correspondence, active concept, ingested material, PUBLISHED governance and matching source fingerprint. `eligibleBankQuestion` loads that pool and the bank question. This is stronger than simply owning a card generated months ago.

`revisionHome` returns registered course options, up to 15 recent sessions, 20 reviewed items and selection policy. `startRevisionSession` validates Course/Random mode and its request identity/hash, replays existing identical requests, loads eligible due and fresh candidates, balances Random selections across registered offerings and caps the result. Current policy has up to 20 questions, up to 200 due/fresh candidates per query and a configurable new-question quota capped at 10 (default five).

A student-wide advisory lock serializes session creation. The transaction rechecks request replay, creates missing cards without duplicates, locks selected cards and rechecks version/due state, then creates ordered session items with coverage evidence. A new card is not the same as an already-learned card due again.

`revisionSessionView` verifies ownership and current eligibility. Invalid or changed items can be marked SKIPPED; no remaining active item completes the session. Thus reading a session can mutate skipped/completed state. Before evaluation, its DTO hides correct answer/explanation. Once evaluated it can expose feedback and the expected answer.

`answerRevisionItem` validates answer/options/reasoning, prevents changing an already evaluated answer under the same item, claims a temporary evaluation lease, calls the appropriate evaluation service, validates feedback, rechecks eligibility and conditionally saves EVALUATED at the original card version. The remote request is outside the persistence transaction. `rateRevisionItem` requires an evaluated answer before scheduling recall.

`reviewRevisionCard` verifies ownership/eligibility, locks the card and checks a student-scoped request key/hash, expected version and scheduler version. It calls `scheduleRevisionReview`, updates card state/due/version and appends RevisionReviewLog in one transaction. For session reviews it links the log and marks REVIEWED. Optional personalized evidence and a post-commit context-dirty signal connect the review to later learning.

`revisionScheduler` creates one ts-fsrs@6.0.0 FSRS-7 default scheduler. `initialRevisionCard` creates initial state; `scheduleRevisionReview` accepts ratings 1–4 and restores serialized Date values before scheduling. This predicts review timing; it does not itself certify academic mastery.

`refreshRevisionContexts` recovers missed dirty signals from durable review logs, claims bounded work and prepares evidence from recent completed revision answers. `preparedRevisionContext` is a small lookup on chat requests; `revisionContextExcerpt` bounds complete JSON instead of cutting mid-value. A failed context refresh does not undo a committed review.

`queueEligibleLearningRevision` connects personalized lessons back to this same bank/scheduler pipeline. It requires revision-pipeline enablement, current owned lesson scope, delivered coverage and qualifying passed teaching events for the exact plan. Under a per-student advisory lock it subtracts today's created cards and reserved generation jobs from a configurable daily allowance (default ten), deduplicates concepts and creates only missing generation jobs. It queues work rather than generating questions inline. The quota day is UTC in this implementation.

## Preparing personalized lesson plans

`prepareLearningPlan` requires an INGESTED material, upserts its fingerprinted LearningMaterialVersion and finds a READY plan. If unavailable it queues/upgrades analysis work; a failed plan can require review. `queueIngestedLearningPlan` is enqueue-only and feature-gated.

`analyseLearningPlan` loads trusted material/context, calls material analysis, validates the result and uses `orderedConcepts` to topologically order prerequisite dependencies. It refuses cycles, unknown prerequisite references, suspicious fallback/oversized analyses and invalid concept field lengths. It persists a versioned plan/concepts only after validation. Reference chunks and prerequisite IDs are source evidence, not untrusted instructions to the worker.

`startLesson` authenticates via its route, validates the selected document in the approved week and requires the plan pipeline. A missing plan returns PREPARING. A ready plan yields an upserted student/plan run at its first concept; a completed run with reinforcement needs can reopen. It dirties the offering snapshot and returns the owned lesson view.

`ownedRun` verifies student ownership, current approved material access, source fingerprint/INGESTED status and READY plan. `lessonState` loads active concepts, mastery, coverage and the latest completed practice action, then derives active attempt, prerequisites, next concept and allowed actions. `lessonView` adds eight recent actions and a public active-question DTO. These repeated authorization/read-model calls are substantial; the request ledger deliberately does not describe a lesson GET as one query.

## Commands workers and delivery

`queueLessonCommand` accepts explain/guided/practice/recap/question/hint/next/answer, validates a UUID request and bounded input, hashes its meaning and returns a matching existing action for replay. It refuses completed/busy/invalid-state activities. In one transaction it conditionally claims the run version/busy flag and creates the queued action. The client does not choose arbitrary server action enums, mastery states or target concept IDs.

The learning API uses `after` to call `runLearningSweep` after responding. GET can kick work when a run is busy; POST kicks after preparing, queuing or acknowledging activities. A cron is recovery infrastructure, not the sole trigger for interactive lesson work.

`claimLessonAction` uses a global advisory lock, marks stale processing actions UNCERTAIN, clears matching busy runs and counts occupied leases across lesson, analysis and revision generation work. Capacity is currently two. Uncertain work retains its lease identity/capacity until reconciliation; this avoids duplicate remote work but can stall the queue when unresolved slots accumulate.

`processLessonAction` reloads owned/current scope, chooses explicit command or governed next action, rechecks allowed actions, executes outside the write transaction, reloads fresh ownership/version and publishes under the owned lease. Failures conditionally mark FAILED or UNCERTAIN and release the run's busy flag. A stale worker cannot publish into a newer run version.

`executeLearningAction` handles local pause/advance/complete actions without a remote generation. Explanation-family actions call EXPLAIN and require valid course-material sources including the current material. Guided examples call GENERATE_EXAMPLE_TASKS; practice/reasoning/transfer call GENERATE_PRACTICE and keep expected answers private. Evaluation calls EVALUATE_PRACTICE, measures actual hint assistance and validates feedback. Hints call GENERATE_HINT with an escalating level and strict returned type/content checks.

`publish` fences action lease and run version, persists public/private results, creates practice/hint/evaluation records, recomputes mastery from up to 100 evidence entries, creates qualifying teaching events, updates run/busy/current state and dirties snapshots. Advancing queues the next concept's explanation instead of pretending it was already delivered.

`acknowledgeDelivery` is a separate owned browser acknowledgment. It locks the completed action, returns if already acknowledged, and only establishes LearningCoverage for qualifying explanation-family outputs with a citation to the material. It initializes/updates INTRODUCED state and dirties the snapshot. Generated text that never reaches the student's UI is not automatically coverage.

## Mastery hints orchestration and call logging

`computeMastery` starts UNKNOWN or INTRODUCED based on delivery. Incorrect recent revision, repeated incorrect answers or recurring misconceptions yield NEEDS_REINFORCEMENT. Two independent correct adequately reasoned non-reviewed attempts can establish UNDERSTOOD; transfer/revision evidence can raise STRONG. Other assessed evidence is DEVELOPING. `developed` currently includes DEVELOPING for progression checks.

`allowedActions` gates activity types by delivered coverage, active attempt, prerequisite readiness, pending review and reinforcement streak. `guardDecision` validates the orchestrator response, allowed enum, reachable target, rationale and confidence shape. Model confidence is never used as a mastery score. `fallback` chooses a locally permitted activity for a known trigger, otherwise flags review. `hintLevel` escalates at most six levels and requires explicit consent at the full-solution boundary; higher assistance weakens independent evidence.

Shadow mode records recommendations without applying them as progression. Active mode can execute a guarded recommendation or local fallback. Off mode requires explicit supported activities. OrchestratorDecision stores the reason, guard result and fallback/execution information for audit.

`createLearningAiClient` maps operation enums to configured endpoints/timeouts, validates flags/request IDs, canonicalizes and hashes wire JSON, then claims AiCallLog before HTTP. Matching completed requests replay cached responses; changed payload/operation/student/course conflicts; pending/failed/uncertain requests are not blindly reposted. It bounds response bytes, validates metadata and identifies degraded legacy responses. Usage, model/version metadata, latency, HTTP status and public operation are logged through `learningCallStore`. A new normal remote call adds a claim insert and completion update; remote internal model calls are separate reported values, not inferred from one HTTP request.

`dirtySnapshot` increments an offering context version. `preparedLearningSnapshot` does one indexed lookup and reports stale status; it never rebuilds history inline with chat. `refreshLearningSnapshots` loads bounded recent runs/mastery/coverage in the background, truncates to an 8 KiB snapshot and conditionally publishes only at the version it read. A concurrent change leaves it dirty rather than publishing stale data as current.
