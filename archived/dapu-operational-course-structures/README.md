# Retired DAPU operational course-structure UI

Original root: `src/features/e-learning/dapu/course-structure/`. Retired in favour of reusable Curriculum Management and session-level CurriculumAssignment. These sources are outside routes and runtime imports, and excluded from live typechecking.

Archived original paths:

- `src/features/e-learning/dapu/course-structure/StructureEditor.tsx`
- `src/features/e-learning/dapu/course-structure/StructurePicker.tsx`
- `src/features/e-learning/dapu/course-structure/actions.ts`
- `src/features/e-learning/dapu/course-structure/receive/views/PageView.tsx`
- `src/features/e-learning/dapu/course-structure/review/PublishPanel.tsx`
- `src/features/e-learning/dapu/course-structure/review/actions.ts`
- `src/features/e-learning/dapu/course-structure/review/views/PageView.tsx`
- `src/features/e-learning/dapu/course-structure/send-to-hod/views/PageView.tsx`
- `src/features/e-learning/dapu/course-structure/views/Loading.tsx`
- `src/features/e-learning/dapu/course-structure/views/PageView.tsx`

Retained dependencies: Curriculum.programmeId/session/semester, CurriculumCourse, CourseOffering, HOD review, lecturer assignments, registration, results, and course-material authorization still read historical operational relationships. Their shared services and all database records remain active. No database columns or records were dropped.

Future deletion requires migrating and verifying those consumers, tenant foreign keys, original version pointers and historical cohort access. Rollback restores this source root and the route re-exports from Git history; no archived source is imported by the live app.
