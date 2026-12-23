"use server";

// src/features/e-learning/hod/approvals/actions.ts
//
// Server Actions for HOD's Course Registration and Result Upload approval
// pages. Each re-derives the session/HodProfile; department scoping is
// re-checked inside src/services/e-learning/course-registration/hod-approvals.service.ts / result-approvals.ts (AGENTS.md §34).

import { revalidatePath } from "next/cache";
import { requireElearningRole, requireHodProfile } from "@/services/e-learning/shared/auth";
import { getCurrentAcademicContext } from "@/services/e-learning/shared/academic-calendar";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { approveRegistration, rejectRegistration } from "@/services/e-learning/course-registration/hod-approvals.service";
import { approveResultUpload } from "@/services/e-learning/grading/hod-approvals.service";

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

export async function approveResultUploadAction(formData: FormData) {
  const session = await requireElearningRole(["hod"]);
  const hod = await requireHodProfile(session);
  const academicContext = await getCurrentAcademicContext(await requireAcademicContext());

  const courseId = String(formData.get("courseId") ?? "");
  await approveResultUpload(await requireAcademicContext(), hod, courseId, academicContext);

  revalidatePath("/hod/e-learning/approvals/result-upload");
}
