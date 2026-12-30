// tests/helpers/staff-fixtures.ts
//
// A fake school for staff approval and HOD tests (roles plan, phase 5): a ready workspace, one college with two
// departments, and helpers that make lecturers, DAPU and institution admins in it. Every email contains the tag
// and ends in .test, so removeTestData(tag) and cleanStaffSchool() delete all of it.

import { prisma } from "@/lib/database/prisma";
import { elearningDb } from "@/lib/database/elearning";
import { scopeAcademicDatabase } from "@/services/e-learning/tenancy/database";
import { createTestInstitution, testDomain } from "./institution-fixtures";

export async function staffSchool(tag: string, label: string) {
  const institution = await createTestInstitution(tag, label, { elearningEnabled: true, stage: "STAFF_OPEN" });
  await elearningDb.academicWorkspace.create({ data: { institutionId: institution.id, isReady: true } });
  const db = scopeAcademicDatabase(institution.id);
  const college = await db.college.create({ data: { code: `C${label}`.toUpperCase().slice(0, 20), name: `College ${label} ${tag}` } });
  const science = await db.department.create({ data: { code: `SCI${label}`.toUpperCase(), name: `Science ${label}`, collegeId: college.id } });
  const arts = await db.department.create({ data: { code: `ART${label}`.toUpperCase(), name: `Arts ${label}`, collegeId: college.id } });
  const programme = await db.programme.create({ data: { code: `PRG${label}`.toUpperCase(), name: `Programme ${label}`, departmentId: science.id } });
  const domain = testDomain(`staff-${label}`, tag);
  let count = 0;

  /** A user of this school with a membership; lecturers get a profile in `departmentId`. */
  async function member(role: "faculty" | "dapu" | "hod" | "institution_admin" | "student", staffStatus: "PENDING" | "APPROVED" | "REJECTED", departmentId?: string) {
    count++;
    const user = await prisma.user.create({ data: {
      email: `${role}-${count}-${tag}@${domain}`, firstName: `${role}${count}`, lastName: label, password: "unusable", role,
      institutionMembership: { create: { institutionId: institution.id, requestedRole: role, emailVerifiedAt: new Date(), staffStatus } },
    } });
    if (role === "faculty" && departmentId) await db.facultyProfile.create({ data: { userId: user.id, departmentId } });
    if (role === "dapu") await db.dapuProfile.create({ data: { userId: user.id } });
    return user.id;
  }
  return { institution, db, college, science, arts, programme, member };
}

/** Deletes the E-Learning rows a staffSchool made (Core rows go with removeTestData). */
export async function cleanStaffSchool(institutionId: string) {
  const db = scopeAcademicDatabase(institutionId);
  await db.departmentMerge.deleteMany({});
  await db.result.deleteMany({});
  await db.courseRegistrationItem.deleteMany({});
  await db.courseRegistration.deleteMany({});
  await db.academicTimeFrame.deleteMany({});
  await db.curriculumCourse.deleteMany({});
  await db.curriculum.deleteMany({});
  await db.course.deleteMany({});
  await db.studentProfile.deleteMany({});
  await db.facultyProfile.updateMany({ data: { levelAdvisorId: null, isLevelAdviser: false, levelAdviserOf: null } });
  await db.levelAdvisorAssignmentChange.deleteMany({});
  await db.levelAdvisorAssignment.deleteMany({});
  await db.hodProfile.deleteMany({});
  await db.facultyProfile.deleteMany({});
  await db.dapuProfile.deleteMany({});
  await db.semester.deleteMany({});
  await db.semesterSlot.deleteMany({});
  await db.academicSession.deleteMany({});
  await db.programme.deleteMany({});
  await db.department.deleteMany({});
  await db.college.deleteMany({});
  await elearningDb.academicWorkspace.deleteMany({ where: { institutionId } });
}
