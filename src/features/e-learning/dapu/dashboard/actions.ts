"use server";

// src/features/e-learning/dapu/actions.ts
//
// DAPU's academic calendar controls (AGENTS.md §31) — the real admin path
// for what used to only be settable via dev/scripts/elearning-seed.ts.

import { revalidatePath } from "next/cache";
import { requireElearningRole, requireDapuProfile } from "@/services/e-learning/shared/auth";
import { createSession, setCurrentSession, createSemester, setCurrentSemester } from "@/services/e-learning/academic-structure/academic-calendar.service";
import { badRequest } from "@/lib/service-error";

export async function createSessionAction(formData: FormData) {
  await requireElearningRole(["dapu"]).then(requireDapuProfile);

  const name = String(formData.get("name") ?? "");
  await createSession(name);
  revalidatePath("/dapu/e-learning");
}

export async function setCurrentSessionAction(formData: FormData) {
  await requireElearningRole(["dapu"]).then(requireDapuProfile);
  await setCurrentSession(String(formData.get("sessionId") ?? ""));
  revalidatePath("/dapu/e-learning");
}

export async function createSemesterAction(formData: FormData) {
  await requireElearningRole(["dapu"]).then(requireDapuProfile);

  const academicSessionId = String(formData.get("academicSessionId") ?? "");
  const name = String(formData.get("name") ?? "");
  const sequence = Number(formData.get("sequence") ?? "0");
  const startDate = new Date(String(formData.get("startDate") ?? ""));
  const endDate = new Date(String(formData.get("endDate") ?? ""));
  if (!academicSessionId || Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
    throw badRequest("All fields are required.");
  }

  await createSemester(academicSessionId, name, sequence, startDate, endDate);
  revalidatePath("/dapu/e-learning");
}

export async function setCurrentSemesterAction(formData: FormData) {
  await requireElearningRole(["dapu"]).then(requireDapuProfile);
  await setCurrentSemester(String(formData.get("semesterId") ?? ""));
  revalidatePath("/dapu/e-learning");
}
