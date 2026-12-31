import type { AcademicScope } from "@/services/e-learning/tenancy/context";
import { badRequest, ServiceError } from "@/lib/service-error";

export type AcademicPolicyValues = { minimumCreditUnits: number; maximumCreditUnits: number; minimumAttendancePercentage: number };

export function validateAcademicPolicies(values: AcademicPolicyValues) {
  for (const [name, value] of [["Minimum", values.minimumCreditUnits], ["Maximum", values.maximumCreditUnits]] as const) {
    if (!Number.isInteger(value) || value < (name === "Maximum" ? 1 : 0) || value > 2147483647) {
      throw badRequest(`${name} credit units must be a ${name === "Maximum" ? "positive" : "non-negative"} whole number.`);
    }
  }
  if (values.minimumCreditUnits > values.maximumCreditUnits) throw badRequest("Minimum credit units cannot exceed maximum credit units.");
  const attendance = values.minimumAttendancePercentage;
  if (!Number.isFinite(attendance) || attendance < 0 || attendance > 100 || Math.abs(attendance * 100 - Math.round(attendance * 100)) > 0.000001) {
    throw badRequest("Minimum attendance must be between 0 and 100 percent, with at most two decimal places.");
  }
}

export async function getAcademicPolicies(scope: AcademicScope) {
  return scope.db.academicPolicy.findUnique({ where: { institutionId: scope.institutionId } }).catch(storageError);
}

function storageError(error: unknown): never {
  if ((error as { code?: string }).code === "P2021") throw new ServiceError(503, "Academic policy configuration is not available yet. Please contact your platform administrator.");
  throw error;
}

export async function saveAcademicPolicies(scope: AcademicScope & { userId: string }, values: AcademicPolicyValues) {
  validateAcademicPolicies(values);
  // Institutional credit limits intersect with programme limits at registration submission.
  // Attendance is retained for the attendance workflow; no attendance records exist yet.
  const data = { ...values, updatedByUserId: scope.userId };
  return scope.db.academicPolicy.upsert({ where: { institutionId: scope.institutionId }, create: data, update: data }).catch(storageError);
}

/** Apply the stricter limit from the institution and the programme; never weaken either. */
export function effectiveCreditLimits(rule: {minCreditUnits:number;maxCreditUnits:number}|null, policy: {minimumCreditUnits:number;maximumCreditUnits:number}|null) {
  if (!rule && !policy) return null;
  const minCreditUnits=Math.max(rule?.minCreditUnits??0,policy?.minimumCreditUnits??0);
  const maxCreditUnits=Math.min(rule?.maxCreditUnits??Number.MAX_SAFE_INTEGER,policy?.maximumCreditUnits??Number.MAX_SAFE_INTEGER);
  if(minCreditUnits>maxCreditUnits)throw badRequest("Institutional and programme credit policies conflict. Contact academic administration.");
  return {minCreditUnits,maxCreditUnits};
}
