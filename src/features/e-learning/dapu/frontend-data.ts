import "server-only";
import { cache } from "react";

import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { readWorkspace } from "@/services/e-learning/tenancy/workspace";
import { academicReadiness } from "@/services/e-learning/academic-administration/readiness";
import { loadAcademicFoundation } from "@/services/e-learning/academic-administration/foundation-data";
import { academicState } from "./academic-session";

export const getDapuFoundationData = cache(async () =>
  loadAcademicFoundation(await requireAcademicContext(["dapu"])),
);

export const getDapuPeriodData = cache(async () => {
  const scope = await requireAcademicContext(["dapu"]);
  const sessions = await scope.db.academicSession.findMany({
    where: { isCurrent: true, isActive: true, completedAt: null },
    include: { semesters: { orderBy: { sequence: "asc" } } },
    orderBy: [{ startYear: "desc" }, { name: "desc" }],
  });
  const session = sessions[0] ?? null;
  const state = academicState(sessions);
  return { sessions, session, state };
});

export const getDapuSemesterSlots = cache(async () => {
  const scope = await requireAcademicContext(["dapu"]);
  return scope.db.semesterSlot.findMany({ orderBy: { sequence: "asc" } });
});

// Only readiness-dependent consumers await this. Independent sections use the smaller loaders above.
export const getDapuFrontendData = cache(async () => (async () => {
  const scope = await requireAcademicContext(["dapu"]);
  const [foundationData, period, workspace, storedSlots] = await Promise.all([
    getDapuFoundationData(), getDapuPeriodData(), readWorkspace(scope.institutionId), getDapuSemesterSlots(),
  ]);
  const readiness = await academicReadiness(scope, undefined, undefined, {
    foundationData, workspace, storedSlots, sessions: period.sessions, currentOnly: true,
  });
  return {
    scope, sessions: period.sessions, workspace, session: period.session, readiness,
    state: { ...period.state, operationsAllowed: readiness.canAccessAcademicOperations, missingRequirements: readiness.missing },
  };
})());
