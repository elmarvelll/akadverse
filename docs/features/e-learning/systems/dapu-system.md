# System: DAPU

## Purpose

Course Structure, Academic Time Frames, Timetable review/approval — §25-§28. Academic Session/Semester administration also lives here (on the Dashboard) even though §25's nav list doesn't call it out separately — DAPU is the natural owner of §31's calendar, and every other role's pages depend on it being set.

## Actors

DAPU only (`requireDapuProfile`).

## Academic calendar

See [`academic-calendar-system.md`](academic-calendar-system.md) for DAPU-owned session lifecycles, generated semester instances, level-based curriculum assignments and dynamic Academic Operations readiness at `/dapu/e-learning/sessions-semesters`. Heads of Department belongs to Academic Setup and remains available without an active period.

## Academic Time Frames — §27

Five deadline types (`COURSE_REGISTRATION`, `RESULT_UPLOAD`, `RESULT_REVALIDATION`, `CHANGE_OF_COURSE`, `MAKEUP_APPLICATION`), one shared editor component (`src/features/e-learning/dapu/components/TimeFrameEditor.tsx`) rendered by five thin pages under `/e-learning/dapu/timeframes/*` — each just passes its own `type`/`title`. `src/services/e-learning/academic-structure/timeframes.service.ts#upsertTimeFrame` writes one row per `(type, session, semester)`.

## Timetable — §28

`src/services/e-learning/academic-structure/timetable.service.ts`:

| Route | Function | Notes |
|---|---|---|
| `/e-learning/dapu/timetable/review` | `listPendingTimetableEntries` + `createTimetableEntry` | DAPU is the practical entry point for raw `TimetableEntry` rows — nothing else in the system currently creates them. |
| `/e-learning/dapu/timetable/approve` | `approveTimetableEntry` | Flips `isApproved` — this is what makes an entry visible to Faculty (§17) and, eventually, students. |
| `/e-learning/dapu/timetable/send-to-hods` | `listApprovedTimetableEntries` | **Simplification**: an approved entry is already visible to the relevant faculty the moment `isApproved` flips — there's no separate distribution artifact to model, so this page is a confirmation view, not a distinct send action. See [`../decisions/timetable-send-to-hods-is-approval.md`](../decisions/timetable-send-to-hods-is-approval.md). |

## Course Structure — §26

`src/services/e-learning/courses/course-structure.service.ts`. **Simplification, documented rather than assumed**: §26 describes a three-stage Receive/Review/Send-to-HOD workflow, but doesn't specify what artifact is "received" or what distinguishes "reviewed" from "sent" — there's no separate staging model to receive from, and `Course` is already the concrete thing HOD needs (to assign lecturers against, §22). So:

| Route | Function | What it actually is |
|---|---|---|
| `/e-learning/dapu/course-structure/receive` | `createCourse` | Add a reusable course to the catalogue (code, title, credit units, optional owning department and programme, optional description). |
| `/e-learning/dapu/course-structure/review` | `listCourses` | Full catalog, flat table. |
| `/e-learning/dapu/course-structure/send-to-hod` | `listCourses` | Same catalog, department-grouped — a course is visible to its department's HOD as soon as it's added; nothing further to "send." |

Full reasoning: [`../decisions/course-structure-is-catalog-management.md`](../decisions/course-structure-is-catalog-management.md). If a real staged review process is specified later, `course-structure.ts` is the module to extend.


## Where the code lives

DAPU's services are in `src/services/e-learning/dapu/` (see [`../services.md`](../services.md) for every file). The course-structure workflow is a folder, `dapu/curriculum/`, one file per capability: `context.ts` (shared validation + the full workflow description), `get-structure-view.ts`, `list-elective-candidates.ts`, `save-course-selection.ts`, `publish-structures.ts`, `list-structures-for-review.ts`. Loading a curriculum and the Level Adviser checklist are in `shared/curriculum/` because the HOD's approval needs them too; the HOD half of the workflow is `hod/curriculum-review.ts`.

## Course Management ownership and imports

`/dapu/e-learning/course-management` lets DAPU create and edit a course's optional owning programme alongside its optional department. Leave both blank for a shared course. When both are selected, the programme must belong to the department. The programme filter includes owning programmes and curriculum allocations; level filters require a matching curriculum allocation. Programme ownership never creates a curriculum allocation or assigns students.

The Excel template and CSV importer use these columns in order: `course code`, `course title`, `credit units`, `owning department`, `owning programme`, `description`. Ownership columns use existing institution codes and may be blank. Import previews validate unknown codes, mismatched departments/programmes and conflicts with existing catalogue ownership; confirmation revalidates and saves atomically. Course credit units must be whole numbers from 0 to 30; zero is valid and blank is not. The downloadable Excel template uses the same range. Download a fresh template when moving from the older five-column format or a template that required at least one unit.

The Excel reader accepts spreadsheet XML namespace prefixes used by other Excel exporters. If the primary reader fails, a bounded in-memory compatibility pass normalizes those tags and ignores comment/VML annotation layout for data import. Cell text, formulas and hyperlinks are preserved so existing data and safety validations still apply. The uploaded workbook itself is never rewritten.

Curriculum allocation imports use `programme name` for the full programme name as saved by the institution. Matching ignores capitalisation and repeated whitespace. Department columns still use owning department codes. Duplicate name matches are refused; importers never choose an arbitrary programme. The older `programme` header and programme codes remain accepted for existing files. The visible course types are Compulsory, Elective and Optional; use `COMPULSORY`, `ELECTIVE` or `OPTIONAL` in the file. Existing `CORE` values retain their database meaning and are displayed as Compulsory.

Both Course Management and Curriculum Management import panels have Import and Guidelines tabs. Guidelines explain each column, required fields, zero-unit rules, allowed course types, duplicate handling and preview/confirmation. Download guide (.txt) exports the instructions together with the institution reference values already loaded on the page, so the guide can be shared alongside the template. Switching tabs preserves the selected file and preview.

Draft allocation rows provide an Actions button with an upward chevron icon. Its Framer Motion dropdown contains Edit, Deactivate/Activate and Remove; it closes on Escape or an outside click and floats above the scrolling table. Deactivate preserves the allocation for later activation; Remove still requires confirmation and removes only the draft allocation, keeping the institution Course record.

Course Allocations, Import Course Allocations and Select existing courses open by default and can be collapsed using their headers. Their contents remain mounted, preserving selections, files and previews without fetching data when reopened.
