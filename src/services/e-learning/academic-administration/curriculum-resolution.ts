import type { AcademicTransaction } from "../tenancy/database";
import type { Prisma } from "@/generated/prisma-elearning";
import { requireAcademicOperations } from "./readiness";
import { conflict } from "@/lib/service-error";

export async function assignedCourseFilter(scope: { institutionId: string; db: AcademicTransaction }, sessionId: string, semesterId: string, programmeId: string, level: number): Promise<Prisma.CurriculumCourseWhereInput> {
  const [assignment, semester] = await Promise.all([
    scope.db.curriculumAssignment.findUnique({ where: { institutionId_academicSessionId_level: { institutionId: scope.institutionId, academicSessionId: sessionId, level } } }),
    scope.db.semester.findUnique({ where: { id: semesterId } }),
  ]);
  if (!semester || semester.academicSessionId !== sessionId) return { id: "__unassigned_curriculum__" };
  if (!assignment) {
    // Pre-blueprint schools used a single published programme/session curriculum.
    // Preserve that exact legacy context only when it is unambiguous; never guess
    // a reusable version or choose between multiple published versions.
    const legacy = await scope.db.curriculum.findMany({where:{programmeId,academicSessionId:sessionId,semesterId,status:"PUBLISHED",isActive:true},select:{id:true},take:2});
    return legacy.length === 1 ? { curriculumId:legacy[0].id, level, isActive:true, course:{isActive:true}, curriculum:{status:"PUBLISHED"} } : { id:"__unassigned_curriculum__" };
  }
  return { curriculumId: assignment.curriculumId, programmeId, level, isActive: true, course: { isActive: true }, curriculum: { status: "PUBLISHED" }, ...(semester.semesterSlotId ? { semesterSlotId: semester.semesterSlotId } : { semesterSlot: { name: semester.name } }) };
}

export const offeringPeriodFilter = (sessionId: string, semesterId: string): Prisma.CourseOfferingWhereInput => ({ OR: [
  { semesterId, semester: { academicSessionId: sessionId } },
  { semesterId: null, curriculumCourse: { curriculum: { academicSessionId: sessionId, semesterId } } },
] });

/** A reusable allocation becomes a distinct teaching instance for each semester; historical instances stay separate. */
export async function offeringForCurrentAllocation(scope: { institutionId: string; db: AcademicTransaction }, curriculumCourseId: string) {
  await requireAcademicOperations(scope);
  const cc = await scope.db.curriculumCourse.findUnique({ where: { id: curriculumCourseId }, include: { curriculum: true, semesterSlot: true } });
  if (!cc) throw conflict("Allocation not found.");
  const active = await scope.db.semester.findFirst({ where: { isCurrent: true, academicSession: { isCurrent: true, completedAt: null } } });
  const semesterId = cc.curriculum.semesterId ?? active?.id;
  if (!semesterId || !active || semesterId !== active.id) throw conflict("Use the active semester before assigning lecturers.");
  const assigned = await scope.db.curriculumAssignment.findUnique({ where: { institutionId_academicSessionId_level: { institutionId: scope.institutionId, academicSessionId: active.academicSessionId, level: cc.level } } });
  if (assigned?.curriculumId !== cc.curriculumId) throw conflict("This allocation does not belong to the curriculum assigned to this level.");
  if (!cc.curriculum.semesterId) {
    if (!cc.programmeId || !active || cc.semesterSlotId !== active.semesterSlotId) throw conflict("This allocation does not belong to the active semester.");
    const assignment = await scope.db.curriculumAssignment.findUnique({ where: { institutionId_academicSessionId_level: { institutionId: scope.institutionId, academicSessionId: active.academicSessionId, level: cc.level } } });
    if (assignment?.curriculumId !== cc.curriculumId) throw conflict("This curriculum is not assigned to this level in the active session.");
  }
  return scope.db.courseOffering.upsert({ where: { institutionId_curriculumCourseId_semesterId: { institutionId: scope.institutionId, curriculumCourseId, semesterId } }, update: {}, create: { curriculumCourseId, semesterId } });
}
