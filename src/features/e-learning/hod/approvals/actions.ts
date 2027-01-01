"use server";

// src/features/e-learning/hod/approvals/actions.ts
//
// Server Actions for HOD's Course Registration and Result Upload approval
// pages. Each re-derives the session/HodProfile; department scoping is
// re-checked inside src/services/e-learning/course-registration/hod-approvals.service.ts / result-approvals.ts (AGENTS.md §34).

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ServiceError } from "@/lib/service-error";
import { requireElearningRole, requireHodProfile } from "@/services/e-learning/shared/auth";
import { getCurrentAcademicContext } from "@/services/e-learning/shared/academic-calendar";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { approveRegistration, rejectRegistration } from "@/services/e-learning/course-registration/hod-approvals.service";
import { approveResultUpload, sendBackResultUpload } from "@/services/e-learning/grading/hod-approvals.service";

export async function approveRegistrationAction(formData: FormData) {
  const session = await requireElearningRole(["hod"]);
  const hod = await requireHodProfile(session);

  const registrationId = String(formData.get("registrationId") ?? "");
  await approveRegistration(await requireAcademicContext(), hod, registrationId);

  revalidatePath("/hod/e-learning/approvals/course-registration");
}

export async function rejectRegistrationAction(formData: FormData) {
  const session = await requireElearningRole(["hod"]);
  const hod = await requireHodProfile(session);

  const registrationId = String(formData.get("registrationId") ?? "");
  const note = String(formData.get("note") ?? "").trim() || null;
  await rejectRegistration(await requireAcademicContext(), hod, registrationId, note);

  revalidatePath("/hod/e-learning/approvals/course-registration");
}

const RESULTS_PAGE = "/hod/e-learning/approvals/result-upload";

async function resultDecision(work: () => Promise<string>) {
  let outcome: string;
  try {
    outcome = `ok=${encodeURIComponent(await work())}`;
  } catch (e) {
    if (!(e instanceof ServiceError)) throw e;
    outcome = `error=${encodeURIComponent(e.message)}`;
  }
  revalidatePath(RESULTS_PAGE);
  redirect(`${RESULTS_PAGE}?${outcome}`);
}

export async function approveResultUploadAction(formData: FormData) {
  const session = await requireElearningRole(["hod"]);
  const hod = await requireHodProfile(session);
  const scope = await requireAcademicContext();
  const academicContext = await getCurrentAcademicContext(scope);
  const courseId = String(formData.get("courseId") ?? "");
  await resultDecision(async () => {
    const r = await approveResultUpload(scope, hod, courseId, academicContext);
    return `${r.approved} result${r.approved === 1 ? "" : "s"} approved and published.`;
  });
}

export async function sendBackResultUploadAction(formData: FormData) {
  const session = await requireElearningRole(["hod"]);
  const hod = await requireHodProfile(session);
  const scope = await requireAcademicContext();
  const academicContext = await getCurrentAcademicContext(scope);
  const courseId = String(formData.get("courseId") ?? "");
  const note = String(formData.get("note") ?? "");
  await resultDecision(async () => {
    const r = await sendBackResultUpload(scope, hod, courseId, note, academicContext);
    return `Sent ${r.returned} result${r.returned === 1 ? "" : "s"} back to the lecturer with your note.`;
  });
}
