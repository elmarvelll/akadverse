> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../../README.md) and dated audit evidence for current paths and verification.

# E Learning request costs and optimization analysis

## Count four different things

1. **Browser requests:** page navigation, Next action POST, API fetch, binary download, PDF worker/assets/ranges, polling and media connections.
2. **Prisma delegate operations:** calls such as findUnique, findMany, upsert and updateMany in application code. A nested create counts as one delegate operation here even when it writes many rows.
3. **SQL statements and transactions:** actual statements emitted by Prisma/Postgres, including relation fetches, nested writes, BEGIN/COMMIT and row/advisory locks. They cannot be counted exactly from delegate calls alone.
4. **External service requests:** storage signing/info/delete, remote AI jobs/explanations, speech token issuance and browser media. A single AI HTTP request may involve several internal model calls; that number belongs to provider-reported usage.

All numbers below are **source-derived operation budgets**, not measured production SQL counts, timings or costs. Successful full-context paths are assumed unless specified. Normal already-authenticated JWT sessions add no routine Core role lookup; dedicated dev-login sessions do. A fresh faculty layout adds one academic profile lookup, whereas the student/HOD/DAPU layout does not. API handlers do not render that layout. Prefetch, retries, action refresh/render and provider internals are excluded unless explicitly included.

Every route/action has an entry in [routes-and-actions.md](routes-and-actions.md); every function's direct operations, nested callbacks and guards are in its reference. That gives source coverage for less common branches without presenting an invented constant runtime count for variable work.

## Common building blocks

| Function | Academic delegate operations | Core operations | Additional work |
|---|---:|---:|---|
| `requireElearningSession` / `requireElearningRole` | 0 | Normally 0 | Session/JWT processing; dev-login exception |
| Any `require*Profile` | 1 | 0 | Adviser wrapper still one faculty profile read |
| `getCurrentAcademicContext` | 1 without session; 2 with session | 0 | Second lookup finds semester, which can be null |
| `getTimeFrame` | 1 | 0 | Phase computed locally |
| `findRegistration` | 0 without context; otherwise 1 | 0 | Included items/course relations may expand SQL |
| `getRegisteredCourses` | 1 if missing/nonapproved; otherwise 2 | 0 or 1 | Names optional; empty ID list skips Core batch |
| `getOfferingDetail` | 1 | 0 or 1 | Nested relation reads; optional names |
| `getStudyWorkspace` | 1 or 2 without offering detail; normally 3 with offering | 0 or 1 | Registration resolver + offering detail; builds weeks locally |
| `getStudentsForCourse` | 1 empty; 2 populated | 0 empty; 1 populated | Academic profile batch and Core identity batch run concurrently |
| `resolveIdentities` | 0 | 0 for empty; otherwise 1 | IDs deduplicated |
| `notifyUsers` | 0 | 0 for empty; otherwise 1 write attempt | Failure caught; does not roll back academic commit |
| `requireLecturer` / `assertAssignedToCourse` | 1 | 0 | Offering scope versus course/period scope differ |
| `levelAdvisorChecklist` | 2 | 0 | Curriculum with courses + assignment list |

Nested include relation fetching is why an apparent one-operation read can still perform several SQL statements. Conversely, one findMany can retrieve hundreds of records in a fixed operation count. Count rows, bytes and CPU as well as round trips.

## Student pages and registration actions

| Boundary | Academic operations | Core operations | How derived |
|---|---:|---:|---|
| Dashboard page, approved registration | 6 | 0 | Context 2 + profile 1 + registration 1 + registered courses 2; lecturer names disabled |
| Registration page, READY context | 7 | 0 | Profile 1 + context 2 + four getRegistrationView reads |
| Register new selection action | 9 | 1 notification attempt | Profile 1 + context 2 + timeframe/existing/curriculum/rule/adviser 5 + nested registration create 1 |
| Resubmit rejected selection action | 11 | 1 notification attempt | Same eight pre-write reads + conditional registration update, delete items, create items |
| Add course action | 7 | 0 | Profile 1 + context 2 + registration 1 + timeframe 1 + curriculum 1 + item insert 1 |
| Remove course action | 6 | 0 | Profile 1 + context 2 + registration 1 + timeframe 1 + item delete 1 |
| Study workspace page with offering | 6 | Up to 1 | Profile 1 + context 2 + registered resolver 2 + offering detail 1; names only in resolver |
| My Learning course detail with offering | 6 | Up to 2 | Same academic reads, but both course resolver and detail can separately resolve lecturer names |
| Student published results/history/GPA page service | 1 each | 0 | Each service reads the student's published results and computes locally; page guards add their own profile/context work |

These counts assume a non-null programme for the AcademicRule lookup. A missing rule still costs one lookup; a null programme can skip it or fail earlier. Registration contains several sequential reads because later checks depend on earlier results, while the registration view starts its four independent reads concurrently.

The registration transaction has one new nested-create delegate or three resubmission delegates, plus transaction control and SQL required for nested items. Do not describe nine delegate operations as nine SQL statements. Revalidation/redirect/refresh can run additional page loaders after the mutation; their costs are additive and depend on Next's render scope.

## Adviser HOD and DAPU actions

| Boundary | Academic operations | Core operations | Notes |
|---|---:|---:|---|
| Adviser single approve action | 7 | Up to 1 notification attempt | Faculty profile 1; target registration, assignment, student, timeframe, conditional update and HOD 6 |
| Adviser single reject action | 6 | 1 notification attempt | Same without HOD lookup |
| Adviser approve all with nonempty pending set | Normally 9 | Up to 1 notification attempt | Profile 1 + context 2 + scope 1 + timeframe 1 + students 1 + pending 1 + update 1 + HOD 1; empty set skips writes/HOD |
| HOD single registration approve/reject action | 4 | 1 notification attempt | HOD profile 1 + registration 1 + student 1 + update 1; no current-context lookup needed |
| HOD result publish action | 5 | 0 | Profile 1 + context 2 + department-owned course 1 + submitted result updateMany 1 |
| HOD assign lecturer service | 4 | 0 | Placement 1 + faculty 1 + offering upsert 1 + lecturer insert 1; caller profile extra |
| HOD set coordinator service | 5 | 0 | Same three setup operations + demote updateMany + selected upsert; caller profile extra |
| HOD remove lecturer service | 2 | 0 | Load relationship/department + delete; caller profile extra |
| HOD curriculum approval service | 5 | 1 notification attempt | Scoped curriculum 1 + checklist 2 + two transactional updates; caller profile extra |
| HOD curriculum return service | 2 | 1 notification attempt | Scoped curriculum + conditional update; caller profile extra |
| DAPU create session service | 2 | 0 | Duplicate name read + insert |
| DAPU create semester service | 2 | 0 | Clash read + insert |
| DAPU set current semester service | 3 | 0 | Semester read + two transactional updates |
| DAPU upsert timeframe service | 2 | 0 | Semester consistency read + upsert |
| DAPU approve timetable service | 1 | 0 | Update; caller auth/profile/context work separate |

Adviser review queue is more expensive than a single list: with scope and pending students it has one initial assignment read; four programme/timeframe/curriculum/rule reads; a repeated scoped pending lookup of assignment/students/registrations; a student-level batch; and up to one Core identity batch. That is nine academic delegate operations inside `getReviewQueue` on that path, before its caller's profile/context. Empty scope/students produce shorter paths. The second assignment/profile fetch is a candidate for request-local reuse.

`listAdvisorContexts` uses seven academic delegate operations in the full-context path and one Core batch, independent of the number of context rows; nested history rows and response size still grow. `listAssignableCourses` uses five academic operations and one Core identity batch with a selected session. Fixed operation counts do not imply small payloads.

## Variable write budgets

**Adviser assignment:** three upfront entity reads; in the transaction one assignment read, another faculty/session-assignment read, one assignment create/update and one history create; then each affected faculty sync performs current-session lookup, optional assignment lookup and profile update. Replacing a current adviser therefore does more work than assigning a first adviser, while assigning the same person returns early. Raw locks apply to unassignment, which has its own branch. See source rather than assigning one constant to all three operations.

**Published structure editing:** resolveContext costs two reads; optional CCMAS/elective validations add reads; current curriculum and optional HOD are read before the transaction. Inside, current/version/operational course/placement reads and missing-course/placement loops vary with the selected and removed courses. Published reopen adds student/registration reads, possible registration deleteMany, status update and notification attempts. Existing no-op selections are cheaper than real changes. A variable `K` of newly materialized courses and `C` new/changed placements can each add individual writes; this is a realistic batching opportunity.

**Publishing multiple structures:** two initial reads (structures and HODs), one guarded update per eligible structure in a transaction, then two adviser-checklist reads per eligible structure and one or two notification attempts per structure. For `E` eligible structures, the basic academic budget is `2 + 3E` delegate operations, excluding caller preparation, and `E` to `2E` Core notification attempts. Skipped structures do not get those later reads/writes.

**Current session change:** two session flag writes plus the separate `syncAllFacultyAdvisorState` transaction. The latter reads current session, optional assignment set and all faculty profiles, optionally clears stale rows and individually updates each newly assigned changed profile. Cost grows with changed profiles, not just one selected session.

## Results entry is the clearest repeated work hotspot

For `N > 0` approved students, opening the current result-entry page performs:

```
academic context                       2 academic operations
course                                 1
faculty assignment                     1
ensureResultRows roster                2 academic + 1 Core
one sequential upsert per student      N academic
display roster loaded again            2 academic + 1 Core
getResultsForCourse                    1 academic
----------------------------------------
page total                             N + 9 academic, 2 Core
fresh faculty layout                   +1 academic
```

At 100 students this is 109 academic delegate operations in the page, before the faculty layout, SQL relation expansion and nested upsert implementation. Existing rows do not remove the `N` upsert calls. Since the loop awaits each upsert, network round-trip latency accumulates sequentially. The empty-roster branch uses fewer batch reads.

Saving one row adds five academic operations in the action: context 2, assignment 1, result read 1 and result update 1. Submitting a course also adds five: context 2, assignment 1, timeframe 1 and updateMany 1. Revalidating the entry page can then repeat the expensive entry load. This is why optimizing only the save request misses much of the user's perceived delay.

A better design would avoid result writes in rendering, bulk-create missing rows at an explicit lifecycle boundary, reuse the roster once and use a request-scoped read model. Preserve result uniqueness, late approvals and existing marks. Fix the authorization/conditional-write gaps before batching broad writes.

## Upload access and deletion

| Step | Academic operations | Outbound server HTTP | Browser HTTP |
|---|---:|---:|---:|
| Request upload URL | 2 | 1 storage signing | 1 Next action |
| Transfer binary | 0 | 0 | 1 direct storage PUT |
| Confirm valid upload | 3 | 1 storage info | 1 Next action |
| Student document access | 4 | Normally 1 signing; at most 2 transport attempts | 1 access fetch + binary fetch/ranges |
| Faculty document access | 3 | Same signing behavior | Access + binary |
| HOD document access | 3 | Same signing behavior | Access + binary |

The upload's five academic delegate operations include a nested material/task create, whose SQL is not one statement. Refreshing the subject page, AI processing later and cleanup on failure are extra. PDF.js can fetch fonts/maps/WASM plus range requests; DOCX/PPTX usually fetch one full binary per viewer mount/retry. Downloading after viewing can request another signed URL and binary. Viewer switching deliberately unmounts the prior viewer, so caching would require explicit memory/expiry/permission decisions.

Deleting a material starts with material + assignment reads, one storage DELETE, ingestion cleanup transaction/raw row lock/conditional upsert, material deleteMany and task-state lookup. If no prior task and no possible remote state, cleanup skips its upsert. Remote AI DELETE occurs later in a worker. Storage success followed by a database failure can leave a stale metadata row.

## Saved Stuwart message budget

For an existing owned conversation, a new successful message with **no attachments**, full current context and no snapshot/revision-context read, the persistent message route performs **18 academic delegate operations plus two raw conversation lock statements**, before transaction-control/relation SQL:

| Stage | Delegate operations | Raw lock statements |
|---|---:|---:|
| `requireStewartStudent` profile | 1 | 0 |
| `ownedConversation` | 1 | 0 |
| `attachmentContext` | 6 | 0 |
| `reserveMessage` | 6 | 1 |
| `completeMessage` | 4 | 1 |

Context six = session + semester + registration + placements + offering detail + owned-context conversation. Reservation six = conversation read + USER lookup + ASSISTANT lookup + USER create/update + conversation lease update + history read. Completion four = conversation read + ASSISTANT create + USER complete update + conversation lease/title update.

There is one outbound explanation request. The existing `requestExplanation` transport is separate from the newer `callAi`/AiCallLog client, so do not automatically add an AiCallLog pair to this older chat route. Prepared snapshot/revision evidence can add a lookup depending on flags. With nonempty attachments add one metadata read, two acquisition delegates plus an advisory lock, and one release update; invalid/replay/failure branches differ. A matching cached assistant response skips provider/completion, but context is still checked before replay.

Title generation is local. A provider request can dominate latency despite database round trips; measure authorize/context/reserve/provider/persist/release stages independently. The current 150-second provider timeout is distinct from the route's maximum duration and the message/attachment lease lifetimes.

## Classroom polling amplification

At a three-second interval, one continuously visible student sends about 20 regular state requests per minute, plus the initial request and explicit refreshes. At six academic delegate operations per live student poll:

```
S visible students × 20 polls/minute × 6 operations
= 120S academic delegate operations/minute
```

For 100 students, this is about 12,000 academic delegate operations per minute (200 per second), excluding teacher polls, relation SQL, tokens, other pages and actions. This is arithmetic from the source interval and a stated scenario, not a load-test result. Questions/vote/response payloads also grow with class participation. The teacher's four academic operations and optional Core batch recur independently.

Options include a shared per-class question/poll snapshot plus a small per-user authorization/answer overlay, event distribution through appropriate realtime infrastructure, less frequent/adaptive polling and aggregate counts rather than all response identities. Authorization revocation/freshness must remain explicit; do not replace scope checks with globally cached personalized responses.

## Personalized learning and question bank costs

Lesson GET is a composed workflow: profile, owned run with plan, approved workspace, material/version validation, concept/mastery/coverage/latest action, optional active attempt and recent action list. Command POST adds repeat action/state lookups and a transactional run fence/action insert. Delivery POST loads owned scope again and locks action, then may write coverage/mastery/snapshot. A background sweep adds global capacity/lease checks and worker execution; GET of a busy run may schedule that sweep after the response. Latency measured only until the response does not include all post-response work.

An explicit generated activity normally has one capability HTTP call; an active orchestrated next action may add a NEXT_ACTION call before execution. Pure advance/complete/review-local actions can avoid generation, while advancing queues another activity. Each new `callAi` operation normally adds two AiCallLog delegates. Replay requires a failed unique claim plus lookup and can avoid HTTP; uncertain outcomes intentionally do not automatically regenerate. The remote service's reported `model_calls` is not the count of application HTTP requests.

Revision delivery is data-dependent: event/role/coverage validation, receipt claim/replay, per-scope snapshots, exact hash lookups, batched embedding of new content, per-new-question vector search and semantic judgment, then atomic question/provenance/card/governance/receipt writes. Exact duplicates skip embedding; dense scopes fail for review. Reporting one fixed query count for all deliveries would hide the dominant variation.

`LearningJourney` uses sequential polling while work is busy/preparing and explicit browser delivery acknowledgments; `RevisionPracticePanel` polls generation status every ten seconds while waiting. `StuwartPanel` also has a local one-minute timer to update time/expiry display: that timer alone is not a server request. Check an effect's actual callback before counting every timer as polling.

## Measure before and after changing a flow

Use a local disposable database with the actual Prisma version/schema/SQL constraints applied. Add request-scoped correlation and counters for academic operations, Core operations, SQL event count/duration, outbound storage/AI HTTP and rows/response bytes. Prisma query events or database tracing can establish SQL counts; instrument both clients because one academic page can read Core. Do not log student text, passwords, signed URLs, keys, raw attachment bytes or full provider bodies into a general performance log.

Collect at least these scenarios: zero/unapproved/approved registration; missing current semester; 1/50/200 result students; new versus already-created result sheet; 1/20/100 materials; first versus repeated document view; chat new/replay/attachments/provider failure; empty versus active classroom at increasing participants; lesson ready/preparing/replay/uncertain; exact versus novel revision delivery.

Use browser network timing plus React/browser CPU profiling for viewers and server-stage timing for page/actions. Record median and tail latency, total SQL time, sequential critical path, operation count, response bytes and error/retry rate. Optimize a measured bottleneck, then verify authorization, academic state transitions, idempotency and error UX still hold. Request-local deduplication is safer for mutable authorization data than an unscoped global cache.
