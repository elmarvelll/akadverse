import { cache } from "react";
// src/services/e-learning/academic-structure/ccmas-reference.service.ts
//
// Selector data + the explicit Programme -> CCMAS programme link for the DAPU
// Course Structure page. Reference only — nothing here writes to Course/
// Curriculum (spec §58); the link is a DAPU decision, never matched by name.

import { badRequest, notFound } from "@/lib/service-error";
import type { AcademicScope } from "@/services/e-learning/tenancy/context";

// The DAPU's own school's colleges, departments and programmes.
export const getAcademicTree = cache(async (scope: AcademicScope) => {
  return scope.db.college.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true, code: true, name: true,
      departments: {
        orderBy: { name: "asc" },
        select: { id: true, code: true, name: true, programmes: { orderBy: { name: "asc" }, select: { id: true, code: true, name: true, ccmasProgrammeId: true, durationYears: true } } },
      },
    },
  });
});

// CCMAS is shared reference data, read-only through the school's client.
export async function listCcmasProgrammes(scope: AcademicScope) {
  return scope.db.cCMASProgramme.findMany({
    // A completed import batch is the reference's publication checkpoint.
    // Keep partially staged editions out of DAPU's linking options.
    where: { discipline: { document: { batches: { some: {} } } } },
    orderBy: { name: "asc" },
    select: { id: true, name: true, code: true, discipline: { select: { document: { select: { version: true } } } } },
  });
}

export async function linkCcmasProgramme(scope: AcademicScope, programmeId: string, ccmasProgrammeId: string | null) {
  if (ccmasProgrammeId && !(await scope.db.cCMASProgramme.findFirst({ where: { id: ccmasProgrammeId, discipline: { document: { batches: { some: {} } } } } }))) {
    throw badRequest("That CCMAS programme doesn't exist or its import hasn't completed.");
  }
  if (!(await scope.db.programme.findUnique({ where: { id: programmeId } }))) throw notFound("Programme not found.");
  return scope.db.programme.update({ where: { id: programmeId }, data: { ccmasProgrammeId } });
}
