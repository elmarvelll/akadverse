# Curriculum assignment system

Status: Implemented according to the latest master academic-administration specification. The earlier programme-level proposal below is superseded by institution-wide academic-level assignments. Deployment requires the additive academic-administration migration.

The implemented `CurriculumAssignment` stores `id`, `institutionId`, `academicSessionId`, `level`, `curriculumId`, `assignedByUserId`, `createdAt` and `updatedAt`, with `@@unique([institutionId, academicSessionId, level])`.

DAPU configures assignments inside Sessions & Semesters. A published curriculum contains programme-specific course allocations, while its session assignment applies to the entire level. Partial progress is supported. Every applicable level and programme/semester combination must be covered before semester activation. Semesters inherit the parent session's assignments rather than duplicating them.

Assignments lock after first semester activation and remain immutable in completed sessions. Historical assignments are preserved, and existing records are never automatically assigned an arbitrary curriculum. Continuing-cohort transitions require an explicitly approved migration; no unrestricted reassignment mechanism is provided.

See [the academic calendar guide](../docs/features/e-learning/systems/academic-calendar-system.md) for eligibility, historical protections and migration prerequisites.
