// One lecturer's page in the institution admin area: everything the university has about them, and what they and others
// did. What they write, buy or plan (Productivity, Marketplace, chats with the assistant) is not shown.
import { prisma } from "@/lib/database/prisma";
import { notFound } from "@/lib/service-error";
import type { SchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { liveAdvising } from "@/services/e-learning/hod-appointments/hod-appointments.service";
import { activityPage, type ActivityItem } from "./person-activity";

async function findStaff(admin: SchoolAdmin, id: string) {
  const staff = await admin.db.staffRecord.findFirst({ where: { id }, include: { department: { include: { college: true } } } });
  if (!staff) throw notFound("This lecturer is no longer on your list.");
  return staff;
}
const PERIOD = { semester: { select: { name: true, startDate: true, academicSession: { select: { name: true } } } } } as const;

export async function getStaffDetails(admin: SchoolAdmin, id: string) {
  const staff = await findStaff(admin, id), { userId } = staff;
  const [account, lastSignIn, hod, dapu, advising, teaching] = await Promise.all([
    userId ? prisma.user.findUnique({ where: { id: userId }, select: { email: true, createdAt: true, disabledAt: true, institutionMembership: { select: { createdAt: true, staffStatus: true } } } }) : null,
    userId ? prisma.signIn.findFirst({ where: { userId }, orderBy: { createdAt: "desc" }, select: { createdAt: true, method: true } }) : null,
    userId ? admin.db.hodProfile.findUnique({ where: { userId }, select: { department: { select: { name: true } } } }) : null,
    userId ? admin.db.dapuProfile.findUnique({ where: { userId }, select: { id: true } }) : null,
    userId ? admin.db.levelAdvisorAssignment.findMany({ where: liveAdvising(userId), select: { level: true, programme: { select: { name: true } } } }) : [],
    userId ? admin.db.courseOfferingLecturer.findMany({ where: { facultyUserId: userId }, select: { role: true, courseOffering: { select: { ...PERIOD, curriculumCourse: { select: { course: { select: { code: true, title: true } } } } } } } }) : [],
  ]);
  const periods = new Map<string, { period: string; starts: number; courses: Map<string, { code: string; title: string }> }>();
  for (const { courseOffering: { semester, curriculumCourse: { course } } } of teaching) {
    const period = semester ? `${semester.academicSession.name} · ${semester.name}` : "No semester set";
    const group = periods.get(period) ?? { period, starts: semester?.startDate?.getTime() ?? 0, courses: new Map() };
    group.courses.set(course.code, course);
    periods.set(period, group);
  }
  return {
    id, userId: account ? userId : null, firstName: staff.firstName, lastName: staff.lastName, otherNames: staff.otherNames,
    name: [staff.firstName, staff.otherNames, staff.lastName].filter(Boolean).join(" "), email: account?.email ?? staff.email,
    staffId: staff.staffId, department: staff.department.name, college: staff.department.college.name, addedAt: staff.createdAt.toISOString(),
    role: dapu ? "DAPU" as const : hod ? "HOD" as const : "Lecturer" as const, hodOf: hod?.department.name ?? null,
    advises: advising.map((row) => `${row.programme.name}, ${row.level} Level`),
    account: account && { joinedAt: (account.institutionMembership?.createdAt ?? account.createdAt).toISOString(), closed: !!account.disabledAt, approved: account.institutionMembership?.staffStatus === "APPROVED",
      lastSignIn: lastSignIn && { at: lastSignIn.createdAt.toISOString(), method: lastSignIn.method } },
    courses: [...periods.values()].sort((a, b) => b.starts - a.starts).map(({ period, courses }) => ({ period, courses: [...courses.values()].sort((a, b) => a.code.localeCompare(b.code)) })),
  };
}
export type StaffDetails = Awaited<ReturnType<typeof getStaffDetails>>;

/** One page of what the lecturer did (also as HOD or DAPU), and of what others did about them, newest first. */
export async function listStaffActivity(admin: SchoolAdmin, id: string, wanted = 1) {
  const staff = await findStaff(admin, id), { userId } = staff, name = `${staff.firstName} ${staff.lastName}`;
  const [account, materials] = await Promise.all([
    userId ? prisma.user.findUnique({ where: { id: userId }, select: { createdAt: true, institutionMembership: { select: { createdAt: true } } } }) : null,
    // At most a few for each week they teach, so these are read whole.
    userId ? admin.db.courseMaterial.findMany({ where: { uploadedByFacultyUserId: userId }, select: { id: true, title: true, createdAt: true, courseOffering: { select: { curriculumCourse: { select: { course: { select: { code: true } } } } } } } }) : [],
  ]);
  const items: ActivityItem[] = [{ id: "added", kind: "change", at: staff.createdAt.toISOString(), what: "Added to the staff list", detail: null, who: "Your university" }];
  if (account) items.push({ id: "joined", kind: "account", at: (account.institutionMembership?.createdAt ?? account.createdAt).toISOString(), what: "Signed up", detail: null, who: name });
  items.push(...materials.map((row) => ({ id: row.id, kind: "material" as const, at: row.createdAt.toISOString(), what: "Uploaded a course material", detail: `${row.courseOffering.curriculumCourse.course.code} · ${row.title}`, who: name })));
  return activityPage(admin, { userId, name, items, wanted, logs: { OR: [{ targetType: "StaffRecord", targetId: id }, ...(userId ? [{ targetType: "User", targetId: userId }, { adminId: userId }] : [])] } });
}
