> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../../README.md) and dated audit evidence for current paths and verification.

# E Learning code inspection and learning guide

This guide explains the academic portal as implemented in the AkadVerse working tree on 24 November 2026, based on commit `f371d81`. Start with the architecture, then follow one workflow at a time into its functions. The largest immediate opportunities are enforcing result authorization, reducing work when opening result sheets, and reducing repeated classroom polling queries. Some older documentation describes workflows that have since changed.

The reference covers Student, Faculty, the additional Level Adviser responsibility, HOD and DAPU; course registration, curriculum, materials, results, classrooms, Stuwart, revisions and personalized learning. Dean and VC remain placeholders. The generated catalog names private helpers, React components, event handlers, effects, methods and anonymous callbacks, rather than only exported services.

## Reading order

| Read | What you will learn |
|---|---|
| [Architecture and data](architecture-and-data.md) | Where code runs; identities; every table family; keys, relationships, transactions and constraints |
| [Roles and academic workflows](roles-and-workflows.md) | Every role's features, the functions involved, state transitions, prerequisites and side effects |
| [Materials and study workflows](materials-and-study.md) | Every step before uploading, opening, rendering or deleting a note; screenshots and saved chats |
| [Classrooms and learning AI](classrooms-and-learning.md) | LiveKit, questions, polls, lesson versions, AI workers, practice, question bank, mastery and FSRS |
| [Requests and performance](requests-and-performance.md) | Request costs, operation formulas, polling load, latency and an instrumentation plan |
| [Findings and optimization priorities](findings.md) | Concrete correctness, authorization, performance and UX issues, with source evidence |
| [Verification and coverage](verification.md) | What was inspected, what the tests establish and the limits of static query counts |
| [Every route and action](routes-and-actions.md) | Entry points and their immediate calls |
| [Every source module](source-inventory.md) | File inventory, line/function counts and dependencies outside the catalog |
| [Every database field and relationship](database-dictionary.md) | All 71 Prisma models and 18 enums, with indexes, relation declarations, mappings and comments |

## Function references

These references contain the exact names, source locations, inputs, direct call sites, branches, explicit failures and returns. They are syntax-derived reading aids: a source-ordered list of calls is not a runtime trace, and the original source comments can themselves be stale. Use the narrative chapters for the actual cross-function workflows. A callback identified by `anonymous@line:column` has no source name; its coordinates identify the smallest function body without inventing a name for it.

| Layer | References |
|---|---|
| Shared services | [Auth, identity, grading, timeframes and offering access](functions/service-shared.md) |
| Academic roles | [Student](functions/service-student.md), [Faculty](functions/service-faculty.md), [Level Adviser](functions/service-level-adviser.md), [HOD](functions/service-hod.md), [DAPU](functions/service-dapu.md) |
| Asynchronous services | [Ingestion](functions/service-ai-ingest.md), [Classroom](functions/service-classroom.md), [Revision questions](functions/service-revision-questions.md), [Learning AI](functions/service-learning-ai.md) |
| Browser and page code | [Student](functions/ui-student.md), [Faculty](functions/ui-faculty.md), [HOD](functions/ui-hod.md), [DAPU](functions/ui-dapu.md), [Shared shell](functions/ui-shared.md) |
| HTTP and infrastructure | [Academic APIs](functions/api.md), [Auth, signup, storage, proxy and workers](functions/infrastructure.md) |

`inventory.json` is the machine-readable counterpart. `relationships.json` lists the owning foreign key declarations. Regenerate the catalog with `node dev/scripts/inspect-elearning.mjs`; this reads local source and writes documentation, without querying a database. The narrative chapters require human review when behavior changes.

## The concepts to understand first

**A Course is an identity, a CurriculumCourse is a placement, and a CourseOffering is a teaching instance.** For example, a reusable course code can appear in different programmes. A curriculum placement says which programme, session, semester, level, units and course type apply. Its offering is where lecturers, materials and live classrooms attach.

**Being able to log in does not grant access to every academic record.** A signed Core user role selects a portal. A profile and database relationships establish the narrower department, programme, level, registration or teaching assignment scope. Several result paths fail to complete that narrower check; see the findings.

**Page rendering can perform database work.** Server Components run on the server before their output reaches the browser. Client Components add state, effects and browser requests after hydration. A result-entry page currently creates missing result rows while rendering; most registration reads do not write.

**A completed upload does not mean the AI can read it yet.** The original binary lives in private Supabase Storage. Its metadata lives in the academic database. AI ingestion is a separate durable task that produces remotely stored searchable chunks. Personalized plans and revision questions add further asynchronous steps.

**One user action is not one SQL query.** One action can trigger profile lookups, context lookups, service queries, transaction statements, storage requests and a refreshed render. The performance chapter distinguishes each layer instead of assigning unsupported exact SQL totals.
