import "server-only";
import { cache } from "react";

import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { getAcademicPolicies } from "@/services/e-learning/academic-policies/policies.service";
import { ServiceError } from "@/lib/service-error";
import { getDapuPeriodData } from "../frontend-data";

export const getPopulationData = cache(async () => {
  const scope = await requireAcademicContext(["dapu"]);
  return scope.db.studentProfile.groupBy({ by: ["departmentId", "level"], _count: true });
});
export const getLecturerCount = cache(async () => {
  const scope = await requireAcademicContext(["dapu"]);
  return scope.db.facultyProfile.count();
});
export const getRegistrationData = cache(async () => {
  const scope = await requireAcademicContext(["dapu"]);
  const { session, state } = await getDapuPeriodData();
  const semesterId = state.semesterId;
  const registrations = session && semesterId ? await scope.db.courseRegistration.groupBy({
    by: ["status"], where: { academicSessionId: session.id, semesterId }, _count: true,
  }) : [];
  return {
    pending: registrations.filter(row => ["PENDING_LEVEL_ADVISOR", "PENDING_HOD", "PENDING_DAPU"].includes(row.status)).reduce((sum, row) => sum + row._count, 0),
    approved: registrations.find(row => row.status === "APPROVED")?._count ?? 0,
    totalRegistrations: registrations.reduce((sum, row) => sum + row._count, 0),
  };
});
export const getDeadlineData = cache(async () => {
  const scope = await requireAcademicContext(["dapu"]);
  const { session, state } = await getDapuPeriodData();
  const semesterId = state.semesterId;
  return session && semesterId ? scope.db.academicTimeFrame.findMany({
    where: { academicSessionId: session.id, semesterId, state: "SCHEDULED", endDate: { gt: new Date() }, type: { notIn: ["RESULT_UPLOAD", "RESULT_REVALIDATION"] } },
    orderBy: { endDate: "asc" }, take: 6,
  }) : [];
});
export const getRecentData = cache(async () => {
  const scope = await requireAcademicContext(["dapu"]);
  return scope.db.curriculum.findMany({
    orderBy: { updatedAt: "desc" }, take: 5,
    select: { id: true, name: true, status: true, updatedAt: true, programme: { select: { name: true } } },
  });
});
export const getPolicyData = cache(async () => {
  const scope = await requireAcademicContext(["dapu"]);
  return getAcademicPolicies(scope).catch(error => {
    if (error instanceof ServiceError && error.status === 503) return null;
    throw error;
  });
});

// Request-scoped display checks stay outside the shared authorization/readiness path.
export const getUploadChecklist = cache(async () => {
  const [scope, period] = await Promise.all([requireAcademicContext(["dapu"]), getDapuPeriodData()]);
  const { sessionUploadChecklist } = await import("@/services/e-learning/academic-administration/upload-checklist");
  return sessionUploadChecklist(scope, period.session?.id);
});
