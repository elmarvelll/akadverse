> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../README.md) and dated audit evidence for current paths and verification.

# AkadVerse Study Zone â€” Next.js Development Plan

**Document type:** Step-by-step implementation guide  
**Primary framework:** Next.js App Router with TypeScript  
**Release target:** AkadVerse Version 1, including Academic Study and Career/SkillForge Lite  
**Architecture rule:** Study Zone uses AkadVerse's shared data platform, object storage, AI Gateway, Intelligence Layer, and Redpanda backbone. It does not create private copies of these platform services.  
**Audience:** A beginner-to-intermediate development team that needs to understand not only what to build, but why it is built in this order.

---

# 1. HOW TO USE THIS PLAN

This document turns the Product Requirements Document and System Architecture into a practical build sequence.

Each phase contains:

- a **goal**, explaining the point of the phase;
- specific **steps**, including folders and files to create;
- a plain-language explanation of what the code should do;
- things that should **not** be built yet;
- tests that prove the work is correct; and
- a **phase completion checklist** describing the usable result.

Do not treat every file name as unchangeable. The important rules are the boundaries: user-interface code should not contain database logic, AI code should not calculate mastery, and Study Zone should not create another data platform beside the shared AkadVerse platform.

## The build strategy

Build the product in vertical slices. A vertical slice is one small journey that works from the screen, through the API and database, to a tested result.

For example, do not build every database table and then every screen. Instead, build:

```text
Open a course
  -> choose a topic
  -> begin a study session
  -> complete one recall prompt
  -> save evidence
  -> schedule a review
```

Then improve that working journey in later phases.

## The five rules that prevent unnecessary complexity

1. **Start as a modular monolith.** Use one Next.js application and one background-worker application, divided into clear modules. Do not start with many microservices.
2. **Keep one shared platform.** PostgreSQL, object storage, Redpanda, identity, AI access, and cross-product insights belong to AkadVerseâ€”not to Study Zone alone.
3. **Keep deterministic decisions outside the language model.** Code controls permissions, review dates, mastery calculations, event creation, and assessment rules. Gemini Flash explains, tutors, extracts, and drafts structured content.
4. **Store evidence, not vague AI opinions.** A learner statement must point to an event, answer, artifact, review, or assessment result.
5. **Make the first version narrow but complete.** V1 must provide real academic and career value. Advanced simulations, credentials, collaboration, and complicated prediction remain V2 work.

---

# 2. CHOSEN V1 TECHNOLOGY STACK

Use these choices unless the wider AkadVerse platform has already standardized an equivalent.

| Concern | V1 choice | Why it is suitable |
|---|---|---|
| Web application | Next.js App Router + TypeScript | One codebase can provide pages, server-rendering, and request/response API endpoints. |
| Package management | pnpm workspaces | Efficient monorepo dependency management and clear shared packages. |
| Styling | Tailwind CSS + an accessible component library | Fast, consistent UI work without inventing basic controls. |
| Forms and validation | React Hook Form + Zod | Good user feedback in forms and reusable validation on both client and server. |
| Operational database | Shared AkadVerse PostgreSQL | Reliable relational source of truth for courses, sessions, evidence, and schedules. |
| ORM | Prisma | Beginner-friendly schema, migrations, typed queries, and an inspectable database client. |
| Object storage | Shared S3-compatible AkadVerse storage | Stores documents and artifacts without placing large files in PostgreSQL. |
| Background jobs | Redis + BullMQ | Handles document processing, embedding, AI generation, and retries outside web requests. |
| Event backbone | Shared AkadVerse Redpanda | Distributes durable learning events to Insights and other AkadVerse products. |
| Event producer | Transactional outbox + Redpanda relay | Prevents a database change from succeeding while its event is lost. |
| AI model | Gemini Flash through the shared AI Gateway | Fast and economical enough for the V1 tutor when grounded and controlled. |
| Retrieval | PostgreSQL + pgvector, behind a retrieval interface | Keeps V1 retrieval simple while allowing a later vector-store change. |
| Review scheduling | An FSRS TypeScript library behind an adapter | Provides proven spaced-repetition scheduling without coupling the whole application to one package. |
| Unit/integration tests | Vitest + React Testing Library | Fast tests for functions and UI components. |
| Browser tests | Playwright | Tests the real learner journeys in a browser. |
| Observability | OpenTelemetry + shared logging/error platform | Consistent request, job, AI, and event tracing across AkadVerse. |

## Important Next.js boundary

The Next.js application handles:

- pages and layouts;
- Server Components that read data;
- Client Components where interaction is required;
- Server Actions for tightly scoped form mutations; and
- Route Handlers for stable APIs, uploads, webhooks, streaming AI responses, and sync endpoints.

The worker application handles:

- document parsing and chunking;
- embedding generation;
- asynchronous AI jobs;
- the transactional-outbox relay;
- Redpanda consumers;
- projection updates; and
- scheduled planning/review jobs.

Long-running jobs must not run inside a browser component or depend on one web request remaining open.

---

# PHASE 0 â€” DEFINE THE BUILD AND CREATE THE REPOSITORY

## Goal

Create the empty AkadVerse factory, make its boundaries visible, and prove that the local environment works.

At this point you are not building study intelligence. You are making a safe place in which it can be built.

---

## STEP 0.1 â€” Freeze the V1 scope in writing

Create:

```text
docs/
  v1-scope.md
  architecture-decisions/
    0001-modular-monolith.md
    0002-shared-data-and-redpanda.md
    0003-ai-is-not-source-of-truth.md
```

In `v1-scope.md`, list the V1 journeys:

- academic onboarding and course/topic navigation;
- resource upload and processing;
- focused study sessions;
- active recall, notes, and reflections;
- a grounded AI study assistant with an assistance ladder;
- mastery evidence and a mistake notebook;
- FSRS-based review scheduling;
- personalized academic and career plans;
- Career Zone path selection;
- SkillForge Lite challenges and artifact submission;
- explainable learner insights; and
- faculty visibility with appropriate consent.

Also list the V2 items that must not silently enter V1:

- full high-stakes exam simulation;
- advanced multimodal skill evaluation;
- verified external credentials;
- peer collaboration and complex social features;
- automatic career matching from personality claims;
- complicated predictive learner models; and
- many independent microservices.

Purpose:

This stops feature creep. Every proposed feature can be checked against one short scope document.

---

## STEP 0.2 â€” Create the monorepo

Create:

```text
akadverse/
  apps/
    web/
    worker/
  packages/
    ai-gateway/
    auth/
    config/
    database/
    events/
    observability/
    storage/
    testing/
    ui/
  docs/
  infra/
  dev/scripts/
  dev/tests/
    e2e/
```

At the repository root, create:

```text
package.json
pnpm-workspace.yaml
turbo.json
tsconfig.base.json
.editorconfig
.gitignore
.env.example
README.md
```

Suggested starting commands:

```bash
mkdir akadverse
cd akadverse
pnpm init
```

Then create `pnpm-workspace.yaml` so pnpm knows that `apps/*` and `packages/*` belong to one workspace. Add Turborepo only to coordinate commands and caching; it must not contain product logic.

Responsibilities:

- `apps/web` is the Next.js product.
- `apps/worker` is a normal Node.js and TypeScript process for jobs and event processing.
- `packages/*` contains capabilities shared by both applications.
- `infra` contains local-development infrastructure, not product business logic.
- `dev/tests/e2e` contains browser journeys that cross several modules.

Do not create separate repositories for Academic Zone, Career Zone, and Study Zone in V1. They share a learner, evidence model, scheduler, design system, and platform.

---

## STEP 0.3 â€” Create the Next.js application

Inside:

```text
apps/web/
```

Create a Next.js App Router project using:

- TypeScript;
- the `src` directory;
- ESLint;
- Tailwind CSS; and
- import aliases such as `@/modules/...`.

From the repository root, a suitable creation command is:

```bash
pnpm create next-app@latest apps/web --ts --tailwind --eslint --app --src-dir --import-alias "@/*"
```

Choose the current stable Next.js release and record the exact version in the lockfile. Do not use a floating version in production deployments.

The initial structure should be:

```text
apps/web/src/
  app/
    layout.tsx
    page.tsx
    health/
      route.ts
  modules/
  components/
  lib/
  styles/
```

Create:

```text
GET /health
-> { "status": "ok", "service": "akadverse-web" }
```

This endpoint proves that the application boots and that deployment health checks have a stable target.

---

## STEP 0.4 â€” Create the background worker

Inside:

```text
apps/worker/src/
  index.ts
  jobs/
  consumers/
  schedules/
```

The first worker should only:

- load validated environment variables;
- start the shared logger;
- log `worker started`;
- listen for graceful shutdown; and
- expose a simple health signal if your deployment platform requires one.

Do not add Redpanda processing or document extraction yet. First prove that the process starts and stops cleanly.

---

## STEP 0.5 â€” Add shared configuration and environment validation

Inside:

```text
packages/config/src/
  env.ts
  index.ts
```

Use Zod to validate required environment variables at startup.

Initial variables include:

```text
DATABASE_URL
REDIS_URL
OBJECT_STORAGE_ENDPOINT
OBJECT_STORAGE_BUCKET
OBJECT_STORAGE_ACCESS_KEY
OBJECT_STORAGE_SECRET_KEY
AI_GATEWAY_URL
AI_GATEWAY_API_KEY
REDPANDA_BROKERS
AUTH_SECRET
```

Rules:

- commit `.env.example`, never real secrets;
- fail at startup if a required variable is missing;
- give the developer a readable error explaining what is missing; and
- keep server-only variables out of browser bundles.

---

## STEP 0.6 â€” Add code-quality checks

Configure:

- ESLint;
- Prettier;
- TypeScript strict mode;
- a pre-commit check if the team wants one; and
- continuous integration for linting, type-checking, and tests.

Root commands should include:

```text
pnpm dev
pnpm build
pnpm lint
pnpm typecheck
pnpm test
pnpm test:e2e
```

The goal is that a new developer does not need to remember a different command for every package.

---

## PHASE 0 COMPLETION CHECKLIST

By the end of Phase 0:

- the monorepo installs with one command;
- the Next.js app loads a placeholder page;
- `GET /health` returns a healthy response;
- the worker starts and shuts down cleanly;
- invalid environment configuration fails with a useful message;
- linting, type-checking, and an empty test suite pass in CI; and
- V1 and V2 boundaries are written down.

**Visible result:** An empty but deployable AkadVerse application skeleton.

---

# PHASE 1 â€” BUILD THE SHARED AKADVERSE PLATFORM FOUNDATION

## Goal

Connect the repository to the shared services that every AkadVerse product will use.

This phase is deliberately platform-wide. Do not create `study-zone-database`, `study-zone-redpanda`, or separate Study Zone identity infrastructure.

---

## STEP 1.1 â€” Create local shared infrastructure

Inside:

```text
infra/
  docker-compose.yml
  redpanda/
  postgres/
  object-storage/
```

For local development, define containers for:

- PostgreSQL;
- Redis;
- an S3-compatible object store such as MinIO; and
- one Redpanda broker.

These containers imitate the shared AkadVerse services locally. They are not Study Zone-owned production systems.

Add scripts:

```text
dev/scripts/dev-infra-up.ts
dev/scripts/dev-infra-down.ts
dev/scripts/dev-infra-check.ts
```

The check script should verify that all services are reachable and print a simple pass/fail table.

---

## STEP 1.2 â€” Add the shared database package

Inside:

```text
packages/database/
  prisma/
    schema.prisma
    migrations/
    seed.ts
  src/
    client.ts
    transaction.ts
    index.ts
```

`client.ts` should create one reusable Prisma client in development and production-safe connections in deployment.

`transaction.ts` should provide helpers for work that must save domain data and an outbox event in the same database transaction.

At this step, create only platform-level models:

- `Tenant`;
- `User`;
- `Membership`;
- `ConsentRecord`; and
- `OutboxEvent`.

Do not add all learning tables yet. They arrive with the domain model in Phase 2.

---

## STEP 1.3 â€” Add shared authentication and authorization

Inside:

```text
packages/auth/src/
  session.ts
  roles.ts
  permissions.ts
  require-user.ts
  require-permission.ts
  index.ts
```

The package should expose concepts such as:

```text
student
faculty
mentor
institution_admin
platform_admin
```

And permission checks such as:

```text
course:view
course:manage
learner_evidence:view_own
learner_evidence:view_consented
challenge:review
```

Important distinction:

- authentication answers, â€œWho is this person?â€
- authorization answers, â€œAre they allowed to do this action on this record?â€

Every server mutation must perform authorization even if the button is hidden in the interface.

---

## STEP 1.4 â€” Add shared object-storage access

Inside:

```text
packages/storage/src/
  client.ts
  object-key.ts
  presigned-upload.ts
  presigned-download.ts
  content-policy.ts
  index.ts
```

Implement:

- tenant-scoped object keys;
- time-limited upload URLs;
- time-limited download URLs;
- file-size limits;
- allowed content types; and
- metadata required for later scanning and processing.

Use a structure similar to:

```text
tenants/{tenantId}/users/{userId}/resources/{resourceId}/{filename}
```

Never allow the browser to choose an unrestricted storage path.

---

## STEP 1.5 â€” Add centralized logging and tracing

Inside:

```text
packages/observability/src/
  logger.ts
  tracing.ts
  request-context.ts
  metrics.ts
  index.ts
```

Every log should be structured and able to include:

- request ID or trace ID;
- tenant ID;
- user ID when permitted;
- module;
- event or job name;
- duration;
- outcome; and
- safe error details.

Do not log document contents, student answers, AI prompts, or access tokens by default.

---

## STEP 1.6 â€” Add the shared event package

Inside:

```text
packages/events/src/
  envelope.ts
  event-names.ts
  schemas/
  outbox.ts
  producer.ts
  consumer.ts
  idempotency.ts
  index.ts
```

Define a versioned event envelope containing:

```text
eventId
eventName
eventVersion
occurredAt
tenantId
actorId
subjectId
correlationId
source
privacyClass
payload
```

Use Zod schemas so producers and consumers agree on event shape.

The `outbox.ts` helper should save an event description to PostgreSQL inside the same transaction as the domain change. It must not publish directly from the page component.

---

## STEP 1.7 â€” Build the outbox relay

Inside:

```text
apps/worker/src/jobs/outbox-relay.ts
apps/worker/src/consumers/dead-letter-monitor.ts
```

The relay should:

1. read unsent `OutboxEvent` rows;
2. publish them to the shared AkadVerse Redpanda topic;
3. record the publish result;
4. retry temporary failures; and
5. move repeatedly failing messages to an observable dead-letter state.

For V1, use shared topic families such as:

```text
akadverse.learning.v1
akadverse.assessment.v1
akadverse.career.v1
akadverse.content.v1
```

Do not create a new Redpanda cluster for Study Zone.

---

## STEP 1.8 â€” Test the shared foundation

Create integration tests that prove:

- a tenant and user can be stored;
- a permission check rejects the wrong role;
- a presigned upload is tenant-scoped;
- a database transaction can save both a record and outbox event;
- the relay publishes that event once; and
- replaying the same event does not apply a consumer update twice.

Use disposable test databases or isolated schemas so tests do not damage development data.

---

## PHASE 1 COMPLETION CHECKLIST

By the end of Phase 1:

- web and worker applications can use the same validated configuration;
- users, tenants, memberships, consent, and permissions have one source of truth;
- files can be uploaded safely to shared object storage;
- database changes can create reliable outbox events;
- the worker can publish to shared Redpanda; and
- logs connect a web request, database change, job, and event by correlation ID.

**Visible result:** The shared AkadVerse platform backbone works locally and can be deployed once for every zone.

---

# PHASE 2 â€” CREATE THE LEARNING DOMAIN AND DATA CONTRACTS

## Goal

Define the minimum academic and career data that V1 needs, before building many screens.

The database remains part of the shared AkadVerse Data Layer. The models below are Study Zone domain tables inside that layerâ€”not a separate database.

---

## STEP 2.1 â€” Organize the application by domain

Inside:

```text
apps/web/src/modules/
  curriculum/
  resources/
  study-sessions/
  evidence/
  review/
  assessment/
  career/
  planning/
  insights/
```

Each module should eventually contain:

```text
components/
server/
  repository.ts
  service.ts
  policy.ts
schemas.ts
types.ts
```

Meaning:

- `repository.ts` reads and writes that module's records;
- `service.ts` applies business rules;
- `policy.ts` answers whether an action is permitted;
- `schemas.ts` validates inputs and outputs;
- components render the user experience.

Pages should call services. Services may call repositories. UI components must not run raw SQL or import Prisma directly.

---

## STEP 2.2 â€” Create curriculum models

Add Prisma models for:

- `Course`;
- `CourseEnrollment`;
- `Module`;
- `Topic`;
- `Concept`;
- `PrerequisiteLink`; and
- `LearningObjective`.

Important relationships:

```text
Course
  -> Module
      -> Topic
          -> Concept
          -> LearningObjective
```

Include tenant ownership and audit timestamps on every relevant record.

Do not calculate mastery on the `Topic` row. Mastery belongs to a learner-topic projection because different learners have different evidence.

---

## STEP 2.3 â€” Create resource and study-session models

Add:

- `Resource`;
- `ResourceVersion`;
- `ResourceChunk`;
- `ResourceTopicLink`;
- `StudySession`;
- `SessionGoal`;
- `SessionActivity`;
- `Note`;
- `Annotation`; and
- `Reflection`.

`Resource` stores metadata. The actual file stays in object storage.

`ResourceChunk` stores extracted text, source position, and embedding reference so the AI can later cite the correct source passage.

`StudySession` should include:

- planned topic;
- planned duration;
- chosen mode;
- start and end time;
- completion state; and
- learner reflection.

---

## STEP 2.4 â€” Create evidence, review, and assessment models

Add:

- `EvidenceRecord`;
- `RecallPrompt`;
- `RecallAttempt`;
- `ReviewItem`;
- `ReviewAttempt`;
- `Assessment`;
- `AssessmentItem`;
- `AssessmentAttempt`;
- `AssessmentResponse`;
- `MistakeRecord`;
- `LearnerTopicState`; and
- `Recommendation`.

An `EvidenceRecord` should record:

- what ability was tested;
- the activity that produced the evidence;
- the learner response or artifact reference;
- score or rubric result;
- assistance level used;
- confidence declared by the learner;
- source and timestamp; and
- whether the evidence is valid for mastery.

This is more useful than storing only a final percentage.

---

## STEP 2.5 â€” Create career and SkillForge Lite models

Add:

- `CareerPath`;
- `Skill`;
- `CareerPathSkill`;
- `LearnerCareerGoal`;
- `LearnerSkillState`;
- `SkillChallenge`;
- `ChallengeSubmission`;
- `ChallengeRubric`; and
- `ChallengeReview`.

Keep V1 skill states simple:

```text
not_started
learning
practising
demonstrated
```

Do not call a skill â€œverifiedâ€ unless a defined review process genuinely verifies it. V1 can show demonstrated evidence without making a formal credential claim.

---

## STEP 2.6 â€” Create planning and insight models

Add:

- `Plan`;
- `PlanItem`;
- `AvailabilityWindow`;
- `Deadline`;
- `LearnerStatement`;
- `InsightProjection`; and
- `ProjectionCheckpoint`.

A `PlanItem` should identify whether it is:

- academic study;
- review;
- assessment preparation;
- career learning; or
- SkillForge practice.

Each learner statement must include:

- a neutral statement;
- the evidence IDs supporting it;
- the confidence of the claim;
- the time window;
- the algorithm/rule version; and
- who is allowed to see it.

---

## STEP 2.7 â€” Write event schemas before emitting events

Inside:

```text
packages/events/src/schemas/
  study-session.ts
  recall.ts
  review.ts
  assessment.ts
  resource.ts
  career.ts
  planning.ts
```

Define initial event names:

```text
study.session.started
study.session.completed
recall.attempt.completed
review.attempt.completed
assessment.attempt.completed
resource.processing.completed
career.goal.selected
skill.challenge.submitted
skill.challenge.reviewed
plan.item.completed
```

Each schema should have tests with valid and invalid examples. Version the event instead of changing a live payload silently.

---

## STEP 2.8 â€” Seed realistic demonstration data

Inside:

```text
packages/database/prisma/seed.ts
```

Create:

- one institution;
- one student;
- one faculty member;
- one academic course with modules and topics;
- one career path with skills;
- a few resources; and
- a few deadlines.

Use fictional data. The seed should be repeatable, so a new developer can reach the same test state.

---

## PHASE 2 COMPLETION CHECKLIST

By the end of Phase 2:

- all V1 domain concepts exist in one shared schema;
- migrations run from an empty database;
- every learner-owned record is tenant-scoped;
- academic and career evidence use compatible concepts;
- event contracts are validated and versioned; and
- seed data can recreate a useful development environment.

**Visible result:** No polished product yet, but the system can represent the complete V1 journey without inventing a second platform.

---

# PHASE 3 â€” BUILD IDENTITY, NAVIGATION, AND ONBOARDING

## Goal

Allow a learner to sign in, understand the product, choose both an academic and career direction, and reach a useful dashboard.

---

## STEP 3.1 â€” Create route groups and layouts

Inside:

```text
apps/web/src/app/
  (public)/
    page.tsx
  (auth)/
    sign-in/page.tsx
  (student)/
    layout.tsx
    dashboard/page.tsx
    study/
    career/
    plan/
    insights/
  (faculty)/
    layout.tsx
    faculty/page.tsx
  api/
```

Route groups organize files without adding `(student)` to the visible URL.

The student layout should provide:

- primary navigation;
- current role and institution context;
- notifications or pending actions;
- an accessible skip link;
- mobile navigation; and
- a consistent error boundary.

---

## STEP 3.2 â€” Connect sign-in to shared AkadVerse identity

Create:

```text
apps/web/src/app/(auth)/sign-in/page.tsx
apps/web/src/lib/auth/current-user.ts
apps/web/src/proxy.ts
```

After sign-in:

1. resolve the shared AkadVerse user;
2. resolve their active tenant and membership;
3. create a secure session;
4. redirect to onboarding if required; otherwise
5. redirect to the correct role dashboard.

Use `proxy.ts` only for lightweight request-boundary checks or redirects. Perform the decisive authorization check again where protected data is read or changed. Do not create a Study Zone-only password database.

---

## STEP 3.3 â€” Build learner onboarding

Create:

```text
apps/web/src/app/(student)/onboarding/page.tsx
apps/web/src/modules/planning/components/onboarding-form.tsx
apps/web/src/modules/planning/server/onboarding-service.ts
```

Collect only what V1 needs:

- enrolled course or subjects;
- important academic deadlines;
- career path of interest;
- typical available study windows;
- preferred session length; and
- notification/time-zone preferences.

Explain why each item is requested. Make optional fields clearly optional.

On submission, create the learner's starting plan and emit `learner.onboarding.completed` through the outbox.

---

## STEP 3.4 â€” Build the combined learner dashboard

Create:

```text
apps/web/src/app/(student)/dashboard/page.tsx
apps/web/src/modules/planning/components/today-panel.tsx
apps/web/src/modules/curriculum/components/course-progress-card.tsx
apps/web/src/modules/career/components/career-progress-card.tsx
```

Show:

- the next recommended academic action;
- reviews due today;
- one career action;
- upcoming deadlines;
- a simple weekly workload view; and
- a clear `Start study session` action.

For now, recommendations can be deterministic seed rules. Do not wait for AI to make the dashboard useful.

---

## STEP 3.5 â€” Add loading, empty, error, and permission states

Every new page must account for:

- data loading;
- no data yet;
- expected failure;
- unexpected failure;
- permission denied; and
- successful completion.

Create reusable components in:

```text
packages/ui/src/feedback/
  empty-state.tsx
  error-state.tsx
  loading-skeleton.tsx
  permission-state.tsx
```

A page is not complete if it only works with perfect seed data.

---

## PHASE 3 COMPLETION CHECKLIST

By the end of Phase 3:

- a student can sign in through shared identity;
- tenant and role permissions are applied on the server;
- onboarding captures academic and career goals;
- the learner sees one combined dashboard; and
- routes are accessible on desktop and mobile.

**Visible result:** A learner can enter AkadVerse and see a coherent academic-and-career starting point.

---

# PHASE 4 â€” BUILD COURSES, TOPIC HUBS, AND RESOURCE PROCESSING

## Goal

Give the academic side useful learning material. A learner should be able to open a course, choose a topic, upload or link a resource, and see it become ready for study.

---

## STEP 4.1 â€” Build course and topic pages

Create:

```text
apps/web/src/app/(student)/study/courses/page.tsx
apps/web/src/app/(student)/study/courses/[courseId]/page.tsx
apps/web/src/app/(student)/study/topics/[topicId]/page.tsx
```

The Topic Hub should show:

- learning objectives;
- prerequisite topics;
- available resources;
- current learner state;
- reviews due;
- recent mistakes; and
- a `Start session` button.

At this stage, learner state can be `not started` or `in progress`. More detailed mastery arrives later.

---

## STEP 4.2 â€” Build the resource-upload flow

Create:

```text
apps/web/src/app/api/resources/upload-url/route.ts
apps/web/src/app/api/resources/complete/route.ts
apps/web/src/modules/resources/components/resource-uploader.tsx
apps/web/src/modules/resources/server/resource-service.ts
```

Flow:

1. the browser asks for a presigned upload URL;
2. the server checks user, tenant, file type, and size;
3. the browser uploads directly to shared object storage;
4. the browser confirms completion;
5. the server creates a `ResourceVersion` and processing job; and
6. the page shows `processing` rather than pretending the file is ready.

Do not send large files through a Server Action or store them in PostgreSQL.

---

## STEP 4.3 â€” Build the document-processing worker

Create:

```text
apps/worker/src/jobs/process-resource.ts
apps/worker/src/jobs/extract-text.ts
apps/worker/src/jobs/chunk-resource.ts
apps/worker/src/jobs/embed-resource.ts
apps/worker/src/jobs/link-resource-topics.ts
```

Pipeline:

```text
uploaded
  -> safety scan
  -> text extraction
  -> structure detection
  -> chunks with source positions
  -> embeddings
  -> suggested topic links
  -> ready
```

Each stage must be retryable. Store stage status so a failure can restart from the failed stage instead of uploading again.

Start with PDF and plain text if necessary. Add more formats only after the pipeline is reliable.

---

## STEP 4.4 â€” Build resource status and retry controls

Create:

```text
apps/web/src/modules/resources/components/resource-status.tsx
apps/web/src/modules/resources/server/resource-status-service.ts
apps/web/src/app/api/resources/[resourceId]/retry/route.ts
```

Learners should see understandable states:

```text
Uploading
Processing
Ready
Needs attention
Unsupported
```

An authorized retry should enqueue only safe, retryable work.

---

## STEP 4.5 â€” Build a simple resource viewer

Create:

```text
apps/web/src/app/(student)/study/resources/[resourceId]/page.tsx
apps/web/src/modules/resources/components/resource-viewer.tsx
apps/web/src/modules/resources/components/source-location.tsx
```

The viewer should:

- display extracted text or a secure file preview;
- preserve page/section references;
- allow a learner to jump to a source location; and
- prepare for notes and AI citations in later phases.

Do not build advanced collaborative annotation yet.

---

## STEP 4.6 â€” Test the resource journey

Test:

- unauthorized uploads are rejected;
- unsupported or oversized files receive a useful error;
- an uploaded file reaches `ready`;
- extracted chunks retain source references;
- one tenant cannot download another tenant's file; and
- a failed processing stage can be retried safely.

---

## PHASE 4 COMPLETION CHECKLIST

By the end of Phase 4:

- learners can browse a course and Topic Hub;
- a PDF or text resource can be uploaded to shared storage;
- the worker extracts, chunks, and embeds the resource;
- the resource can be linked to a topic;
- processing failures are visible and recoverable; and
- source positions are preserved for future grounded AI answers.

**Visible result:** A learner can turn real course material into a study-ready resource.

---

# PHASE 5 â€” BUILD THE STUDY WORKSPACE

## Goal

Create the core study loop without AI first. The learner should choose a goal, study a resource, take notes, recall from memory, and close the session with a reflection.

This phase is critical. If the non-AI study flow is weak, adding a chatbot will not fix it.

---

## STEP 5.1 â€” Build the session contract

Create:

```text
apps/web/src/app/(student)/study/session/new/page.tsx
apps/web/src/modules/study-sessions/components/session-contract-form.tsx
apps/web/src/modules/study-sessions/server/start-session.ts
```

Before starting, ask the learner to choose:

- topic;
- session goal;
- planned duration;
- study mode; and
- primary resource.

Initial modes:

```text
Learn
Recall
Practice
Review
```

On submit, create `StudySession` and `SessionGoal` in one transaction and add `study.session.started` to the outbox.

---

## STEP 5.2 â€” Build the workspace layout

Create:

```text
apps/web/src/app/(student)/study/session/[sessionId]/page.tsx
apps/web/src/modules/study-sessions/components/workspace-shell.tsx
apps/web/src/modules/study-sessions/components/session-timer.tsx
apps/web/src/modules/study-sessions/components/session-goal.tsx
```

Desktop layout can contain:

- resource pane;
- active-learning pane;
- session goal and timer; and
- collapsible assistant pane.

On mobile, use tabs or a bottom sheet so content remains readable.

The timer should record time but should not punish a learner for pausing or leaving.

---

## STEP 5.3 â€” Add notes and annotations

Create:

```text
apps/web/src/modules/study-sessions/components/note-editor.tsx
apps/web/src/modules/study-sessions/components/annotation-toolbar.tsx
apps/web/src/modules/study-sessions/server/save-note.ts
apps/web/src/modules/study-sessions/server/save-annotation.ts
```

Support:

- a session note;
- a topic note;
- a highlight with source location;
- a question mark annotation; and
- a `turn into review item` action.

Autosave drafts locally and save to the server after a short debounce. Show whether the latest changes are saved.

---

## STEP 5.4 â€” Add independent recall prompts

Create:

```text
apps/web/src/modules/evidence/components/recall-card.tsx
apps/web/src/modules/evidence/server/create-recall-prompt.ts
apps/web/src/modules/evidence/server/submit-recall-attempt.ts
```

Start with faculty-authored or rule-selected prompts. The learner must be able to:

1. hide the resource;
2. answer from memory;
3. reveal the expected points;
4. compare their answer;
5. rate confidence; and
6. mark what needs review.

Record the attempt, confidence, elapsed time, and assistance level. Do not use answer length as a mastery score.

---

## STEP 5.5 â€” Build session close and reflection

Create:

```text
apps/web/src/modules/study-sessions/components/session-close-form.tsx
apps/web/src/modules/study-sessions/server/complete-session.ts
```

Ask:

- What can you now explain without the resource?
- What remains unclear?
- How confident are you?
- What should happen next?

When the learner completes the form:

- close the session;
- save the reflection;
- save any valid evidence;
- create review candidates; and
- emit `study.session.completed` in the same transaction.

---

## STEP 5.6 â€” Prevent accidental data loss

Add:

- local draft persistence;
- a warning before leaving with unsaved work;
- idempotency keys on session completion; and
- a recovery view for an interrupted session.

Double-clicking `Complete session` must not create two sessions, two evidence records, or two events.

---

## PHASE 5 COMPLETION CHECKLIST

By the end of Phase 5:

- the learner can deliberately start a session;
- the workspace supports resources, notes, and source-linked annotations;
- the learner can make an independent recall attempt;
- confidence and assistance are recorded with evidence;
- session completion creates review candidates and an event; and
- interrupted or repeated submissions do not corrupt data.

**Visible result:** A complete, useful academic study session works without depending on generative AI.

---

# PHASE 6 â€” BUILD THE GROUNDED AI STUDY ASSISTANT

## Goal

Add Gemini Flash as a controlled study assistant. It should help the learner think, not replace the learner's thinking or become the authority for scores and schedules.

---

## STEP 6.1 â€” Create the shared AI Gateway client

Inside:

```text
packages/ai-gateway/src/
  client.ts
  model-policy.ts
  schemas.ts
  usage.ts
  safety.ts
  index.ts
```

The web and worker should call the shared AkadVerse AI Gateway, not Gemini directly.

The gateway request should include:

- approved task type;
- preferred model class;
- tenant policy;
- privacy classification;
- maximum output tokens;
- structured output schema when required;
- trace ID; and
- timeout and retry policy.

This allows AkadVerse to change models without rewriting Study Zone.

---

## STEP 6.2 â€” Build retrieval with citations

Create:

```text
apps/web/src/modules/resources/server/retrieval-service.ts
apps/web/src/modules/resources/server/context-builder.ts
```

Retrieval flow:

1. authorize access to the selected resources;
2. convert the question to a search query or embedding;
3. retrieve relevant chunks only from allowed tenant/user/course scope;
4. rerank if necessary;
5. build a small context with source IDs; and
6. require the answer to return citation IDs.

The learner should be able to open every citation and see the source location.

If the source does not support an answer, the assistant should say that the available material is insufficient.

---

## STEP 6.3 â€” Implement the assistance ladder as code

Create:

```text
apps/web/src/modules/study-sessions/server/assistance-ladder.ts
apps/web/src/modules/study-sessions/types/assistance-level.ts
apps/web/src/modules/study-sessions/components/help-level-indicator.tsx
```

Use these levels:

| Level | Assistance | What the assistant may do |
|---:|---|---|
| 0 | Independent attempt | Wait for the learner's answer before helping. |
| 1 | Metacognitive prompt | Ask the learner what they know, what is missing, or what strategy might work. |
| 2 | Directional hint | Point toward the next concept or step without revealing the answer. |
| 3 | Concept reminder | Restate the relevant rule, definition, or relationship. |
| 4 | Analogous example | Demonstrate the method on a different example. |
| 5 | Partial solution | Complete part of the task and ask the learner to continue. |
| 6 | Worked explanation | Explain the full solution, then require a fresh independent follow-up attempt. |

The current level must be stored with the conversation and evidence. The model must not decide secretly that the learner has earned a higher level.

---

## STEP 6.4 â€” Create the tutor orchestration service

Create:

```text
apps/web/src/modules/study-sessions/server/tutor-service.ts
apps/web/src/modules/study-sessions/server/tutor-prompts.ts
apps/web/src/app/api/assistant/route.ts
```

The service should:

1. authenticate and authorize the learner;
2. load the active session and assistance state;
3. retrieve approved context;
4. build the system instruction and task prompt;
5. call Gemini Flash through the AI Gateway;
6. validate the structured response;
7. filter unsupported citations;
8. stream the response to the interface; and
9. record safe metadata such as latency, token use, and assistance level.

Keep prompt templates versioned so a bad update can be identified and rolled back.

---

## STEP 6.5 â€” Build the assistant interface

Create:

```text
apps/web/src/modules/study-sessions/components/study-assistant.tsx
apps/web/src/modules/study-sessions/components/citation-list.tsx
apps/web/src/modules/study-sessions/components/assistance-controls.tsx
apps/web/src/modules/study-sessions/components/ai-feedback.tsx
```

The interface should show:

- current assistance level;
- source citations;
- a distinction between source-backed facts and coaching questions;
- `This did not help` feedback;
- retry and stop controls; and
- a reminder that AI explanations can be checked against course material.

Do not present the assistant as the final grader.

---

## STEP 6.6 â€” Add structured AI tasks

After chat works, support carefully scoped tasks:

- explain selected text;
- create recall prompts from a resource;
- suggest a simple analogy;
- identify concepts mentioned in a note;
- draft a session summary for learner approval; and
- propose flashcards or review items.

Each task should return Zod-validated JSON. Never save generated learning items automatically without either deterministic checks or learner/faculty approval.

---

## STEP 6.7 â€” Test AI quality and failure behavior

Create a small evaluation set containing:

- questions directly answered by a source;
- questions not answered by the source;
- ambiguous questions;
- prompt-injection text inside a document;
- requests to skip the assistance ladder;
- incorrect learner answers; and
- requests crossing tenant boundaries.

Test that:

- citations are valid;
- unsupported claims are rejected or qualified;
- tenant boundaries cannot be crossed;
- Level 1 does not reveal a full solution;
- Level 6 creates a follow-up attempt; and
- timeouts leave the rest of the study session usable.

---

## PHASE 6 COMPLETION CHECKLIST

By the end of Phase 6:

- Gemini Flash is accessed only through the shared AI Gateway;
- answers are grounded in authorized resources and cite source locations;
- the assistance ladder is enforced by application state;
- generated items are validated before saving;
- AI failure does not block non-AI study; and
- quality tests cover grounding, privacy, and cognitive offloading risks.

**Visible result:** A fast virtual study assistant that gives graduated help while preserving independent thinking.

---

# PHASE 7 â€” BUILD REVIEW, MEMORY, AND PERSONALIZED SCHEDULING

## Goal

Turn study activity into useful future action. The learner should know what to review, when to review it, and why it was scheduled.

---

## STEP 7.1 â€” Build the FSRS adapter

Create:

```text
apps/web/src/modules/review/server/fsrs-adapter.ts
apps/web/src/modules/review/server/review-service.ts
apps/web/src/modules/review/types.ts
```

The adapter should accept:

- previous memory state;
- review timestamp;
- learner rating; and
- relevant configuration.

It should return:

- updated memory state;
- next review date; and
- scheduling metadata.

Keep the FSRS library behind this adapter. That makes library upgrades and algorithm experiments safer.

FSRS schedules memory practice. It does not decide topic mastery by itself.

---

## STEP 7.2 â€” Build the review queue

Create:

```text
apps/web/src/app/(student)/study/review/page.tsx
apps/web/src/modules/review/components/review-queue.tsx
apps/web/src/modules/review/components/review-card.tsx
apps/web/src/modules/review/server/get-due-reviews.ts
```

Each review should require retrieval before revealing the answer.

After revealing, the learner chooses a simple rating such as:

```text
Again
Hard
Good
Easy
```

Save the attempt, update scheduling through the adapter, create evidence if appropriate, and emit `review.attempt.completed`.

---

## STEP 7.3 â€” Add anti-cognitive-decline session patterns

Create reusable activities:

- free recall before rereading;
- explain in your own words;
- compare two concepts;
- solve a near-transfer problem;
- delayed confidence check;
- error correction; and
- Level 6 follow-up attempt without help.

Place these in:

```text
apps/web/src/modules/evidence/activities/
```

Every activity should define:

- what the learner sees;
- what response is collected;
- whether help is allowed;
- what counts as evidence; and
- how the activity can create a review item.

---

## STEP 7.4 â€” Build the deterministic planning engine

Create:

```text
apps/worker/src/jobs/generate-daily-plan.ts
apps/web/src/modules/planning/server/planning-engine.ts
apps/web/src/modules/planning/server/planning-rules.ts
```

V1 planning inputs:

- learner availability;
- due reviews;
- academic deadlines;
- topic priority;
- recent mistakes;
- career goal;
- unfinished plan items; and
- maximum daily workload.

V1 planning order can be:

1. protect urgent deadlines;
2. place overdue and due reviews;
3. address weak prerequisite topics;
4. add current-course study;
5. reserve a small career slot; and
6. avoid exceeding declared availability.

The engine must return reason codes such as `REVIEW_DUE` or `DEADLINE_NEAR`. These reasons make recommendations explainable.

---

## STEP 7.5 â€” Build the plan interface and rescheduling

Create:

```text
apps/web/src/app/(student)/plan/page.tsx
apps/web/src/modules/planning/components/week-plan.tsx
apps/web/src/modules/planning/components/plan-item.tsx
apps/web/src/modules/planning/server/reschedule-plan-item.ts
```

Allow the learner to:

- see academic and career work in one calendar/list;
- understand why an item is recommended;
- complete, skip, shorten, or reschedule an item;
- mark an unexpected conflict; and
- regenerate the remaining week without deleting completed history.

The schedule should assist the learner, not behave like a punishment system.

---

## STEP 7.6 â€” Test scheduling behavior

Use fixed dates and clocks in tests. Verify:

- due reviews appear before low-priority new content;
- a near deadline receives appropriate capacity;
- declared availability is not exceeded;
- career work is included but does not displace urgent academic work;
- rescheduling is idempotent; and
- the displayed explanation matches the actual rule used.

---

## PHASE 7 COMPLETION CHECKLIST

By the end of Phase 7:

- completed sessions can create review items;
- FSRS schedules future memory checks;
- reviews collect independent recall and confidence;
- active-learning patterns protect against passive AI dependence;
- academic and career activities appear in one explainable plan; and
- learners can adjust the plan without losing history.

**Visible result:** AkadVerse now remembers what the learner should revisit and turns evidence into a realistic weekly schedule.

---

# PHASE 8 â€” BUILD ASSESSMENT, MASTERY, AND THE MISTAKE NOTEBOOK

## Goal

Convert practice into trustworthy learning evidence while avoiding one misleading â€œAI score.â€

---

## STEP 8.1 â€” Build assessment blueprints

Create:

```text
apps/web/src/modules/assessment/server/blueprint-service.ts
apps/web/src/modules/assessment/schemas/blueprint.ts
apps/web/src/app/(faculty)/faculty/assessments/page.tsx
```

A blueprint defines:

- topics and learning objectives;
- item counts;
- difficulty bands;
- permitted assistance;
- time expectations; and
- scoring method.

V1 can support short practice quizzes and topic checks. Full exam simulation can wait for V2.

---

## STEP 8.2 â€” Build assessment delivery

Create:

```text
apps/web/src/app/(student)/study/assessments/[assessmentId]/page.tsx
apps/web/src/modules/assessment/components/assessment-runner.tsx
apps/web/src/modules/assessment/server/start-attempt.ts
apps/web/src/modules/assessment/server/submit-response.ts
apps/web/src/modules/assessment/server/complete-attempt.ts
```

Requirements:

- save responses as the learner progresses;
- record timing without using it as the only ability signal;
- enforce assistance rules;
- use idempotent completion; and
- distinguish ungraded, automatically graded, and review-required items.

---

## STEP 8.3 â€” Add safe AI-assisted question generation

Create:

```text
apps/worker/src/jobs/generate-assessment-items.ts
apps/web/src/modules/assessment/server/item-validator.ts
```

Generation flow:

1. blueprint selects the objective and difficulty;
2. retrieval supplies authorized source material;
3. Gemini Flash proposes an item and answer rationale;
4. structured validation checks shape and citations;
5. deterministic rules reject obvious defects; and
6. faculty approval is required where institutional policy says so.

Do not let the model publish high-stakes items straight to learners.

---

## STEP 8.4 â€” Build the mistake notebook

Create:

```text
apps/web/src/app/(student)/study/mistakes/page.tsx
apps/web/src/modules/assessment/components/mistake-card.tsx
apps/web/src/modules/assessment/server/mistake-service.ts
```

For each mistake, store:

- original task;
- learner response;
- expected reasoning or rubric;
- error category;
- corrected explanation in the learner's words;
- linked topic/concept;
- retry date; and
- later resolution evidence.

Initial error categories can be:

```text
concept_gap
prerequisite_gap
misread_question
procedure_error
careless_error
incomplete_explanation
```

The learner should be able to correct a mistake and later retry a similar task.

---

## STEP 8.5 â€” Build the mastery projection

Create:

```text
apps/worker/src/consumers/update-topic-state.ts
apps/web/src/modules/evidence/server/mastery-policy.ts
apps/web/src/modules/evidence/server/get-topic-state.ts
```

Use multiple dimensions:

- retrieval success;
- application success;
- independence;
- retention over time;
- confidence calibration; and
- evidence recency.

Learner-facing states:

```text
Not started
Building
Practising
Secure for now
Needs review
```

Show the evidence behind the state. Do not expose false mathematical precision such as `83.472% mastered`.

---

## STEP 8.6 â€” Add prerequisite diagnosis

When a learner repeatedly struggles with a topic:

1. inspect linked prerequisites;
2. find recent evidence for those prerequisites;
3. suggest a small diagnostic activity; and
4. add a prerequisite review only if the diagnostic supports it.

Do not automatically label the learner as weak. Describe the observed evidence and the next useful action.

---

## PHASE 8 COMPLETION CHECKLIST

By the end of Phase 8:

- faculty or the system can define a small assessment blueprint;
- learners can complete reliable practice checks;
- generated questions are grounded and validated;
- errors become correctable notebook entries;
- topic states use several evidence dimensions; and
- every learner-facing state can explain what evidence influenced it.

**Visible result:** The academic side can measure, explain, and improve learning rather than merely count time spent.

---

# PHASE 9 â€” BUILD CAREER ZONE AND SKILLFORGE LITE

## Goal

Deliver real career value in V1 without attempting a full professional credential platform.

The learner should choose a path, understand its skills, complete a practical challenge, submit an artifact, and reflect on feedback.

---

## STEP 9.1 â€” Build career-path exploration

Create:

```text
apps/web/src/app/(student)/career/page.tsx
apps/web/src/app/(student)/career/paths/[pathId]/page.tsx
apps/web/src/modules/career/components/path-card.tsx
apps/web/src/modules/career/components/skill-map.tsx
```

Each path should explain:

- what the field involves;
- the skills included;
- example evidence a learner can produce;
- prerequisites or recommended background; and
- beginner actions.

V1 paths should be curated. Do not generate arbitrary career claims from a chat conversation.

---

## STEP 9.2 â€” Build career-goal selection and skill state

Create:

```text
apps/web/src/modules/career/server/select-career-goal.ts
apps/web/src/modules/career/server/skill-state-service.ts
```

When a learner selects a path:

- create the goal;
- initialize skill states;
- add a small career action to planning inputs; and
- emit `career.goal.selected`.

The learner must be able to change paths while keeping prior evidence.

---

## STEP 9.3 â€” Build SkillForge challenge pages

Create:

```text
apps/web/src/app/(student)/career/challenges/[challengeId]/page.tsx
apps/web/src/modules/career/components/challenge-brief.tsx
apps/web/src/modules/career/components/rubric.tsx
apps/web/src/modules/career/components/submission-form.tsx
```

A V1 challenge contains:

- a clear scenario;
- expected artifact;
- relevant skill;
- completion constraints;
- rubric criteria;
- allowed assistance; and
- reflection questions.

Start with a few carefully designed challenge types, such as a short analysis, project plan, code artifact, presentation outline, or design rationale.

---

## STEP 9.4 â€” Build artifact submission

Create:

```text
apps/web/src/app/api/career/submissions/upload-url/route.ts
apps/web/src/modules/career/server/submission-service.ts
```

Support:

- text submission;
- link submission; and
- one uploaded artifact type supported by shared object storage.

Save an immutable submission version before review. Later edits should create a new version rather than silently changing reviewed evidence.

---

## STEP 9.5 â€” Build lightweight review and reflection

Create:

```text
apps/web/src/app/(faculty)/faculty/challenges/[submissionId]/page.tsx
apps/web/src/modules/career/components/review-form.tsx
apps/web/src/modules/career/server/review-submission.ts
```

V1 can support:

- rubric-based self-review;
- AI feedback clearly labelled as formative; and
- faculty/mentor review when available.

After feedback, require a short learner reflection:

- What did you do well?
- What would you change?
- What evidence demonstrates the skill?
- What is the next practice action?

Only qualified human review should produce claims that institutional policy reserves for people.

---

## STEP 9.6 â€” Connect SkillForge to evidence and planning

When a challenge is submitted or reviewed:

- create a career evidence record;
- update `LearnerSkillState` according to transparent rules;
- emit the relevant career event;
- generate a follow-up action if needed; and
- show the activity alongside academic actions in the plan.

Do not create a separate career scheduler.

---

## PHASE 9 COMPLETION CHECKLIST

By the end of Phase 9:

- a learner can choose a curated career path;
- skills and expected evidence are understandable;
- the learner can complete and submit a practical challenge;
- review and reflection create structured evidence;
- career activity affects the same shared plan; and
- the interface avoids unsupported credential or employability claims.

**Visible result:** Version 1 has a genuine career pathway, not merely a page of career articles.

---

# PHASE 10 â€” BUILD LEARNING STATEMENTS, INSIGHTS, AND PERSONALIZATION

## Goal

Convert raw activity into understandable, evidence-backed statements and useful next actions for the learner and the wider AkadVerse Insights Engine.

---

## STEP 10.1 â€” Create projection consumers

Inside:

```text
apps/worker/src/consumers/
  project-study-session.ts
  project-review.ts
  project-assessment.ts
  project-career-evidence.ts
  project-plan-completion.ts
```

Consumers should read events from shared Redpanda and update query-friendly projections.

Each consumer must:

- validate the event schema;
- check idempotency;
- record its checkpoint;
- update only the correct tenant/learner projection; and
- send unusable events to an observable dead-letter flow.

The operational tables remain the source of truth. Projections make insights faster to query.

---

## STEP 10.2 â€” Generate evidence-backed learner statements

Create:

```text
apps/worker/src/jobs/generate-learner-statements.ts
apps/web/src/modules/insights/server/statement-rules.ts
```

Start with deterministic templates such as:

```text
â€œYou recalled {concept} correctly in {count} independent attempts over {days} days.â€

â€œYour confidence was higher than your assessment result in {count} recent attempts; a short prediction check may help calibration.â€

â€œYou completed {count} planned career practice actions this week.â€
```

Every statement must link to evidence and include a confidence level.

Use AI only to make approved structured facts easier to read. Do not let AI invent the underlying conclusion.

---

## STEP 10.3 â€” Build the learner insights page

Create:

```text
apps/web/src/app/(student)/insights/page.tsx
apps/web/src/modules/insights/components/insight-card.tsx
apps/web/src/modules/insights/components/evidence-drawer.tsx
apps/web/src/modules/insights/components/calibration-view.tsx
```

Show a small number of useful sections:

- strengths supported by recent evidence;
- topics needing review;
- confidence calibration;
- plan completion patterns;
- academic/career balance; and
- recommended next actions.

Avoid surveillance-style language. Prefer â€œRecent evidence suggestsâ€¦â€ over permanent labels.

---

## STEP 10.4 â€” Add explainable personalization

Create:

```text
apps/web/src/modules/planning/server/recommendation-service.ts
apps/web/src/modules/planning/components/recommendation-reason.tsx
```

Each recommendation should include:

- action;
- reason code;
- evidence IDs or deadlines used;
- estimated duration;
- expected benefit; and
- ability to dismiss or reschedule.

Examples:

- â€œReview photosynthesis today because its memory check is due.â€
- â€œPractise algebra first because it is a prerequisite for the current topic.â€
- â€œReserve 30 minutes for the portfolio challenge because no career activity is planned this week.â€

---

## STEP 10.5 â€” Add feedback on recommendations

Let learners mark a recommendation as:

```text
Useful
Not useful
Wrong timing
Already know this
Too difficult
Too easy
```

Save the feedback as data for product improvement. Do not immediately train a model on it or promise that every recommendation will adapt instantly.

---

## STEP 10.6 â€” Verify the full event-to-insight chain

Create an integration test that:

1. completes a recall attempt;
2. writes the operational record and outbox event;
3. publishes through the relay;
4. consumes the shared Redpanda event;
5. updates the learner projection;
6. generates a statement; and
7. displays the statement with its evidence.

This test proves the entire shared data architecture, not just one function.

---

## PHASE 10 COMPLETION CHECKLIST

By the end of Phase 10:

- academic and career events update shared learner projections;
- duplicate event delivery does not duplicate evidence or statements;
- learner statements are neutral, time-bounded, and evidence-backed;
- recommendations explain their reasons;
- the learner can inspect evidence and provide feedback; and
- the wider AkadVerse Insights Engine receives stable learning statements.

**Visible result:** The product moves from activity tracking to responsible, explainable learning intelligence.

---

# PHASE 11 â€” ADD OFFLINE SUPPORT AND LOW-DATA BEHAVIOR

## Goal

Make core studying resilient when connectivity is slow or temporarily unavailable.

Do not attempt to make every feature offline. V1 should protect the most important learner work.

---

## STEP 11.1 â€” Make the web app installable

Create:

```text
apps/web/public/manifest.webmanifest
apps/web/src/app/offline/page.tsx
apps/web/src/lib/pwa/
```

Add:

- application icons;
- install metadata;
- a service worker;
- an offline fallback page; and
- safe caching rules for the application shell.

Do not cache private API responses broadly or place access tokens in cache storage.

---

## STEP 11.2 â€” Add a client-side study database

Create:

```text
apps/web/src/lib/offline/db.ts
apps/web/src/lib/offline/mutations.ts
apps/web/src/lib/offline/sync.ts
```

Use IndexedDB to store:

- draft notes;
- draft reflections;
- active session state;
- queued review responses; and
- pending mutation IDs.

Each mutation needs:

- client-generated ID;
- entity ID;
- operation type;
- local timestamp;
- base server version; and
- payload.

---

## STEP 11.3 â€” Build the sync API

Create:

```text
apps/web/src/app/api/sync/route.ts
apps/web/src/modules/study-sessions/server/sync-service.ts
```

The sync service should:

1. authenticate the learner;
2. validate every queued mutation;
3. reject cross-tenant entities;
4. apply idempotent mutations;
5. detect version conflicts;
6. return accepted, rejected, and conflicted results; and
7. create normal domain events for accepted work.

Offline activity must not bypass the event and evidence rules.

---

## STEP 11.4 â€” Define conflict rules

Use explicit V1 rules:

- append-only attempts: keep both valid attempts;
- session completion: first valid completion wins, later duplicate is acknowledged;
- notes: preserve both versions when concurrent changes cannot merge safely;
- plan-item status: use the latest valid user action with audit history; and
- faculty-authored resources: server version wins, learner annotations remain separate.

Show a clear message when human choice is needed.

---

## STEP 11.5 â€” Add low-data mode

Allow learners to:

- load text instead of heavy previews;
- download selected study material deliberately;
- disable automatic media loading;
- reduce background refresh; and
- see storage used by offline content.

---

## PHASE 11 COMPLETION CHECKLIST

By the end of Phase 11:

- the app shell opens during a temporary outage;
- active notes and reflections survive a refresh or connection loss;
- queued attempts synchronize once without duplication;
- conflicts are preserved and explained;
- tenant and authorization checks still apply during sync; and
- learners can choose a low-data experience.

**Visible result:** A learner can continue core study work through unreliable connectivity and safely synchronize later.

---

# PHASE 12 â€” BUILD FACULTY TOOLS, CONSENT, AND DATA CONTROL

## Goal

Give educators the minimum information needed to support learners while preserving learner control and institutional boundaries.

---

## STEP 12.1 â€” Build a faculty course view

Create:

```text
apps/web/src/app/(faculty)/faculty/courses/[courseId]/page.tsx
apps/web/src/modules/insights/components/course-cohort-summary.tsx
```

V1 faculty views can show:

- course content coverage;
- aggregated topic difficulty;
- assessment completion;
- common mistake categories; and
- individual evidence only where role and consent permit it.

Avoid ranking students publicly.

---

## STEP 12.2 â€” Build content-management controls

Allow authorized faculty to:

- create modules and topics;
- define learning objectives;
- link prerequisites;
- approve resources;
- create recall prompts;
- create assessment blueprints; and
- create SkillForge challenges and rubrics.

Place mutations behind module services and permission checks. Do not expose raw database editing.

---

## STEP 12.3 â€” Build consent controls

Create:

```text
apps/web/src/app/(student)/settings/privacy/page.tsx
apps/web/src/modules/insights/server/consent-service.ts
apps/web/src/modules/insights/components/consent-control.tsx
```

Explain separately:

- data required to operate the product;
- data shared with course faculty;
- optional career/mentor sharing;
- data used for product analytics; and
- AI processing.

Record consent version, time, purpose, and withdrawal. A withdrawn optional consent should affect future access without rewriting audit history.

---

## STEP 12.4 â€” Build export and deletion-request flows

Create:

```text
apps/web/src/app/(student)/settings/data/page.tsx
apps/worker/src/jobs/export-user-data.ts
apps/web/src/modules/insights/server/data-request-service.ts
```

V1 should let a learner:

- request an export;
- see request status;
- download the completed export securely; and
- submit a deletion request subject to valid institutional retention rules.

Do not promise instant deletion when legal or academic-record obligations require a review. Explain the status clearly.

---

## STEP 12.5 â€” Add audit logs for sensitive actions

Record:

- permission changes;
- faculty access to individual evidence;
- consent changes;
- exports;
- deletion requests;
- challenge reviews; and
- important content publication.

Audit records should be append-only and visible only to appropriately authorized users.

---

## PHASE 12 COMPLETION CHECKLIST

By the end of Phase 12:

- faculty can manage the minimum academic and challenge content;
- cohort insights do not reveal unnecessary personal data;
- individual evidence access follows role and consent;
- learners can understand and manage sharing choices;
- data export/deletion requests have an auditable workflow; and
- sensitive administrative actions are logged.

**Visible result:** Institutions can operate V1 responsibly without turning learning analytics into uncontrolled surveillance.

---

# PHASE 13 â€” HARDEN, TEST, DEPLOY, AND PILOT VERSION 1

## Goal

Turn a working product into a reliable release. This phase removes hidden failures, verifies learning quality, and proves that real learners can use the complete system.

---

## STEP 13.1 â€” Complete the test pyramid

Organize tests as:

```text
apps/web/src/**/*.test.ts
apps/worker/src/**/*.test.ts
packages/**/*.test.ts
dev/tests/integration/
dev/tests/contract/
dev/tests/e2e/
dev/tests/ai-evals/
```

Required layers:

- unit tests for rules, policies, scheduling, and calculations;
- component tests for forms and states;
- repository integration tests against PostgreSQL;
- contract tests for events and AI structured outputs;
- worker tests for retries and idempotency;
- Playwright tests for real user journeys; and
- AI evaluation tests for grounding and ladder compliance.

---

## STEP 13.2 â€” Automate the critical browser journeys

At minimum, automate:

1. student sign-in and onboarding;
2. open course and Topic Hub;
3. upload and process a resource;
4. start and finish a study session;
5. ask the assistant for graduated help;
6. complete a review and receive a new date;
7. complete a practice assessment and correct a mistake;
8. select a career path and submit a challenge;
9. see an evidence-backed insight; and
10. faculty views permitted course information.

These are release gates, not optional demos.

---

## STEP 13.3 â€” Perform security testing

Verify:

- authorization on every mutation and file access;
- tenant isolation in database queries and retrieval;
- secure session cookies and CSRF protection where applicable;
- upload validation and malware-scanning flow;
- rate limits for AI and expensive endpoints;
- no secrets or private prompts in browser bundles;
- prompt injection cannot change access scope; and
- audit logs exist for sensitive access.

Use automated dependency and code scanning, then manually test the highest-risk boundaries.

---

## STEP 13.4 â€” Perform accessibility testing

Target WCAG 2.2 AA.

Test:

- complete keyboard navigation;
- visible focus;
- screen-reader names and status announcements;
- color contrast;
- zoom and responsive layout;
- reduced motion;
- accessible charts with text alternatives; and
- assessment and timer behavior without time pressure traps.

Automated checks help, but manual keyboard and screen-reader testing are required.

---

## STEP 13.5 â€” Perform performance and cost testing

Measure:

- dashboard and Topic Hub response times;
- concurrent session starts and completions;
- upload throughput;
- processing queue delay;
- event relay lag;
- projection-consumer lag;
- AI time to first token and total latency;
- AI tokens and cost per active learner; and
- database query count for major pages.

Add budgets and alerts. Cache stable curriculum reads, not learner-sensitive data indiscriminately.

---

## STEP 13.6 â€” Prepare deployment environments

Create separate:

```text
development
staging
production
```

Deployment units:

- Next.js web application;
- worker application;
- scheduled job triggers; and
- connections to shared AkadVerse PostgreSQL, Redis, object storage, AI Gateway, and Redpanda.

Use automated migrations with backup and rollback procedures. Do not point local development at production services.

---

## STEP 13.7 â€” Add release observability

Create dashboards and alerts for:

- web error rate and latency;
- authentication failure spikes;
- database saturation;
- job failures and queue age;
- outbox backlog;
- Redpanda consumer lag;
- AI timeout, safety, and validation failures;
- resource-processing failure rate;
- sync conflicts; and
- completion of the critical learning funnel.

Technical metrics should be separated from individual learner surveillance.

---

## STEP 13.8 â€” Run an internal alpha

Use team members and a small set of test users to complete the entire V1 journey.

For every issue, record:

- exact journey;
- expected behavior;
- actual behavior;
- severity;
- affected device/browser;
- trace ID if available; and
- fix verification.

Do not begin an external pilot with unresolved data-loss, authorization, or assessment-correctness defects.

---

## STEP 13.9 â€” Run a controlled learner pilot

Suggested pilot:

- one or two courses;
- one or two curated career paths;
- a manageable learner cohort;
- four to six weeks of use;
- faculty support; and
- explicit support and feedback channels.

Measure:

- successful first-session completion;
- weekly active study and career use;
- review completion;
- retention improvement where a fair comparison is possible;
- plan usefulness;
- AI grounded-answer rate;
- assistance-ladder behavior;
- resource processing success;
- learner/faculty trust; and
- support burden.

---

## STEP 13.10 â€” Make the release decision

Release only when:

- no critical security or tenant-isolation defect is open;
- no known data-loss path remains in core journeys;
- critical browser tests pass;
- event processing is idempotent and observable;
- AI grounding and assistance thresholds meet the agreed quality bar;
- accessibility blockers are resolved;
- support and incident procedures exist; and
- pilot evidence shows that the product provides useful academic and career value.

---

## PHASE 13 COMPLETION CHECKLIST

By the end of Phase 13:

- Version 1 has passed functional, security, accessibility, performance, and AI-quality gates;
- deployments and migrations are repeatable;
- product and platform behavior are observable;
- a controlled pilot has tested both academic and career journeys; and
- the team has evidence for a release, iteration, or stop decision.

**Visible result:** A releasable AkadVerse V1, not merely a feature-complete development build.

---

# 3. WHAT NOT TO PUT IN VERSION 1

These ideas remain valuable, but implementing them during the V1 build would weaken focus or require evidence the product does not yet have.

| Move to V2 or later | Why it is deferred |
|---|---|
| Full timed exam simulation with advanced proctoring | High complexity, high consequence, and not required to prove the learning loop. |
| Advanced AI-generated adaptive examinations | Requires a larger validated item bank and stronger measurement research. |
| Deep predictive learner models | V1 must first collect reliable longitudinal evidence. |
| Rich peer collaboration and live co-study | Adds moderation, safety, synchronization, and social-product complexity. |
| Formal verified skills credentials | Needs governance, reviewer standards, appeals, and institutional recognition. |
| Complex multimodal skill assessment | Video/audio/code evaluation needs specialized rubrics and quality controls. |
| Automatic career suitability scores | Risks overclaiming from limited evidence. |
| Marketplace and employer matching | Requires a separate trust, identity, commercial, and policy design. |
| Independent microservices for every module | Adds operational work before scale or team boundaries justify it. |

---

# 4. DEFINITION OF DONE FOR EVERY STEP

A step is complete only when:

1. the acceptance behavior works, not just the happy-path screen;
2. inputs are validated on the server;
3. permission and tenant scope are enforced;
4. loading, empty, error, and retry states exist;
5. relevant logs and metrics exist without leaking private content;
6. database changes have a migration;
7. meaningful domain changes emit a valid outbox event;
8. automated tests cover the main success and failure cases;
9. keyboard and mobile use are checked; and
10. the documentation explains any new environment variable, job, event, or operational task.

---

# 5. TIMELINE AND DELIVERY STAGES

The timeline below assumes a focused cross-functional team of approximately:

- two to three full-stack engineers;
- one backend/data engineer;
- one product designer;
- one product/learning lead;
- part-time QA/accessibility support; and
- part-time platform/DevOps support.

A solo developer should expect the work to take substantially longer. Do not reduce testing, privacy, or tenant isolation to preserve the calendar; reduce feature breadth instead.

## Stage 0 â€” Repository and shared foundation: Weeks 1â€“4

Includes:

- Phase 0: repository, applications, configuration, CI;
- Phase 1: shared database access, identity, storage, logging, outbox, and Redpanda relay; and
- the first portion of Phase 2: core schemas and event contracts.

Exit result:

> A deployable Next.js application and worker can safely use the shared AkadVerse platform.

Decision gate:

- shared platform ownership is agreed;
- tenant isolation tests pass;
- the outbox-to-Redpanda path works; and
- V1 scope is approved.

## Stage 1 â€” Thin end-to-end product skeleton: Weeks 5â€“8

Includes:

- finish Phase 2;
- Phase 3: identity, onboarding, navigation, combined dashboard; and
- basic academic and career seed journeys.

Exit result:

> A learner can sign in, choose an academic course and career direction, and see a combined starting plan.

Decision gate:

- users understand the product structure;
- navigation works on mobile;
- roles and permissions behave correctly; and
- data models cover both paths without duplicate infrastructure.

## Stage 2 â€” Academic study core: Weeks 9â€“14

Includes:

- Phase 4: Topic Hub, upload, extraction, chunking, retrieval preparation; and
- Phase 5: session contract, workspace, notes, recall, reflection.

Exit result:

> A learner can turn a real resource into a completed active-study session with saved evidence.

Decision gate:

- resource success rate is acceptable;
- no note/session data-loss path is known;
- independent recall works without AI; and
- study-session usability tests show that the flow is understandable.

## Stage 3 â€” AI, memory, and planning: Weeks 15â€“20

Includes:

- Phase 6: grounded Gemini Flash assistant and assistance ladder; and
- Phase 7: FSRS review, cognitive-strengthening activities, and personalized scheduling.

Exit result:

> The assistant helps at controlled levels, and completed study becomes an explainable review and weekly plan.

Decision gate:

- AI citations and tenant boundaries pass evaluation;
- the assistance ladder prevents premature answer giving;
- review scheduling passes fixed-clock tests; and
- learners understand why plan items were recommended.

## Stage 4 â€” Evidence and Career V1: Weeks 21â€“25

Includes:

- Phase 8: practice assessment, mistake notebook, mastery projection; and
- Phase 9: career paths, skills, SkillForge Lite challenges, artifacts, review, and reflection.

Exit result:

> V1 provides meaningful academic measurement and a complete practical career-learning loop.

Decision gate:

- mastery claims are evidence-backed;
- assessment items meet the quality policy;
- SkillForge submissions preserve versions and permissions; and
- no credential or employability claim overstates the evidence.

## Stage 5 â€” Intelligence, resilience, and institutional operation: Weeks 26â€“30

Includes:

- Phase 10: projections, learner statements, insights, recommendation feedback;
- Phase 11: offline and low-data behavior; and
- Phase 12: faculty tools, consent, audit, export/deletion requests.

Exit result:

> Academic and career evidence produces useful insights through the shared Intelligence Layer, with appropriate control and resilience.

Decision gate:

- event-to-insight tests pass;
- statements are explainable and neutral;
- offline sync is idempotent;
- faculty views respect consent; and
- sensitive actions are auditable.

## Stage 6 â€” Hardening and pilot: Weeks 31â€“36

Includes all Phase 13 work:

- complete automated test coverage for critical journeys;
- security and privacy verification;
- accessibility testing;
- performance and cost testing;
- staging and production readiness;
- internal alpha; and
- controlled external pilot.

Exit result:

> A release decision is based on learning value, trust, reliability, and costâ€”not on whether the screens look finished.

## Timeline summary

| Stage | Weeks | Main outcome |
|---|---:|---|
| 0. Shared foundation | 1â€“4 | Deployable web/worker and one shared platform connection |
| 1. Product skeleton | 5â€“8 | Sign-in, onboarding, academic and career starting points |
| 2. Academic core | 9â€“14 | Resource-to-study-session journey |
| 3. AI, memory, planning | 15â€“20 | Grounded assistance, review scheduling, combined plan |
| 4. Evidence and Career V1 | 21â€“25 | Assessments, mastery, mistake repair, SkillForge Lite |
| 5. Intelligence and operation | 26â€“30 | Insights, offline sync, faculty, consent and governance |
| 6. Hardening and pilot | 31â€“36 | Tested, observable, pilot-validated V1 |

Total indicative time: **36 weeks for a carefully built combined V1**.

## If the timeline must be shortened

Cut scope in this order:

1. support fewer resource formats;
2. launch with fewer courses and fewer career paths;
3. use faculty-authored assessment and challenge content instead of broad AI generation;
4. limit offline support to drafts and queued session completion;
5. keep faculty analytics at cohort level; and
6. reduce visual polish and optional dashboard widgets.

Do not cut:

- tenant isolation;
- permission checks;
- evidence provenance;
- idempotency;
- AI grounding and assistance controls;
- accessibility of core journeys;
- data-loss protection; or
- event observability.

---

# 6. FINAL V1 SYSTEM TEST

Version 1 is cohesive when one learner can complete this entire story:

```text
Sign in to AkadVerse
  -> choose an academic course and career path
  -> receive a realistic combined plan
  -> open a Topic Hub
  -> upload and process a course resource
  -> begin a goal-based study session
  -> attempt recall independently
  -> request graduated, source-grounded help when necessary
  -> close the session with a reflection
  -> receive a future review date
  -> complete a practice check
  -> correct a mistake and see explainable topic state
  -> complete a SkillForge Lite challenge
  -> submit and reflect on a practical artifact
  -> see academic and career evidence in one insights view
  -> understand why the next actions are recommended
```

Behind that journey:

```text
Next.js records authorized domain changes
  -> PostgreSQL stores the operational truth
  -> the same transaction stores an outbox event
  -> the worker publishes to shared AkadVerse Redpanda
  -> shared consumers update learner projections
  -> the Insights Engine produces evidence-backed statements
  -> the planning engine turns those statements, deadlines, and review dates into explainable next actions
```

That is the V1 finish line: not a collection of study features, but one working system that helps a learner study, remember, demonstrate, plan, and progress across both academic and career goals.


