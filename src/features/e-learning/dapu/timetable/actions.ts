"use server";

// src/features/e-learning/dapu/timetable/actions.ts

import { revalidatePath } from "next/cache";
import { requireElearningRole, requireDapuProfile } from "@/services/e-learning/shared/auth";
import { getCurrentAcademicContext } from "@/services/e-learning/shared/academic-calendar";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { createTimetableEntry, approveTimetableEntry } from "@/services/e-learning/academic-structure/timetable.service";
import { badRequest } from "@/lib/service-error";
import type { DayOfWeek } from "@/generated/prisma-elearning";

function revalidateAll() {
  revalidatePath("/dapu/e-learning/timetable/review");
  revalidatePath("/dapu/e-learning/timetable/approve");
  revalidatePath("/dapu/e-learning/timetable/send-to-hods");
}

export async function createTimetableEntryAction(formData: FormData) {
  await requireElearningRole(["dapu"]).then(requireDapuProfile);
  const academicContext = await getCurrentAcademicContext(await requireAcademicContext());
  if (!academicContext?.session || !academicContext.semester) throw badRequest("No current academic session/semester is set.");

  await createTimetableEntry(await requireAcademicContext(), {
    courseId: String(formData.get("courseId") ?? ""),
    academicSessionId: academicContext.session.id,
    semesterId: academicContext.semester.id,
    dayOfWeek: String(formData.get("dayOfWeek") ?? "MONDAY") as DayOfWeek,
    startTime: String(formData.get("startTime") ?? ""),
    endTime: String(formData.get("endTime") ?? ""),
    venue: String(formData.get("venue") ?? ""),
  });

  revalidateAll();
}

export async function approveTimetableEntryAction(formData: FormData) {
  await requireElearningRole(["dapu"]).then(requireDapuProfile);
  const entryId = String(formData.get("entryId") ?? "");
  await approveTimetableEntry(await requireAcademicContext(), entryId);
  revalidateAll();
}
