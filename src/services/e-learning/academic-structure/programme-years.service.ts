// src/services/e-learning/academic-structure/programme-years.service.ts
//
// DAPU sets how many years each programme takes (roles plan, phase 7), 1 to 7. The programme's levels follow
// (100 up to years × 100). Shortening is refused while a level that would disappear is still in use: students on
// it, a course structure for it, or a level adviser for it in the current or a later session. Audited.

import { prisma } from "@/lib/database/prisma";
import { conflict, notFound } from "@/lib/service-error";
import { recordAudit } from "@/services/audit/record-audit";
import type { AcademicScope } from "@/services/e-learning/tenancy/context";
import { levelsFor, readProgrammeYears } from "@/services/e-learning/shared/levels";

type Dapu = AcademicScope & { userId: string };

export async function listProgrammeYears(scope: AcademicScope) {
  const programmes = await scope.db.programme.findMany({
    orderBy: [{ department: { name: "asc" } }, { name: "asc" }],
    select: { id: true, code: true, name: true, durationYears: true, department: { select: { name: true } } },
  });
  return programmes.map((programme) => ({ ...programme, levels: levelsFor(programme.durationYears) }));
}

export async function programmeYearsPage(scope: AcademicScope, search = "", requestedPage = 1) {
  const query = search.trim().slice(0, 100);
  const where = query ? { name: { contains: query, mode: "insensitive" as const } } : {};
  const total = await scope.db.programme.count({ where });
  const pages = Math.max(1, Math.ceil(total / 10));
  const page = Math.min(pages, Math.max(1, Math.trunc(requestedPage) || 1));
  const rows = await scope.db.programme.findMany({ where, orderBy: [{ name: "asc" }, { id: "asc" }], take: 10, skip: (page - 1) * 10,
    select: { id: true, code: true, name: true, durationYears: true, department: { select: { name: true } } },
  });
  return { rows: rows.map(row => ({ ...row, levels: levelsFor(row.durationYears) })), page, pages, total, search: query, start: total ? (page - 1) * 10 + 1 : 0, end: Math.min(page * 10, total) };
}

/** The highest level of this programme still in use, or 0. */
async function highestLevelInUse(scope: AcademicScope, programmeId: string) {
  const [student, structure, adviser] = await Promise.all([
    scope.db.studentProfile.aggregate({ where: { programmeId }, _max: { level: true } }),
    scope.db.curriculumCourse.aggregate({ where: { OR: [{ programmeId }, { curriculum: { programmeId } }] }, _max: { level: true } }),
    scope.db.levelAdvisorAssignment.aggregate({
      where: { programmeId, academicSession: { isActive: true, completedAt: null, OR: [{ isCurrent: true }, { startDate: { gt: new Date() } }, { startYear: { gte: new Date().getUTCFullYear() } }] } },
      _max: { level: true },
    }),
  ]);
  return Math.max(student._max.level ?? 0, structure._max.level ?? 0, adviser._max.level ?? 0);
}

/** { programmeId, years } */
export async function setProgrammeYears(dapu: Dapu, input: Record<string, unknown>) {
  const programmeId = typeof input.programmeId === "string" ? input.programmeId : "";
  const years = readProgrammeYears(input.years);
  const programme = await dapu.db.programme.findUnique({ where: { id: programmeId }, select: { id: true, name: true, durationYears: true } });
  if (!programme) throw notFound("That programme doesn't exist.");
  if (programme.durationYears === years) return { programmeId, years, changed: false };
  if (await dapu.db.academicSession.count({ where: { isCurrent: true, assignmentsLockedAt: { not: null } } })) throw conflict("Programme durations are locked during a running academic session. Complete the session or use an approved academic transition.");

  if (years < programme.durationYears) {
    const inUse = await highestLevelInUse(dapu, programmeId);
    if (inUse > years * 100) {
      throw conflict(`${programme.name} still has ${inUse} Level students, course structures or advisers, so it can't be shorter than ${inUse / 100} years.`);
    }
  }
  const { count } = await dapu.db.programme.updateMany({ where: { id: programmeId, durationYears: programme.durationYears }, data: { durationYears: years } });
  if (count !== 1) throw conflict("Someone changed this programme at the same time. Refresh and try again.");
  await prisma.$transaction((tx) => recordAudit(tx, {
    actorId: dapu.userId, actorRole: "dapu", institutionId: dapu.institutionId, action: "PROGRAMME_YEARS_SET", targetType: "Programme", targetId: programmeId,
    before: { durationYears: programme.durationYears }, after: { durationYears: years },
  }));
  return { programmeId, years, changed: true };
}
