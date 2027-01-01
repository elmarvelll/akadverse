// src/services/e-learning/learning-materials/list-materials.ts
//
// Documents of one offering in week order.

import type { AcademicScope } from "@/services/e-learning/tenancy/context";

export async function listMaterials(scope: AcademicScope, courseOfferingId: string) {
  return scope.db.courseMaterial.findMany({ where: { courseOfferingId }, orderBy: [{ startWeek: "asc" }, { createdAt: "asc" }] });
}
