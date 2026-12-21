> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../README.md) and dated audit evidence for current paths and verification.

# Categorized file modification catalog

This catalog lists actual changes/new files in the working checkout. It does not count inspected-only files. There are no deleted files or database model/migration edits. Naming-only rows deliberately preserve technical `StuwartPanel` / `ClassroomStuwart` identifiers, lowercase endpoint paths and existing `stewart` configuration/storage contracts.

The previous uncommitted event/signature work was preserved. `src/services/productivity-layer/operations.ts` contains both the prior lecturer-lookup fix and this assignment’s new task-commitment wiring; its row below describes the new addition rather than claiming the old fix was newly invented.

## AI and PIP integration

| File | Change and reason |
| --- | --- |
| [akadverse-productivity-ai/app/agent/prompts.py](../../akadverse-productivity-ai/app/agent/prompts.py) | Name PIP, distinguish deadlines from allocations, request missing times, and explain unsupported recurrence/reminder behavior honestly. |
| [akadverse-productivity-ai/app/tools/definitions.json](../../akadverse-productivity-ai/app/tools/definitions.json) | Add shared scheduledSlot tool fields and clearSchedule update option; retain the same tool names and validation allowlist. |
| [src/services/productivity-layer/assistant/tools.ts](../../src/services/productivity-layer/assistant/tools.ts) | Project allocated fields in task results, preserve/remove allocations on confirmed updates, and return scheduled tasks in list_schedule. |
| [src/features/productivity-layer/assistant/AssistantPanel.tsx](../../src/features/productivity-layer/assistant/AssistantPanel.tsx) | PIP identity, own avatar, expansion, readable history, saved-result cards, proposal allocation details, retained voice/confirm/recheck and visible refresh failures. |
| [src/features/productivity-layer/assistant/PipAvatar.tsx](../../src/features/productivity-layer/assistant/PipAvatar.tsx) | Create a distinct friendly inline SVG robot usable at multiple sizes; no external imagery. |
| [src/features/productivity-layer/assistant/PipMarkdown.tsx](../../src/features/productivity-layer/assistant/PipMarkdown.tsx) | Render GFM safely; skip HTML, reject unsafe schemes and remote images, protect external links and contain tables/code. |

## Documentation and visual artifacts

| File | Change and reason |
| --- | --- |
| [documentation/productivity-layer-user-and-testing-guide.md](../productivity-layer-user-and-testing-guide.md) | Update the existing handbook for scheduled source tasks, PIP and links to current verification/UAT. |
| [documentation/productivity-upgrade/README.md](README.md) | Entry point to audit, report, verification evidence and manual testing. |
| [documentation/productivity-upgrade/audit.md](audit.md) | Record architecture and confirmed gaps before implementation. |
| [documentation/productivity-upgrade/files.md](files.md) | This categorized catalog of actual changed/new files. |
| [documentation/productivity-upgrade/implementation-report.md](implementation-report.md) | Explain final behavior, decisions, models, API data flow and limitations. |
| [documentation/productivity-upgrade/manual-acceptance.md](manual-acceptance.md) | 49 independent sequential manual cases with steps, expected behavior, failure indicators, dependencies and priority. |
| [documentation/productivity-upgrade/screenshots/pip-desktop.png](screenshots/pip-desktop.png) | Generated isolated browser-fixture screenshot; no live student or provider success implied. |
| [documentation/productivity-upgrade/screenshots/pip-mobile.png](screenshots/pip-mobile.png) | Generated isolated browser-fixture screenshot; no live student or provider success implied. |
| [documentation/productivity-upgrade/screenshots/pip-tablet.png](screenshots/pip-tablet.png) | Generated isolated browser-fixture screenshot; no live student or provider success implied. |
| [documentation/productivity-upgrade/screenshots/portal-e-learning.png](screenshots/portal-e-learning.png) | Generated isolated browser-fixture screenshot; no live student or provider success implied. |
| [documentation/productivity-upgrade/screenshots/portal-marketplace.png](screenshots/portal-marketplace.png) | Generated isolated browser-fixture screenshot; no live student or provider success implied. |
| [documentation/productivity-upgrade/screenshots/portal-productivity.png](screenshots/portal-productivity.png) | Generated isolated browser-fixture screenshot; no live student or provider success implied. |
| [documentation/productivity-upgrade/screenshots/schedule-desktop.png](screenshots/schedule-desktop.png) | Generated isolated browser-fixture screenshot; no live student or provider success implied. |
| [documentation/productivity-upgrade/screenshots/schedule-mobile.png](screenshots/schedule-mobile.png) | Generated isolated browser-fixture screenshot; no live student or provider success implied. |
| [documentation/productivity-upgrade/screenshots/schedule-overlap.png](screenshots/schedule-overlap.png) | Generated isolated browser-fixture screenshot; no live student or provider success implied. |
| [documentation/productivity-upgrade/verification.md](verification.md) | Commands, selection reasons, observed outcomes, initial failures, baseline lint findings and external verification limits. |

## Tests, verification scripts and configuration

| File | Change and reason |
| --- | --- |
| [next-env.d.ts](../../next-env.d.ts) | Updated automatically by next build to reference production-generated route and root-parameter types. |
| [package.json](../../package.json) | Register scheduling/rendering tests and explicit portal/calendar browser test commands; no new dependencies. |
| [dev/scripts/verify-marketplace-ui.ts](../../dev/scripts/verify-marketplace-ui.ts) | Update the visible Stuart name/accessible browser selectors or fixture text; retain technical API/component identifiers. |
| [dev/scripts/verify-platform-changes.cjs](../../dev/scripts/verify-platform-changes.cjs) | Update the visible Stuart name/accessible browser selectors or fixture text; retain technical API/component identifiers. |
| [dev/scripts/verify-portal-navigation.cjs](../../dev/scripts/verify-portal-navigation.cjs) | New isolated hub transition browser flow, colour checks, repeat-click/cancellation checks and screenshots. |
| [dev/scripts/verify-productivity-assistant.cjs](../../dev/scripts/verify-productivity-assistant.cjs) | Add Markdown/security, confirmed-card, expansion, ripple, reduced-motion and three-viewport browser assertions/screenshots. |
| [dev/scripts/verify-productivity-integration.ts](../../dev/scripts/verify-productivity-integration.ts) | Extend existing real password-session/Next.js/localhost PostgreSQL flow with scheduled-task API/calendar assertions and no event-copy check. |
| [dev/scripts/verify-productivity-schedule.cjs](../../dev/scripts/verify-productivity-schedule.cjs) | New isolated real TaskForm/TaskService/calendar browser acceptance flow and overlap/responsive screenshots. |
| [dev/scripts/verify-stewart-attachment-e2e.ts](../../dev/scripts/verify-stewart-attachment-e2e.ts) | Update the visible Stuart name/accessible browser selectors or fixture text; retain technical API/component identifiers. |
| [dev/scripts/verify-stewart-capture.ts](../../dev/scripts/verify-stewart-capture.ts) | Update the visible Stuart name/accessible browser selectors or fixture text; retain technical API/component identifiers. |
| [dev/scripts/verify-stewart-learning.ts](../../dev/scripts/verify-stewart-learning.ts) | Update the visible Stuart name/accessible browser selectors or fixture text; retain technical API/component identifiers. |
| [dev/scripts/verify-stewart-study.ts](../../dev/scripts/verify-stewart-study.ts) | Update the visible Stuart name/accessible browser selectors or fixture text; retain technical API/component identifiers. |
| [dev/tests/elearning/platform-navigation.test.tsx](../../dev/tests/elearning/platform-navigation.test.tsx) | Assert hidden student results links and the hub return link in full/rail navigation. |
| [dev/tests/elearning/stewart-http.test.ts](../../dev/tests/elearning/stewart-http.test.ts) | Update the visible Stuart name/accessible browser selectors or fixture text; retain technical API/component identifiers. |
| [dev/tests/platform/panel.browser.tsx](../../dev/tests/platform/panel.browser.tsx) | Update the visible Stuart name/accessible browser selectors or fixture text; retain technical API/component identifiers. |
| [dev/tests/platform/portal-runtime.browser.tsx](../../dev/tests/platform/portal-runtime.browser.tsx) | Controlled router/session boundary for the hub browser fixture; no real identity or provider request. |
| [dev/tests/platform/portal.browser.tsx](../../dev/tests/platform/portal.browser.tsx) | Mount the real student hub in the isolated navigation browser fixture. |
| [dev/tests/productivity-ai/panel.browser.tsx](../../dev/tests/productivity-ai/panel.browser.tsx) | Exercise formatted saved replies and backend-confirmed result cards in the existing PIP browser fixture. |
| [dev/tests/productivity-ai/persistence.db.test.ts](../../dev/tests/productivity-ai/persistence.db.test.ts) | Add real local PIP allocation/list_schedule/confirmation-gated removal coverage. |
| [dev/tests/productivity-ai/rendering.test.tsx](../../dev/tests/productivity-ai/rendering.test.tsx) | Verify semantic Markdown, protected links, blocked HTML/unsafe schemes/remote images and PIP avatar identity. |
| [dev/tests/productivity/lifecycle-client.test.ts](../../dev/tests/productivity/lifecycle-client.test.ts) | Verify deliberate schedule invalidation and confirmed allocation merges into Today/calendar without another event or read. |
| [dev/tests/productivity/persistence.db.test.ts](../../dev/tests/productivity/persistence.db.test.ts) | Add real local task allocation/edit/completion/deletion and event conflict/edit/archive persistence coverage. |
| [dev/tests/productivity/schedule.browser.tsx](../../dev/tests/productivity/schedule.browser.tsx) | Mount the real allocation form and timetable with a local TaskService repository; no production persistence claims. |
| [dev/tests/productivity/scheduling.test.ts](../../dev/tests/productivity/scheduling.test.ts) | Verify source lifecycle, timezone/midnight geometry, validation, overlap lanes, task-aware conflict search and Today legacy deduplication. |
| [dev/tests/revision-questions/learning.db.test.ts](../../dev/tests/revision-questions/learning.db.test.ts) | Update the visible Stuart name/accessible browser selectors or fixture text; retain technical API/component identifiers. |

## Services and persistence

| File | Change and reason |
| --- | --- |
| [src/services/e-learning/ai-ingest/client.ts](../../src/services/e-learning/ai-ingest/client.ts) | Correct whole-word user-facing Stuart naming in labels, prompts, errors or comments; preserve technical contracts. |
| [src/services/e-learning/classroom/stuwart.ts](../../src/services/e-learning/classroom/stuwart.ts) | Correct whole-word user-facing Stuart naming in labels, prompts, errors or comments; preserve technical contracts. |
| [src/services/e-learning/revision-questions/learning-context.ts](../../src/services/e-learning/revision-questions/learning-context.ts) | Correct whole-word user-facing Stuart naming in labels, prompts, errors or comments; preserve technical contracts. |
| [src/services/e-learning/stuwart/attachment-store.ts](../../src/services/e-learning/stuwart/attachment-store.ts) | Correct whole-word user-facing Stuart naming in labels, prompts, errors or comments; preserve technical contracts. |
| [src/services/e-learning/stuwart/chat.ts](../../src/services/e-learning/stuwart/chat.ts) | Correct whole-word user-facing Stuart naming in labels, prompts, errors or comments; preserve technical contracts. |
| [src/services/e-learning/stuwart/conversations.ts](../../src/services/e-learning/stuwart/conversations.ts) | Correct whole-word user-facing Stuart naming in labels, prompts, errors or comments; preserve technical contracts. |
| [src/services/e-learning/stuwart/explain.ts](../../src/services/e-learning/stuwart/explain.ts) | Correct whole-word user-facing Stuart naming in labels, prompts, errors or comments; preserve technical contracts. |
| [src/services/e-learning/stuwart/rate-limit.ts](../../src/services/e-learning/stuwart/rate-limit.ts) | Correct whole-word user-facing Stuart naming in labels, prompts, errors or comments; preserve technical contracts. |
| [src/services/productivity-layer/operations.ts](../../src/services/productivity-layer/operations.ts) | Extend the prior event fix with source task commitments for schedule/habit replanning conflict checks. |
| [src/services/productivity-layer/repository.ts](../../src/services/productivity-layer/repository.ts) | Load scheduled source tasks alongside required linked tasks for event conflict validation; no event copy. |
| [src/services/productivity-layer/validation.ts](../../src/services/productivity-layer/validation.ts) | Parse the optional task slot through existing server-side slot validation. |
| [src/services/productivity-layer/views.ts](../../src/services/productivity-layer/views.ts) | Read owner-scoped scheduled tasks for visible calendar ranges, including timezone/overnight margins. |

## Existing backend API adapters

| File | Change and reason |
| --- | --- |
| [src/app/api/e-learning/classroom/[sessionId]/stuwart/route.ts](../../src/app/api/e-learning/classroom/[sessionId]/stuwart/route.ts) | Correct whole-word user-facing Stuart naming in labels, prompts, errors or comments; preserve technical contracts. |
| [src/app/api/e-learning/stewart/chat/route.ts](../../src/app/api/e-learning/stewart/chat/route.ts) | Correct whole-word user-facing Stuart naming in labels, prompts, errors or comments; preserve technical contracts. |
| [src/app/api/e-learning/stewart/shared.ts](../../src/app/api/e-learning/stewart/shared.ts) | Correct whole-word user-facing Stuart naming in labels, prompts, errors or comments; preserve technical contracts. |

## Pages, navigation and Study Zone components

| File | Change and reason |
| --- | --- |
| [src/features/e-learning/shared/components/Sidebar.tsx](../../src/features/e-learning/shared/components/Sidebar.tsx) | Add the portal return link to full/mobile navigation and collapsed rail. |
| [src/features/e-learning/shared/components/classroom/ClassroomStuwart.tsx](../../src/features/e-learning/shared/components/classroom/ClassroomStuwart.tsx) | Correct whole-word user-facing Stuart naming in labels, prompts, errors or comments; preserve technical contracts. |
| [src/features/e-learning/shared/components/classroom/LessonEditor.tsx](../../src/features/e-learning/shared/components/classroom/LessonEditor.tsx) | Correct whole-word user-facing Stuart naming in labels, prompts, errors or comments; preserve technical contracts. |
| [src/features/e-learning/shared/components/nav-config.ts](../../src/features/e-learning/shared/components/nav-config.ts) | Remove student Results/GPA/CGPA/academic-history presentation; keep staff navigation and exact dashboard route. |
| [src/features/e-learning/student/academic-records/academic-history/views/PageView.tsx](../../src/features/e-learning/student/academic-records/academic-history/views/PageView.tsx) | Keep the protected route but redirect its hidden student result presentation to the dashboard; preserve backend src/services/models. |
| [src/features/e-learning/student/academic-records/gpa-cgpa/views/PageView.tsx](../../src/features/e-learning/student/academic-records/gpa-cgpa/views/PageView.tsx) | Keep the protected route but redirect its hidden student result presentation to the dashboard; preserve backend src/services/models. |
| [src/features/e-learning/student/academic-records/results/views/PageView.tsx](../../src/features/e-learning/student/academic-records/results/views/PageView.tsx) | Keep the protected route but redirect its hidden student result presentation to the dashboard; preserve backend src/services/models. |
| [src/features/e-learning/student/dashboard/views/PageView.tsx](../../src/features/e-learning/student/dashboard/views/PageView.tsx) | Remove the student CGPA card and its database request; keep course/registration overview. |
| [src/features/e-learning/student/study-zone/[courseId]/views/Loading.tsx](../../src/app/e-learning/student/study-zone/[courseId]/loading.tsx) | Correct whole-word user-facing Stuart naming in labels, prompts, errors or comments; preserve technical contracts. |
| [src/features/e-learning/student/study-zone/[courseId]/views/PageView.tsx](../../src/app/e-learning/student/study-zone/[courseId]/page.tsx) | Correct whole-word user-facing Stuart naming in labels, prompts, errors or comments; preserve technical contracts. |
| [src/features/e-learning/student/study-zone/components/DocumentViewer.tsx](../../src/features/e-learning/student/study-zone/components/DocumentViewer.tsx) | Correct whole-word user-facing Stuart naming in labels, prompts, errors or comments; preserve technical contracts. |
| [src/features/e-learning/shared/stuwart/components/LearningSources.tsx](../../src/features/e-learning/shared/stuwart/components/LearningSources.tsx) | Correct whole-word user-facing Stuart naming in labels, prompts, errors or comments; preserve technical contracts. |
| [src/features/e-learning/shared/stuwart/components/LectureBoard.tsx](../../src/features/e-learning/shared/stuwart/components/LectureBoard.tsx) | Correct whole-word user-facing Stuart naming in labels, prompts, errors or comments; preserve technical contracts. |
| [src/features/e-learning/student/study-zone/components/StudyWorkspace.tsx](../../src/features/e-learning/student/study-zone/components/StudyWorkspace.tsx) | Correct whole-word user-facing Stuart naming in labels, prompts, errors or comments; preserve technical contracts. |
| [src/features/e-learning/student/study-zone/components/StuwartPanel.tsx](../../src/features/e-learning/student/study-zone/components/StuwartPanel.tsx) | Correct whole-word user-facing Stuart naming in labels, prompts, errors or comments; preserve technical contracts. |
| [src/features/e-learning/student/study-zone/components/stewart.ts](../../src/features/e-learning/student/study-zone/components/stewart.ts) | Correct whole-word user-facing Stuart naming in labels, prompts, errors or comments; preserve technical contracts. |
| [src/features/e-learning/student/study-zone/components/study-selection.ts](../../src/features/e-learning/student/study-zone/components/study-selection.ts) | Correct whole-word user-facing Stuart naming in labels, prompts, errors or comments; preserve technical contracts. |
| [src/features/e-learning/student/study-zone/views/PageView.tsx](../../src/features/e-learning/student/study-zone/views/PageView.tsx) | Correct whole-word user-facing Stuart naming in labels, prompts, errors or comments; preserve technical contracts. |
| [src/features/workspace/student/views/PageView.tsx](../../src/features/workspace/student/views/PageView.tsx) | Replace clickable div cards with accessible buttons; track router transitions, fence repeat clicks, expose status feedback, and describe the actual productivity tools. |

## Styling and animations

| File | Change and reason |
| --- | --- |
| [src/app/globals.css](../../src/app/globals.css) | Theme-coloured portal icon pulse with reduced-motion fallback. |
| [src/features/productivity-layer/styles.css](../../src/features/productivity-layer/styles.css) | Semantic task/habit/event/class colours and legend; light PIP design, Markdown typography, responsive panel and two-second reduced-motion-aware ripple. |

## Productivity frontend and domain components

| File | Change and reason |
| --- | --- |
| [src/features/productivity-layer/client.ts](../../src/features/productivity-layer/client.ts) | Invalidate affected schedule caches after task mutations. |
| [src/features/productivity-layer/schedule/ScheduleManager.tsx](../../src/features/productivity-layer/schedule/ScheduleManager.tsx) | Combine task/event/class entries, display semantic legend, synchronize legacy task sources, avoid duplicates and open task details. |
| [src/features/productivity-layer/schedule/ScheduleTimetable.tsx](../../src/features/productivity-layer/schedule/ScheduleTimetable.tsx) | Label each activity type in card tags, tooltips and accessible names so semantic colour is not the only cue. |
| [src/services/productivity-layer/shared/schedule/domain.ts](../../src/services/productivity-layer/shared/schedule/domain.ts) | Accept optional additional task commitments in manual conflict checks and smart free-slot search. |
| [src/services/productivity-layer/shared/schedule/timetable.ts](../../src/services/productivity-layer/shared/schedule/timetable.ts) | Project allocated source tasks with stable namespaced display IDs and explicit taskId links; reuse existing interval geometry. |
| [src/features/productivity-layer/tasks/TaskForm.tsx](../../src/features/productivity-layer/tasks/TaskForm.tsx) | Expose allocation toggle/date/start/end fields and timezone-correct editing. |
| [src/features/productivity-layer/tasks/TaskManager.tsx](../../src/features/productivity-layer/tasks/TaskManager.tsx) | Show allocated working time in source details and audit history. |
| [src/services/productivity-layer/shared/tasks/domain.ts](../../src/services/productivity-layer/shared/tasks/domain.ts) | Add optional scheduledSlot validation and immutable audit snapshots, preserving deadline/outcome semantics. |
| [src/features/productivity-layer/today/TodayView.tsx](../../src/features/productivity-layer/today/TodayView.tsx) | Render source-task timetable rows/links and include allocations in the schedule count. |
| [src/features/productivity-layer/today/selectors.ts](../../src/features/productivity-layer/today/selectors.ts) | Include scheduled tasks and prevent legacy linked-event double counts or deleted source display. |
| [src/features/productivity-layer/workspace/WorkspaceShell.tsx](../../src/features/productivity-layer/workspace/WorkspaceShell.tsx) | Pass authenticated student name to PIP for a dynamic greeting. |
| [src/features/productivity-layer/workspace/create-cache.ts](../../src/features/productivity-layer/workspace/create-cache.ts) | Merge confirmed allocations into relevant Today and calendar ranges, including future deadlines. |
| [src/lib/stewart/config.ts](../../src/lib/stewart/config.ts) | Correct whole-word user-facing Stuart naming in labels, prompts, errors or comments; preserve technical contracts. |

## Pre-existing pending work retained

These files were already changed before this broader assignment and were not rewritten as unrelated work.

| File | Retained work |
| --- | --- |
| [documentation/features/e-learning/revision-signature-diagnostics.md](../features/e-learning/revision-signature-diagnostics.md) | Earlier webhook diagnostic/deployment report; preserved. |
| [src/services/e-learning/revision-questions/security.ts](../../src/services/e-learning/revision-questions/security.ts) | Earlier microsecond UTC timestamp fix; preserved without changing HMAC rules. |
| [src/services/productivity-layer/academics.ts](../../src/services/productivity-layer/academics.ts) | Earlier display-vs-conflict timetable cache and lecturer-name suppression fix; retained by this assignment. |
| [dev/tests/productivity/academics.test.ts](../../dev/tests/productivity/academics.test.ts) | Earlier conflict/display cache regression; included in selected productivity coverage. |
| [dev/tests/productivity/operations.test.ts](../../dev/tests/productivity/operations.test.ts) | Earlier event-save regression and owner/service tests; preserved and executed. |
| [dev/tests/revision-questions/protocol.test.ts](../../dev/tests/revision-questions/protocol.test.ts) | Earlier microsecond timestamp tests; preserved. |
| [documentation/productivity-event-save-timeout.md](../productivity-event-save-timeout.md) | Earlier concrete timeout analysis; preserved. |

## Database/API summary

No Prisma schema, generated Prisma implementation, migration, SQL index, physical foreign key, environment variable or cron definition was modified. Existing APIs retain their paths and identity boundaries. Optional `data.scheduledSlot`, additive shared tool arguments and a bounded `list_schedule.tasks` result are documented in the [implementation report](implementation-report.md).
