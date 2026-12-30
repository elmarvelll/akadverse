"use server";

// DAPU sets how many years each programme takes (roles plan, phase 7). The school comes from the session; the
// programme ID from the form is checked against that school in the service.

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ServiceError } from "@/lib/service-error";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { setProgrammeYears } from "@/services/e-learning/academic-structure/programme-years.service";
import { invalidateInstitutionSignupCache } from "@/lib/cache/institutions/invalidation.server";

const PAGE = "/dapu/e-learning/academic-policies";

export async function setProgrammeYearsAction(fd: FormData) {
  const ctx = await requireAcademicContext(["dapu"]);
  let outcome: string;
  try {
    const result = await setProgrammeYears(ctx, { programmeId: String(fd.get("programmeId") ?? ""), years: String(fd.get("years") ?? "") });
    if (result.changed) invalidateInstitutionSignupCache(ctx.institutionId);
    outcome = `ok=${encodeURIComponent(result.changed ? `Saved: ${result.years} year${result.years === 1 ? "" : "s"}, so levels 100 to ${result.years * 100}.` : "No change.")}`;
  } catch (e) {
    if (!(e instanceof ServiceError)) throw e;
    outcome = `error=${encodeURIComponent(e.message)}`;
  }
  revalidatePath(PAGE);
  redirect(`${PAGE}?${outcome}`);
}
