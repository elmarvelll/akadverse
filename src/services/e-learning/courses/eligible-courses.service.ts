import type { AcademicTransactionScope } from "../tenancy/context";
import type { CurrentAcademicContext } from "../shared/academic-calendar";
import { assignedCourseFilter, offeringPeriodFilter } from "../academic-administration/curriculum-resolution";
import { resolveIdentities, fullName } from "../shared/identity";
import type { RegisteredCourse } from "./registered-courses.service";
import { forbidden } from "@/lib/service-error";

type Scope = AcademicTransactionScope;
export interface EligibleLearningCourse extends RegisteredCourse { allocationId: string; offeringIds: string[]; programmeId: string; }

/** Active assigned curriculum, not registration approval, is the source of learning access.
 * Electives require an explicit choice in the student's own submitted selection. No arbitrary
 * elective or carryover is inferred. Published passes exclude repeat learning allocations.
 * There is no prerequisite/group-policy model in this schema; none is invented here.
 */
export async function getStudentEligibleCourses(scope: Scope, studentUserId: string, context: CurrentAcademicContext, { includeLecturerNames = true } = {}): Promise<EligibleLearningCourse[]> {
  const { session, semester } = context;
  if (!session || !semester || !session.isCurrent || !session.isActive || session.completedAt || !semester.isCurrent || !semester.isActive || semester.completedAt || semester.academicSessionId !== session.id) return [];
  const profile = await scope.db.studentProfile.findUnique({ where: { userId: studentUserId } });
  if (!profile?.programmeId) return [];
  const [currentFilter, selection, results] = await Promise.all([
    assignedCourseFilter(scope, session.id, semester.id, profile.programmeId, profile.level),
    scope.db.courseRegistration.findUnique({ where: { studentUserId_academicSessionId_semesterId: { studentUserId, academicSessionId: session.id, semesterId: semester.id } }, select: { items: { select: { courseId: true } } } }),
    scope.db.result.findMany({ where: { studentUserId, status: "PUBLISHED" }, select: { courseId: true, gradePoint: true, academicSessionId: true, semester: { select: { semesterSlotId: true } } }, orderBy: { updatedAt: "desc" } }),
  ]);
  const passed = new Set(results.filter(r => r.gradePoint !== null && r.gradePoint > 0).map(r => r.courseId));
  const chosen = new Set(selection?.items.map(i => i.courseId) ?? []);
  const failed = [...new Set(results.filter(r => r.gradePoint === 0 && !passed.has(r.courseId)).map(r => r.courseId))];
  // Outstanding courses must still have an authorized published allocation in the
  // current period; an old result alone never authorizes an unrelated offering.
  const carryovers = failed.length ? await scope.db.curriculumAssignment.findMany({ where: { academicSessionId: session.id, level: { lt: profile.level } }, select: { curriculumId: true, level: true } }) : [];
  const rows = await scope.db.curriculumCourse.findMany({
    where: { OR: [currentFilter, ...carryovers.map(a => ({ curriculumId: a.curriculumId, level: a.level, programmeId: profile.programmeId, courseId: { in: failed }, isActive: true, course: { isActive: true }, curriculum: { status: "PUBLISHED" as const }, ...(semester.semesterSlotId ? { semesterSlotId: semester.semesterSlotId } : { semesterSlot: { name: semester.name } }) }))] },
    include: { course: { include: { department: true } }, offerings: { where: offeringPeriodFilter(session.id, semester.id), include: { lecturers: { select: { facultyUserId: true, role: true } } }, orderBy: { id: "asc" } } },
    orderBy: [{ course: { code: "asc" } }, { id: "asc" }],
  });
  const applicable = rows.filter(r => !passed.has(r.courseId) && (r.courseType === "CORE" || chosen.has(r.courseId) || failed.includes(r.courseId)));
  // A shared course can have both a present-level and an outstanding allocation.
  // Prefer the present cohort's allocation and show the course only once.
  const seen = new Set<string>();
  const eligible = applicable.sort((a,b)=>Number(b.level===profile.level)-Number(a.level===profile.level)).filter(row=>{if(seen.has(row.courseId))return false;seen.add(row.courseId);return true;});
  const names = await resolveIdentities(includeLecturerNames ? eligible.flatMap(r => r.offerings.flatMap(o => o.lecturers.map(l => l.facultyUserId))) : []);
  return eligible.map(row => ({ id: row.courseId, allocationId: row.id, offeringIds: row.offerings.map(o => o.id), offeringId: row.offerings[0]?.id ?? null, programmeId: profile.programmeId!, code: row.course.code, title: row.course.title, creditUnits: row.creditUnits, level: row.level, courseType: row.courseType, description: row.course.description, sessionName: session.name, semesterName: semester.name, departmentName: row.course.department?.name ?? "Shared", lecturerName: includeLecturerNames && row.offerings.some(o => o.lecturers.length) ? [...new Set(row.offerings.flatMap(o => o.lecturers.map(l => fullName(names.get(l.facultyUserId)))))].join(", ") : null }));
}

export async function canAccessCourseLearning(scope: Scope, studentId: string, offering: { id: string; curriculumCourse: { courseId: string } }) {
  const { getCurrentAcademicContext } = await import("../shared/academic-calendar");
  const context = await getCurrentAcademicContext(scope);
  if (context && (await getStudentEligibleCourses(scope, studentId, context, { includeLecturerNames: false })).some(c => c.id === offering.curriculumCourse.courseId && c.offeringIds.includes(offering.id))) return true;
  // Preserve previously authorized archived material access. Current-period rejection
  // never becomes a fallback; historical access still requires official approval.
  const archived = await scope.db.courseOffering.findUnique({ where: { id: offering.id }, include: { semester: { include: { academicSession: true } }, curriculumCourse: { include: { curriculum: { include: { semester: true, academicSession: true } } } } } });
  if (!archived) return false;
  const allocation = archived.curriculumCourse;
  const semester = archived.semester ?? allocation.curriculum.semester;
  const session = archived.semester?.academicSession ?? allocation.curriculum.academicSession;
  if (!semester || !session || semester.academicSessionId !== session.id || semester.isCurrent && semester.isActive && !semester.completedAt && session.isCurrent && session.isActive && !session.completedAt) return false;
  const profile = await scope.db.studentProfile.findUnique({ where: { userId: studentId } });
  if (!profile?.programmeId || profile.programmeId !== (allocation.programmeId ?? allocation.curriculum.programmeId)) return false;
  const assignment = await scope.db.curriculumAssignment.findUnique({ where: { institutionId_academicSessionId_level: { institutionId: scope.institutionId, academicSessionId: session.id, level: allocation.level } } });
  if (assignment ? assignment.curriculumId !== allocation.curriculumId : allocation.curriculum.academicSessionId !== session.id || allocation.curriculum.semesterId !== semester.id) return false;
  return !!await scope.db.courseRegistration.findFirst({ where: { studentUserId: studentId, academicSessionId: session.id, semesterId: semester.id, status: "APPROVED", items: { some: { courseId: allocation.courseId } } }, select: { id: true } });
}
export async function assertStudentLearningAccess(scope: Scope, studentId: string, offering: Parameters<typeof canAccessCourseLearning>[2]) {
  if (!(await canAccessCourseLearning(scope, studentId, offering))) throw forbidden("This course offering is not eligible for your learning access.");
}
