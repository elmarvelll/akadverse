import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { academicReadiness } from "@/services/e-learning/academic-administration/readiness";
export async function operationRouteReadiness() {
  const ctx = await requireAcademicContext(["dapu"]);
  return academicReadiness(ctx);
}
