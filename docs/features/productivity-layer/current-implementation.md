# productivity-layer: current implementation

Status: existing implementation reorganized; no new product functionality.

Roles: existing authenticated student workspace and its collaborators.

Workflow: Users manage tasks, habits, schedule and analytics; assistant and buddy/group functionality retain current endpoints, membership/ownership checks, notifications and voice integrations.

## Ownership and security

Frontend implementation: src/features/productivity-layer. Backend: src/services/productivity-layer. Route adapters retain server behavior; client code uses existing APIs/Server Actions. Authentication and role/resource/tenant checks remain with existing services. Academic data uses the separate academic client; Marketplace/Productivity use the composed Core client. External provider configuration is unchanged. Missing provider infrastructure and database fixtures must be reported as blocked rather than hidden.

Tests are in `__tests__` folders next to the code they cover, under `src/services/productivity-layer/`, `src/features/productivity-layer/` and `src/app/api/productivity/`. Run them with `npm run test:productivity` and `npm run test:productivity:ai`.

Observed Prisma delegates in service queries (static, not exhaustive model relationships): buddyApplication, buddyListing, productivityAIConversation, productivityAIMessage, productivityAIPendingAction, productivityAIToolExecution, productivityCategory, productivityEvent, productivityHabit, productivityOccurrence, productivityPreferences, productivityRequest, productivityTask, timetableEntry, user. See the original schemas for full relationships. No query filter, financial rule, prompt, retry policy or transaction scope was intentionally changed.

## Canonical interfaces

| URL | View |
|---|---|
| `/admin/productivity-layer` | `src/features/admin/productivity-layer/views/PageView.tsx` |
| `/student/productivity-layer` | `src/features/productivity-layer/dashboard/views/PageView.tsx` |

## API handlers

- GET, POST `/api/productivity/assistant` — `src/app/api/productivity/assistant/route.ts`
- POST `/api/productivity/assistant/service` — `src/app/api/productivity/assistant/service/route.ts`
- GET, PATCH, POST `/api/productivity/buddy` — `src/app/api/productivity/buddy/route.ts`
- POST `/api/productivity` — `src/app/api/productivity/route.ts`

## Feature files

- `src/features/productivity-layer/AccountTools.tsx`
- `src/features/productivity-layer/ProductivityClient.tsx`
- `src/features/productivity-layer/SaveNotifications.tsx`
- `src/features/productivity-layer/WorkspaceFailure.tsx`
- `src/features/productivity-layer/analytics/AnalyticsPanel.tsx`
- `src/features/productivity-layer/analytics/AnalyticsView.tsx`
- `src/features/productivity-layer/analytics/Charts.tsx`
- `src/features/productivity-layer/assistant/AssistantPanel.tsx`
- `src/features/productivity-layer/assistant/PipAvatar.tsx`
- `src/features/productivity-layer/assistant/PipMarkdown.tsx`
- `src/features/productivity-layer/assistant/PipWorking.tsx`
- `src/features/productivity-layer/assistant/workspace-changed.ts`
- `src/features/productivity-layer/buddy/BuddySystem.tsx`
- `src/features/productivity-layer/buddy/buddy.module.css`
- `src/features/productivity-layer/client.ts`
- `src/features/productivity-layer/dashboard/views/ErrorBoundary.tsx`
- `src/features/productivity-layer/dashboard/views/Layout.tsx`
- `src/features/productivity-layer/dashboard/views/PageView.tsx`
- `src/features/productivity-layer/habits/HabitFeedback.tsx`
- `src/features/productivity-layer/habits/HabitForm.tsx`
- `src/features/productivity-layer/habits/HabitGrid.tsx`
- `src/features/productivity-layer/habits/HabitLabel.tsx`
- `src/features/productivity-layer/habits/HabitReplan.tsx`
- `src/features/productivity-layer/habits/HabitSummaryCards.tsx`
- `src/features/productivity-layer/habits/HabitTracker.tsx`
- `src/features/productivity-layer/habits/browser.ts`
- `src/features/productivity-layer/habits/presentation.ts`
- `src/features/productivity-layer/notifications.ts`
- `src/features/productivity-layer/read-cache.ts`
- `src/features/productivity-layer/save-timing.ts`
- `src/features/productivity-layer/schedule/EventBackup.tsx`
- `src/features/productivity-layer/schedule/Forms.tsx`
- `src/features/productivity-layer/schedule/ScheduleManager.tsx`
- `src/features/productivity-layer/schedule/ScheduleTimetable.tsx`
- `src/features/productivity-layer/styles.css`
- `src/features/productivity-layer/tasks/TaskCard.tsx`
- `src/features/productivity-layer/tasks/TaskDetailActions.tsx`
- `src/features/productivity-layer/tasks/TaskForm.tsx`
- `src/features/productivity-layer/tasks/TaskManager.tsx`
- `src/features/productivity-layer/tasks/TaskOutcomeActions.tsx`
- `src/features/productivity-layer/tasks/TaskStatusTabs.tsx`
- `src/features/productivity-layer/tasks/habits.ts`
- `src/features/productivity-layer/tasks/todo.ts`
- `src/features/productivity-layer/today/TodayView.tsx`
- `src/features/productivity-layer/today/selectors.ts`
- `src/features/productivity-layer/workspace/Design.tsx`
- `src/features/productivity-layer/workspace/RefreshIndicator.tsx`
- `src/features/productivity-layer/workspace/Workspace.tsx`
- `src/features/productivity-layer/workspace/WorkspaceNavigation.tsx`
- `src/features/productivity-layer/workspace/WorkspaceSections.tsx`
- `src/features/productivity-layer/workspace/WorkspaceShell.tsx`
- `src/features/productivity-layer/workspace/create-cache.ts`
- `src/features/productivity-layer/workspace/queries.tsx`
- `src/features/productivity-layer/workspace/schedule-cache.ts`

## Backend files

- `src/services/productivity-layer/academics.ts`
- `src/services/productivity-layer/assistant/buddy.ts`
- `src/services/productivity-layer/assistant/context.ts`
- `src/services/productivity-layer/assistant/http.ts`
- `src/services/productivity-layer/assistant/outcome.ts`
- `src/services/productivity-layer/assistant/schema.ts`
- `src/services/productivity-layer/assistant/security.ts`
- `src/services/productivity-layer/assistant/service.ts`
- `src/services/productivity-layer/assistant/store.ts`
- `src/services/productivity-layer/assistant/timing.ts`
- `src/services/productivity-layer/assistant/tools.ts`
- `src/services/productivity-layer/auth.ts`
- `src/services/productivity-layer/buddy-system/service.ts`
- `src/services/productivity-layer/diagnostics.ts`
- `src/services/productivity-layer/errors.ts`
- `src/services/productivity-layer/import.ts`
- `src/services/productivity-layer/operations.ts`
- `src/services/productivity-layer/repository.ts`
- `src/services/productivity-layer/shared/analytics/calculations.ts`
- `src/services/productivity-layer/shared/analytics/periods.ts`
- `src/services/productivity-layer/shared/buddy/domain.ts`
- `src/services/productivity-layer/shared/errors.ts`
- `src/services/productivity-layer/shared/habits/domain.ts`
- `src/services/productivity-layer/shared/habits/duplicates.ts`
- `src/services/productivity-layer/shared/habits/outcomes.ts`
- `src/services/productivity-layer/shared/habits/service.ts`
- `src/services/productivity-layer/shared/habits/storage.ts`
- `src/services/productivity-layer/shared/schedule/domain.ts`
- `src/services/productivity-layer/shared/schedule/storage.ts`
- `src/services/productivity-layer/shared/schedule/time.ts`
- `src/services/productivity-layer/shared/schedule/timetable.ts`
- `src/services/productivity-layer/shared/tasks/domain.ts`
- `src/services/productivity-layer/shared/tasks/queries.ts`
- `src/services/productivity-layer/shared/tasks/service.ts`
- `src/services/productivity-layer/shared/tasks/storage.ts`
- `src/services/productivity-layer/shared/workspace/data.ts`
- `src/services/productivity-layer/shared/workspace/navigation.ts`
- `src/services/productivity-layer/types.ts`
- `src/services/productivity-layer/validation.ts`
- `src/services/productivity-layer/views.ts`
