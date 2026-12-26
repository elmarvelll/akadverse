"use server";

// Approve or reject a lecturer who signed up for the HOD's department (roles plan, phase 5). The HOD and their
// department come from the session on the server; the service checks the applicant is in that department.

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ServiceError } from "@/lib/service-error";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { decideStaff } from "@/services/institutions/staff-approval/staff-approval.service";

const PAGE = "/hod/e-learning/staff";
const field = (fd: FormData, k: string) => String(fd.get(k) ?? "");

export async function decideLecturerAction(fd: FormData) {
  const ctx = await requireAcademicContext(["hod"]);
  let outcome: string;
  try {
    const action = field(fd, "action");
    await decideStaff({ kind: "hod", userId: ctx.userId, institutionId: ctx.institutionId }, field(fd, "userId"), { action, reason: field(fd, "reason") });
    outcome = `ok=${encodeURIComponent(action === "approve" ? "Approved. They've been emailed and can sign in now." : "Rejected. They've been emailed the reason.")}`;
  } catch (e) {
    if (!(e instanceof ServiceError)) throw e;
    outcome = `error=${encodeURIComponent(e.message)}`;
  }
  revalidatePath(PAGE);
  redirect(`${PAGE}?${outcome}`);
}
