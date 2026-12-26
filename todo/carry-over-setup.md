# Carry-over setup

A student's level is worked out from their year of admission and the current session, unless the student list gives a
level (`src/services/e-learning/student-management/student-records.ts`). That is wrong for a student who has to repeat a
level. Their level adviser decides who carries over.

Today a level is only set at sign-up or when the list is uploaded. Nothing moves students up when a new session starts,
so the two parts below go together.

- [ ] Decide with the universities what "carries over" means: repeating the whole level, or moving up while retaking some courses.
- [ ] Level adviser: a list of their level's students at the end of a session, to mark who carries over, with a reason.
- [ ] Save the decision per student and session, with who made it, and show it in the audit log.
- [ ] A student who carries over goes one level behind their admission year (`StudentRecord.levelShift` minus 1), and stays behind each year after.
- [ ] When a new session becomes current, set every student's level again: one level up, except those who carry over or are on their programme's last level.
- [ ] Decide what an uploaded list does to a carry-over. Today an empty level in the file removes the shift, so uploading again would undo it.
- [ ] Courses to retake show in the student's course registration.
- [ ] Tell the student when their level is held back.

Related, also not built: adding, editing or removing one person on the student or staff list without uploading a file.
