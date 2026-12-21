> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../../README.md) and dated audit evidence for current paths and verification.

# E Learning inspection verification and coverage

## Inspected application surface

The source catalog contains **311 application modules, 2,383 function bodies and 19,472 source lines**. It includes all 95 files under `src/services/e-learning`, all TypeScript files under the academic route tree (including 51 page modules), academic APIs, relevant cron/webhooks, storage/database/session/proxy support, signup/OTP support, shared voice/scroll helpers and the productivity academic timetable bridge. The database dictionary covers all **71 models and 18 enums** in the academic Prisma schema.

The inspection combines manual cross-function workflow tracing with a TypeScript AST inventory of declarations, arrows, methods, constructors, accessors and anonymous callbacks. The generated references record each function's inputs, calls, branches, failures and returns; they are not a claim that a static extractor understands every expression's business meaning. The narrative chapters explain the business workflows and known deviations. Original source comments are preserved as comments, not elevated over the implementation when stale.

The source inventory explicitly lists imports outside this catalog. Marketplace/productivity internals, runtime packages, generated Prisma code, test helper/function bodies, seed/import/reset scripts, CSS and the separately deployed AI service are not exhaustively cataloged as academic application functions. Their relevant integration boundaries and SQL setup requirements are described. Source implementation cannot establish external service internals, actual database row counts, production constraints, deployment feature flags or measured SQL/latency.

`prisma/elearning/schema.prisma`, `constraints.sql`, `extensions.sql`, the versioned patch set, existing academic documentation and repository dev/scripts/configuration were used to distinguish model definitions, SQL-only invariants, implemented workflows and older design descriptions. The generated dictionary reproduces current Prisma declarations; it is not an introspection dump of a running database. Core identity/notification/signup tables are explained at their academic boundary rather than reproducing the entire Marketplace/Core schema.

The dictionary additionally reproduces Core User, PendingSignup and Notification plus Role and NotificationScope, including every declared field of those boundary models. Unlike the older architecture documentation, the current Core schema does not declare NextAuth Account/Session tables; session handling here uses JWTs.

## Existing test execution

**130 tests passed, zero failed or skipped** across two focused runs on Node v24.19.0. These tests exercise pure policy or mocked dependencies; they do not connect to the deployed academic database or use real AI/storage/speech credentials.

First run: 114 tests passed across:

```
dev/tests/learning-ai/foundations.test.ts
dev/tests/learning-ai/policy.test.ts
dev/tests/learning-ai/snapshot.test.ts
dev/tests/learning-ai/route.test.ts
dev/tests/learning-ai/admin.test.ts
dev/tests/elearning/ai-ingest-policy.test.ts
dev/tests/elearning/stewart-learning-response.test.ts
dev/tests/elearning/stewart-http.test.ts
dev/tests/elearning/platform-navigation.test.tsx
dev/tests/elearning/classroom-stuwart-route.test.ts
dev/tests/revision-questions/protocol.test.ts
```

Second run: 16 tests passed across:

```
dev/tests/speech/speech-session.test.ts
dev/tests/speech/speech-pcm.test.ts
dev/tests/speech/speech-token.test.ts
dev/tests/speech/speech-draft.test.ts
```

Invocation for each set:

```sh
node --import tsx --experimental-test-module-mocks --test --test-concurrency=1 <files listed above>
```

The test runner emitted experimental/deprecation notices for module mocking. They did not fail the runs. Passing these tests does **not** establish that the newly identified faculty/HOD result authorization gaps are covered; negative scope tests are specifically recommended with those fixes.

## Documentation and generator checks

`node --check dev/scripts/inspect-elearning.mjs` validates generator syntax. `node dev/scripts/inspect-elearning.mjs` successfully recreates the source, function, route, schema and relationship references without a database connection. Local Markdown targets were checked for existence. Every academic model name appears in the narrative data-family map and complete generated dictionary.

Application code, schema and runtime configuration were left unchanged. Only the inspection documentation, an index link and its source-catalog generator were added. A production build or broad application typecheck would not establish the accuracy of these documentation-only changes; focused existing behavior tests and artifact checks provide the relevant verification.

## Follow up verification needed for optimization work

- Use disposable local Core and academic databases to run registration/adviser/HOD/curriculum/material/conversation/classroom persistence tests. Apply SQL-only checks/vector support, not just generated Prisma types.
- Add negative authorization scenarios for mismatched faculty course/result IDs and HOD course/student department scope. Test shared Course IDs with independent programme offerings.
- Test conditional result writes during simultaneous submission, incomplete/out-of-range marks, dropped registrations and historical credit changes.
- Measure Prisma SQL events and provider HTTP alongside browser navigation/action refresh; compare 1/50/200-student result sheets and increasing classroom participation.
- Exercise upload interruption, missing object, callback replay, lease expiry, uncertain AI outcomes, capacity exhaustion and source changes while generation/evaluation is in progress.
- Use real browsers for PDF range expiry, Office fidelity/memory, keyboard/screenshot behavior, microphone permission and narrow-screen layouts. Mocked route tests cannot establish these experiences.

These are verification steps for subsequent changes, not assertions that the present inspection ran a production load test or a complete end-to-end deployment rehearsal.
