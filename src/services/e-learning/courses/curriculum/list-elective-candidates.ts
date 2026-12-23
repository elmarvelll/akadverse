// src/services/e-learning/courses/curriculum/list-elective-candidates.ts
//
// The courses "Select Elective Course" offers on the DAPU Course Structure page.

import type { AcademicScope } from "@/services/e-learning/tenancy/context";

// University-created courses = operational Courses whose code is not a CCMAS course code
// (created through Add Course). These are what Select Elective Course offers.
export async function listElectiveCandidates(scope: AcademicScope) {
  const ccmasCodes = (await scope.db.cCMASCourse.findMany({ distinct: ["code"], select: { code: true } })).map((c) => c.code);
  return scope.db.course.findMany({
    where: { isActive: true, code: { notIn: ccmasCodes } },
    orderBy: { code: "asc" },
    select: { id: true, code: true, title: true, creditUnits: true, description: true },
  });
}
