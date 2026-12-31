import { operationalWrite } from "../academic-administration/operational-write";
import { notFound } from "@/lib/service-error";
// src/services/e-learning/academic-structure/timetable.service.ts
//
// DAPU — Timetable Review / Approve / Send to HODs (AGENTS.md §28).
// "Send to HODs" isn't a separate stored state: once `isApproved` is true,
// a HOD's faculty immediately see the entry on their own dashboard (see
// src/services/e-learning/academic-structure/faculty-timetable.service.ts, which only reads approved
// entries) — there's no separate distribution/notification artifact
// described in the spec to model, so Approve and "Send to HODs" are the
// same action here rather than an invented extra step.

import { badRequest } from "@/lib/service-error";
import type { DayOfWeek } from "@/generated/prisma-elearning";
import type { AcademicScope } from "@/services/e-learning/tenancy/context";

// Within the DAPU's school (phase 2 step 7): another school's course, session or entry is "not found".
export async function listPendingTimetableEntries(scope: AcademicScope, academicSessionId: string, semesterId: string) {
  return scope.db.timetableEntry.findMany({
    where: { academicSessionId, semesterId, isApproved: false },
    include: { course: { include: { department: true } } },
    orderBy: { dayOfWeek: "asc" },
  });
}

export async function listApprovedTimetableEntries(scope: AcademicScope, academicSessionId: string, semesterId: string) {
  return scope.db.timetableEntry.findMany({
    where: { academicSessionId, semesterId, isApproved: true },
    include: { course: { include: { department: true } } },
    orderBy: { dayOfWeek: "asc" },
  });
}

export async function createTimetableEntry(scope: AcademicScope, params: {
  courseId: string;
  academicSessionId: string;
  semesterId: string;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
  venue: string;
}) {
  if (!params.venue.trim()) throw badRequest("Venue is required.");
  return operationalWrite(scope, params.academicSessionId, params.semesterId, tx => tx.timetableEntry.create({ data: params }));
}

export async function approveTimetableEntry(scope: AcademicScope, entryId: string) {
  const entry = await scope.db.timetableEntry.findUnique({ where: { id: entryId } });
  if (!entry) throw notFound("Timetable entry not found.");
  if (entry.versionId) throw badRequest("Publish imported timetable versions through the reviewed publication workflow.");
  return operationalWrite(scope, entry.academicSessionId, entry.semesterId, tx => tx.timetableEntry.update({ where: { id: entryId }, data: { isApproved: true } }));
}
