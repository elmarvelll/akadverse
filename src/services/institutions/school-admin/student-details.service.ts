// One student's page in the institution admin area: everything the university has about them, and what they and others
// did. What they write, buy or plan (Productivity, Marketplace, chats with the assistant) and their grades are not shown.
import { prisma } from "@/lib/database/prisma";
import { notFound } from "@/lib/service-error";
import type { SchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { currentAcademicYear, levelInYear } from "@/services/e-learning/student-management/student-records";
import { activityPage, type ActivityItem } from "./person-activity";

async function findStudent(admin: SchoolAdmin, id: string) {
  const student = await admin.db.studentRecord.findFirst({ where: { id }, include: { programme: { include: { department: { include: { college: true } } } } } });
  if (!student) throw notFound("This student is no longer on your list.");
  return student;
}
const person = (names: Map<string, string>, id: string | null, fallback: string) => (id && names.get(id)) || fallback;

export async function getStudentDetails(admin: SchoolAdmin, id: string) {
  const student = await findStudent(admin, id), { userId, programme } = student;
  const [year, account, lastSignIn, profile, registrations] = await Promise.all([
    currentAcademicYear(admin.db),
    userId ? prisma.user.findUnique({ where: { id: userId }, select: { email: true, createdAt: true, disabledAt: true, institutionMembership: { select: { createdAt: true } } } }) : null,
    userId ? prisma.signIn.findFirst({ where: { userId }, orderBy: { createdAt: "desc" }, select: { createdAt: true, method: true } }) : null,
    userId ? admin.db.studentProfile.findUnique({ where: { userId }, select: { level: true } }) : null,
    userId ? admin.db.courseRegistration.findMany({ where: { studentUserId: userId, submittedAt: { not: null } }, orderBy: { submittedAt: "desc" },
      select: { id: true, status: true, academicSession: { select: { name: true } }, semester: { select: { name: true } }, items: { select: { course: { select: { code: true, title: true } } }, orderBy: { course: { code: "asc" } } } } }) : [],
  ]);
  return {
    id, firstName: student.firstName, lastName: student.lastName, otherNames: student.otherNames,
    name: [student.firstName, student.otherNames, student.lastName].filter(Boolean).join(" "), email: account?.email ?? student.email,
    matricNumber: student.matricNumber, regNumber: student.regNumber, admissionYear: student.admissionYear,
    programme: programme.name, department: programme.department.name, college: programme.department.college.name,
    level: profile?.level ?? levelInYear(student, programme.durationYears, year), addedAt: student.createdAt.toISOString(),
    account: account && { joinedAt: (account.institutionMembership?.createdAt ?? account.createdAt).toISOString(), closed: !!account.disabledAt, lastSignIn: lastSignIn && { at: lastSignIn.createdAt.toISOString(), method: lastSignIn.method } },
    registrations: registrations.map((row) => ({ id: row.id, status: row.status as string, period: `${row.academicSession.name} · ${row.semester.name}`, courses: row.items.map(({ course }) => course) })),
  };
}
export type StudentDetails = Awaited<ReturnType<typeof getStudentDetails>>;

/** One page of what the student did, and of what others did about them, newest first. */
export async function listStudentActivity(admin: SchoolAdmin, id: string, wanted = 1) {
  const student = await findStudent(admin, id), { userId } = student;
  const logs = { OR: [{ targetType: "StudentRecord", targetId: id }, ...(userId ? [{ targetType: "User", targetId: userId }] : [])] };
  const [account, registrations] = await Promise.all([
    userId ? prisma.user.findUnique({ where: { id: userId }, select: { createdAt: true, institutionMembership: { select: { createdAt: true } } } }) : null,
    // At most a few a year, so these are read whole.
    userId ? admin.db.courseRegistration.findMany({ where: { studentUserId: userId, submittedAt: { not: null } }, include: { academicSession: { select: { name: true } }, semester: { select: { name: true } }, items: { select: { course: { select: { code: true } } } } } }) : [],
  ]);
  const staffIds = registrations.flatMap((row) => [row.adviserDecidedByUserId, row.hodDecidedByUserId]).filter((value): value is string => !!value);
  const names = new Map((staffIds.length ? await prisma.user.findMany({ where: { id: { in: staffIds }, institutionMembership: { is: { institutionId: admin.institutionId } } }, select: { id: true, firstName: true, lastName: true } }) : []).map((user) => [user.id, `${user.firstName} ${user.lastName}`]));

  const own = `${student.firstName} ${student.lastName}`;
  const items: ActivityItem[] = [{ id: "added", kind: "change", at: student.createdAt.toISOString(), what: "Added to the student list", detail: null, who: "Your university" }];
  if (account) items.push({ id: "joined", kind: "account", at: (account.institutionMembership?.createdAt ?? account.createdAt).toISOString(), what: "Signed up", detail: null, who: own });
  for (const row of registrations) {
    const period = `${row.academicSession.name} · ${row.semester.name}`;
    const add = (step: string, at: Date | null, what: string, detail: string, who: string) => { if (at) items.push({ id: `${row.id}-${step}`, kind: "registration", at: at.toISOString(), what, detail, who }); };
    const note = (text: string | null) => text ? `${period} · “${text}”` : period;
    add("sent", row.submittedAt, `Registered ${row.items.length} ${row.items.length === 1 ? "course" : "courses"}`, `${period} · ${row.items.map(({ course }) => course.code).join(", ")}`, own);
    const byHod = !!row.hodDecidedByUserId, rejected = row.status === "REJECTED";
    add("adviser", row.adviserDecidedAt, rejected && !byHod ? "Course registration rejected" : "Course registration approved by the level adviser", note(row.adviserNote), person(names, row.adviserDecidedByUserId, "Level adviser"));
    if (byHod) add("hod", row.decidedAt, `Course registration ${rejected ? "rejected" : "approved"} by the HOD`, note(row.decisionNote), person(names, row.hodDecidedByUserId, "HOD"));
  }
  return activityPage(admin, { userId, name: own, items, logs, wanted });
}
