> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../../README.md) and dated audit evidence for current paths and verification.

# E Learning architecture and database relationships

## From a click to data

The Next.js App Router resolves `src/app/e-learning/<role>/.../page.tsx`. Server pages load their data through services and pass serializable data to client components. A browser component can call a Server Action, fetch a route handler under `src/app/api/e-learning`, or fetch a signed storage URL. Server Actions use POST through Next's own action transport; their function names are not independent REST endpoints.

```mermaid
flowchart TD
  Browser[Browser navigation or action] --> Proxy[Proxy and signed role claim]
  Proxy --> Page[Server layout and page or API action]
  Page --> Auth[Session and role guards]
  Auth --> Scope[Profile and resource scope checks]
  Scope --> Service[Academic services]
  Service --> Academic[Academic Postgres]
  Service --> Core[Core identity and notifications]
  Service --> Storage[Private Supabase Storage]
  Service --> Jobs[Durable AI jobs]
  Jobs --> Worker[Worker and webhook processing]
  Worker --> Remote[External learning AI service]
  Page --> UI[Client components and document viewers]
  UI --> Storage
```

`src/proxy.ts` reads token claims before the route. `e-learning/layout.tsx` independently requires an academic session, reads the sidebar cookie, and loads the faculty profile for the adviser flag when the caller is faculty. Pages/actions must still authenticate independently because a layout is not an authorization wrapper around every callable action. APIs also need their own guards.

`requireElearningSession` uses NextAuth and refuses roles outside student/faculty/hod/dapu/dean/vc. `requireElearningRole` narrows that list. `requireStudentProfile`, `requireFacultyProfile`, `requireHodProfile` and `requireDapuProfile` each perform a profile lookup. `requireLevelAdviserProfile` loads the faculty profile and checks the derived flag. These profile helpers do not independently verify the role of the Session argument; the caller must first obtain the appropriate authenticated session.

Authorization is not uniformly service-contained despite the older service guide's rule. `getOfferingDetail`, faculty result helpers and several HOD result readers trust caller-supplied authorized scope. Read the caller and callee together. The result findings show why that contract is easy to break.

## Account creation and role assignment

`startStudentSignup` validates institutional identity, password/name inputs, the college/department/programme chain, allowed level and matric uniqueness, then issues an emailed OTP through shared signup services. It writes PendingSignup in Core rather than prematurely creating the academic profile. Google identity is handed to signup through a short-lived signed token; a new Google login does not bypass academic details/OTP.

`claimSignupOtp` provides an atomic claim before verification writes. `verifyStudentSignup` rechecks the stored payload/email, finds an existing account where appropriate, checks matric availability, creates a Core student if needed, calls `createStudentProfile` and removes the pending record. If profile creation fails, it attempts to remove only the Core user created in that call and releases the OTP claim. Linking an existing student preserves its identity/password. This is compensation across databases, not a distributed transaction; a process crash can still interrupt compensation.

`signup-academics.ts#SIGNUP_SCOPE` currently offers CoE → EIENG → EEE, levels 300 and 400. `getSignupOptions` reads actual IDs, filters by these codes and returns options. `resolveAcademicSelection` verifies real parent-child relationships and scope; `normalizeMatricNumber` and `assertMatricAvailable` protect the matric identity; `createStudentProfile` resolves the admission context and writes the academic profile. Signing up does not automatically register courses or create inherited results.

Staff signup uses the same OTP infrastructure. The Faculty/HOD/DAPU selector does not grant a production role: `roleGrantedAtSignup` normally returns null, leaving the Core schema default, and only a specifically gated development test identity can be granted its selected staff role here. `verifyStaffSignup` creates Faculty/HOD profiles only for an actually granted role. `assertStaffProfileAvailable` prevents another HOD in the department. Production staff provisioning therefore requires an authorized role/profile provisioning process beyond selecting the signup form. A successful staff-shaped signup alone need not yield a working staff portal.

Normal NextAuth JWT reads reuse the role recorded at sign-in rather than querying Core every time. Direct role changes need token reissuance/sign-in to affect that session. The dedicated dev-login branch explicitly rechecks its account/environment and does add a Core lookup on each session read. This difference matters when counting auth calls and diagnosing a revoked or changed role.

## Databases and identity

| Store | Client | Owns |
|---|---|---|
| Core Postgres | `src/lib/database/prisma.ts` | User identity, password/account state, role, pending signup and shared notifications; other platform domains also live here |
| E-Learning Postgres | `src/lib/database/elearning.ts` | Academic profiles, calendar, courses, curriculum, registrations, results, materials, classrooms and learning state |
| Supabase Storage | `src/lib/storage/supabase-storage.ts` | Original course file bytes in a private bucket |
| External AI service | HTTP clients in ingestion and learning services | Chunk ingestion, retrieval, explanation and provider-side attachment lifetime |

`ELEARNING_DATABASE_URL` configures runtime access; `ELEARNING_DIRECT_URL` configures tooling. `elearningRuntimeUrl` switches Supabase pooler port 5432 to 6543 and adds `pgbouncer=true` and a default connection limit of two for transaction pooling. This is an application connection-pool setting, not a limit on how many queries a request can issue. The client is reused through `globalThis` in development, but recreated when its URL changes.

The academic Prisma client is generated under `src/generated/prisma-elearning`. Native `createRequire` loads it without bundling the generated engine through Turbopack. `next.config.ts` has deployment tracing responsibilities; moving the generated directory requires reviewing that configuration.

An academic `userId` generally stores the Core `User.id` as text. There is no cross-database foreign key or atomic transaction spanning both databases. Names are normally resolved by `resolveIdentity` or batch `resolveIdentities`; `fullName` provides an Unknown fallback. `notifyUsers` creates Core notifications with scope `ELEARNING` and catches failures after academic work has committed. A notification failure therefore does not undo an approval.

The older statement that `shared/identity.ts` is the only academic module importing Core Prisma is no longer true: revision student validation and delivery processing also import it to verify a current Core student role. This adds Core reads to those requests.

## How to read the schema

`@id` is the row identifier. `@unique` prevents duplicates in one column; `@@unique` enforces a compound key. `@@index` helps relevant lookups but does not enforce uniqueness. `@relation(fields: [...], references: [...])` identifies the stored foreign key. A relation array such as `materials CourseMaterial[]` is an inverse navigation property, not a stored array column. `@map` changes a column name; `@@map` changes the physical table name. `?` permits null; `[]` indicates a collection in Prisma.

`onDelete: Cascade` deletes children with the parent, `Restrict` blocks the deletion while referenced, and `SetNull` preserves the child with a null reference. Application code can delete additional related records explicitly. These behaviors matter particularly when editing a published curriculum or deleting adviser assignments.

The [database dictionary](database-dictionary.md) reproduces **every field of all 71 models and every value in all 18 enums**. The family map below explains why each model exists.

## Academic and organizational tables

| Model | Purpose and principal relationship |
|---|---|
| `AcademicSession` | Academic year such as 2026/2027; parent of semesters and session-scoped academic work; `name` unique |
| `Semester` | Belongs to a session; configurable name, order and dates; unique name and sequence within its session |
| `College` | Organizational college; physically stored as `AcademicFaculty` |
| `Department` | Belongs to College; its `collegeId` column maps to `academicFacultyId` |
| `Programme` | Degree programme in a department; physically `Program`; optional explicit CCMAS programme link |
| `StudentProfile` | Unique Core user reference, department, optional programme, current level, matric number and admission session; `programmeId` maps to `programId` |
| `FacultyProfile` | Unique Core user reference and department; staff identifier; derived current adviser pointer, flag and level |
| `HodProfile` | Unique user and unique department: at most one recorded HOD for a department |
| `DapuProfile` | Unique user reference for university-wide administration; no department scope |

Admission session and current academic session answer different questions. A student's level is mutable profile state, not inherently the level at which each historical result was earned. Historical views filtering students by their current profile level need to account for that distinction.

## Curriculum and course tables

| Model | Purpose and principal relationship |
|---|---|
| `Course` | Reusable code/title/default units/optional department; shared courses can have no department |
| `Curriculum` | Versioned programme + session + semester structure and approval timestamps; contains many placements |
| `CurriculumCourse` | One placed course with level, placement-specific units, CORE/ELECTIVE/OPTIONAL, provenance and optional strong CCMAS link |
| `AcademicRule` | Credit minimum/maximum for programme + level + semester |
| `CourseOffering` | Unique teaching instance of a placement; parent of lecturer assignments, days, materials and live classes |
| `CourseOfferingLecturer` | Faculty user assigned to one offering as LECTURER or COORDINATOR; unique offering + user |
| `CourseOfferingDay` | Day labels attached to the offering; distinct from a timed `TimetableEntry` |
| `LevelAdvisorAssignment` | Programme + level + session assigned to faculty; faculty can hold at most one assignment per session under current rules |
| `LevelAdvisorAssignmentChange` | Changes from one faculty user to another under an adviser assignment; tied to that assignment's lifetime |

The active HOD assignment path can create an offering with ordinary lecturers and no coordinator. The partial unique SQL index enforces **at most one**, not **at least one**, coordinator. The older `dapu/offerings.ts#createCourseOffering` enforces exactly one in its own input, but is not the active assignment UI path.

## Registration results and calendar tables

| Model | Purpose and principal relationship |
|---|---|
| `CourseRegistration` | One student's application per session + semester; approval status, submitted/decision timestamps and note |
| `CourseRegistrationItem` | Courses chosen under that application; parent deletion cascades items |
| `Result` | One student + course + session + semester record; test scores, CA, exam, grade, grade point and publishing status |
| `AcademicTimeFrame` | One deadline type + session + semester; start inclusive and end exclusive |
| `TimetableEntry` | Course + academic context + day/time/venue and approval flag |
| `CourseAssignment` | Earlier course-level lecturer representation; current assignment services use offering lecturers |
| `LearningResource` | Earlier course resource representation; current document upload uses CourseMaterial |
| `Syllabus` | Earlier course syllabus representation; current detail read uses linked CCMAS contents/outcomes |
| `StudentCourseRegistration` | Separate older offering-registration representation; active student registration chain uses CourseRegistration and its items |

Do not infer that a legacy table is safe to delete merely because a portal page does not query it. Seed/reset/import tooling, historic records and external consumers require separate checks. The dictionary marks direct application delegate use; raw SQL is another possible access path.

## CCMAS reference tables

`CCMASDocument` records the imported source document and hash. `CCMASImportBatch` records completed import provenance. `CCMASDiscipline` groups programmes under that source. `CCMASProgramme` describes a reference programme. `CCMASCourse` describes a reference course identity. `CCMASProgrammeCourse` places that reference course at a level with listed title, units, status, contents, outcomes and source pages.

Reference data is not automatically the operational curriculum. DAPU explicitly links a Programme to a CCMASProgramme and chooses courses for each semester. `saveCourseSelection` creates or reuses operational Course rows and records `CurriculumCourse.ccmasProgrammeCourseId`. `getOfferingDetail` follows that strong link; it does not infer content by similar course titles.

## Documents classroom and conversations

| Model | Purpose and relationship |
|---|---|
| `CourseMaterial` | File metadata and week range under an offering; uploader references FacultyProfile by userId; storage path plus AI ingest state |
| `AiIngestTask` | Durable ingestion/deletion outbox; stable document identity survives material deletion through a nullable relation |
| `ClassroomSession` | Live/ended class for an offering; host; topic/week/document and optimistic lesson version |
| `ClassroomQuestion` | Student question under a class, OPEN/ANSWERED/DISMISSED |
| `ClassroomQuestionVote` | Unique question + student vote |
| `ClassroomPoll` | Open/closed poll round under a class |
| `ClassroomPollResponse` | Unique poll + student answer; repeated response updates the answer |
| `StewartAttachment` | Locally tracked ownership and remote attachment ID, hash, expiry, status and temporary in-use lease |
| `ChatConversation` | Owned persistent conversation with course/week/document context, remote session identity and pending request lease |
| `ChatMessage` | USER/ASSISTANT messages and PENDING/COMPLETE/FAILED state; request keys support replay protection |

## Revision tables

| Model | Purpose |
|---|---|
| `RevisionWebhookIdempotency` | Exact request hash, durable delivery body, owner lease and stored response for replay |
| `RevisionConcept` | Analyzed concept tied to a material; description, objective and semantic identity |
| `RevisionConceptAnalysisJob` | Durable material-analysis task and lease; can serve personalized learning plans |
| `RevisionPracticeAttempt` | Owned generated question and private answer criteria, eventual evaluation and request identity |
| `RevisionTeachingEvent` | Evidence that a student independently passed a concept; anchors revision generation |
| `RevisionGenerationJob` | Generation request, receipt, retry/recovery state and accepted/rejected counts |
| `RevisionQuestion` | Shared question bank, canonical content hash, semantic scope and possible variant parent |
| `RevisionQuestionEmbedding` | pgvector representation for semantic duplicate search; locked model/version/dimensions |
| `RevisionStudentCard` | Per student/question FSRS state, due time and optimistic version |
| `RevisionReviewLog` | Idempotent review rating and previous/next scheduler states |
| `RevisionQuestionProvenance` | Evidence linking a generated/reused bank question back to its teaching origin |
| `RevisionAdminAlert` | Operational review/alert records |
| `RevisionQuestionGovernance` | Publication state and source fingerprint used for eligibility |
| `RevisionSession` | Student-owned Course or Random revision session and request identity |
| `RevisionSessionItem` | Ordered session question, card version, answer, evaluation lease/result and review link |
| `RevisionLearningContext` | Prepared per-student learning evidence for chat; refreshed outside the chat critical path |

A shared bank question is not the same as a student's scheduled card. One question can have many students' cards; each review mutates only the owned card and appends its log. A teaching event is evidence for a particular student, not blanket eligibility for everyone registered in that course.

## Personalized learning tables

`AiCallLog` records logical remote calls, request hashes, status, reported usage, model/version metadata and cached responses. It is not a billing ledger; code records zero credits rather than inventing charges.

`LearningMaterialVersion` identifies a source fingerprint. `LearningPlan` belongs to one version. `LearningPlanConcept` orders its concepts and records prerequisite/source-chunk references. `LearningLessonRun` belongs to a student and plan and stores current concept, busy flag and version. `LearningLessonAction` queues an owned command with input, request identity, execution lease, public/private results and delivery acknowledgment.

`LearningCoverage` records delivery of a cited explanation. `LearningMastery` stores evidence-derived understanding state and pending review. `LearningEvaluation` records assessed answers and evidence. `LearningHintEvent` records assistance level for a practice attempt. `LearningSnapshot` stores a bounded prepared context for one student/offering. `OrchestratorDecision` records model recommendation, allowed actions, guard/fallback status and selected execution.

Coverage, mastery and retention are separate: seeing an explanation establishes coverage; assessed evidence establishes mastery; FSRS schedules retention reviews. An AI confidence number is not mastery.

## Constraints outside Prisma and operational caveats

`prisma/elearning/constraints.sql` adds checks for adviser flag/pointer consistency, valid material weeks and size, a partial unique coordinator index, webhook receipt consistency, revision governance/session invariants, pgvector index/model locks and row-level security on revision tables. `extensions.sql` enables vector. Versioned patches add classroom, conversation, ingestion and personalized learning tables and invariants.

`prisma db push` alone does not prove those SQL-only checks are installed. The schema files describe intended structure; verifying a deployed database requires inspecting its actual catalog. This inspection did not connect to deployed databases.

`AcademicSession.isCurrent` and `Semester.isCurrent` have ordinary indexes, not a schema-declared partial unique constraint. Their setters clear competing flags in transactions, but concurrent transactions remain a reason to consider a database invariant. Session switching and adviser-state recomputation happen in separate transactions, leaving a failure window. Setting a semester current also does not automatically make its parent session current.
