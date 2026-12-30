import { selectSetupSession } from "../academic-session";
import "server-only";
import { cache } from "react";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { readWorkspace } from "@/services/e-learning/tenancy/workspace";
import { academicReadiness } from "@/services/e-learning/academic-administration/readiness";
import { getDapuFoundationData, getDapuSemesterSlots } from "../frontend-data";

export const getSessionSetupData = cache(async (selectedSessionId?: string) => {
  const scope = await requireAcademicContext(["dapu"]);
  const [sessions, foundationData, workspace, storedSlots] = await Promise.all([
    scope.db.academicSession.findMany({ include: { semesters: { orderBy: { sequence: "asc" } } }, orderBy: [{ startYear: "desc" }, { name: "desc" }] }),
    getDapuFoundationData(), readWorkspace(scope.institutionId), getDapuSemesterSlots(),
  ]);
  const selected = selectSetupSession(sessions, selectedSessionId);
  // Select once before evaluating: a pending session no longer triggers two complete assessments.
  const readiness = await academicReadiness(scope, selectedSessionId ?? selected?.id, undefined, {
    sessions, foundationData, workspace, storedSlots, includeHistory: true, currentOnly: false,
  });
  return { readiness, selected, programmes: foundationData.programmes };
});
