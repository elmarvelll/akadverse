# Owner account and academic data copy — 2026-12-20

Completed and independently verified. Production was accessed through read-only database transactions and GET-only object downloads. Writes targeted only the development/test databases and storage. No schema migration was needed.

## Database targets

| Purpose | Production source | Development destination |
| --- | --- | --- |
| Core | `zkdipqvvdczrkislmbgr` | `jxylrcunsmulbymgcblv` |
| E-learning | `tiwptgpfkiyghgjfqxlb` | `yjtblojsawyrvulbpgma` |

Source configuration: `.env`. Destination configuration: `.env.development.local`. Environment files were not modified.

## Copied accounts

| Name | Email | Academic role | Administrator |
| --- | --- | --- | --- |
| Marvelous Ifezue | marvelousifezue31@faculty.cu.edu.ng | faculty | Yes |
| Marvelous Ifezue | marvelousifezue31@hodeie.cu.stu.ng | hod | Yes |
| Marvelous Ifezue | marvelousifezue31@stu.cu.edu.ng | student | Yes |
| Marvelous Ifezue | marvelousifezue31@dapu.cu.edu.ng | dapu | Yes |
| Marvelous Ifezue | mifezue.2301777@stu.cu.edu.ng | student | No |

All five original user IDs, password hashes, roles, administrator flags and verified institutional memberships were preserved. Memberships were remapped to the existing development Covenant University ID `cmxs5altn0000ujud6ujbkka5`. Password values/hashes are excluded from this report. Active OTP state was cleared rather than copied.

## Academic and file records

Inserted **125 academic rows**, reused matching development catalog/reference records, and copied/byte-verified **8 course files** into `course-materials-test`. Other users’ profiles, registrations and chats were excluded. Structural/shared catalog dependencies required by these accounts were included.

| Table | Inserted | Reused | Existing ownership filled |
| --- | ---: | ---: | ---: |
| ChatConversation | 6 | 0 | 0 |
| LevelAdvisorAssignment | 1 | 0 | 0 |
| StudentProfile | 2 | 0 | 0 |
| HodProfile | 1 | 0 | 0 |
| DapuProfile | 1 | 0 | 0 |
| CourseRegistration | 1 | 0 | 0 |
| Curriculum | 3 | 0 | 0 |
| CurriculumCourse | 18 | 0 | 0 |
| CourseOfferingLecturer | 6 | 0 | 0 |
| FacultyProfile | 1 | 0 | 0 |
| StewartAttachment | 2 | 0 | 0 |
| CourseMaterial | 8 | 0 | 0 |
| Department | 0 | 1 | 0 |
| AcademicSession | 0 | 1 | 1 |
| Program | 0 | 2 | 0 |
| ChatMessage | 17 | 0 | 0 |
| Semester | 0 | 1 | 1 |
| CourseRegistrationItem | 7 | 0 | 0 |
| CCMASProgrammeCourse | 11 | 2 | 0 |
| Course | 11 | 6 | 6 |
| CourseOffering | 8 | 0 | 0 |
| AcademicFaculty | 0 | 1 | 0 |
| CCMASProgramme | 2 | 2 | 0 |
| CCMASCourse | 10 | 2 | 0 |
| ClassroomSession | 7 | 0 | 0 |
| CCMASDiscipline | 1 | 1 | 0 |
| CCMASDocument | 1 | 1 | 0 |

Existing development catalog records were preserved. Required parent institution ownership was filled on one academic session, one semester and six reused courses. The production institution ID was replaced with the existing development institution ID; academic foreign keys were remapped to reused destination IDs. Original user IDs were retained.

Two imported EEE curriculum versions were adjusted from 1 → 2 and 2 → 3 to retain the development curriculum at version 1. The separate Computer Engineering curriculum remained version 1. The faculty level-adviser link and associated flags were restored within the academic transaction.

## Remaining limitations

- `AcademicWorkspace.isReady` remains **false**, as it was before this transfer. The current academic access guard can therefore still reject e-learning requests until wider workspace provisioning is reviewed and completed. This transfer does not enable readiness or change institution feature flags.
- Production AI ingestion status was reset in copied material rows; no remote AI jobs or ingestion receipts were recreated. Copied chat history includes six conversations and seventeen messages; pending locks/tokens were cleared.
- Two already-expired Stewart attachment metadata records were copied. Their external AI-service attachment binaries were not transferred.
- No live sessions, OAuth tokens, password-reset tokens, unrelated marketplace/productivity data, or other users’ accounts were imported. All seven copied classroom sessions were already ended.
- These are development copies. Later production updates will not synchronize automatically.

## Verification

- All five destination accounts were re-read; password-hash equality was checked without exposing hashes. Roles, administrator flags and verified memberships matched.
- Fresh queries confirmed expected row counts across all 27 selected academic tables, profile institution ownership, the faculty adviser link and test storage bucket references.
- Every course file was downloaded from test storage and compared byte-for-byte with its production download.
- Academic foreign-key checks completed at transaction commit. Source dependency traversal refused other-user private records.
- The temporary private transfer snapshot containing source account hashes and chat contents was removed after successful verification.

[Machine-readable receipt](owner-production-to-development-2026-12-20.json).
