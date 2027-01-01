// Editing and deleting one student on the university's list. The same checks as an upload (student-csv.ts). Someone who
// has signed up gets the corrected details on their account too, and deleting them closes it: they are signed out and can't
// sign in, but their registrations, results and orders stay. Uploading them again opens it again (student-import.service.ts).
import { prisma } from "@/lib/database/prisma";
import { badRequest, conflict, notFound } from "@/lib/service-error";
import { recordAudit } from "@/services/audit/record-audit";
import type { SchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { levelsFor } from "@/services/e-learning/shared/levels";
import { currentAcademicYear, levelInYear, shiftFor } from "@/services/e-learning/student-management/student-records";
import { auditAcademicChange, isUniqueViolation } from "./shared";
import { renameAccounts } from "./list-import";
import { checkStudent, sentence } from "./student-csv";
import { studentDomain } from "./student-import.service";

async function findStudent(admin: SchoolAdmin, id: string) {
  const student = await admin.db.studentRecord.findFirst({ where: { id }, include: { programme: { select: { durationYears: true } } } });
  if (!student) throw notFound("This student is no longer on your list.");
  return student;
}
const fullName = (row: { firstName: string; lastName: string }) => `${row.firstName} ${row.lastName}`;

/** What the edit form needs: the student as saved, and the programmes to choose from. */
export async function getStudentForEdit(admin: SchoolAdmin, id: string) {
  const student = await findStudent(admin, id);
  const [programmes, domain, year, account, profile] = await Promise.all([
    admin.db.programme.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, code: true, durationYears: true } }),
    studentDomain(admin.institutionId), currentAcademicYear(admin.db),
    student.userId ? prisma.user.findUnique({ where: { id: student.userId }, select: { email: true } }) : null,
    student.userId ? admin.db.studentProfile.findUnique({ where: { userId: student.userId }, select: { level: true } }) : null,
  ]);
  return {
    student: {
      firstName: student.firstName, lastName: student.lastName, otherNames: student.otherNames ?? "", email: account?.email ?? student.email ?? "",
      admissionYear: String(student.admissionYear), programmeId: student.programmeId, regNumber: student.regNumber ?? "", matricNumber: student.matricNumber ?? "",
      level: String(profile?.level ?? levelInYear(student, student.programme.durationYears, year)),
    },
    signedUp: !!student.userId, domain,
    programmes: programmes.map(({ durationYears, ...programme }) => ({ ...programme, levels: levelsFor(durationYears) })),
  };
}
export type StudentForEdit = Awaited<ReturnType<typeof getStudentForEdit>>;

export async function updateStudent(admin: SchoolAdmin, id: string, input: Record<string, unknown>) {
  const current = await findStudent(admin, id);
  const text = (key: string) => typeof input[key] === "string" ? input[key].trim().replace(/\s+/g, " ") : "";
  const [programme, year] = await Promise.all([admin.db.programme.findFirst({ where: { id: text("programmeId") } }), currentAcademicYear(admin.db)]);
  if (!programme) throw badRequest("Choose a programme.");
  // The account's email is the one they sign in with, so it doesn't change here once they have signed up. A saved email
  // that stays the same is fine even if the university has changed its domain since; a new one must be on the domain.
  const sameEmail = !!current.email && text("email").toLowerCase() === current.email;
  const { row, problems } = checkStudent({ firstName: text("firstName"), lastName: text("lastName"), otherNames: text("otherNames"), email: text("email"), year: text("admissionYear"),
    programme: programme.name, reg: text("regNumber"), matric: text("matricNumber"), level: text("level") }, current.userId || sameEmail ? null : await studentDomain(admin.institutionId));
  if (problems.length) throw badRequest(sentence(problems));
  const levels = levelsFor(programme.durationYears);
  if (!row.level || !levels.includes(row.level)) throw badRequest(`Choose a level. ${programme.name} has 100 to ${levels.at(-1)} Level.`);

  const { admissionYear, regNumber, matricNumber } = row;
  const email = current.userId ? current.email : row.email;
  // Keeps the student's own shift (direct entry, say) while it still gives this level; otherwise only a level the year doesn't give needs one.
  const shifts = admissionYear === current.admissionYear ? [current.levelShift, 0] : [0];
  const levelShift = shifts.find((shift) => levelInYear({ admissionYear, levelShift: shift }, programme.durationYears, year) === row.level) ?? shiftFor(row.level, admissionYear, year);
  const data = { firstName: row.firstName, lastName: row.lastName, otherNames: row.otherNames, email, admissionYear, programmeId: programme.id, regNumber, matricNumber, levelShift };

  const others = await admin.db.studentRecord.findMany({ where: { id: { not: id }, OR: [...(email ? [{ email }] : []), ...(regNumber ? [{ regNumber }] : []), ...(matricNumber ? [{ matricNumber }] : [])] } });
  for (const other of others) {
    const what = email && other.email === email ? `School email ${email}` : regNumber && other.regNumber === regNumber ? `Reg no ${regNumber}` : `Matric no ${matricNumber}`;
    throw conflict(`${what} already belongs to ${fullName(other)}.`);
  }
  try {
    await admin.db.$transaction(async (tx) => {
      // They may have signed up, or been deleted, since the form opened.
      const saved = await tx.studentRecord.updateMany({ where: { id, userId: current.userId }, data });
      if (saved.count !== 1) throw conflict("This student changed while you were editing. Close this and open it again.");
      if (current.userId) await tx.studentProfile.updateMany({ where: { userId: current.userId }, data: { programmeId: programme.id, departmentId: programme.departmentId, level: row.level!, matricNumber } });
    });
  } catch (error) {
    if (isUniqueViolation(error)) throw conflict("That school email, reg no or matric no is already used by another student.");
    throw error;
  }
  await renameAccounts([{ userId: current.userId, data }]);
  const changed = (Object.keys(data) as (keyof typeof data)[]).filter((key) => current[key] !== data[key]);
  if (changed.length) await auditAcademicChange(admin, { action: "STUDENT_EDITED", targetType: "StudentRecord", targetId: id, before: { name: fullName(current) }, after: { name: fullName(data), changed } });
  return { saved: id };
}

export async function deleteStudent(admin: SchoolAdmin, id: string) {
  const { userId, firstName, lastName, email } = await findStudent(admin, id);
  // The account first: if the list can't be reached after that, the student is still on it and deleting again finishes.
  if (userId) await prisma.$transaction(async (tx) => {
    const now = new Date();
    const closed = await tx.institutionMembership.updateMany({ where: { userId, institutionId: admin.institutionId, user: { role: "student" } }, data: { isActive: false } });
    if (closed.count) await tx.user.updateMany({ where: { id: userId, disabledAt: null }, data: { disabledAt: now, sessionsRevokedAt: now } });
  });
  const deleted = await admin.db.studentRecord.deleteMany({ where: { id, userId } });
  if (deleted.count !== 1) throw conflict("This student changed while you were deleting them. Refresh the list and try again.");
  await recordAudit(prisma, { actorId: admin.userId, actorRole: "institution_admin", institutionId: admin.institutionId, action: "STUDENT_DELETED", targetType: "StudentRecord", targetId: id, before: { name: fullName({ firstName, lastName }), email, signedUp: !!userId } });
  return { deleted: id };
}
