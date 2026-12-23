import "@tests/helpers/env";
import { signInAs } from "@tests/helpers/session";
import { after, before, it, mock } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/database/prisma";
import { elearningDb } from "@/lib/database/elearning";
import { courseScenario } from "@tests/helpers/elearning-fixtures";
import { assignOrChangeLevelAdvisor, unassignLevelAdvisor } from "@/services/e-learning/level-advisory/appointments.service";
import { ServiceError } from "@/lib/service-error";
import { requireElearningRole, requireElearningSession, requireStudentProfile, requireFacultyProfile, requireHodProfile, requireDapuProfile, requireLevelAdviserProfile } from "@/services/e-learning/shared/auth";
import { scopeAcademicDatabase } from "@/services/e-learning/tenancy/database";

mock.module("next/cache", { namedExports: { revalidatePath() {} } });
const roles = ["student", "faculty", "hod", "dapu"] as const;
type AcademicRole = typeof roles[number];
const users = new Map<AcademicRole, { id: string; email: string; role: AcademicRole }>();
let institutionId: string;
const rejects = (status: number) => (e: unknown) => e instanceof ServiceError && e.status === status;
before(async () => {
  const scenario = await courseScenario({ institutionalIdentity: true });
  const member = await prisma.institutionMembership.findUniqueOrThrow({ where: { userId: scenario.studentId } });
  institutionId = member.institutionId;
  const student = await prisma.user.findUniqueOrThrow({ where: { id: scenario.studentId } });
  const faculty = await prisma.user.findUniqueOrThrow({ where: { id: scenario.lecturerId } });
  users.set("student", { id: student.id, email: student.email, role: "student" });
  users.set("faculty", { id: faculty.id, email: faculty.email, role: "faculty" });
  const profile = await elearningDb.studentProfile.findUniqueOrThrow({ where: { userId: student.id } });
  for (const role of ["hod", "dapu"] as const) {
    const user = await prisma.user.create({ data: { email: `${randomUUID()}@academic.example.test`, firstName: "Synthetic", lastName: role, password: "test-only", role,
      institutionMembership: { create: { institutionId, requestedRole: role, emailVerifiedAt: new Date() } } } });
    if (role === "hod") await elearningDb.hodProfile.create({ data: { userId: user.id, departmentId: profile.departmentId } });
    else await elearningDb.dapuProfile.create({ data: { userId: user.id } });
    users.set(role, { id: user.id, email: user.email, role });
  }
});
after(async () => { signInAs(null); await Promise.all([prisma.$disconnect(), elearningDb.$disconnect()]); });

it("requires authentication and checks each academic role against all four portal roles", async () => {
  signInAs(null); await assert.rejects(requireElearningSession(), rejects(401));
  for (const role of roles) {
    signInAs(users.get(role)!);
    const session = await requireElearningSession();
    assert.equal(session.user.id, users.get(role)!.id);
    for (const allowed of roles) {
      if (allowed === role) assert.equal((await requireElearningRole([allowed])).user.role, role);
      else await assert.rejects(requireElearningRole([allowed]), rejects(403));
    }
  }
});
it("resolves existing student, faculty, HOD and DAPU profiles and enforces adviser responsibility", async () => {
  const guards = { student: requireStudentProfile, faculty: requireFacultyProfile, hod: requireHodProfile, dapu: requireDapuProfile };
  for (const role of roles) {
    signInAs(users.get(role)!); const session = await requireElearningSession();
    assert.equal((await guards[role](session)).userId, session.user.id);
  }
  signInAs(users.get("faculty")!); const session = await requireElearningSession();
  await assert.rejects(requireLevelAdviserProfile(session), rejects(403));
  const student = await elearningDb.studentProfile.findUniqueOrThrow({ where: { userId: users.get("student")!.id } });
  const hod = await elearningDb.hodProfile.findUniqueOrThrow({ where: { userId: users.get("hod")!.id } });
  // The adviser role follows the current session of the lecturer's own school.
  const current = await elearningDb.academicSession.findFirst({ where: { isCurrent: true, institutionId } });
  const academicSession = current ?? await elearningDb.academicSession.create({ data: { institutionId, name: `Role-adviser-${randomUUID()}`, isCurrent: true } });
  const assigned = await assignOrChangeLevelAdvisor({ institutionId, db: scopeAcademicDatabase(institutionId) }, hod, { programmeId: student.programmeId!, level: student.level, academicSessionId: academicSession.id, facultyUserId: session.user.id });
  try { assert.equal((await requireLevelAdviserProfile(session)).isLevelAdviser, true); }
  finally {
    await unassignLevelAdvisor({ institutionId, db: scopeAcademicDatabase(institutionId) }, hod, assigned.assignmentId, session.user.id);
    if (!current) await elearningDb.academicSession.update({ where: { id: academicSession.id }, data: { isCurrent: false } });
  }
});
it("rechecks revoked membership, email verification, changed roles and suspended institutions", async () => {
  const user = users.get("student")!; signInAs(user);
  const where = { userId: user.id };
  try {
    await prisma.institutionMembership.update({ where, data: { isActive: false } });
    await assert.rejects(requireElearningSession(), rejects(403));
    await prisma.institutionMembership.update({ where, data: { isActive: true, emailVerifiedAt: null } });
    await assert.rejects(requireElearningSession(), rejects(403));
    await prisma.institutionMembership.update({ where, data: { emailVerifiedAt: new Date(), requestedRole: "faculty" } });
    await assert.rejects(requireElearningSession(), rejects(403));
    await prisma.institutionMembership.update({ where, data: { requestedRole: "student" } });
    await prisma.user.update({ where: { id: user.id }, data: { role: "faculty" } });
    await assert.rejects(requireElearningSession(), rejects(403));
    await prisma.user.update({ where: { id: user.id }, data: { role: "student" } });
    await prisma.institution.update({ where: { id: institutionId }, data: { isActive: false } });
    await assert.rejects(requireElearningSession(), rejects(403));
  } finally {
    await prisma.institution.update({ where: { id: institutionId }, data: { isActive: true } });
    await prisma.user.update({ where: { id: user.id }, data: { role: "student" } });
    await prisma.institutionMembership.update({ where, data: { isActive: true, emailVerifiedAt: new Date(), requestedRole: "student" } });
  }
});
it("an admin role cannot substitute for an academic role or grant another portal", async () => {
  signInAs({ ...users.get("student")!, role: "super_admin" });
  await assert.rejects(requireElearningRole(["dapu"]), rejects(403));
  for (const role of ["admin", "super_admin", "institution_admin"]) {
    signInAs({ ...users.get("student")!, role });
    await assert.rejects(requireElearningSession(), rejects(403));
  }
});
it("denies direct cross-role server actions before they can change academic records", async () => {
  const student = await import("@/features/e-learning/student/course-control/actions");
  const dapu = await import("@/features/e-learning/dapu/dashboard/actions");
  const faculty = await import("@/features/e-learning/faculty/results/[courseId]/actions");
  const hod = await import("@/features/e-learning/hod/approvals/actions");
  const actions = [
    { role: "student", run: () => student.registerCoursesAction([]) },
    { role: "dapu", run: () => dapu.createSessionAction(new FormData()) },
    { role: "faculty", run: () => faculty.updateResultAction(new FormData()) },
    { role: "hod", run: () => hod.approveRegistrationAction(new FormData()) },
  ];
  for (const action of actions) for (const role of roles) {
    if (role === action.role) continue;
    signInAs(users.get(role)!);
    await assert.rejects(action.run(), rejects(403), `${role} must not execute ${action.role} action`);
  }
});
