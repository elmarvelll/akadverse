# e-learning: current implementation

Status: existing implementation reorganized; no new product functionality.

Roles: student, faculty, HOD, DAPU; Level Adviser is an additional faculty appointment.

Workflow: Students register for courses, view approved learning resources, join classrooms, use Study Zone/Stuwart and revisions. Faculty manage assigned offerings/materials/results/classrooms. HOD manages department assignments and approvals. DAPU manages academic structure, calendars, timeframes and timetable. Hidden/retired interfaces are not reintroduced.

## Ownership and security

Frontend implementation: src/features/e-learning. Backend: src/services/e-learning. Route adapters retain server behavior; client code uses existing APIs/Server Actions. Authentication and role/resource/tenant checks remain with existing services. Academic data uses the separate academic client; Marketplace/Productivity use the composed Core client. External provider configuration is unchanged. Missing provider infrastructure and database fixtures must be reported as blocked rather than hidden.

Tests are in `__tests__` folders next to the code they cover, mainly under `src/services/e-learning/` and `src/app/api/e-learning/`. Run one area with `npm test -- all src/services/e-learning`.

Observed Prisma delegates in service queries (static, not exhaustive model relationships): academicRule, academicSession, academicTimeFrame, academicWorkspace, aiCallLog, aiIngestTask, cCMASCourse, cCMASProgramme, cCMASProgrammeCourse, chatConversation, chatMessage, classroomPoll, classroomPollResponse, classroomQuestion, classroomQuestionVote, classroomSession, college, course, courseMaterial, courseOffering, courseOfferingLecturer, courseRegistration, courseRegistrationItem, curriculum, curriculumCourse, dapuProfile, department, facultyProfile, hodProfile, institutionMembership, learningCoverage, learningEvaluation, learningHintEvent, learningLessonAction, learningLessonRun, learningMastery, learningMaterialVersion, learningPlan, learningPlanConcept, learningSnapshot, levelAdvisorAssignment, levelAdvisorAssignmentChange, notification, orchestratorDecision, programme, result, revisionAdminAlert, revisionConcept, revisionConceptAnalysisJob, revisionGenerationJob, revisionLearningContext, revisionPracticeAttempt, revisionQuestion, revisionQuestionGovernance, revisionQuestionProvenance, revisionReviewLog, revisionSession, revisionSessionItem, revisionStudentCard, revisionTeachingEvent, revisionWebhookIdempotency, semester, stewartAttachment, studentProfile, timetableEntry, user. See the original schemas for full relationships. No query filter, financial rule, prompt, retry policy or transaction scope was intentionally changed.

## Canonical interfaces

| URL | View |
|---|---|
| `/dapu/e-learning/add-course` | `src/features/e-learning/dapu/add-course/views/PageView.tsx` |
| `/dapu/e-learning/ai-ingestion` | `src/features/e-learning/dapu/ai-ingestion/views/PageView.tsx` |
| `/dapu/e-learning/course-structure` | `src/features/e-learning/dapu/course-structure/views/PageView.tsx` |
| `/dapu/e-learning/course-structure/receive` | `src/features/e-learning/dapu/course-structure/receive/views/PageView.tsx` |
| `/dapu/e-learning/course-structure/review` | `src/features/e-learning/dapu/course-structure/review/views/PageView.tsx` |
| `/dapu/e-learning/course-structure/send-to-hod` | `src/features/e-learning/dapu/course-structure/send-to-hod/views/PageView.tsx` |
| `/dapu/e-learning` | `src/features/e-learning/dapu/dashboard/views/PageView.tsx` |
| `/dapu/e-learning/timeframes/change-of-course` | `src/features/e-learning/dapu/timeframes/change-of-course/views/PageView.tsx` |
| `/dapu/e-learning/timeframes/course-registration` | `src/features/e-learning/dapu/timeframes/course-registration/views/PageView.tsx` |
| `/dapu/e-learning/timeframes/makeup-application` | `src/features/e-learning/dapu/timeframes/makeup-application/views/PageView.tsx` |
| `/dapu/e-learning/timeframes/result-revalidation` | `src/features/e-learning/dapu/timeframes/result-revalidation/views/PageView.tsx` |
| `/dapu/e-learning/timeframes/result-upload` | `src/features/e-learning/dapu/timeframes/result-upload/views/PageView.tsx` |
| `/dapu/e-learning/timetable/approve` | `src/features/e-learning/dapu/timetable/approve/views/PageView.tsx` |
| `/dapu/e-learning/timetable/review` | `src/features/e-learning/dapu/timetable/review/views/PageView.tsx` |
| `/dapu/e-learning/timetable/send-to-hods` | `src/features/e-learning/dapu/timetable/send-to-hods/views/PageView.tsx` |
| `/faculty/e-learning/classroom/[sessionId]` | `src/features/e-learning/faculty/classroom/[sessionId]/views/PageView.tsx` |
| `/faculty/e-learning/classroom` | `src/features/e-learning/faculty/classroom/views/PageView.tsx` |
| `/faculty/e-learning` | `src/features/e-learning/faculty/dashboard/views/PageView.tsx` |
| `/faculty/e-learning/level-adviser/approvals` | `src/features/e-learning/faculty/level-adviser/approvals/views/PageView.tsx` |
| `/faculty/e-learning/level-adviser/registrations` | `src/features/e-learning/faculty/level-adviser/registrations/views/PageView.tsx` |
| `/faculty/e-learning/my-subjects/[offeringId]` | `src/features/e-learning/faculty/my-subjects/[offeringId]/views/PageView.tsx` |
| `/faculty/e-learning/my-subjects` | `src/features/e-learning/faculty/my-subjects/views/PageView.tsx` |
| `/faculty/e-learning/results/[courseId]` | `src/features/e-learning/faculty/results/[courseId]/views/PageView.tsx` |
| `/faculty/e-learning/results` | `src/features/e-learning/faculty/results/views/PageView.tsx` |
| `/hod/e-learning/approvals/course-registration` | `src/features/e-learning/hod/approvals/course-registration/views/PageView.tsx` |
| `/hod/e-learning/approvals/result-upload` | `src/features/e-learning/hod/approvals/result-upload/views/PageView.tsx` |
| `/hod/e-learning/assignments/history` | `src/features/e-learning/hod/assignments/history/views/PageView.tsx` |
| `/hod/e-learning/assignments/lecturers` | `src/features/e-learning/hod/assignments/lecturers/views/PageView.tsx` |
| `/hod/e-learning/assignments/level-advisers` | `src/features/e-learning/hod/assignments/level-advisers/views/PageView.tsx` |
| `/hod/e-learning/curriculum/[id]` | `src/features/e-learning/hod/curriculum/[id]/views/PageView.tsx` |
| `/hod/e-learning/curriculum` | `src/features/e-learning/hod/curriculum/views/PageView.tsx` |
| `/hod/e-learning` | `src/features/e-learning/hod/dashboard/views/PageView.tsx` |
| `/hod/e-learning/results/by-course` | `src/features/e-learning/hod/results/by-course/views/PageView.tsx` |
| `/hod/e-learning/results/by-level` | `src/features/e-learning/hod/results/by-level/views/PageView.tsx` |
| `/hod/e-learning/results/by-student` | `src/features/e-learning/hod/results/by-student/views/PageView.tsx` |
| `/student/e-learning/academic-records/academic-history` | `src/features/e-learning/student/academic-records/academic-history/views/PageView.tsx` |
| `/student/e-learning/academic-records/gpa-cgpa` | `src/features/e-learning/student/academic-records/gpa-cgpa/views/PageView.tsx` |
| `/student/e-learning/academic-records/results` | `src/features/e-learning/student/academic-records/results/views/PageView.tsx` |
| `/student/e-learning/classroom/[sessionId]` | `src/features/e-learning/student/classroom/[sessionId]/views/PageView.tsx` |
| `/student/e-learning/classroom` | `src/features/e-learning/student/classroom/views/PageView.tsx` |
| `/student/e-learning/course-control/add-drop` | `src/features/e-learning/student/course-control/add-drop/views/PageView.tsx` |
| `/student/e-learning/course-control/registration-status` | `src/features/e-learning/student/course-control/registration-status/views/PageView.tsx` |
| `/student/e-learning/course-control/registration` | `src/features/e-learning/student/course-control/registration/views/PageView.tsx` |
| `/student/e-learning` | `src/features/e-learning/student/dashboard/views/PageView.tsx` |
| `/student/e-learning/my-learning/[courseId]` | `src/features/e-learning/student/my-learning/[courseId]/views/PageView.tsx` |
| `/student/e-learning/my-learning` | `src/features/e-learning/student/my-learning/views/PageView.tsx` |
| `/student/e-learning/revisions` | `src/features/e-learning/student/revisions/views/PageView.tsx` |
| `/student/e-learning/study-zone/[courseId]` | `src/features/e-learning/student/study-zone/[courseId]/views/PageView.tsx` |
| `/student/e-learning/study-zone` | `src/features/e-learning/student/study-zone/views/PageView.tsx` |
| `/admin/e-learning` | `src/features/admin/e-learning/views/PageView.tsx` |

## API handlers

- GET, POST `/api/e-learning/admin/learning` — `src/app/api/e-learning/admin/learning/route.ts`
- GET, POST `/api/e-learning/admin/revision-generation` — `src/app/api/e-learning/admin/revision-generation/route.ts`
- GET `/api/e-learning/classroom/[sessionId]/state` — `src/app/api/e-learning/classroom/[sessionId]/state/route.ts`
- GET, POST `/api/e-learning/classroom/[sessionId]/stuwart` — `src/app/api/e-learning/classroom/[sessionId]/stuwart/route.ts`
- GET `/api/e-learning/classroom/[sessionId]/token` — `src/app/api/e-learning/classroom/[sessionId]/token/route.ts`
- GET `/api/e-learning/documents/[id]/access` — `src/app/api/e-learning/documents/[id]/access/route.ts`
- GET, POST `/api/e-learning/learning` — `src/app/api/e-learning/learning/route.ts`
- GET `/api/e-learning/pdfjs/[...asset]` — `src/app/api/e-learning/pdfjs/[...asset]/route.ts`
- GET, POST `/api/e-learning/revision` — `src/app/api/e-learning/revision/route.ts`
- DELETE, POST `/api/e-learning/stewart/attachments` — `src/app/api/e-learning/stewart/attachments/route.ts`
- POST `/api/e-learning/stewart/chat` — `src/app/api/e-learning/stewart/chat/route.ts`
- POST `/api/e-learning/stewart/conversations/[id]/messages` — `src/app/api/e-learning/stewart/conversations/[id]/messages/route.ts`
- DELETE, GET `/api/e-learning/stewart/conversations/[id]` — `src/app/api/e-learning/stewart/conversations/[id]/route.ts`
- GET, POST `/api/e-learning/stewart/conversations` — `src/app/api/e-learning/stewart/conversations/route.ts`

## Feature files

- `src/features/e-learning/dapu/add-course/actions.ts`
- `src/features/e-learning/dapu/add-course/views/PageView.tsx`
- `src/features/e-learning/dapu/ai-ingestion/actions.ts`
- `src/features/e-learning/dapu/ai-ingestion/views/PageView.tsx`
- `src/features/e-learning/dapu/components/DateTimeRange.tsx`
- `src/features/e-learning/dapu/components/TimeFrameEditor.tsx`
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
- `src/features/e-learning/dapu/dashboard/actions.ts`
- `src/features/e-learning/dapu/dashboard/views/PageView.tsx`
- `src/features/e-learning/dapu/timeframes/actions.ts`
- `src/features/e-learning/dapu/timeframes/change-of-course/views/PageView.tsx`
- `src/features/e-learning/dapu/timeframes/course-registration/views/PageView.tsx`
- `src/features/e-learning/dapu/timeframes/makeup-application/views/PageView.tsx`
- `src/features/e-learning/dapu/timeframes/result-revalidation/views/PageView.tsx`
- `src/features/e-learning/dapu/timeframes/result-upload/views/PageView.tsx`
- `src/features/e-learning/dapu/timetable/actions.ts`
- `src/features/e-learning/dapu/timetable/approve/views/PageView.tsx`
- `src/features/e-learning/dapu/timetable/review/views/PageView.tsx`
- `src/features/e-learning/dapu/timetable/send-to-hods/views/PageView.tsx`
- `src/features/e-learning/dapu/views/Loading.tsx`
- `src/features/e-learning/faculty/classroom/[sessionId]/views/PageView.tsx`
- `src/features/e-learning/faculty/classroom/views/PageView.tsx`
- `src/features/e-learning/faculty/components/ConfirmSubmitButton.tsx`
- `src/features/e-learning/faculty/dashboard/views/PageView.tsx`
- `src/features/e-learning/faculty/level-adviser/actions.ts`
- `src/features/e-learning/faculty/level-adviser/approvals/views/PageView.tsx`
- `src/features/e-learning/faculty/level-adviser/registrations/views/PageView.tsx`
- `src/features/e-learning/faculty/level-adviser/views/Loading.tsx`
- `src/features/e-learning/faculty/my-subjects/[offeringId]/AiIngestBadge.tsx`
- `src/features/e-learning/faculty/my-subjects/[offeringId]/DeleteMaterialButton.tsx`
- `src/features/e-learning/faculty/my-subjects/[offeringId]/UploadMaterial.tsx`
- `src/features/e-learning/faculty/my-subjects/[offeringId]/actions.ts`
- `src/features/e-learning/faculty/my-subjects/[offeringId]/views/Loading.tsx`
- `src/features/e-learning/faculty/my-subjects/[offeringId]/views/PageView.tsx`
- `src/features/e-learning/faculty/my-subjects/views/Loading.tsx`
- `src/features/e-learning/faculty/my-subjects/views/PageView.tsx`
- `src/features/e-learning/faculty/results/[courseId]/actions.ts`
- `src/features/e-learning/faculty/results/[courseId]/views/Loading.tsx`
- `src/features/e-learning/faculty/results/[courseId]/views/PageView.tsx`
- `src/features/e-learning/faculty/results/views/Loading.tsx`
- `src/features/e-learning/faculty/results/views/PageView.tsx`
- `src/features/e-learning/hod/approvals/actions.ts`
- `src/features/e-learning/hod/approvals/course-registration/views/PageView.tsx`
- `src/features/e-learning/hod/approvals/result-upload/views/PageView.tsx`
- `src/features/e-learning/hod/assignments/actions.ts`
- `src/features/e-learning/hod/assignments/history/views/PageView.tsx`
- `src/features/e-learning/hod/assignments/lecturers/views/PageView.tsx`
- `src/features/e-learning/hod/assignments/level-advisers/UnassignAdviser.tsx`
- `src/features/e-learning/hod/assignments/level-advisers/actions.ts`
- `src/features/e-learning/hod/assignments/level-advisers/views/PageView.tsx`
- `src/features/e-learning/hod/curriculum/[id]/views/PageView.tsx`
- `src/features/e-learning/hod/curriculum/actions.ts`
- `src/features/e-learning/hod/curriculum/views/Loading.tsx`
- `src/features/e-learning/hod/curriculum/views/PageView.tsx`
- `src/features/e-learning/hod/dashboard/views/PageView.tsx`
- `src/features/e-learning/hod/results/by-course/views/PageView.tsx`
- `src/features/e-learning/hod/results/by-level/views/PageView.tsx`
- `src/features/e-learning/hod/results/by-student/views/PageView.tsx`
- `src/features/e-learning/hod/results/views/Loading.tsx`
- `src/features/e-learning/hod/views/Loading.tsx`
- `src/features/e-learning/shared/components/ComingSoon.tsx`
- `src/features/e-learning/shared/components/CourseMeta.tsx`
- `src/features/e-learning/shared/components/DocumentLink.tsx`
- `src/features/e-learning/shared/components/Header.tsx`
- `src/features/e-learning/shared/components/Shell.tsx`
- `src/features/e-learning/shared/components/Sidebar.tsx`
- `src/features/e-learning/shared/components/Skeletons.tsx`
- `src/features/e-learning/shared/components/SubmitButton.tsx`
- `src/features/e-learning/shared/components/classroom/ClassroomStuwart.tsx`
- `src/features/e-learning/shared/components/classroom/LessonEditor.tsx`
- `src/features/e-learning/shared/components/classroom/LiveStage.tsx`
- `src/features/e-learning/shared/components/classroom/StartClassButton.tsx`
- `src/features/e-learning/shared/components/classroom/StudentRoom.tsx`
- `src/features/e-learning/shared/components/classroom/TeacherRoom.tsx`
- `src/features/e-learning/shared/components/classroom/actions.ts`
- `src/features/e-learning/shared/components/classroom/callAction.ts`
- `src/features/e-learning/shared/components/classroom/livekit-logging.ts`
- `src/features/e-learning/shared/components/classroom/useClassroomState.ts`
- `src/features/e-learning/shared/components/icons/ClassroomKidsIcon.tsx`
- `src/features/e-learning/shared/components/nav-config.ts`
- `src/features/e-learning/shared/components/student-portal.module.css`
- `src/features/e-learning/shared/layouts/views/ErrorBoundary.tsx`
- `src/features/e-learning/shared/layouts/views/Layout.tsx`
- `src/features/e-learning/shared/layouts/views/Loading.tsx`
- `src/features/e-learning/shared/layouts/views/NotFound.tsx`
- `src/features/e-learning/shared/stuwart/components/AttachmentPreview.tsx`
- `src/features/e-learning/shared/stuwart/components/LearningMarkdown.tsx`
- `src/features/e-learning/shared/stuwart/components/LearningSources.tsx`
- `src/features/e-learning/shared/stuwart/components/LectureBoard.tsx`
- `src/features/e-learning/shared/stuwart/components/learning-markdown.ts`
- `src/features/e-learning/shared/stuwart/components/lecture-content.ts`
- `src/features/e-learning/student/academic-records/academic-history/views/PageView.tsx`
- `src/features/e-learning/student/academic-records/gpa-cgpa/views/PageView.tsx`
- `src/features/e-learning/student/academic-records/results/views/PageView.tsx`
- `src/features/e-learning/student/academic-records/views/Loading.tsx`
- `src/features/e-learning/student/classroom/[sessionId]/views/PageView.tsx`
- `src/features/e-learning/student/classroom/views/PageView.tsx`
- `src/features/e-learning/student/components/RegistrationPeriod.tsx`
- `src/features/e-learning/student/components/RegistrationWorkspace.tsx`
- `src/features/e-learning/student/course-control/actions.ts`
- `src/features/e-learning/student/course-control/add-drop/views/PageView.tsx`
- `src/features/e-learning/student/course-control/registration-status/views/PageView.tsx`
- `src/features/e-learning/student/course-control/registration/views/PageView.tsx`
- `src/features/e-learning/student/course-control/views/Loading.tsx`
- `src/features/e-learning/student/dashboard/views/Loading.tsx`
- `src/features/e-learning/student/dashboard/views/PageView.tsx`
- `src/features/e-learning/student/my-learning/WeekSlider.tsx`
- `src/features/e-learning/student/my-learning/[courseId]/views/Loading.tsx`
- `src/features/e-learning/student/my-learning/[courseId]/views/PageView.tsx`
- `src/features/e-learning/student/my-learning/views/Loading.tsx`
- `src/features/e-learning/student/my-learning/views/PageView.tsx`
- `src/features/e-learning/student/revisions/RevisionsWorkspace.tsx`
- `src/features/e-learning/student/revisions/views/PageView.tsx`
- `src/features/e-learning/student/study-zone/[courseId]/views/Loading.tsx`
- `src/features/e-learning/student/study-zone/[courseId]/views/PageView.tsx`
- `src/features/e-learning/student/study-zone/components/BackToStudyZone.tsx`
- `src/features/e-learning/student/study-zone/components/DocumentViewer.tsx`
- `src/features/e-learning/student/study-zone/components/LearningJourney.tsx`
- `src/features/e-learning/student/study-zone/components/PanelResizer.tsx`
- `src/features/e-learning/student/study-zone/components/RevisionPracticePanel.tsx`
- `src/features/e-learning/student/study-zone/components/StudyWorkspace.tsx`
- `src/features/e-learning/student/study-zone/components/StuwartPanel.tsx`
- `src/features/e-learning/student/study-zone/components/WeekTabs.tsx`
- `src/features/e-learning/student/study-zone/components/capture-region.ts`
- `src/features/e-learning/student/study-zone/components/office/document-access.ts`
- `src/features/e-learning/student/study-zone/components/office/docx.ts`
- `src/features/e-learning/student/study-zone/components/office/ooxml.ts`
- `src/features/e-learning/student/study-zone/components/office/pptx.ts`
- `src/features/e-learning/student/study-zone/components/office/useOfficeDocument.ts`
- `src/features/e-learning/student/study-zone/components/office/zip.ts`
- `src/features/e-learning/student/study-zone/components/stewart-avatar.svg`
- `src/features/e-learning/student/study-zone/components/stewart.ts`
- `src/features/e-learning/student/study-zone/components/study-selection.ts`
- `src/features/e-learning/student/study-zone/components/study-workspace.module.css`
- `src/features/e-learning/student/study-zone/components/viewers/PdfViewer.tsx`
- `src/features/e-learning/student/study-zone/components/viewers/PowerPointViewer.tsx`
- `src/features/e-learning/student/study-zone/components/viewers/ViewerStates.tsx`
- `src/features/e-learning/student/study-zone/components/viewers/WordViewer.tsx`
- `src/features/e-learning/student/study-zone/components/viewers/useArrowPaging.ts`
- `src/features/e-learning/student/study-zone/components/viewers/usePinchZoom.ts`
- `src/features/e-learning/student/study-zone/views/Loading.tsx`
- `src/features/e-learning/student/study-zone/views/PageView.tsx`

## Backend files

- `src/services/e-learning/academic-structure/academic-calendar.service.ts`
- `src/services/e-learning/academic-structure/ccmas-reference.service.ts`
- `src/services/e-learning/academic-structure/faculty-timetable.service.ts`
- `src/services/e-learning/academic-structure/timeframes.service.ts`
- `src/services/e-learning/academic-structure/timetable.service.ts`
- `src/services/e-learning/ai-ingest/client.ts`
- `src/services/e-learning/ai-ingest/ingest-material.ts`
- `src/services/e-learning/ai-ingest/policy.ts`
- `src/services/e-learning/ai-ingest/worker.ts`
- `src/services/e-learning/classroom/access.ts`
- `src/services/e-learning/classroom/lesson.ts`
- `src/services/e-learning/classroom/polls.ts`
- `src/services/e-learning/classroom/questions.ts`
- `src/services/e-learning/classroom/sessions.ts`
- `src/services/e-learning/classroom/state.ts`
- `src/services/e-learning/classroom/stuwart.ts`
- `src/services/e-learning/classroom/token.ts`
- `src/services/e-learning/course-registration/hod-approvals.service.ts`
- `src/services/e-learning/course-registration/level-adviser.service.ts`
- `src/services/e-learning/course-registration/student-registration.service.ts`
- `src/services/e-learning/courses/assigned-courses.service.ts`
- `src/services/e-learning/courses/course-structure.service.ts`
- `src/services/e-learning/courses/curriculum-review.service.ts`
- `src/services/e-learning/courses/curriculum/context.ts`
- `src/services/e-learning/courses/curriculum/get-structure-view.ts`
- `src/services/e-learning/courses/curriculum/list-elective-candidates.ts`
- `src/services/e-learning/courses/curriculum/list-structures-for-review.ts`
- `src/services/e-learning/courses/curriculum/publish-structures.ts`
- `src/services/e-learning/courses/curriculum/save-course-selection.ts`
- `src/services/e-learning/courses/faculty-subjects.service.ts`
- `src/services/e-learning/courses/hod-offerings.service.ts`
- `src/services/e-learning/courses/offerings.service.ts`
- `src/services/e-learning/courses/registered-courses.service.ts`
- `src/services/e-learning/faculty-management/assignments.service.ts`
- `src/services/e-learning/grading/department-results.service.ts`
- `src/services/e-learning/grading/faculty-results.service.ts`
- `src/services/e-learning/grading/hod-approvals.service.ts`
- `src/services/e-learning/grading/student-results.service.ts`
- `src/services/e-learning/learning-ai/capabilities.ts`
- `src/services/e-learning/learning-ai/client.ts`
- `src/services/e-learning/learning-ai/executor.ts`
- `src/services/e-learning/learning-ai/flags.ts`
- `src/services/e-learning/learning-ai/lessons.ts`
- `src/services/e-learning/learning-ai/metering.ts`
- `src/services/e-learning/learning-ai/plans.ts`
- `src/services/e-learning/learning-ai/policy.ts`
- `src/services/e-learning/learning-ai/review-evidence.ts`
- `src/services/e-learning/learning-ai/revision.ts`
- `src/services/e-learning/learning-ai/snapshot.ts`
- `src/services/e-learning/learning-ai/worker.ts`
- `src/services/e-learning/learning-materials/delete-material.ts`
- `src/services/e-learning/learning-materials/list-materials.ts`
- `src/services/e-learning/learning-materials/study-zone.service.ts`
- `src/services/e-learning/learning-materials/upload-material.ts`
- `src/services/e-learning/level-advisory/appointments.service.ts`
- `src/services/e-learning/revision-questions/analysis-contract.ts`
- `src/services/e-learning/revision-questions/contract.ts`
- `src/services/e-learning/revision-questions/eligibility.ts`
- `src/services/e-learning/revision-questions/errors.ts`
- `src/services/e-learning/revision-questions/handler.ts`
- `src/services/e-learning/revision-questions/idempotency.ts`
- `src/services/e-learning/revision-questions/learning-context.ts`
- `src/services/e-learning/revision-questions/monitor.ts`
- `src/services/e-learning/revision-questions/policy.ts`
- `src/services/e-learning/revision-questions/processing.ts`
- `src/services/e-learning/revision-questions/providers.ts`
- `src/services/e-learning/revision-questions/readiness.ts`
- `src/services/e-learning/revision-questions/scheduler.ts`
- `src/services/e-learning/revision-questions/security.ts`
- `src/services/e-learning/revision-questions/students.ts`
- `src/services/e-learning/revision-questions/worker.ts`
- `src/services/e-learning/revision-questions/workspace.ts`
- `src/services/e-learning/shared/academic-calendar.ts`
- `src/services/e-learning/shared/auth.ts`
- `src/services/e-learning/shared/course-materials/offering-access.ts`
- `src/services/e-learning/shared/course-materials/resolve-download.ts`
- `src/services/e-learning/shared/curriculum/level-advisor-checklist.ts`
- `src/services/e-learning/shared/curriculum/load-curriculum.ts`
- `src/services/e-learning/shared/grading.ts`
- `src/services/e-learning/shared/identity.ts`
- `src/services/e-learning/shared/level-advisor-state.ts`
- `src/services/e-learning/shared/offering-detail.ts`
- `src/services/e-learning/shared/timeframes.ts`
- `src/services/e-learning/student-management/course-students.service.ts`
- `src/services/e-learning/student-management/signup-academics.service.ts`
- `src/services/e-learning/stuwart/attachment-context.ts`
- `src/services/e-learning/stuwart/attachment-store.ts`
- `src/services/e-learning/stuwart/chat.ts`
- `src/services/e-learning/stuwart/conversation-title.ts`
- `src/services/e-learning/stuwart/conversations.ts`
- `src/services/e-learning/stuwart/explain.ts`
- `src/services/e-learning/stuwart/extract-text.ts`
- `src/services/e-learning/stuwart/rate-limit.ts`
- `src/services/e-learning/stuwart/timing.ts`
- `src/services/e-learning/stuwart/validate-attachment.ts`
- `src/services/e-learning/tenancy/database.ts`
- `src/services/e-learning/tenancy/query-scope.ts`

## Maintenance tooling

`npm run elearning:ownership` (`scripts/backfills/academic-ownership.ts`) fills in each record's school: preview by default, `--apply` to write, `--undo` to reverse. See [Deployment](../../deployment.md#filling-in-each-records-school). Production source does not import it.
