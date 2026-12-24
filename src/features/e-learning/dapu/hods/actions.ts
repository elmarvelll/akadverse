"use server";

// DAPU appoints and removes HODs (roles plan, phase 5). DAPU's school comes from the session; every ID from the
// form is checked against that school in the service.

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ServiceError } from "@/lib/service-error";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { appointHod, removeHod } from "@/services/e-learning/hod-appointments/hod-appointments.service";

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
