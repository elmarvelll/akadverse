"use server";

// src/features/e-learning/dapu/actions.ts
//
// DAPU's academic calendar controls (AGENTS.md §31) — the admin path for
// creating sessions and semesters and choosing the current ones.

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ServiceError } from "@/lib/service-error";
import { readWorkspace } from "@/services/e-learning/tenancy/school-admin";
import { requireElearningRole, requireDapuProfile } from "@/services/e-learning/shared/auth";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { addNamedSemester, createSession, setCurrentSession, setCurrentSemester, setSemesterDates, setSessionDates } from "@/services/e-learning/academic-structure/academic-calendar.service";

const DASHBOARD = "/dapu/e-learning";
// A date input gives YYYY-MM-DD; it's saved as that day, midnight UTC.
const dateField = (formData: FormData, key: string) => new Date(`${String(formData.get(key) ?? "")}T00:00:00.000Z`);

async function withOutcome(work: () => Promise<string>) {
  let outcome: string;
  try {
    outcome = `ok=${encodeURIComponent(await work())}`;
  } catch (e) {
    if (!(e instanceof ServiceError)) throw e;
    outcome = `error=${encodeURIComponent(e.message)}`;
  }
  revalidatePath(DASHBOARD);
  redirect(`${DASHBOARD}?${outcome}`);
}

export async function createSessionAction(formData: FormData) {
  const session = await requireElearningRole(["dapu"]);
  await requireDapuProfile(session);

  const name = String(formData.get("name") ?? "");
  await createSession(await requireAcademicContext(["dapu"]), name);
  revalidatePath("/dapu/e-learning");
}

export async function setCurrentSessionAction(formData: FormData) {
  await requireElearningRole(["dapu"]).then(requireDapuProfile);
  await setCurrentSession(await requireAcademicContext(["dapu"]), String(formData.get("sessionId") ?? ""));
  revalidatePath("/dapu/e-learning");
}

export async function createSemesterAction(formData: FormData) {
  await requireElearningRole(["dapu"]).then(requireDapuProfile);
  const scope = await requireAcademicContext(["dapu"]);
  await withOutcome(async () => {
    const { semesterNames } = await readWorkspace(scope.institutionId);
    const semester = await addNamedSemester(scope, semesterNames, String(formData.get("academicSessionId") ?? ""), String(formData.get("name") ?? ""), dateField(formData, "startDate"), dateField(formData, "endDate"));
    return `${semester.name} semester added.`;
  });
}

export async function setSessionDatesAction(formData: FormData) {
  await requireElearningRole(["dapu"]).then(requireDapuProfile);
  const scope = await requireAcademicContext(["dapu"]);
  await withOutcome(async () => {
    const session = await setSessionDates(scope, String(formData.get("sessionId") ?? ""), dateField(formData, "startDate"), dateField(formData, "endDate"));
    return `Dates saved for ${session.name}.`;
  });
}

export async function setSemesterDatesAction(formData: FormData) {
  await requireElearningRole(["dapu"]).then(requireDapuProfile);
  const scope = await requireAcademicContext(["dapu"]);
  await withOutcome(async () => {
    const semester = await setSemesterDates(scope, String(formData.get("semesterId") ?? ""), dateField(formData, "startDate"), dateField(formData, "endDate"));
    return `Dates saved for ${semester.name} semester.`;
  });
}

export async function setCurrentSemesterAction(formData: FormData) {
  await requireElearningRole(["dapu"]).then(requireDapuProfile);
  await setCurrentSemester(await requireAcademicContext(["dapu"]), String(formData.get("semesterId") ?? ""));
  revalidatePath("/dapu/e-learning");
}
