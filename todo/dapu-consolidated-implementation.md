# DAPU consolidated implementation

Source: user-provided AkadVerse_DAPU_Implementation_Prompt.md. Keep the latest Applications & Requests label and existing compatible URLs. No deployment, destructive institutional reset, commits or pushes.

- [x] Audit existing routes, scoped services, models, theme and confirmation pattern.
- [x] DAPU-only navigation/header/overview, Configuration Panel relocation, ten-row programme search/pagination, policy confirmations and theme.
- [x] Archive DAPU-exclusive operational course-structure UI; redirect old routes, remove legacy catalogue count, retain shared historical database relationships.
- [x] Central DAPU capability checks and least-privilege Teams delegation, actor auditing, workspace switch and notification authorization.
- [x] Enforce active session/semester across calendar/timetable writes and previews; preserve histories.
- [x] Bounded Excel parsers, metadata and destination validation, explicit venues/audiences, signed expiring preview, idempotent draft confirmation, versioned publication.
- [x] Semester calendar canonical and alternate inputs; explicit separate operation-window confirmation.
- [x] Timetable grid parsing, mapping/conflict validation, normalized audiences and public scoped views.
- [x] Local parser/database/API/browser verification, fixtures and final TypeScript/lint/architecture checks.

Initial findings: Calendar is currently session-scoped, timetable is unversioned course/venue rows, native confirmations remain in curriculum forms, policies are currently persisted but not enforced, the existing theme preference can be reused, and shared legacy curriculum relations are still used by HOD/material/registration paths. All four downloaded Excel fixtures were located and copied to tests/fixtures/dapu; exact parser and curriculum allocation counts verified locally. Synthetic local test data only; no institutional writes.

Verification (local only): 74 targeted unit/API/proxy/UI-render checks; 36 academic database checks; one isolated Chrome component check including actual dark header/sidebar colours. TypeScript, targeted ESLint, architecture and diff whitespace checks pass. The wider tenancy suite passes 61/62; its remaining revision-card fixture lacks the evaluation/publication setup required with revision workspace enabled. No eligibility guard was disabled.

Remaining rollout/verification: apply Core delegation and E-Learning import migrations to an explicitly chosen shared environment through normal review; no shared migrations were executed. Full signed-in end-to-end workflow and fresh page timing comparison remain manual. The attendance-record workflow, makeup/revalidation request workflows, capacities and teaching-group entities do not exist; no fake implementations or records were added. Ambiguous teaching groups and unsupported operation keys require explicit resolution rather than guessing. Publication notifications retain the existing best-effort cross-database delivery semantics.
