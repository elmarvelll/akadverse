"use server";

// src/features/e-learning/student/course-control/actions.ts
//
// Server Actions for course registration and Add/Drop. Each re-derives the session, the student
// profile and the academic context on the SERVER; the browser only names courses/items, and
// src/services/e-learning/course-registration/student-registration.service.ts re-validates eligibility, ownership, the DAPU
// registration period (against the server clock) and credit limits.
//
// Selecting/removing a course during registration is NOT an action: that state lives only in the
// browser. registerCoursesAction is the single request that persists a registration.

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireElearningRole, requireStudentProfile } from "@/services/e-learning/shared/auth";
import { getCurrentAcademicContext } from "@/services/e-learning/shared/academic-calendar";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { addCourse, registerCourses, removeCourse } from "@/services/e-learning/course-registration/student-registration.service";
import { ServiceError } from "@/lib/service-error";

const REG = "/student/e-learning/course-control/registration";
const DROP = "/student/e-learning/course-control/add-drop";
const STATUS = "/student/e-learning/course-control/registration-status";
const field = (fd: FormData, k: string) => String(fd.get(k) ?? "");

export type RegisterResult = { ok: true; courses: number; units: number } | { ok: false; error: string };

// "Register Courses" — ONE request carrying the whole selection. Returns a result instead of
// redirecting, so on failure the page keeps the student's selection and lets them retry.
export async function registerCoursesAction(courseIds: string[]): Promise<RegisterResult> {
  const session = await requireElearningRole(["student"]);
  const profile = await requireStudentProfile(session);
  const ctx = await getCurrentAcademicContext(await requireAcademicContext());
  try {
    const r = await registerCourses(await requireAcademicContext(), profile, ctx, Array.isArray(courseIds) ? courseIds.map(String) : []);
    for (const p of [REG, STATUS, DROP, "/student/e-learning", "/student/e-learning/my-learning"]) revalidatePath(p);
    return { ok: true, ...r };
  } catch (e) {
    if (e instanceof ServiceError) return { ok: false, error: e.message };
    throw e;
  }
}

// ---- Add/Drop (separate feature: an APPROVED registration, DAPU change-of-course window) ----
async function dropRun(work: (s: { userId: string; profile: Awaited<ReturnType<typeof requireStudentProfile>>; ctx: Awaited<ReturnType<typeof getCurrentAcademicContext>> }) => Promise<void>) {
  const session = await requireElearningRole(["student"]);
  const profile = await requireStudentProfile(session);
  const ctx = await getCurrentAcademicContext(await requireAcademicContext());
  let outcome = "";
  try {
    await work({ userId: session.user.id, profile, ctx });
  } catch (e) {
    if (!(e instanceof ServiceError)) throw e;
    outcome = `?error=${encodeURIComponent(e.message)}`;
  }
  revalidatePath(DROP);
  revalidatePath("/student/e-learning/my-learning");
  redirect(`${DROP}${outcome}`);
}

export async function addCourseAction(fd: FormData) {
  await dropRun(async ({ profile, ctx }) => addCourse(await requireAcademicContext(), profile, ctx, field(fd, "courseId")));
}

export async function removeCourseAction(fd: FormData) {
  await dropRun(async ({ userId, ctx }) => removeCourse(await requireAcademicContext(), userId, ctx, field(fd, "itemId")));
}
