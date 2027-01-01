import { operationalWrite } from "../academic-administration/operational-write";
// src/services/e-learning/academic-structure/timeframes.service.ts
//
// DAPU — Academic Time Frames (AGENTS.md §27): the write side of
// src/services/e-learning/timeframes.ts's read-only checks. Every deadline
// (course registration, result upload, etc.) is a database row DAPU sets
// here — never hard-coded in the frontend, and every action that depends
// on one (student registration, faculty result submission) checks it
// server-side already.

import { badRequest } from "@/lib/service-error";
import type { TimeFrameType } from "@/generated/prisma-elearning";
import type { AcademicScope } from "@/services/e-learning/tenancy/context";

// Within the DAPU's school (phase 2 step 7): another school's session or semester is "doesn't belong".
export async function listTimeFrames(scope: AcademicScope, academicSessionId: string) {
  return scope.db.academicTimeFrame.findMany({
    where: { academicSessionId },
    include: { semester: true },
    orderBy: { type: "asc" },
  });
}

export async function upsertTimeFrame(
  scope: AcademicScope,
  type: TimeFrameType,
  academicSessionId: string,
  semesterId: string,
  startDate: Date,
  endDate: Date
) {
  if (endDate <= startDate) throw badRequest("The end must be after the start.");
  // One row per period type + session + semester (a unique key), so two periods can never overlap.
  const sem = await scope.db.semester.findUnique({ where: { id: semesterId }, select: { academicSessionId: true } });
  if (!sem || sem.academicSessionId !== academicSessionId) throw badRequest("That semester doesn't belong to the selected session.");

  return operationalWrite(scope, academicSessionId, semesterId, tx => tx.academicTimeFrame.upsert({
    where: { type_academicSessionId_semesterId: { type, academicSessionId, semesterId } },
    update: { startDate, endDate },
    create: { type, academicSessionId, semesterId, startDate, endDate },
  }));
}
