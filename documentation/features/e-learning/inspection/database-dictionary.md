> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../../README.md) and dated audit evidence for current paths and verification.

# E Learning database dictionary

[Start here](README.md). Generated from `prisma/elearning/schema.prisma`; every model field, enum value, index, unique key, map and declared relationship is preserved below. A Prisma model is a table unless mapped; relation arrays are virtual inverse links, not stored array columns. `userId` strings without `@relation` are application references to Core identity, not foreign keys. JSON fields store flexible payloads rather than normalized columns. SQL patches can add constraints not expressible here; see the architecture guide.

71 models and 18 enums.

## Relationship map

```mermaid
erDiagram
  AcademicSession ||--o{ Semester : "academicSession"
  College ||--o{ Department : "college"
  Department ||--o{ Programme : "department"
  CCMASProgramme |o--o{ Programme : "ccmasProgramme"
  Department ||--o{ StudentProfile : "department"
  Programme |o--o{ StudentProfile : "programme"
  AcademicSession ||--o{ StudentProfile : "admissionSession"
  Department ||--o{ FacultyProfile : "department"
  LevelAdvisorAssignment |o--o{ FacultyProfile : "levelAdvisor"
  Department ||--o{ HodProfile : "department"
  Department |o--o{ Course : "department"
  Course ||--o{ CourseAssignment : "course"
  AcademicSession ||--o{ CourseAssignment : "academicSession"
  Semester ||--o{ CourseAssignment : "semester"
  Course ||--o{ LearningResource : "course"
  AcademicSession ||--o{ LearningResource : "academicSession"
  Semester ||--o{ LearningResource : "semester"
  Course ||--o{ Syllabus : "course"
  AcademicSession ||--o{ Syllabus : "academicSession"
  Semester ||--o{ Syllabus : "semester"
  AcademicSession ||--o{ CourseRegistration : "academicSession"
  Semester ||--o{ CourseRegistration : "semester"
  CourseRegistration ||--o{ CourseRegistrationItem : "courseRegistration"
  Course ||--o{ CourseRegistrationItem : "course"
  Course ||--o{ Result : "course"
  AcademicSession ||--o{ Result : "academicSession"
  Semester ||--o{ Result : "semester"
  AcademicSession ||--o{ AcademicTimeFrame : "academicSession"
  Semester ||--o{ AcademicTimeFrame : "semester"
  Course ||--o{ TimetableEntry : "course"
  AcademicSession ||--o{ TimetableEntry : "academicSession"
  Semester ||--o{ TimetableEntry : "semester"
  Programme ||--o{ Curriculum : "programme"
  AcademicSession ||--o{ Curriculum : "academicSession"
  Semester ||--o{ Curriculum : "semester"
  Curriculum ||--o{ CurriculumCourse : "curriculum"
  Course ||--o{ CurriculumCourse : "course"
  CCMASProgrammeCourse |o--o{ CurriculumCourse : "ccmasProgrammeCourse"
  Programme ||--o{ AcademicRule : "programme"
  Semester ||--o{ AcademicRule : "semester"
  FacultyProfile ||--o{ LevelAdvisorAssignment : "faculty"
  Programme ||--o{ LevelAdvisorAssignment : "programme"
  AcademicSession ||--o{ LevelAdvisorAssignment : "academicSession"
  Semester |o--o{ LevelAdvisorAssignment : "semester"
  LevelAdvisorAssignment ||--o{ LevelAdvisorAssignmentChange : "assignment"
  CurriculumCourse ||--o{ CourseOffering : "curriculumCourse"
  CourseOffering ||--o{ CourseOfferingLecturer : "courseOffering"
  CourseOffering ||--o{ CourseOfferingDay : "courseOffering"
  CourseOffering ||--o{ StudentCourseRegistration : "courseOffering"
  CCMASDocument ||--o{ CCMASImportBatch : "document"
  CCMASDocument ||--o{ CCMASDiscipline : "document"
  CCMASDiscipline ||--o{ CCMASProgramme : "discipline"
  CCMASDocument ||--o{ CCMASCourse : "document"
  CCMASProgramme ||--o{ CCMASProgrammeCourse : "programme"
  CCMASCourse ||--o{ CCMASProgrammeCourse : "course"
  CourseOffering ||--o{ CourseMaterial : "courseOffering"
  FacultyProfile ||--o{ CourseMaterial : "uploadedBy"
  CourseOffering ||--o{ ClassroomSession : "courseOffering"
  ClassroomSession ||--o{ ClassroomQuestion : "session"
  ClassroomQuestion ||--o{ ClassroomQuestionVote : "question"
  ClassroomSession ||--o{ ClassroomPoll : "session"
  ClassroomPoll ||--o{ ClassroomPollResponse : "poll"
  CourseMaterial |o--o{ AiIngestTask : "material"
  ChatConversation ||--o{ ChatMessage : "conversation"
  CourseMaterial ||--o{ RevisionConcept : "material"
  CourseMaterial ||--o{ RevisionConceptAnalysisJob : "material"
  RevisionConcept ||--o{ RevisionPracticeAttempt : "concept"
  RevisionConcept ||--o{ RevisionTeachingEvent : "concept"
  RevisionPracticeAttempt ||--o{ RevisionTeachingEvent : "practiceAttempt"
  RevisionTeachingEvent ||--o{ RevisionGenerationJob : "teachingEvent"
  RevisionConcept ||--o{ RevisionQuestion : "concept"
  RevisionQuestion |o--o{ RevisionQuestion : "variantOf"
  RevisionQuestion ||--o{ RevisionQuestionEmbedding : "question"
  RevisionQuestion ||--o{ RevisionStudentCard : "question"
  RevisionStudentCard ||--o{ RevisionReviewLog : "card"
  RevisionTeachingEvent ||--o{ RevisionQuestionProvenance : "teachingEvent"
  RevisionQuestion ||--o{ RevisionQuestionProvenance : "question"
  RevisionQuestion ||--o{ RevisionQuestionGovernance : "question"
  RevisionSession ||--o{ RevisionSessionItem : "session"
  RevisionQuestion ||--o{ RevisionSessionItem : "question"
  RevisionTeachingEvent ||--o{ RevisionSessionItem : "coverageEvent"
  RevisionStudentCard ||--o{ RevisionSessionItem : "card"
  RevisionReviewLog |o--o{ RevisionSessionItem : "review"
  LearningMaterialVersion ||--o{ LearningPlan : "version"
  LearningPlan ||--o{ LearningPlanConcept : "plan"
  LearningPlan ||--o{ LearningLessonRun : "plan"
  LearningLessonRun ||--o{ LearningLessonAction : "run"
```

The overview shows each owning foreign key as a parent to child edge. Consult `@unique` and `@@unique` below for one to one restrictions; the overview intentionally does not infer those cardinalities. Nullable keys allow a missing parent.

## AcademicSession

Schema line 61.

```prisma
model AcademicSession {
  id                String           @id @default(cuid())
  // e.g. "2026/2027"
  name              String           @unique
  // Optional: the session name (e.g. "2026/2027") is the academic year; dates aren't required.
  startDate         DateTime?
  endDate           DateTime?
  // At most one session should be current at a time; enforced at the
  // application layer (a DB constraint for "only one row where
  // isCurrent=true" isn't expressible as a simple column constraint in
  // Postgres without a partial unique index, which can be added later if
  // needed).
  isCurrent         Boolean          @default(false)
  isActive          Boolean          @default(true)
  createdAt         DateTime         @default(now())
  updatedAt         DateTime         @updatedAt
  semesters         Semester[]
  // Students admitted in this session — see StudentProfile.admissionSession.
  studentAdmissions StudentProfile[] @relation("StudentAdmissionSession")

  courseAssignments   CourseAssignment[]
  learningResources   LearningResource[]
  syllabuses          Syllabus[]
  courseRegistrations CourseRegistration[]
  results             Result[]
  timeFrames          AcademicTimeFrame[]
  timetableEntries    TimetableEntry[]

  curricula                Curriculum[]
  levelAdvisorAssignments  LevelAdvisorAssignment[]

  @@index([isCurrent])
}
```

Direct delegate references in catalog: [src/services/e-learning/academic-structure/academic-calendar.service.ts](../../../../src/services/e-learning/academic-structure/academic-calendar.service.ts), [src/services/e-learning/courses/hod-offerings.service.ts](../../../../src/services/e-learning/courses/hod-offerings.service.ts), [src/services/e-learning/level-advisory/appointments.service.ts](../../../../src/services/e-learning/level-advisory/appointments.service.ts), [src/services/e-learning/shared/academic-calendar.ts](../../../../src/services/e-learning/shared/academic-calendar.ts), [src/services/e-learning/shared/level-advisor-state.ts](../../../../src/services/e-learning/shared/level-advisor-state.ts), [src/services/e-learning/student-management/signup-academics.service.ts](../../../../src/services/e-learning/student-management/signup-academics.service.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## Semester

Schema line 95.

```prisma
model Semester {
  id                String          @id @default(cuid())
  academicSession   AcademicSession @relation(fields: [academicSessionId], references: [id], onDelete: Cascade)
  academicSessionId String
  // Configurable per session (e.g. "Alpha"/"Omega") — never hard-coded. `sequence` orders semesters within the session.
  name              String
  sequence          Int
  startDate         DateTime
  endDate           DateTime
  isCurrent         Boolean         @default(false)
  isActive          Boolean         @default(true)
  createdAt         DateTime        @default(now())
  updatedAt         DateTime        @updatedAt

  courseAssignments   CourseAssignment[]
  learningResources   LearningResource[]
  syllabuses          Syllabus[]
  courseRegistrations CourseRegistration[]
  results             Result[]
  timeFrames          AcademicTimeFrame[]
  timetableEntries    TimetableEntry[]

  curricula               Curriculum[]
  levelAdvisorAssignments LevelAdvisorAssignment[]
  academicRules           AcademicRule[]

  @@unique([academicSessionId, sequence])
  @@unique([academicSessionId, name])
  @@index([isCurrent])
}
```

Direct delegate references in catalog: [src/services/e-learning/academic-structure/academic-calendar.service.ts](../../../../src/services/e-learning/academic-structure/academic-calendar.service.ts), [src/services/e-learning/courses/curriculum/context.ts](../../../../src/services/e-learning/courses/curriculum/context.ts), [src/services/e-learning/academic-structure/timeframes.service.ts](../../../../src/services/e-learning/academic-structure/timeframes.service.ts), [src/services/e-learning/shared/academic-calendar.ts](../../../../src/services/e-learning/shared/academic-calendar.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## College

Schema line 138.

```prisma
model College {
  id          String       @id @default(cuid())
  name        String       @unique
  code        String       @unique
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt
  departments Department[]

  // Table kept as "AcademicFaculty" — renamed at the Prisma level only, so no data moves.
  @@map("AcademicFaculty")
}
```

Direct delegate references in catalog: [src/services/e-learning/academic-structure/ccmas-reference.service.ts](../../../../src/services/e-learning/academic-structure/ccmas-reference.service.ts), [src/services/e-learning/courses/course-structure.service.ts](../../../../src/services/e-learning/courses/course-structure.service.ts), [src/services/e-learning/student-management/signup-academics.service.ts](../../../../src/services/e-learning/student-management/signup-academics.service.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## Department

Schema line 150.

```prisma
model Department {
  id                String          @id @default(cuid())
  college           College         @relation(fields: [collegeId], references: [id], onDelete: Restrict)
  collegeId         String          @map("academicFacultyId")
  name              String
  code              String          @unique
  createdAt         DateTime        @default(now())
  updatedAt         DateTime        @updatedAt

  programmes      Programme[]
  studentProfiles StudentProfile[]
  facultyProfiles FacultyProfile[]
  hodProfiles     HodProfile[]
  courses         Course[]

  @@index([collegeId])

  @@unique([collegeId, name])
}
```

Direct delegate references in catalog: [src/services/e-learning/courses/course-structure.service.ts](../../../../src/services/e-learning/courses/course-structure.service.ts), [src/services/e-learning/level-advisory/appointments.service.ts](../../../../src/services/e-learning/level-advisory/appointments.service.ts), [src/services/e-learning/student-management/signup-academics.service.ts](../../../../src/services/e-learning/student-management/signup-academics.service.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## Programme

Schema line 170.

```prisma
model Programme {
  id           String     @id @default(cuid())
  department   Department @relation(fields: [departmentId], references: [id], onDelete: Restrict)
  departmentId String
  name         String
  code         String     @unique
  createdAt    DateTime   @default(now())
  updatedAt    DateTime   @updatedAt

  // Reference link chosen explicitly by DAPU — never inferred from names (spec §65).
  // Read-only pointer: CCMAS data cannot change this programme or its curricula.
  ccmasProgramme   CCMASProgramme? @relation(fields: [ccmasProgrammeId], references: [id], onDelete: SetNull)
  ccmasProgrammeId String?

  studentProfiles StudentProfile[]
  curricula                Curriculum[]
  levelAdvisorAssignments  LevelAdvisorAssignment[]
  academicRules            AcademicRule[]

  @@unique([departmentId, name])
  @@index([departmentId])
  @@map("Program")
}
```

Direct delegate references in catalog: [src/services/e-learning/academic-structure/ccmas-reference.service.ts](../../../../src/services/e-learning/academic-structure/ccmas-reference.service.ts), [src/services/e-learning/courses/curriculum/context.ts](../../../../src/services/e-learning/courses/curriculum/context.ts), [src/services/e-learning/courses/faculty-subjects.service.ts](../../../../src/services/e-learning/courses/faculty-subjects.service.ts), [src/services/e-learning/courses/hod-offerings.service.ts](../../../../src/services/e-learning/courses/hod-offerings.service.ts), [src/services/e-learning/courses/curriculum-review.service.ts](../../../../src/services/e-learning/courses/curriculum-review.service.ts), [src/services/e-learning/level-advisory/appointments.service.ts](../../../../src/services/e-learning/level-advisory/appointments.service.ts), [src/services/e-learning/course-registration/level-adviser.service.ts](../../../../src/services/e-learning/course-registration/level-adviser.service.ts), [src/services/e-learning/student-management/signup-academics.service.ts](../../../../src/services/e-learning/student-management/signup-academics.service.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## StudentProfile

Schema line 204.

```prisma
model StudentProfile {
  id                 String          @id @default(cuid())
  // Core database User.id — application-level reference only, see header.
  userId             String          @unique
  department         Department      @relation(fields: [departmentId], references: [id], onDelete: Restrict)
  departmentId       String
  programme          Programme?      @relation(fields: [programmeId], references: [id], onDelete: SetNull)
  programmeId        String?         @map("programId")
  level              Int
  matricNumber       String?         @unique
  // The session this student was admitted in — not necessarily their
  // *current* session (see AcademicSession.isCurrent for that).
  admissionSession   AcademicSession @relation("StudentAdmissionSession", fields: [admissionSessionId], references: [id], onDelete: Restrict)
  admissionSessionId String
  createdAt          DateTime        @default(now())
  updatedAt          DateTime        @updatedAt

  @@index([departmentId])
  @@index([programmeId])
}
```

Direct delegate references in catalog: [src/services/auth/student-signup/start-student-signup.ts](../../../../src/services/auth/student-signup/start-student-signup.ts), [src/services/auth/student-signup/verify-student-signup.ts](../../../../src/services/auth/student-signup/verify-student-signup.ts), [src/services/e-learning/courses/curriculum/save-course-selection.ts](../../../../src/services/e-learning/courses/curriculum/save-course-selection.ts), [src/services/e-learning/student-management/course-students.service.ts](../../../../src/services/e-learning/student-management/course-students.service.ts), [src/services/e-learning/level-advisory/appointments.service.ts](../../../../src/services/e-learning/level-advisory/appointments.service.ts), [src/services/e-learning/course-registration/hod-approvals.service.ts](../../../../src/services/e-learning/course-registration/hod-approvals.service.ts), [src/services/e-learning/grading/department-results.service.ts](../../../../src/services/e-learning/grading/department-results.service.ts), [src/services/e-learning/course-registration/level-adviser.service.ts](../../../../src/services/e-learning/course-registration/level-adviser.service.ts), [src/services/e-learning/shared/auth.ts](../../../../src/services/e-learning/shared/auth.ts), [src/services/e-learning/shared/course-materials/resolve-download.ts](../../../../src/services/e-learning/shared/course-materials/resolve-download.ts), [src/services/e-learning/student-management/signup-academics.service.ts](../../../../src/services/e-learning/student-management/signup-academics.service.ts), [src/features/e-learning/student/dashboard/views/PageView.tsx](../../../../src/features/e-learning/student/dashboard/views/PageView.tsx). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## FacultyProfile

Schema line 238.

```prisma
model FacultyProfile {
  id             String     @id @default(cuid())
  userId         String     @unique
  department     Department @relation(fields: [departmentId], references: [id], onDelete: Restrict)
  departmentId   String
  staffId        String?    @unique
  // Level Advisor state is DERIVED from LevelAdvisorAssignment and kept in step by
  // src/services/e-learning/level-advisory/appointments.service.ts (never edited directly):
  //   isLevelAdviser  = this faculty member has a Level Advisor assignment in the CURRENT session
  //   levelAdvisorId  = that assignment (unique: an assignment belongs to at most one faculty member)
  //   levelAdviserOf  = its level (kept for the older adviser screens)
  // A DB CHECK enforces isLevelAdviser <=> levelAdvisorId IS NOT NULL. Lecturer/HOD
  // responsibilities live in their own tables, so they can coexist with this.
  isLevelAdviser Boolean    @default(false)
  levelAdviserOf Int?
  levelAdvisorId String?    @unique
  // Restrict, not SetNull: nulling the pointer while isLevelAdviser stays true would break the CHECK, and an
  // assignment that someone currently holds shouldn't be deletable anyway (assignments are history).
  levelAdvisor   LevelAdvisorAssignment? @relation("CurrentAdvisorAssignment", fields: [levelAdvisorId], references: [id], onDelete: Restrict)
  // Every assignment this person has ever held (all sessions) — the history.
  advisorAssignments LevelAdvisorAssignment[] @relation("AdvisorAssignments")
  // Materials this faculty member uploaded (see CourseMaterial).
  courseMaterials    CourseMaterial[]
  createdAt      DateTime   @default(now())
  updatedAt      DateTime   @updatedAt

  @@index([departmentId])
  @@index([isLevelAdviser])
}
```

Direct delegate references in catalog: [src/services/auth/staff-signup/create-staff-profile.ts](../../../../src/services/auth/staff-signup/create-staff-profile.ts), [src/services/e-learning/courses/offerings.service.ts](../../../../src/services/e-learning/courses/offerings.service.ts), [src/services/e-learning/faculty-management/assignments.service.ts](../../../../src/services/e-learning/faculty-management/assignments.service.ts), [src/services/e-learning/courses/hod-offerings.service.ts](../../../../src/services/e-learning/courses/hod-offerings.service.ts), [src/services/e-learning/level-advisory/appointments.service.ts](../../../../src/services/e-learning/level-advisory/appointments.service.ts), [src/services/e-learning/shared/auth.ts](../../../../src/services/e-learning/shared/auth.ts), [src/services/e-learning/shared/level-advisor-state.ts](../../../../src/services/e-learning/shared/level-advisor-state.ts), [src/features/e-learning/faculty/dashboard/views/PageView.tsx](../../../../src/features/e-learning/faculty/dashboard/views/PageView.tsx), [src/features/e-learning/hod/curriculum/[id]/views/PageView.tsx](../../../src/app/e-learning/hod/curriculum/[id]/page.tsx), [src/features/e-learning/shared/layouts/views/Layout.tsx](../../../../src/features/e-learning/shared/layouts/views/Layout.tsx). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## HodProfile

Schema line 273.

```prisma
model HodProfile {
  id           String     @id @default(cuid())
  userId       String     @unique
  department   Department @relation(fields: [departmentId], references: [id], onDelete: Restrict)
  departmentId String     @unique
  createdAt    DateTime   @default(now())
  updatedAt    DateTime   @updatedAt
}
```

Direct delegate references in catalog: [src/services/auth/staff-signup/create-staff-profile.ts](../../../../src/services/auth/staff-signup/create-staff-profile.ts), [src/services/e-learning/courses/curriculum/publish-structures.ts](../../../../src/services/e-learning/courses/curriculum/publish-structures.ts), [src/services/e-learning/courses/curriculum/save-course-selection.ts](../../../../src/services/e-learning/courses/curriculum/save-course-selection.ts), [src/services/e-learning/course-registration/level-adviser.service.ts](../../../../src/services/e-learning/course-registration/level-adviser.service.ts), [src/services/e-learning/shared/auth.ts](../../../../src/services/e-learning/shared/auth.ts), [src/services/e-learning/shared/course-materials/resolve-download.ts](../../../../src/services/e-learning/shared/course-materials/resolve-download.ts), [src/features/e-learning/hod/dashboard/views/PageView.tsx](../../../../src/features/e-learning/hod/dashboard/views/PageView.tsx). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## DapuProfile

Schema line 284.

```prisma
model DapuProfile {
  id        String   @id @default(cuid())
  userId    String   @unique
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

Direct delegate references in catalog: [src/services/e-learning/shared/auth.ts](../../../../src/services/e-learning/shared/auth.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## Course

Schema line 300.

```prisma
model Course {
  id           String       @id @default(cuid())
  code         String       @unique
  title        String
  description  String?
  creditUnits  Int          @map("creditUnit")
  // Optional: shared courses (GST, MTH, PHY…) belong to no single department.
  department   Department?  @relation(fields: [departmentId], references: [id], onDelete: SetNull)
  departmentId String?
  isActive     Boolean      @default(true)
  // No level/semester here on purpose (spec §21): a Course is reusable
  // identity. Placement is CurriculumCourse's job.
  createdAt    DateTime     @default(now())
  updatedAt    DateTime     @updatedAt

  assignments       CourseAssignment[]
  learningResources LearningResource[]
  syllabuses        Syllabus[]
  registrationItems CourseRegistrationItem[]
  results           Result[]
  timetableEntries  TimetableEntry[]
  curriculumCourses CurriculumCourse[]

  @@index([departmentId])
}
```

Direct delegate references in catalog: [src/services/e-learning/courses/course-structure.service.ts](../../../../src/services/e-learning/courses/course-structure.service.ts), [src/services/e-learning/courses/curriculum/list-elective-candidates.ts](../../../../src/services/e-learning/courses/curriculum/list-elective-candidates.ts), [src/services/e-learning/courses/curriculum/save-course-selection.ts](../../../../src/services/e-learning/courses/curriculum/save-course-selection.ts), [src/services/e-learning/courses/faculty-subjects.service.ts](../../../../src/services/e-learning/courses/faculty-subjects.service.ts), [src/services/e-learning/faculty-management/assignments.service.ts](../../../../src/services/e-learning/faculty-management/assignments.service.ts), [src/services/e-learning/grading/hod-approvals.service.ts](../../../../src/services/e-learning/grading/hod-approvals.service.ts), [src/features/e-learning/faculty/level-adviser/registrations/views/PageView.tsx](../../../../src/features/e-learning/faculty/level-adviser/registrations/views/PageView.tsx), [src/features/e-learning/faculty/results/[courseId]/views/PageView.tsx](../../../src/app/e-learning/faculty/results/[courseId]/page.tsx), [src/features/e-learning/student/course-control/registration-status/views/PageView.tsx](../../../../src/features/e-learning/student/course-control/registration-status/views/PageView.tsx). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## CourseAssignment

Schema line 331.

```prisma
model CourseAssignment {
  id                String          @id @default(cuid())
  course            Course          @relation(fields: [courseId], references: [id], onDelete: Cascade)
  courseId          String
  // Core database User.id of the assigned faculty member.
  facultyUserId     String
  academicSession   AcademicSession @relation(fields: [academicSessionId], references: [id], onDelete: Cascade)
  academicSessionId String
  semester          Semester        @relation(fields: [semesterId], references: [id], onDelete: Cascade)
  semesterId        String
  createdAt         DateTime        @default(now())

  @@unique([courseId, academicSessionId, semesterId])
  @@index([facultyUserId])
}
```

No direct delegate call found in catalog. Check raw SQL, seed/import tooling and legacy models before treating this table as unused.

## ResourceType

Schema line 347.

```prisma
enum ResourceType {
  NOTE
  DOCUMENT
  ASSIGNMENT
  OTHER
}
```

## LearningResource

Schema line 354.

```prisma
model LearningResource {
  id                String          @id @default(cuid())
  course            Course          @relation(fields: [courseId], references: [id], onDelete: Cascade)
  courseId          String
  academicSession   AcademicSession @relation(fields: [academicSessionId], references: [id], onDelete: Cascade)
  academicSessionId String
  semester          Semester        @relation(fields: [semesterId], references: [id], onDelete: Cascade)
  semesterId        String
  type              ResourceType
  title             String
  fileUrl           String?
  // Core database User.id of the faculty member who uploaded it.
  uploadedByUserId  String
  createdAt         DateTime        @default(now())
  updatedAt         DateTime        @updatedAt

  @@index([courseId, academicSessionId, semesterId])
}
```

No direct delegate call found in catalog. Check raw SQL, seed/import tooling and legacy models before treating this table as unused.

## Syllabus

Schema line 377.

```prisma
model Syllabus {
  id                String          @id @default(cuid())
  course            Course          @relation(fields: [courseId], references: [id], onDelete: Cascade)
  courseId          String
  academicSession   AcademicSession @relation(fields: [academicSessionId], references: [id], onDelete: Cascade)
  academicSessionId String
  semester          Semester        @relation(fields: [semesterId], references: [id], onDelete: Cascade)
  semesterId        String
  content           String
  createdAt         DateTime        @default(now())
  updatedAt         DateTime        @updatedAt

  @@unique([courseId, academicSessionId, semesterId])
}
```

No direct delegate call found in catalog. Check raw SQL, seed/import tooling and legacy models before treating this table as unused.

## RegistrationStatus

Schema line 393.

```prisma
enum RegistrationStatus {
  // Retired: selecting courses is frontend-only now; nothing is stored until "Register Courses".
  DRAFT
  // Retired: replaced by PENDING_LEVEL_ADVISOR (existing rows were moved).
  SUBMITTED
  // Registered by the student; waiting on the Level Advisor.
  PENDING_LEVEL_ADVISOR
  // Level Advisor approved; waiting on the HOD.
  PENDING_HOD
  // Retired: there is no DAPU approval step. DAPU only controls the registration period.
  PENDING_DAPU
  // HOD approved: the registration is final and the courses appear under My Courses.
  APPROVED
  REJECTED
}
```

## CourseRegistration

Schema line 413.

```prisma
model CourseRegistration {
  id                String             @id @default(cuid())
  // Core database User.id of the student.
  studentUserId     String
  academicSession   AcademicSession    @relation(fields: [academicSessionId], references: [id], onDelete: Cascade)
  academicSessionId String
  semester          Semester           @relation(fields: [semesterId], references: [id], onDelete: Cascade)
  semesterId        String
  status            RegistrationStatus @default(DRAFT)
  submittedAt       DateTime?
  decidedAt         DateTime?
  decisionNote      String?
  createdAt         DateTime           @default(now())
  updatedAt         DateTime           @updatedAt

  items CourseRegistrationItem[]

  @@unique([studentUserId, academicSessionId, semesterId])
  @@index([status])
}
```

Direct delegate references in catalog: [src/services/e-learning/courses/curriculum/save-course-selection.ts](../../../../src/services/e-learning/courses/curriculum/save-course-selection.ts), [src/services/e-learning/course-registration/hod-approvals.service.ts](../../../../src/services/e-learning/course-registration/hod-approvals.service.ts), [src/services/e-learning/course-registration/level-adviser.service.ts](../../../../src/services/e-learning/course-registration/level-adviser.service.ts), [src/services/e-learning/shared/course-materials/resolve-download.ts](../../../../src/services/e-learning/shared/course-materials/resolve-download.ts), [src/services/e-learning/courses/registered-courses.service.ts](../../../../src/services/e-learning/courses/registered-courses.service.ts), [src/services/e-learning/course-registration/student-registration.service.ts](../../../../src/services/e-learning/course-registration/student-registration.service.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## CourseRegistrationItem

Schema line 434.

```prisma
model CourseRegistrationItem {
  id                   String             @id @default(cuid())
  courseRegistration   CourseRegistration @relation(fields: [courseRegistrationId], references: [id], onDelete: Cascade)
  courseRegistrationId String
  course               Course             @relation(fields: [courseId], references: [id], onDelete: Restrict)
  courseId             String
  createdAt            DateTime           @default(now())

  @@unique([courseRegistrationId, courseId])
}
```

Direct delegate references in catalog: [src/services/e-learning/student-management/course-students.service.ts](../../../../src/services/e-learning/student-management/course-students.service.ts), [src/services/e-learning/course-registration/student-registration.service.ts](../../../../src/services/e-learning/course-registration/student-registration.service.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## ResultStatus

Schema line 448.

```prisma
enum ResultStatus {
  DRAFT
  SUBMITTED
  VALIDATED
  APPROVED
  PUBLISHED
}
```

## Result

Schema line 456.

```prisma
model Result {
  id                String          @id @default(cuid())
  // Core database User.id of the student.
  studentUserId     String
  course            Course          @relation(fields: [courseId], references: [id], onDelete: Restrict)
  courseId          String
  academicSession   AcademicSession @relation(fields: [academicSessionId], references: [id], onDelete: Cascade)
  academicSessionId String
  semester          Semester        @relation(fields: [semesterId], references: [id], onDelete: Cascade)
  semesterId        String
  test1             Float?
  test2             Float?
  exam              Float?
  // Continuous assessment total — usually test1+test2, but stored (not
  // only derived) so a faculty member can override it directly (AGENTS.md
  // §19's "Full CA").
  fullCA            Float?
  totalScore        Float?
  grade             String?
  gradePoint        Float?
  status            ResultStatus    @default(DRAFT)
  // Core database User.id of the faculty member who entered it.
  enteredByUserId   String
  createdAt         DateTime        @default(now())
  updatedAt         DateTime        @updatedAt

  @@unique([studentUserId, courseId, academicSessionId, semesterId])
  @@index([studentUserId])
  @@index([status])
}
```

Direct delegate references in catalog: [src/services/e-learning/grading/faculty-results.service.ts](../../../../src/services/e-learning/grading/faculty-results.service.ts), [src/services/e-learning/grading/hod-approvals.service.ts](../../../../src/services/e-learning/grading/hod-approvals.service.ts), [src/services/e-learning/grading/department-results.service.ts](../../../../src/services/e-learning/grading/department-results.service.ts), [src/services/e-learning/grading/student-results.service.ts](../../../../src/services/e-learning/grading/student-results.service.ts), [src/features/e-learning/student/study-zone/components/LearningJourney.tsx](../../../../src/features/e-learning/student/study-zone/components/LearningJourney.tsx). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## TimeFrameType

Schema line 495.

```prisma
enum TimeFrameType {
  COURSE_REGISTRATION
  RESULT_UPLOAD
  RESULT_REVALIDATION
  CHANGE_OF_COURSE
  MAKEUP_APPLICATION
}
```

## AcademicTimeFrame

Schema line 503.

```prisma
model AcademicTimeFrame {
  id                String          @id @default(cuid())
  type              TimeFrameType
  academicSession   AcademicSession @relation(fields: [academicSessionId], references: [id], onDelete: Cascade)
  academicSessionId String
  semester          Semester        @relation(fields: [semesterId], references: [id], onDelete: Cascade)
  semesterId        String
  startDate         DateTime
  endDate           DateTime
  createdAt         DateTime        @default(now())
  updatedAt         DateTime        @updatedAt

  @@unique([type, academicSessionId, semesterId])
}
```

Direct delegate references in catalog: [src/services/e-learning/academic-structure/timeframes.service.ts](../../../../src/services/e-learning/academic-structure/timeframes.service.ts), [src/services/e-learning/shared/timeframes.ts](../../../../src/services/e-learning/shared/timeframes.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## DayOfWeek

Schema line 531.

```prisma
enum DayOfWeek {
  MONDAY
  TUESDAY
  WEDNESDAY
  THURSDAY
  FRIDAY
  SATURDAY
}
```

## TimetableEntry

Schema line 540.

```prisma
model TimetableEntry {
  id                String          @id @default(cuid())
  course            Course          @relation(fields: [courseId], references: [id], onDelete: Cascade)
  courseId          String
  academicSession   AcademicSession @relation(fields: [academicSessionId], references: [id], onDelete: Cascade)
  academicSessionId String
  semester          Semester        @relation(fields: [semesterId], references: [id], onDelete: Cascade)
  semesterId        String
  dayOfWeek         DayOfWeek
  // Stored as "HH:MM" (24h) rather than DateTime — a timetable slot is a
  // time-of-day, not a specific calendar date/timezone-sensitive instant.
  startTime         String
  endTime           String
  venue             String
  isApproved        Boolean         @default(false)
  createdAt         DateTime        @default(now())
  updatedAt         DateTime        @updatedAt

  @@index([courseId, academicSessionId, semesterId])
  @@index([isApproved])
}
```

Direct delegate references in catalog: [src/services/e-learning/academic-structure/timetable.service.ts](../../../../src/services/e-learning/academic-structure/timetable.service.ts), [src/services/e-learning/academic-structure/faculty-timetable.service.ts](../../../../src/services/e-learning/academic-structure/faculty-timetable.service.ts), [src/services/productivity-layer/academics.ts](../../../../src/services/productivity-layer/academics.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## CurriculumStatus

Schema line 574.

```prisma
enum CurriculumStatus {
  // Retired: there is no draft workflow. Kept only because Postgres can't drop an enum value in place; never assigned.
  DRAFT
  // DAPU pressed "Save Courses": the complete selected structure, ready to review and publish. Not yet with the HOD.
  SAVED
  VALIDATED
  // Submitted by DAPU, awaiting HOD review ("Publish Course Structure"). Not visible to students.
  PENDING_HOD
  // HOD sent it back to DAPU with a note; editing it returns it to DRAFT.
  RETURNED
  // Retired: HOD approval now publishes directly (DAPU -> HOD -> students). Kept only because Postgres can't drop an enum value in place; never assigned.
  APPROVED
  PUBLISHED
  ARCHIVED
}
```

## CurriculumCourseType

Schema line 591.

```prisma
enum CurriculumCourseType {
  CORE
  ELECTIVE
  OPTIONAL
}
```

## CurriculumCourseSource

Schema line 597.

```prisma
enum CurriculumCourseSource {
  CCMAS
  UNIVERSITY
}
```

## Curriculum

Schema line 604.

```prisma
model Curriculum {
  id                String           @id @default(cuid())
  programme         Programme        @relation(fields: [programmeId], references: [id], onDelete: Restrict)
  programmeId       String
  academicSession   AcademicSession  @relation(fields: [academicSessionId], references: [id], onDelete: Restrict)
  academicSessionId String
  semester          Semester         @relation(fields: [semesterId], references: [id], onDelete: Restrict)
  semesterId        String
  name              String
  version           Int              @default(1)
  status            CurriculumStatus @default(SAVED)
  createdByUserId   String
  savedAt           DateTime?
  passedToHodAt     DateTime?
  hodNote           String?
  approvedByUserId  String?
  approvedAt        DateTime?
  publishedAt       DateTime?
  createdAt         DateTime         @default(now())
  updatedAt         DateTime         @updatedAt

  courses CurriculumCourse[]

  @@unique([programmeId, academicSessionId, semesterId, version])
  @@index([status])
  @@index([academicSessionId, semesterId])
}
```

Direct delegate references in catalog: [src/services/e-learning/courses/curriculum/context.ts](../../../../src/services/e-learning/courses/curriculum/context.ts), [src/services/e-learning/courses/curriculum/get-structure-view.ts](../../../../src/services/e-learning/courses/curriculum/get-structure-view.ts), [src/services/e-learning/courses/curriculum/list-structures-for-review.ts](../../../../src/services/e-learning/courses/curriculum/list-structures-for-review.ts), [src/services/e-learning/courses/curriculum/publish-structures.ts](../../../../src/services/e-learning/courses/curriculum/publish-structures.ts), [src/services/e-learning/courses/curriculum/save-course-selection.ts](../../../../src/services/e-learning/courses/curriculum/save-course-selection.ts), [src/services/e-learning/courses/faculty-subjects.service.ts](../../../../src/services/e-learning/courses/faculty-subjects.service.ts), [src/services/e-learning/courses/curriculum-review.service.ts](../../../../src/services/e-learning/courses/curriculum-review.service.ts), [src/services/e-learning/shared/curriculum/load-curriculum.ts](../../../../src/services/e-learning/shared/curriculum/load-curriculum.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## CurriculumCourse

Schema line 632.

```prisma
model CurriculumCourse {
  id           String               @id @default(cuid())
  curriculum   Curriculum           @relation(fields: [curriculumId], references: [id], onDelete: Cascade)
  curriculumId String
  course       Course               @relation(fields: [courseId], references: [id], onDelete: Restrict)
  courseId     String
  level        Int
  creditUnits  Int
  courseType   CurriculumCourseType @default(CORE)
  // Where DAPU got it: picked from the CCMAS reference, or a university course/elective.
  source                  CurriculumCourseSource @default(UNIVERSITY)
  ccmasProgrammeCourse    CCMASProgrammeCourse?  @relation(fields: [ccmasProgrammeCourseId], references: [id], onDelete: SetNull)
  ccmasProgrammeCourseId  String?
  createdByUserId         String?
  createdAt    DateTime             @default(now())
  updatedAt    DateTime             @updatedAt

  offering CourseOffering?

  @@unique([curriculumId, courseId])
  @@index([courseId])
}
```

Direct delegate references in catalog: [src/services/e-learning/courses/curriculum/get-structure-view.ts](../../../../src/services/e-learning/courses/curriculum/get-structure-view.ts), [src/services/e-learning/courses/curriculum/save-course-selection.ts](../../../../src/services/e-learning/courses/curriculum/save-course-selection.ts), [src/services/e-learning/courses/offerings.service.ts](../../../../src/services/e-learning/courses/offerings.service.ts), [src/services/e-learning/courses/hod-offerings.service.ts](../../../../src/services/e-learning/courses/hod-offerings.service.ts), [src/services/e-learning/courses/curriculum-review.service.ts](../../../../src/services/e-learning/courses/curriculum-review.service.ts), [src/services/e-learning/level-advisory/appointments.service.ts](../../../../src/services/e-learning/level-advisory/appointments.service.ts), [src/services/e-learning/course-registration/level-adviser.service.ts](../../../../src/services/e-learning/course-registration/level-adviser.service.ts), [src/services/e-learning/courses/registered-courses.service.ts](../../../../src/services/e-learning/courses/registered-courses.service.ts), [src/services/e-learning/course-registration/student-registration.service.ts](../../../../src/services/e-learning/course-registration/student-registration.service.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## AcademicRule

Schema line 656.

```prisma
model AcademicRule {
  id             String    @id @default(cuid())
  programme      Programme @relation(fields: [programmeId], references: [id], onDelete: Cascade)
  programmeId    String
  level          Int
  semester       Semester  @relation(fields: [semesterId], references: [id], onDelete: Cascade)
  semesterId     String
  minCreditUnits Int
  maxCreditUnits Int
  createdAt      DateTime  @default(now())
  updatedAt      DateTime  @updatedAt

  @@unique([programmeId, level, semesterId])
}
```

Direct delegate references in catalog: [src/services/e-learning/course-registration/level-adviser.service.ts](../../../../src/services/e-learning/course-registration/level-adviser.service.ts), [src/services/e-learning/course-registration/student-registration.service.ts](../../../../src/services/e-learning/course-registration/student-registration.service.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## LevelAdvisorAssignment

Schema line 674.

```prisma
model LevelAdvisorAssignment {
  id                String          @id @default(cuid())
  faculty           FacultyProfile  @relation("AdvisorAssignments", fields: [facultyUserId], references: [userId], onDelete: Restrict)
  facultyUserId     String
  programme         Programme       @relation(fields: [programmeId], references: [id], onDelete: Restrict)
  programmeId       String
  // There is no Level table; a level is its number (100, 200, …).
  level             Int
  academicSession   AcademicSession @relation(fields: [academicSessionId], references: [id], onDelete: Restrict)
  academicSessionId String
  // Retired: an advisor serves a whole session, not one semester. Kept nullable so the
  // value already stored on older rows isn't destroyed; new rows leave it null.
  semester          Semester?       @relation(fields: [semesterId], references: [id], onDelete: Restrict)
  semesterId        String?
  createdByUserId   String
  createdAt         DateTime        @default(now())
  updatedAt         DateTime        @updatedAt

  // The faculty member whose "current" advisor assignment this is (at most one — see FacultyProfile.levelAdvisorId).
  currentFor        FacultyProfile? @relation("CurrentAdvisorAssignment")
  changes           LevelAdvisorAssignmentChange[]

  // One advisor per Programme + Level + Academic Session. Other sessions are separate rows, so history is kept.
  @@unique([programmeId, level, academicSessionId])
  @@index([facultyUserId])
  @@index([academicSessionId])
}
```

Direct delegate references in catalog: [src/services/e-learning/level-advisory/appointments.service.ts](../../../../src/services/e-learning/level-advisory/appointments.service.ts), [src/services/e-learning/course-registration/level-adviser.service.ts](../../../../src/services/e-learning/course-registration/level-adviser.service.ts), [src/services/e-learning/shared/curriculum/level-advisor-checklist.ts](../../../../src/services/e-learning/shared/curriculum/level-advisor-checklist.ts), [src/services/e-learning/shared/level-advisor-state.ts](../../../../src/services/e-learning/shared/level-advisor-state.ts), [src/services/e-learning/course-registration/student-registration.service.ts](../../../../src/services/e-learning/course-registration/student-registration.service.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## LevelAdvisorAssignmentChange

Schema line 703.

```prisma
model LevelAdvisorAssignmentChange {
  id                 String                 @id @default(cuid())
  assignment         LevelAdvisorAssignment @relation(fields: [assignmentId], references: [id], onDelete: Cascade)
  assignmentId       String
  fromFacultyUserId  String?
  toFacultyUserId    String
  changedByUserId    String
  changedAt          DateTime               @default(now())

  @@index([assignmentId])
}
```

Direct delegate references in catalog: [src/services/e-learning/level-advisory/appointments.service.ts](../../../../src/services/e-learning/level-advisory/appointments.service.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## CourseOffering

Schema line 716.

```prisma
model CourseOffering {
  id                  String           @id @default(cuid())
  curriculumCourse    CurriculumCourse @relation(fields: [curriculumCourseId], references: [id], onDelete: Restrict)
  curriculumCourseId  String           @unique
  createdAt           DateTime         @default(now())
  updatedAt           DateTime         @updatedAt

  lecturers     CourseOfferingLecturer[]
  days          CourseOfferingDay[]
  registrations StudentCourseRegistration[]
  // Lecturer-uploaded learning content for THIS offering only (never the reusable Course), so it can't leak between sessions/semesters.
  materials     CourseMaterial[]
  // Live classes held for THIS offering (see ClassroomSession).
  classrooms    ClassroomSession[]
}
```

Direct delegate references in catalog: [src/services/e-learning/courses/curriculum/save-course-selection.ts](../../../../src/services/e-learning/courses/curriculum/save-course-selection.ts), [src/services/e-learning/courses/offerings.service.ts](../../../../src/services/e-learning/courses/offerings.service.ts), [src/services/e-learning/courses/faculty-subjects.service.ts](../../../../src/services/e-learning/courses/faculty-subjects.service.ts), [src/services/e-learning/courses/hod-offerings.service.ts](../../../../src/services/e-learning/courses/hod-offerings.service.ts), [src/services/e-learning/shared/course-materials/offering-access.ts](../../../../src/services/e-learning/shared/course-materials/offering-access.ts), [src/services/e-learning/shared/offering-detail.ts](../../../../src/services/e-learning/shared/offering-detail.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## OfferingLecturerRole

Schema line 732.

```prisma
enum OfferingLecturerRole {
  COORDINATOR
  LECTURER
}
```

## CourseOfferingLecturer

Schema line 740.

```prisma
model CourseOfferingLecturer {
  id               String               @id @default(cuid())
  courseOffering   CourseOffering       @relation(fields: [courseOfferingId], references: [id], onDelete: Cascade)
  courseOfferingId String
  facultyUserId    String
  role             OfferingLecturerRole @default(LECTURER)
  createdAt        DateTime             @default(now())
  updatedAt        DateTime             @updatedAt

  @@unique([courseOfferingId, facultyUserId])
  @@index([facultyUserId])
}
```

Direct delegate references in catalog: [src/services/e-learning/courses/offerings.service.ts](../../../../src/services/e-learning/courses/offerings.service.ts), [src/services/e-learning/courses/assigned-courses.service.ts](../../../../src/services/e-learning/courses/assigned-courses.service.ts), [src/services/e-learning/courses/faculty-subjects.service.ts](../../../../src/services/e-learning/courses/faculty-subjects.service.ts), [src/services/e-learning/faculty-management/assignments.service.ts](../../../../src/services/e-learning/faculty-management/assignments.service.ts), [src/services/e-learning/courses/hod-offerings.service.ts](../../../../src/services/e-learning/courses/hod-offerings.service.ts), [src/services/e-learning/shared/course-materials/offering-access.ts](../../../../src/services/e-learning/shared/course-materials/offering-access.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## CourseOfferingDay

Schema line 754.

```prisma
model CourseOfferingDay {
  id               String         @id @default(cuid())
  courseOffering   CourseOffering @relation(fields: [courseOfferingId], references: [id], onDelete: Cascade)
  courseOfferingId String
  dayOfWeek        DayOfWeek

  @@unique([courseOfferingId, dayOfWeek])
}
```

No direct delegate call found in catalog. Check raw SQL, seed/import tooling and legacy models before treating this table as unused.

## StudentRegistrationStatus

Schema line 763.

```prisma
enum StudentRegistrationStatus {
  PENDING_LEVEL_ADVISOR
  PENDING_HOD
  PENDING_DAPU
  APPROVED
  REJECTED
  RETURNED
  CANCELLED
}
```

## StudentCourseRegistration

Schema line 777.

```prisma
model StudentCourseRegistration {
  id                      String                    @id @default(cuid())
  studentUserId           String
  courseOffering          CourseOffering            @relation(fields: [courseOfferingId], references: [id], onDelete: Restrict)
  courseOfferingId        String
  status                  StudentRegistrationStatus @default(PENDING_LEVEL_ADVISOR)
  submittedAt             DateTime                  @default(now())
  levelAdvisorApprovedAt  DateTime?
  hodApprovedAt           DateTime?
  dapuApprovedAt          DateTime?
  createdAt               DateTime                  @default(now())
  updatedAt               DateTime                  @updatedAt

  @@unique([studentUserId, courseOfferingId])
  @@index([status])
  @@index([courseOfferingId])
}
```

No direct delegate call found in catalog. Check raw SQL, seed/import tooling and legacy models before treating this table as unused.

## CCMASDocument

Schema line 804.

```prisma
model CCMASDocument {
  id            String   @id @default(cuid())
  name          String
  version       String
  title         String?
  source        String
  fileReference String
  sha256        String?
  pageCount     Int?
  importedAt    DateTime @default(now())
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  disciplines CCMASDiscipline[]
  courses     CCMASCourse[]
  batches     CCMASImportBatch[]

  @@unique([name, version])
}
```

No direct delegate call found in catalog. Check raw SQL, seed/import tooling and legacy models before treating this table as unused.

## CCMASImportBatch

Schema line 824.

```prisma
model CCMASImportBatch {
  id             String        @id @default(cuid())
  document       CCMASDocument @relation(fields: [documentId], references: [id], onDelete: Cascade)
  documentId     String
  jsonSha256     String
  newCount       Int           @default(0)
  updatedCount   Int           @default(0)
  unchangedCount Int           @default(0)
  warningCount   Int           @default(0)
  createdAt      DateTime      @default(now())

  @@index([documentId])
}
```

No direct delegate call found in catalog. Check raw SQL, seed/import tooling and legacy models before treating this table as unused.

## CCMASDiscipline

Schema line 838.

```prisma
model CCMASDiscipline {
  id          String        @id @default(cuid())
  document    CCMASDocument @relation(fields: [documentId], references: [id], onDelete: Cascade)
  documentId  String
  name        String
  description String?
  createdAt   DateTime      @default(now())
  updatedAt   DateTime      @updatedAt

  programmes CCMASProgramme[]

  @@unique([documentId, name])
}
```

No direct delegate call found in catalog. Check raw SQL, seed/import tooling and legacy models before treating this table as unused.

## CCMASProgramme

Schema line 852.

```prisma
model CCMASProgramme {
  id                 String          @id @default(cuid())
  discipline         CCMASDiscipline @relation(fields: [disciplineId], references: [id], onDelete: Cascade)
  disciplineId       String
  name               String
  // The course-code prefix the document's glossary assigns (null when the
  // document lists none).
  code               String?
  degree             String?
  overview           String?
  philosophy         String?
  objectives         String?
  minimumCreditUnits Int?
  sourcePageStart    Int?
  sourcePageEnd      Int?
  createdAt          DateTime        @default(now())
  updatedAt          DateTime        @updatedAt

  courses CCMASProgrammeCourse[]
  linkedProgrammes Programme[]

  @@unique([disciplineId, name])
}
```

Direct delegate references in catalog: [src/services/e-learning/academic-structure/ccmas-reference.service.ts](../../../../src/services/e-learning/academic-structure/ccmas-reference.service.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## CCMASCourse

Schema line 876.

```prisma
model CCMASCourse {
  id          String        @id @default(cuid())
  document    CCMASDocument @relation(fields: [documentId], references: [id], onDelete: Cascade)
  documentId  String
  code        String
  title       String
  creditUnits Int
  createdAt   DateTime      @default(now())
  updatedAt   DateTime      @updatedAt

  programmeCourses CCMASProgrammeCourse[]

  @@unique([documentId, code])
}
```

Direct delegate references in catalog: [src/services/e-learning/courses/course-structure.service.ts](../../../../src/services/e-learning/courses/course-structure.service.ts), [src/services/e-learning/courses/curriculum/list-elective-candidates.ts](../../../../src/services/e-learning/courses/curriculum/list-elective-candidates.ts), [src/services/e-learning/courses/curriculum/save-course-selection.ts](../../../../src/services/e-learning/courses/curriculum/save-course-selection.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## CCMASProgrammeCourse

Schema line 894.

```prisma
model CCMASProgrammeCourse {
  id              String         @id @default(cuid())
  programme       CCMASProgramme @relation(fields: [programmeId], references: [id], onDelete: Cascade)
  programmeId     String
  course          CCMASCourse    @relation(fields: [courseId], references: [id], onDelete: Cascade)
  courseId        String
  level           Int
  // Null: the document's structure tables are per-level and do not say.
  semester        String?
  // Document status letter: C/E/R/O …
  statusLetter    String
  courseType      String
  titleAsListed   String
  creditUnits     Int
  lectureHours    Int?
  practicalHours  Int?
  duration        String?
  prerequisites   String?
  description     String?
  learningOutcomes String[]
  sourcePage      Int
  detailPage      Int?
  createdAt       DateTime       @default(now())
  updatedAt       DateTime       @updatedAt

  @@unique([programmeId, courseId, level])
  @@index([courseId])

  curriculumCourses CurriculumCourse[]
}
```

Direct delegate references in catalog: [src/services/e-learning/courses/curriculum/get-structure-view.ts](../../../../src/services/e-learning/courses/curriculum/get-structure-view.ts), [src/services/e-learning/courses/curriculum/save-course-selection.ts](../../../../src/services/e-learning/courses/curriculum/save-course-selection.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## CourseMaterialType

Schema line 935.

```prisma
enum CourseMaterialType {
  NOTES
  ASSIGNMENT
  QUIZ
}
```

## AiIngestStatus

Schema line 944.

```prisma
enum AiIngestStatus {
  PENDING
  INGESTED
  FAILED
  RETRY_PENDING
  UNSUPPORTED_FORMAT
}
```

## CourseMaterial

Schema line 952.

```prisma
model CourseMaterial {
  id                       String             @id @default(cuid())
  courseOffering           CourseOffering     @relation(fields: [courseOfferingId], references: [id], onDelete: Restrict)
  courseOfferingId         String
  uploadedBy               FacultyProfile     @relation(fields: [uploadedByFacultyUserId], references: [userId], onDelete: Restrict)
  uploadedByFacultyUserId  String
  title                    String
  description              String?
  type                     CourseMaterialType
  startWeek                Int
  endWeek                  Int
  fileName                 String
  mimeType                 String
  fileSize                 Int
  storageBucket            String
  storagePath              String             @unique
  // AI ingestion (see AiIngestStatus). aiIngestUpdatedAt = when the status last changed (sent / callback received).
  revisionConcepts         RevisionConcept[]
  revisionAnalysisJob      RevisionConceptAnalysisJob?
  aiTask                   AiIngestTask?
  aiIngestStatus           AiIngestStatus?
  aiIngestError            String?
  aiChunkCount             Int?
  aiIngestUpdatedAt        DateTime?
  createdAt                DateTime           @default(now())
  updatedAt                DateTime           @updatedAt

  @@index([courseOfferingId, startWeek])
  @@index([uploadedByFacultyUserId])
}
```

Direct delegate references in catalog: [src/services/e-learning/ai-ingest/ingest-material.ts](../../../../src/services/e-learning/ai-ingest/ingest-material.ts), [src/services/e-learning/ai-ingest/worker.ts](../../../../src/services/e-learning/ai-ingest/worker.ts), [src/services/e-learning/classroom/lesson.ts](../../../../src/services/e-learning/classroom/lesson.ts), [src/services/e-learning/learning-materials/delete-material.ts](../../../../src/services/e-learning/learning-materials/delete-material.ts), [src/services/e-learning/learning-materials/list-materials.ts](../../../../src/services/e-learning/learning-materials/list-materials.ts), [src/services/e-learning/learning-materials/upload-material.ts](../../../../src/services/e-learning/learning-materials/upload-material.ts), [src/services/e-learning/learning-ai/lessons.ts](../../../../src/services/e-learning/learning-ai/lessons.ts), [src/services/e-learning/learning-ai/plans.ts](../../../../src/services/e-learning/learning-ai/plans.ts), [src/services/e-learning/learning-ai/worker.ts](../../../../src/services/e-learning/learning-ai/worker.ts), [src/services/e-learning/revision-questions/processing.ts](../../../../src/services/e-learning/revision-questions/processing.ts), [src/services/e-learning/revision-questions/students.ts](../../../../src/services/e-learning/revision-questions/students.ts), [src/services/e-learning/revision-questions/worker.ts](../../../../src/services/e-learning/revision-questions/worker.ts), [src/services/e-learning/shared/course-materials/resolve-download.ts](../../../../src/services/e-learning/shared/course-materials/resolve-download.ts), [src/features/e-learning/dapu/ai-ingestion/views/PageView.tsx](../../../../src/features/e-learning/dapu/ai-ingestion/views/PageView.tsx). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## ClassroomStatus

Schema line 995.

```prisma
enum ClassroomStatus {
  LIVE
  ENDED
}
```

## ClassroomSession

Schema line 1003.

```prisma
model ClassroomSession {
  lessonTopic      String?
  lessonWeekNumber Int?
  lessonDocumentId String?
  lessonVersion    Int @default(0)
  id               String          @id @default(cuid())
  courseOffering   CourseOffering  @relation(fields: [courseOfferingId], references: [id], onDelete: Cascade)
  courseOfferingId String
  // Core User.id of the lecturer presenting (no cross-database FK).
  hostUserId       String
  status           ClassroomStatus @default(LIVE)
  startedAt        DateTime        @default(now())
  endedAt          DateTime?

  questions ClassroomQuestion[]
  polls     ClassroomPoll[]

  @@index([courseOfferingId, status])
  @@index([hostUserId])
}
```

Direct delegate references in catalog: [src/services/e-learning/classroom/access.ts](../../../../src/services/e-learning/classroom/access.ts), [src/services/e-learning/classroom/lesson.ts](../../../../src/services/e-learning/classroom/lesson.ts), [src/services/e-learning/classroom/sessions.ts](../../../../src/services/e-learning/classroom/sessions.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## ClassroomQuestionStatus

Schema line 1024.

```prisma
enum ClassroomQuestionStatus {
  OPEN
  ANSWERED
  DISMISSED
}
```

## ClassroomQuestion

Schema line 1031.

```prisma
model ClassroomQuestion {
  id            String                  @id @default(cuid())
  session       ClassroomSession        @relation(fields: [sessionId], references: [id], onDelete: Cascade)
  sessionId     String
  studentUserId String
  body          String
  status        ClassroomQuestionStatus @default(OPEN)
  createdAt     DateTime                @default(now())
  resolvedAt    DateTime?

  votes ClassroomQuestionVote[]

  @@index([sessionId, status])
}
```

Direct delegate references in catalog: [src/services/e-learning/classroom/questions.ts](../../../../src/services/e-learning/classroom/questions.ts), [src/services/e-learning/classroom/state.ts](../../../../src/services/e-learning/classroom/state.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## ClassroomQuestionVote

Schema line 1047.

```prisma
model ClassroomQuestionVote {
  question      ClassroomQuestion @relation(fields: [questionId], references: [id], onDelete: Cascade)
  questionId    String
  studentUserId String
  createdAt     DateTime          @default(now())

  @@id([questionId, studentUserId])
}
```

Direct delegate references in catalog: [src/services/e-learning/classroom/questions.ts](../../../../src/services/e-learning/classroom/questions.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## ClassroomPollStatus

Schema line 1056.

```prisma
enum ClassroomPollStatus {
  OPEN
  CLOSED
}
```

## ClassroomPoll

Schema line 1062.

```prisma
model ClassroomPoll {
  id        String              @id @default(cuid())
  session   ClassroomSession    @relation(fields: [sessionId], references: [id], onDelete: Cascade)
  sessionId String
  status    ClassroomPollStatus @default(OPEN)
  createdAt DateTime            @default(now())
  closedAt  DateTime?

  responses ClassroomPollResponse[]

  @@index([sessionId, status])
}
```

Direct delegate references in catalog: [src/services/e-learning/classroom/polls.ts](../../../../src/services/e-learning/classroom/polls.ts), [src/services/e-learning/classroom/sessions.ts](../../../../src/services/e-learning/classroom/sessions.ts), [src/services/e-learning/classroom/state.ts](../../../../src/services/e-learning/classroom/state.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## ClassroomPollAnswer

Schema line 1075.

```prisma
enum ClassroomPollAnswer {
  YES
  NO
}
```

## ClassroomPollResponse

Schema line 1080.

```prisma
model ClassroomPollResponse {
  poll          ClassroomPoll       @relation(fields: [pollId], references: [id], onDelete: Cascade)
  pollId        String
  studentUserId String
  answer        ClassroomPollAnswer
  createdAt     DateTime            @default(now())

  @@id([pollId, studentUserId])
}
```

Direct delegate references in catalog: [src/services/e-learning/classroom/polls.ts](../../../../src/services/e-learning/classroom/polls.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## AiIngestTask

Schema line 1092.

```prisma
model AiIngestTask {
  id             String          @id @default(cuid())
  documentId     String          @unique
  materialId     String?         @unique
  material       CourseMaterial? @relation(fields: [materialId], references: [id], onDelete: SetNull)
  operation      String          @default("INGEST")
  state          String          @default("READY")
  attempts       Int             @default(0)
  submittedAt    DateTime?
  callbackAt     DateTime?
  cleanupUncertain Boolean       @default(false)
  nextAttemptAt  DateTime        @default(now())
  lastAttemptAt  DateTime?
  leaseUntil     DateTime?
  claimToken     String?
  lastError      String?
  createdAt      DateTime        @default(now())
  updatedAt      DateTime        @updatedAt

  @@index([state, nextAttemptAt])
}
```

Direct delegate references in catalog: [src/services/e-learning/ai-ingest/ingest-material.ts](../../../../src/services/e-learning/ai-ingest/ingest-material.ts), [src/services/e-learning/ai-ingest/worker.ts](../../../../src/services/e-learning/ai-ingest/worker.ts), [src/services/e-learning/learning-materials/delete-material.ts](../../../../src/services/e-learning/learning-materials/delete-material.ts), [src/features/e-learning/dapu/ai-ingestion/views/PageView.tsx](../../../../src/features/e-learning/dapu/ai-ingestion/views/PageView.tsx). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## StewartAttachment

Schema line 1115.

```prisma
model StewartAttachment {
  id           String   @id @default(cuid())
  userId       String
  sessionId    String
  uploadKey    String
  attachmentId String?  @unique
  filename     String
  mimeType     String
  sizeBytes    Int
  status       String   @default("uploading")
  createdAt    DateTime @default(now())
  expiresAt    DateTime
  inUseUntil   DateTime?

  @@unique([sessionId, uploadKey])
  @@index([sessionId, expiresAt])
  @@index([expiresAt])
}
```

Direct delegate references in catalog: [src/services/e-learning/stuwart/attachment-store.ts](../../../../src/services/e-learning/stuwart/attachment-store.ts), [src/services/e-learning/stuwart/conversations.ts](../../../../src/services/e-learning/stuwart/conversations.ts), [src/services/e-learning/stuwart/explain.ts](../../../../src/services/e-learning/stuwart/explain.ts), [src/app/api/e-learning/stewart/conversations/[id]/messages/route.ts](../../../src/app/api/e-learning/stewart/conversations/[id]/messages/route.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## ChatMessageRole

Schema line 1135.

```prisma
enum ChatMessageRole {
  USER
  ASSISTANT
}
```

## ChatMessageStatus

Schema line 1139.

```prisma
enum ChatMessageStatus {
  PENDING
  COMPLETE
  FAILED
}
```

## ChatConversation

Schema line 1144.

```prisma
model ChatConversation {
  id               String   @id @default(cuid())
  userId           String
  clientKey        String
  sessionId        String   @unique @default(uuid())
  title            String
  titleGenerated   Boolean  @default(false)
  courseId         String
  offeringId       String
  courseCode       String
  weekNumber       Int
  documentId       String?
  documentTitle    String?
  pendingRequestId String?
  pendingToken     String?
  pendingUntil     DateTime?
  createdAt        DateTime @default(now())
  updatedAt        DateTime @default(now())
  messages         ChatMessage[]

  @@unique([userId, clientKey])
  @@index([userId, updatedAt, id])
  @@index([userId, courseId, updatedAt, id])
}
```

Direct delegate references in catalog: [src/services/e-learning/classroom/stuwart.ts](../../../../src/services/e-learning/classroom/stuwart.ts), [src/services/e-learning/stuwart/attachment-context.ts](../../../../src/services/e-learning/stuwart/attachment-context.ts), [src/services/e-learning/stuwart/attachment-store.ts](../../../../src/services/e-learning/stuwart/attachment-store.ts), [src/services/e-learning/stuwart/conversations.ts](../../../../src/services/e-learning/stuwart/conversations.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## ChatMessage

Schema line 1168.

```prisma
model ChatMessage {
  id             String            @id @default(cuid())
  conversationId String
  conversation   ChatConversation  @relation(fields: [conversationId], references: [id], onDelete: Cascade)
  requestId      String
  role           ChatMessageRole
  status         ChatMessageStatus @default(COMPLETE)
  content        String
  metadata       Json?
  createdAt      DateTime          @default(now())

  @@unique([conversationId, requestId, role])
  @@index([conversationId, createdAt, id])
}
```

Direct delegate references in catalog: [src/services/e-learning/classroom/stuwart.ts](../../../../src/services/e-learning/classroom/stuwart.ts), [src/services/e-learning/stuwart/conversations.ts](../../../../src/services/e-learning/stuwart/conversations.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## RevisionWebhookIdempotency

Schema line 1184.

```prisma
model RevisionWebhookIdempotency {
  id               String   @id @default(uuid())
  idempotencyKey   String   @unique
  teachingEventId  String
  eventId          String
  bodyHash         String   @db.VarChar(64)
  requestBody      Bytes?
  status           String   @default("PROCESSING")
  claimToken       String?
  leaseExpiresAt   DateTime?
  attempts         Int      @default(1)
  responsePayload  String?
  lastFailureCode  String?
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt
  completedAt      DateTime?

  @@index([status, leaseExpiresAt])
  @@index([teachingEventId])
}
```

Direct delegate references in catalog: [src/services/e-learning/revision-questions/idempotency.ts](../../../../src/services/e-learning/revision-questions/idempotency.ts), [src/services/e-learning/revision-questions/worker.ts](../../../../src/services/e-learning/revision-questions/worker.ts), [src/app/api/e-learning/admin/revision-generation/route.ts](../../../src/app/api/e-learning/admin/revision-generation/route.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## RevisionConcept

Schema line 1206.

```prisma
model RevisionConcept {
  id                String @id @default(uuid())
  materialId        String
  externalId        String
  title             String
  description       String
  learningObjective String
  conceptKey        String
  subject           String
  curriculum        String
  level             String
  topic             String
  language          String @default("en")
  active            Boolean @default(true)
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
  material          CourseMaterial @relation(fields: [materialId], references: [id], onDelete: Restrict)
  attempts          RevisionPracticeAttempt[]
  teachingEvents    RevisionTeachingEvent[]
  questions         RevisionQuestion[]
  @@unique([materialId, externalId])
  @@index([conceptKey])
}
```

Direct delegate references in catalog: [src/services/e-learning/learning-ai/lessons.ts](../../../../src/services/e-learning/learning-ai/lessons.ts), [src/services/e-learning/learning-ai/plans.ts](../../../../src/services/e-learning/learning-ai/plans.ts), [src/services/e-learning/learning-ai/worker.ts](../../../../src/services/e-learning/learning-ai/worker.ts), [src/services/e-learning/revision-questions/students.ts](../../../../src/services/e-learning/revision-questions/students.ts), [src/services/e-learning/revision-questions/worker.ts](../../../../src/services/e-learning/revision-questions/worker.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## RevisionConceptAnalysisJob

Schema line 1230.

```prisma
model RevisionConceptAnalysisJob {
  id            String @id @default(uuid())
  materialId    String @unique
  learningV2    Boolean @default(false)
  status        String @default("PENDING")
  attempts      Int @default(0)
  claimToken    String?
  leaseUntil    DateTime?
  nextAttemptAt DateTime @default(now())
  lastErrorCode String?
  completedAt   DateTime?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  material      CourseMaterial @relation(fields: [materialId], references: [id], onDelete: Cascade)
  @@index([status, nextAttemptAt])
}
```

Direct delegate references in catalog: [src/services/e-learning/learning-ai/plans.ts](../../../../src/services/e-learning/learning-ai/plans.ts), [src/services/e-learning/learning-ai/worker.ts](../../../../src/services/e-learning/learning-ai/worker.ts), [src/services/e-learning/revision-questions/students.ts](../../../../src/services/e-learning/revision-questions/students.ts), [src/services/e-learning/revision-questions/worker.ts](../../../../src/services/e-learning/revision-questions/worker.ts), [src/app/api/e-learning/admin/revision-generation/route.ts](../../../src/app/api/e-learning/admin/revision-generation/route.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## RevisionPracticeAttempt

Schema line 1247.

```prisma
model RevisionPracticeAttempt {
  id                 String @id @default(uuid())
  studentId          String
  conceptId          String
  requestKey         String
  requestHash        String
  question           Json
  evaluation         Json?
  answerHash         String?
  evaluationToken    String?
  evaluationLease    DateTime?
  createdAt          DateTime @default(now())
  evaluatedAt        DateTime?
  concept            RevisionConcept @relation(fields: [conceptId], references: [id], onDelete: Restrict)
  teachingEvent      RevisionTeachingEvent?
  @@unique([studentId, requestKey])
  @@index([studentId, createdAt])
}
```

Direct delegate references in catalog: [src/services/e-learning/learning-ai/lessons.ts](../../../../src/services/e-learning/learning-ai/lessons.ts), [src/services/e-learning/learning-ai/worker.ts](../../../../src/services/e-learning/learning-ai/worker.ts), [src/services/e-learning/revision-questions/students.ts](../../../../src/services/e-learning/revision-questions/students.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## RevisionTeachingEvent

Schema line 1266.

```prisma
model RevisionTeachingEvent {
  id                String @id @default(uuid())
  studentId         String
  conceptId         String
  practiceAttemptId String @unique
  context           Json
  taughtSummary     String
  passedAt          DateTime @default(now())
  concept           RevisionConcept @relation(fields: [conceptId], references: [id], onDelete: Restrict)
  practiceAttempt   RevisionPracticeAttempt @relation(fields: [practiceAttemptId], references: [id], onDelete: Restrict)
  generation        RevisionGenerationJob?
  provenance        RevisionQuestionProvenance[]
  sessionItems      RevisionSessionItem[]
  @@index([studentId, passedAt])
}
```

Direct delegate references in catalog: [src/services/e-learning/learning-ai/revision.ts](../../../../src/services/e-learning/learning-ai/revision.ts), [src/services/e-learning/learning-ai/worker.ts](../../../../src/services/e-learning/learning-ai/worker.ts), [src/services/e-learning/revision-questions/eligibility.ts](../../../../src/services/e-learning/revision-questions/eligibility.ts), [src/services/e-learning/revision-questions/processing.ts](../../../../src/services/e-learning/revision-questions/processing.ts), [src/services/e-learning/revision-questions/students.ts](../../../../src/services/e-learning/revision-questions/students.ts), [src/services/e-learning/revision-questions/worker.ts](../../../../src/services/e-learning/revision-questions/worker.ts), [src/app/api/e-learning/revision/route.ts](../../../src/app/api/e-learning/revision/route.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## RevisionGenerationJob

Schema line 1282.

```prisma
model RevisionGenerationJob {
  id                String @id @default(uuid())
  teachingEventId   String @unique
  learningV2    Boolean @default(false)
  status            String @default("PENDING")
  attempts          Int @default(0)
  claimToken        String?
  leaseUntil        DateTime?
  nextAttemptAt     DateTime @default(now())
  submittedAt       DateTime?
  startedAt         DateTime?
  completedAt       DateTime?
  lastAttemptAt     DateTime?
  generatedCount    Int @default(0)
  acceptedCount     Int @default(0)
  rejectedCount     Int @default(0)
  createdCount      Int @default(0)
  reusedCount       Int @default(0)
  cardsCreated      Int @default(0)
  webhookStatus     String?
  needsReview       Boolean @default(false)
  errorCode         String?
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
  teachingEvent     RevisionTeachingEvent @relation(fields: [teachingEventId], references: [id], onDelete: Restrict)
  @@index([status, nextAttemptAt])
}
```

Direct delegate references in catalog: [src/services/e-learning/learning-ai/revision.ts](../../../../src/services/e-learning/learning-ai/revision.ts), [src/services/e-learning/learning-ai/worker.ts](../../../../src/services/e-learning/learning-ai/worker.ts), [src/services/e-learning/revision-questions/processing.ts](../../../../src/services/e-learning/revision-questions/processing.ts), [src/services/e-learning/revision-questions/worker.ts](../../../../src/services/e-learning/revision-questions/worker.ts), [src/app/api/e-learning/admin/revision-generation/route.ts](../../../src/app/api/e-learning/admin/revision-generation/route.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## RevisionQuestion

Schema line 1310.

```prisma
model RevisionQuestion {
  id                String @id @default(uuid())
  conceptId         String
  scopeKey          String
  canonicalHash     String
  canonicalText     String
  type              String
  stem              String
  options           Json
  correctAnswer     Json
  explanation       String
  difficulty        Float
  bloomLevel        String
  tags              String[]
  subject           String
  curriculum        String
  level             String
  topic             String
  language          String
  conceptTitle      String
  learningObjective String
  variantOfId       String?
  createdAt         DateTime @default(now())
  concept           RevisionConcept @relation(fields: [conceptId], references: [id], onDelete: Restrict)
  variantOf         RevisionQuestion? @relation("RevisionVariants", fields: [variantOfId], references: [id], onDelete: Restrict)
  variants          RevisionQuestion[] @relation("RevisionVariants")
  embedding         RevisionQuestionEmbedding?
  cards             RevisionStudentCard[]
  provenance        RevisionQuestionProvenance[]
  governance        RevisionQuestionGovernance?
  sessionItems      RevisionSessionItem[]
  @@unique([scopeKey, canonicalHash])
  @@index([scopeKey])
}
```

Direct delegate references in catalog: [src/services/e-learning/revision-questions/eligibility.ts](../../../../src/services/e-learning/revision-questions/eligibility.ts), [src/services/e-learning/revision-questions/processing.ts](../../../../src/services/e-learning/revision-questions/processing.ts), [src/services/e-learning/revision-questions/workspace.ts](../../../../src/services/e-learning/revision-questions/workspace.ts), [src/app/api/e-learning/admin/revision-generation/route.ts](../../../src/app/api/e-learning/admin/revision-generation/route.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## RevisionQuestionEmbedding

Schema line 1345.

```prisma
model RevisionQuestionEmbedding {
  questionId        String @id
  model             String
  version           String
  dimensions        Int
  vector            Unsupported("vector(1536)")
  question          RevisionQuestion @relation(fields: [questionId], references: [id], onDelete: Cascade)
}
```

No direct delegate call found in catalog. Check raw SQL, seed/import tooling and legacy models before treating this table as unused.

## RevisionStudentCard

Schema line 1354.

```prisma
model RevisionStudentCard {
  id                String @id @default(uuid())
  studentId         String
  questionId        String
  schedulerVersion  String
  state             Json
  dueAt             DateTime
  version           Int @default(0)
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
  question          RevisionQuestion @relation(fields: [questionId], references: [id], onDelete: Restrict)
  reviews           RevisionReviewLog[]
  sessionItems      RevisionSessionItem[]
  @@unique([studentId, questionId])
  @@index([studentId, dueAt])
}
```

Direct delegate references in catalog: [src/services/e-learning/learning-ai/revision.ts](../../../../src/services/e-learning/learning-ai/revision.ts), [src/services/e-learning/revision-questions/processing.ts](../../../../src/services/e-learning/revision-questions/processing.ts), [src/services/e-learning/revision-questions/students.ts](../../../../src/services/e-learning/revision-questions/students.ts), [src/services/e-learning/revision-questions/workspace.ts](../../../../src/services/e-learning/revision-questions/workspace.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## RevisionReviewLog

Schema line 1371.

```prisma
model RevisionReviewLog {
  id                String @id @default(uuid())
  studentCardId     String
  studentId         String
  requestKey        String
  requestHash       String
  rating            Int
  previousState     Json
  nextState         Json
  schedulerLog      Json
  reviewedAt        DateTime @default(now())
  card              RevisionStudentCard @relation(fields: [studentCardId], references: [id], onDelete: Restrict)
  sessionItem       RevisionSessionItem?
  @@unique([studentId, requestKey])
  @@index([studentCardId, reviewedAt])
}
```

Direct delegate references in catalog: [src/services/e-learning/revision-questions/students.ts](../../../../src/services/e-learning/revision-questions/students.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## RevisionQuestionProvenance

Schema line 1388.

```prisma
model RevisionQuestionProvenance {
  id                String @id @default(uuid())
  teachingEventId   String
  questionId        String
  clientRef         String
  outcome           String
  dedupMetadata     Json?
  createdAt         DateTime @default(now())
  teachingEvent     RevisionTeachingEvent @relation(fields: [teachingEventId], references: [id], onDelete: Restrict)
  question          RevisionQuestion @relation(fields: [questionId], references: [id], onDelete: Restrict)
  @@unique([teachingEventId, clientRef])
}
```

Direct delegate references in catalog: [src/services/e-learning/revision-questions/processing.ts](../../../../src/services/e-learning/revision-questions/processing.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## RevisionAdminAlert

Schema line 1401.

```prisma
model RevisionAdminAlert {
  id                String @id @default(uuid())
  dedupeKey         String @unique
  category          String
  correlationId     String
  status            String @default("PENDING")
  attempts          Int @default(0)
  nextAttemptAt     DateTime @default(now())
  createdAt         DateTime @default(now())
  deliveredAt       DateTime?
  @@index([status, nextAttemptAt])
}
```

Direct delegate references in catalog: [src/services/e-learning/revision-questions/processing.ts](../../../../src/services/e-learning/revision-questions/processing.ts), [src/services/e-learning/revision-questions/worker.ts](../../../../src/services/e-learning/revision-questions/worker.ts), [src/app/api/e-learning/admin/revision-generation/route.ts](../../../src/app/api/e-learning/admin/revision-generation/route.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## RevisionQuestionGovernance

Schema line 1415.

```prisma
model RevisionQuestionGovernance {
  questionId        String @id
  publicationStatus String @default("UNVERIFIED")
  sourceFingerprint String
  sourceSnapshot    Json
  note              String?
  updatedAt         DateTime @updatedAt
  question          RevisionQuestion @relation(fields: [questionId], references: [id], onDelete: Restrict)
  @@index([publicationStatus])
}
```

Direct delegate references in catalog: [src/services/e-learning/revision-questions/processing.ts](../../../../src/services/e-learning/revision-questions/processing.ts), [src/app/api/e-learning/admin/revision-generation/route.ts](../../../src/app/api/e-learning/admin/revision-generation/route.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## RevisionSession

Schema line 1426.

```prisma
model RevisionSession {
  id          String @id @default(uuid())
  studentId   String
  requestKey  String
  requestHash String
  mode        String
  offeringId  String?
  status      String @default("ACTIVE")
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  completedAt DateTime?
  items       RevisionSessionItem[]
  @@unique([studentId, requestKey])
  @@index([studentId, status, updatedAt])
}
```

Direct delegate references in catalog: [src/services/e-learning/revision-questions/workspace.ts](../../../../src/services/e-learning/revision-questions/workspace.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## RevisionSessionItem

Schema line 1442.

```prisma
model RevisionSessionItem {
  id                 String @id @default(uuid())
  sessionId          String
  position           Int
  questionId         String
  coverageEventId    String
  cardId             String
  cardVersion        Int
  introduction       Boolean
  status             String @default("PENDING")
  answer             String?
  reasoning          String?
  answerHash         String?
  evaluation         Json?
  evaluationToken    String?
  evaluationLease    DateTime?
  evaluatedAt        DateTime?
  reviewLogId        String? @unique
  session            RevisionSession @relation(fields: [sessionId], references: [id], onDelete: Restrict)
  question           RevisionQuestion @relation(fields: [questionId], references: [id], onDelete: Restrict)
  coverageEvent      RevisionTeachingEvent @relation(fields: [coverageEventId], references: [id], onDelete: Restrict)
  card               RevisionStudentCard @relation(fields: [cardId], references: [id], onDelete: Restrict)
  review             RevisionReviewLog? @relation(fields: [reviewLogId], references: [id], onDelete: Restrict)
  @@unique([sessionId, position])
  @@unique([sessionId, questionId])
  @@index([sessionId, status, position])
}
```

Direct delegate references in catalog: [src/services/e-learning/learning-ai/review-evidence.ts](../../../../src/services/e-learning/learning-ai/review-evidence.ts), [src/services/e-learning/revision-questions/learning-context.ts](../../../../src/services/e-learning/revision-questions/learning-context.ts), [src/services/e-learning/revision-questions/students.ts](../../../../src/services/e-learning/revision-questions/students.ts), [src/services/e-learning/revision-questions/workspace.ts](../../../../src/services/e-learning/revision-questions/workspace.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## RevisionLearningContext

Schema line 1470.

```prisma
model RevisionLearningContext {
  studentId      String @id
  version        Int @default(1)
  preparedVersion Int @default(0)
  preparedAt      DateTime?
  snapshot       Json?
  dirty          Boolean @default(true)
  claimToken     String?
  leaseUntil     DateTime?
  attempts       Int @default(0)
  nextAttemptAt  DateTime @default(now())
  updatedAt      DateTime @updatedAt
  @@index([dirty, nextAttemptAt])
}
```

Direct delegate references in catalog: [src/services/e-learning/revision-questions/learning-context.ts](../../../../src/services/e-learning/revision-questions/learning-context.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## AiCallLog

Schema line 1487.

```prisma
model AiCallLog {
  id               String   @id @default(uuid())
  requestId        String   @unique
  operation        String
  studentId        String?
  courseId         String?
  status           String   @default("PENDING")
  requestHash      String
  httpStatus       Int?
  latencyMs        Int?
  usageReported    Boolean  @default(false)
  model            String?
  inputTokens      Int?
  outputTokens     Int?
  embeddingTokens  Int?
  modelCalls       Int?
  cached           Boolean  @default(false)
  creditsCharged   Float    @default(0)
  errorCode        String?
  responseRef      Json?
  capabilities     Json?
  schemaVersion    String?
  promptVersion    String?
  modelVersion     String?
  createdAt        DateTime @default(now())
  completedAt      DateTime?

  @@index([studentId, createdAt])
  @@index([operation, status, createdAt])
}
```

Direct delegate references in catalog: [src/services/e-learning/learning-ai/metering.ts](../../../../src/services/e-learning/learning-ai/metering.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## LearningMaterialVersion

Schema line 1520.

```prisma
model LearningMaterialVersion {
  id          String @id @default(uuid())
  materialId  String
  offeringId  String
  fingerprint String
  source      Json
  createdAt   DateTime @default(now())
  plans       LearningPlan[]
  @@unique([materialId, fingerprint])
}
```

Direct delegate references in catalog: [src/services/e-learning/learning-ai/plans.ts](../../../../src/services/e-learning/learning-ai/plans.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## LearningPlan

Schema line 1530.

```prisma
model LearningPlan {
  id                String @id @default(uuid())
  materialVersionId String @unique
  status            String @default("READY")
  sections          Json
  missingPrerequisites Json
  createdAt         DateTime @default(now())
  version           LearningMaterialVersion @relation(fields: [materialVersionId], references: [id], onDelete: Restrict)
  concepts          LearningPlanConcept[]
  runs              LearningLessonRun[]
}
```

Direct delegate references in catalog: [src/services/e-learning/learning-ai/plans.ts](../../../../src/services/e-learning/learning-ai/plans.ts), [src/services/e-learning/revision-questions/processing.ts](../../../../src/services/e-learning/revision-questions/processing.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## LearningPlanConcept

Schema line 1541.

```prisma
model LearningPlanConcept {
  id            String @id @default(uuid())
  planId        String
  conceptId     String
  sourceLocalId String
  position      Int
  prerequisites Json
  sourceChunks  Json
  plan          LearningPlan @relation(fields: [planId], references: [id], onDelete: Restrict)
  @@unique([planId, conceptId])
  @@unique([planId, position])
}
```

Direct delegate references in catalog: [src/services/e-learning/learning-ai/lessons.ts](../../../../src/services/e-learning/learning-ai/lessons.ts), [src/services/e-learning/revision-questions/students.ts](../../../../src/services/e-learning/revision-questions/students.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## LearningLessonRun

Schema line 1553.

```prisma
model LearningLessonRun {
  id              String @id @default(uuid())
  studentId       String
  courseId        String
  offeringId      String
  materialId      String
  week            Int
  planId          String
  currentConceptId String
  status          String @default("ACTIVE")
  version         Int @default(0)
  busy            Boolean @default(false)
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  plan            LearningPlan @relation(fields: [planId], references: [id], onDelete: Restrict)
  actions         LearningLessonAction[]
  @@unique([studentId, planId])
  @@index([studentId, courseId, updatedAt])
}
```

Direct delegate references in catalog: [src/services/e-learning/learning-ai/lessons.ts](../../../../src/services/e-learning/learning-ai/lessons.ts), [src/services/e-learning/learning-ai/snapshot.ts](../../../../src/services/e-learning/learning-ai/snapshot.ts), [src/services/e-learning/learning-ai/worker.ts](../../../../src/services/e-learning/learning-ai/worker.ts), [src/app/api/e-learning/admin/learning/route.ts](../../../src/app/api/e-learning/admin/learning/route.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## LearningLessonAction

Schema line 1572.

```prisma
model LearningLessonAction {
  id           String @id @default(uuid())
  requestId    String @unique
  requestHash  String
  runId        String
  runVersion   Int
  conceptId    String
  command      String
  trigger      String
  action       String?
  status       String @default("PENDING")
  input        Json
  result       Json?
  privateResult Json?
  attemptId    String?
  leaseToken   String?
  leaseUntil   DateTime?
  errorCode    String?
  deliveredAt  DateTime?
  createdAt    DateTime @default(now())
  completedAt  DateTime?
  run          LearningLessonRun @relation(fields: [runId], references: [id], onDelete: Restrict)
  @@unique([runId, runVersion])
  @@index([status, createdAt])
}
```

Direct delegate references in catalog: [src/services/e-learning/learning-ai/lessons.ts](../../../../src/services/e-learning/learning-ai/lessons.ts), [src/services/e-learning/learning-ai/worker.ts](../../../../src/services/e-learning/learning-ai/worker.ts), [src/services/e-learning/revision-questions/worker.ts](../../../../src/services/e-learning/revision-questions/worker.ts), [src/app/api/e-learning/admin/learning/route.ts](../../../src/app/api/e-learning/admin/learning/route.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## LearningCoverage

Schema line 1597.

```prisma
model LearningCoverage {
  id          String @id @default(uuid())
  studentId   String
  offeringId  String
  conceptId   String
  planId      String
  actionId    String
  sources     Json
  deliveredAt DateTime @default(now())
  @@unique([studentId, planId, conceptId])
  @@index([offeringId, conceptId])
}
```

Direct delegate references in catalog: [src/services/e-learning/learning-ai/lessons.ts](../../../../src/services/e-learning/learning-ai/lessons.ts), [src/services/e-learning/learning-ai/review-evidence.ts](../../../../src/services/e-learning/learning-ai/review-evidence.ts), [src/services/e-learning/learning-ai/revision.ts](../../../../src/services/e-learning/learning-ai/revision.ts), [src/services/e-learning/learning-ai/snapshot.ts](../../../../src/services/e-learning/learning-ai/snapshot.ts), [src/services/e-learning/learning-ai/worker.ts](../../../../src/services/e-learning/learning-ai/worker.ts), [src/services/e-learning/revision-questions/processing.ts](../../../../src/services/e-learning/revision-questions/processing.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## LearningMastery

Schema line 1609.

```prisma
model LearningMastery {
  id          String @id @default(uuid())
  studentId   String
  planId      String
  conceptId   String
  status      String @default("UNKNOWN")
  policyVersion String @default("1")
  pendingReview Boolean @default(false)
  consecutiveReinforce Int @default(0)
  updatedAt   DateTime @updatedAt
  @@unique([studentId, planId, conceptId])
}
```

Direct delegate references in catalog: [src/services/e-learning/learning-ai/lessons.ts](../../../../src/services/e-learning/learning-ai/lessons.ts), [src/services/e-learning/learning-ai/review-evidence.ts](../../../../src/services/e-learning/learning-ai/review-evidence.ts), [src/services/e-learning/learning-ai/snapshot.ts](../../../../src/services/e-learning/learning-ai/snapshot.ts), [src/services/e-learning/learning-ai/worker.ts](../../../../src/services/e-learning/learning-ai/worker.ts), [src/app/api/e-learning/admin/learning/route.ts](../../../src/app/api/e-learning/admin/learning/route.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## LearningEvaluation

Schema line 1621.

```prisma
model LearningEvaluation {
  id          String @id @default(uuid())
  actionId    String? @unique
  reviewLogId String? @unique
  studentId   String
  planId      String
  conceptId   String
  attemptId   String
  answer      String
  reasoning   String
  evidence    Json
  evaluation  Json
  createdAt   DateTime @default(now())
  @@index([studentId, planId, conceptId, createdAt])
}
```

Direct delegate references in catalog: [src/services/e-learning/learning-ai/executor.ts](../../../../src/services/e-learning/learning-ai/executor.ts), [src/services/e-learning/learning-ai/lessons.ts](../../../../src/services/e-learning/learning-ai/lessons.ts), [src/services/e-learning/learning-ai/review-evidence.ts](../../../../src/services/e-learning/learning-ai/review-evidence.ts), [src/services/e-learning/learning-ai/worker.ts](../../../../src/services/e-learning/learning-ai/worker.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## LearningHintEvent

Schema line 1636.

```prisma
model LearningHintEvent {
  id          String @id @default(uuid())
  actionId    String @unique
  studentId   String
  attemptId   String
  level       Int
  content     String
  rationale   String
  attemptDraft String
  createdAt   DateTime @default(now())
  @@index([studentId, attemptId, createdAt])
}
```

Direct delegate references in catalog: [src/services/e-learning/learning-ai/executor.ts](../../../../src/services/e-learning/learning-ai/executor.ts), [src/services/e-learning/learning-ai/worker.ts](../../../../src/services/e-learning/learning-ai/worker.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## LearningSnapshot

Schema line 1648.

```prisma
model LearningSnapshot {
  id          String @id @default(uuid())
  studentId   String
  offeringId  String
  snapshot    Json
  version     Int @default(0)
  preparedVersion Int @default(0)
  dirty       Boolean @default(true)
  preparedAt  DateTime?
  updatedAt   DateTime @updatedAt
  @@unique([studentId, offeringId])
  @@index([dirty, updatedAt])
}
```

Direct delegate references in catalog: [src/services/e-learning/learning-ai/snapshot.ts](../../../../src/services/e-learning/learning-ai/snapshot.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## OrchestratorDecision

Schema line 1661.

```prisma
model OrchestratorDecision {
  id          String @id @default(uuid())
  actionId    String @unique
  requestId   String
  mode        String
  trigger     String
  allowed     Json
  decision    Json?
  signals     Json
  status      String
  guardReason String?
  fallbackUsed Boolean @default(false)
  executedAction String?
  createdAt   DateTime @default(now())
}
```

Direct delegate references in catalog: [src/services/e-learning/learning-ai/worker.ts](../../../../src/services/e-learning/learning-ai/worker.ts). Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.

## Core identity and signup boundary

These three additional Core models and two enums participate in academic identity, signup and notifications. They are not part of the 71 academic models. User relations to other platform domains are preserved for accuracy, but those domains are outside this inspection. Authentication uses JWT sessions; this current Core schema does not declare separate NextAuth Account or Session tables.

### Core Role

Core schema line 36.

```prisma
enum Role {
  student
  faculty
  admin
  super_admin
  hod
  dapu
  dean
  vc
}
```

### Core User

Core schema line 47.

```prisma
model User {
  buddyListings BuddyListing[]
  buddyApplications BuddyApplication[]
  id                        String                  @id @default(uuid())
  firstName                 String
  lastName                  String
  email                     String                  @unique
  password                  String
  role                      Role                    @default(student)
  // Marketplace admin access, orthogonal to `role` — a student, faculty,
  // admin, or super_admin account can independently also be an admin (a
  // student who is also an admin, a faculty member who is also an admin,
  // etc). Replaces the earlier super_admin-role-only gate — see
  // documentation/features/admin/decisions/admin-flag-replaces-role-check.md. Checked by
  // src/lib/admin.ts#requireAdmin, carried on the session by
  // src/auth.ts's jwt/session callbacks.
  isAdmin                   Boolean                 @default(false)
  location                  String?
  // Deliverer application's student-email verification (see
  // documentation/features/marketplace/systems/vendor-delivery-system.md and
  // src/services/marketplace/deliverer/request-student-email-otp.ts). The
  // applicant only ever supplies the local part — the canonical
  // "<local>@stu.cu.edu.ng" address is constructed server-side, never
  // trusted from the client. studentEmailVerifiedAt proves OTP possession
  // of that mailbox only; it is NOT proof of university enrollment and is
  // deliberately kept separate from Deliverer.status (admin approval),
  // since verifying the email and being approved as a deliverer are two
  // different gates. The OTP itself (code/expiry/attempts/last-sent) lives
  // on separate fields added alongside the deliverer-application feature.
  studentEmailLocalPart     String?
  studentEmailVerifiedAt    DateTime?
  studentEmailOtp           String?
  studentEmailOtpExpiry     DateTime?
  studentEmailOtpAttempts   Int                     @default(0)
  studentEmailOtpLastSentAt DateTime?
  createdAt                 DateTime                @default(now())
  updatedAt                 DateTime                @updatedAt
  businesses                Business[]
  cartItems                 CartItem[]
  emailConnection           EmailConnection?
  orders                    Order[]
  schedules                 Schedule[]
  skills                    Skill[]
  skillOffers               SkillOffer[]            @relation("BuyerOffers")
  skillReviews              SkillReview[]           @relation("BuyerReviews")
  suggestions               Suggestion[]
  tasks                     Task[]
  productivityPreferences   ProductivityPreferences?
  productivityHabits        ProductivityHabit[]
  productivityCategories    ProductivityCategory[]
  productivityOccurrences   ProductivityOccurrence[]
  productivityTasks         ProductivityTask[]
  productivityEvents        ProductivityEvent[]
  productivityRequests      ProductivityRequest[]
  productivityAIConversations ProductivityAIConversation[]
  // A user's deliverer application/status, if they've ever applied — no row
  // means "not applied" (see the footer's "Become a Deliverer" state logic
  // in src/lib/deliverer.ts). Deliberately a relation, not a status column
  // duplicated onto User, so the application's own data (name/email at
  // application time, approval audit fields) lives in one place.
  deliverer                 Deliverer?
  businessReports           BusinessReport[]
  notifications             Notification[]
  vendorDeliveryBookings    VendorDeliveryBooking[]
  checkoutPayments          CheckoutPayment[]

  @@index([email])
  @@index([createdAt])
}
```

### Core PendingSignup

Core schema line 550.

```prisma
model PendingSignup {
  id             String   @id @default(cuid())
  email          String   @unique
  role           Role     @default(student)
  // "credentials" (email + password) or "google" (verified Google identity, no password).
  authMethod     String
  passwordHash   String?
  firstName      String
  lastName       String
  // { matricNumber, departmentId, programmeId, level } — re-validated against the E-Learning DB when completing.
  payload        Json
  // When the email already belongs to a User with no student profile, the profile is attached to that User
  // instead of creating another one.
  existingUserId String?
  otpHash        String
  otpExpiresAt   DateTime
  otpAttempts    Int      @default(0)
  otpLastSentAt  DateTime
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  @@index([otpExpiresAt])
}
```

### Core NotificationScope

Core schema line 1498.

```prisma
enum NotificationScope {
  MARKETPLACE
  ADMIN
  ELEARNING
}
```

### Core Notification

Core schema line 1504.

```prisma
model Notification {
  id         String            @id @default(uuid())
  userId     String
  scope      NotificationScope @default(MARKETPLACE)
  type       String
  title      String
  message    String
  read       Boolean           @default(false)
  businessId String?
  orderId    String?
  link       String?
  createdAt  DateTime          @default(now())
  user       User              @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, read])
  @@index([userId, createdAt])
}
```

