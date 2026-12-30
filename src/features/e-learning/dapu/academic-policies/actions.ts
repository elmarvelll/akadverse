"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { requireDapuProfile, requireElearningRole } from "@/services/e-learning/shared/auth";
import { saveAcademicPolicies } from "@/services/e-learning/academic-policies/policies.service";
import { badRequest, ServiceError } from "@/lib/service-error";
import { readOperationSettings } from "@/services/e-learning/academic-policies/operation-settings";

const PATH = "/dapu/e-learning/academic-policies";
export async function saveAcademicPoliciesAction(data: FormData) {
  await requireElearningRole(["dapu"]).then(requireDapuProfile);
  const scope = await requireAcademicContext(["dapu"], "MANAGE_CONFIGURATION");
  let outcome: string;
  try {
    const read = (key: string) => {
      const value = data.get(key);
      if (typeof value !== "string" || !value.trim()) throw badRequest("Enter a value for each of the three policies.");
      return Number(value);
    };
    await saveAcademicPolicies(scope, { minimumCreditUnits: read("minimumCreditUnits"), maximumCreditUnits: read("maximumCreditUnits"), minimumAttendancePercentage: read("minimumAttendancePercentage") });
    outcome = "ok=" + encodeURIComponent("Academic policies saved. Credit limits apply to new registration submissions.");
  } catch (error) {
    if (!(error instanceof ServiceError)) throw error;
    outcome = "error=" + encodeURIComponent(error.message);
  }
  revalidatePath(PATH);
  redirect(`${PATH}?${outcome}`);
}

export async function saveOperationSettingsAction(timeZone: string): Promise<{error?:string}> {
  const ctx = await requireAcademicContext(["dapu"], "MANAGE_CONFIGURATION");
  try {
    if (typeof timeZone !== 'string' || !timeZone.trim() || timeZone.length > 100) throw badRequest('Choose a valid IANA time zone.');
    try { new Intl.DateTimeFormat('en', {timeZone}).format(); } catch { throw badRequest('Enter a valid IANA time zone.'); }
    const { withAcademicPeriod } = await import('@/services/e-learning/academic-administration/periods.service');
    const before=await withAcademicPeriod(ctx, async tx => {
      const settings=await readOperationSettings({...ctx, db:tx});
      if(!settings.available) throw new ServiceError(503,settings.message);
      await tx.$executeRaw`UPDATE "AcademicWorkspace" SET "timeZone" = ${timeZone}, "updatedAt" = CURRENT_TIMESTAMP WHERE "institutionId" = ${ctx.institutionId}`;
      return settings.values;
    });
    const {prisma}=await import("@/lib/database/prisma");
    const {recordAudit}=await import("@/services/audit/record-audit");
    await prisma.$transaction(tx=>recordAudit(tx,{actorId:ctx.userId,actorRole:"dapu",institutionId:ctx.institutionId,action:"DAPU_OPERATION_DEFAULTS_SET",targetType:"AcademicWorkspace",targetId:ctx.institutionId,before:before??{},after:{timeZone}}));
    revalidatePath(PATH);
    return {};
  } catch(error) { if(error instanceof ServiceError)return {error:error.message};throw error; }
}
