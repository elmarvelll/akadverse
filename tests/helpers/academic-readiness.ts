import type { PrismaClient } from "@/generated/prisma-elearning";
type FixtureDatabase = Pick<PrismaClient, "academicSession" | "academicWorkspace" | "semesterSlot" | "semester" | "programme" | "course" | "curriculum" | "curriculumCourse" | "curriculumAssignment">;
import { levelsFor } from "@/services/e-learning/shared/levels";

/** Seed complete curriculum coverage for an isolated test school's existing active period. */
export async function prepareAcademicOperations(db: FixtureDatabase, institutionId: string, sessionId: string, actorUserId: string) {
  const session = await db.academicSession.findUniqueOrThrow({ where: { id: sessionId, institutionId }, include: { semesters: { orderBy: { sequence: "asc" } } } });
  const workspace = await db.academicWorkspace.findUniqueOrThrow({ where: { institutionId } });
  const names = workspace.semesterNames.length ? workspace.semesterNames : session.semesters.map(s => s.name);
  await db.academicWorkspace.update({ where: { institutionId }, data: { semesterNames: names } });
  const slots = [];
  for (const [index, name] of names.entries()) {
    const slot = await db.semesterSlot.upsert({ where: { institutionId_name: { institutionId, name } }, create: { institutionId, name, sequence: index + 1 }, update: {} });
    slots.push(slot);
    const semester = session.semesters.find(s => s.name === name);
    if (semester) await db.semester.update({ where: { id: semester.id }, data: { semesterSlotId: slot.id } });
    else await db.semester.create({ data: { institutionId, academicSessionId: sessionId, name, sequence: index + 1, semesterSlotId: slot.id } });
  }
  const programmes = await db.programme.findMany({ where: { institutionId } });
  const course = await db.course.findFirstOrThrow({ where: { institutionId, isActive: true } });
  const curriculum = await db.curriculum.create({ data: { institutionId, name: "Fixture operational coverage", createdByUserId: actorUserId, status: "PUBLISHED", publishedAt: new Date() } });
  for (const programme of programmes) for (const level of levelsFor(programme.durationYears)) for (const slot of slots) {
    await db.curriculumCourse.create({ data: { institutionId, curriculumId: curriculum.id, courseId: course.id, programmeId: programme.id, semesterSlotId: slot.id, level, creditUnits: course.creditUnits } });
  }
  const levels = [...new Set(programmes.flatMap(p => levelsFor(p.durationYears)))];
  for (const level of levels) await db.curriculumAssignment.create({ data: { institutionId, academicSessionId: sessionId, level, curriculumId: curriculum.id, assignedByUserId: actorUserId } });
  return curriculum;
}
