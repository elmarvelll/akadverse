"use server";

// DAPU appoints and removes HODs (roles plan, phase 5). DAPU's school comes from the session; every ID from the
// form is checked against that school in the service.

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ServiceError } from "@/lib/service-error";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { appointHod, removeHod } from "@/services/e-learning/hod-appointments/hod-appointments.service";
import { completeDepartmentMerge } from "@/services/e-learning/academic-structure/department-merge.service";
import { invalidateInstitutionSignupCache } from "@/lib/cache/institutions/invalidation.server";

const PAGE = "/dapu/e-learning/hods";
const field = (fd: FormData, k: string) => String(fd.get(k) ?? "");

export async function appointHodAction(fd: FormData) {
  const ctx = await requireAcademicContext(["dapu"]);
  let outcome: string;
  try {
    const result = await appointHod(ctx, { departmentId: field(fd, "departmentId"), userId: field(fd, "userId"), confirmEndAdviser: field(fd, "confirmEndAdviser") === "yes" });
    outcome = `ok=${encodeURIComponent(`HOD appointed.${result.endedAdviserRoles ? " Their level adviser role has ended." : ""} They'll see the HOD area on their next page load.`)}`;
  } catch (e) {
    if (!(e instanceof ServiceError)) throw e;
    outcome = `error=${encodeURIComponent(e.message)}`;
  }
  revalidatePath(PAGE);
  redirect(`${PAGE}?${outcome}`);
}

export async function removeHodAction(fd: FormData) {
  const ctx = await requireAcademicContext(["dapu"]);
  let outcome: string;
  try {
    await removeHod(ctx, { departmentId: field(fd, "departmentId"), expectedUserId: field(fd, "expectedUserId") });
    outcome = `ok=${encodeURIComponent("HOD removed. Their account stays a lecturer account. Level advisers are unchanged.")}`;
  } catch (e) {
    if (!(e instanceof ServiceError)) throw e;
    outcome = `error=${encodeURIComponent(e.message)}`;
  }
  revalidatePath(PAGE);
  redirect(`${PAGE}?${outcome}`);
}

// Completes a department merge by choosing its HOD (roles plan, phase 7).
export async function completeMergeAction(fd: FormData) {
  const ctx = await requireAcademicContext(["dapu"]);
  let outcome: string;
  try {
    const r = await completeDepartmentMerge(ctx, { mergeId: field(fd, "mergeId"), hodUserId: field(fd, "hodUserId"), confirmEndAdviser: field(fd, "confirmEndAdviser") === "yes" });
    invalidateInstitutionSignupCache(ctx.institutionId);
    outcome = `ok=${encodeURIComponent(`Merge completed: ${r.programmes} programme${r.programmes === 1 ? "" : "s"}, ${r.students} student${r.students === 1 ? "" : "s"}, ${r.lecturers} lecturer${r.lecturers === 1 ? "" : "s"} and ${r.courses} course${r.courses === 1 ? "" : "s"} moved.${r.endedAdviserRoles ? " The new HOD's level adviser role has ended." : ""}`)}`;
  } catch (e) {
    if (!(e instanceof ServiceError)) throw e;
    outcome = `error=${encodeURIComponent(e.message)}`;
  }
  revalidatePath(PAGE);
  redirect(`${PAGE}?${outcome}`);
}

/** Inline mutations keep the department search/page and use the same appointment rules as the legacy actions. */
export async function hodDirectoryAction(input: { operation: "assign" | "remove"; departmentId: string; userId: string; confirmEndAdviser?: boolean }): Promise<{ message?: string; error?: string }> {
  const ctx = await requireAcademicContext(["dapu"]);
  try {
    if (input.operation === "assign") await appointHod(ctx, { departmentId: input.departmentId, userId: input.userId, confirmEndAdviser: input.confirmEndAdviser === true });
    else if (input.operation === "remove") await removeHod(ctx, { departmentId: input.departmentId, expectedUserId: input.userId });
    else return { error: "Choose a valid appointment action." };
    revalidatePath("/dapu/e-learning", "layout");
    revalidatePath("/faculty/e-learning", "layout");
    revalidatePath("/hod/e-learning", "layout");
    return { message: input.operation === "assign" ? "HOD appointed." : "HOD removed. Their lecturer account and teaching assignments are preserved." };
  } catch (error) {
    if (error instanceof ServiceError) return { error: error.message };
    return { error: "The appointment could not be updated. Refresh and review before retrying." };
  }
}
