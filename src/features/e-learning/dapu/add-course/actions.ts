"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireElearningRole, requireDapuProfile } from "@/services/e-learning/shared/auth";
import { ServiceError } from "@/lib/service-error";
import { createCourse } from "@/services/e-learning/courses/course-structure.service";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";

// Creates a reusable Course only — no curriculum is created or changed.
export async function addCourseAction(fd: FormData) {
  const session = await requireElearningRole(["dapu"]);
  await requireDapuProfile(session);
  let outcome: string;
  try {
    const r = await createCourse(await requireAcademicContext(["dapu"]), {
      code: String(fd.get("code") ?? ""),
      title: String(fd.get("title") ?? ""),
      creditUnits: Number(fd.get("creditUnits") ?? "0"),
      departmentId: String(fd.get("departmentId") ?? "") || null,
      description: String(fd.get("description") ?? ""),
    });
    outcome = r.created
      ? `ok=${encodeURIComponent(`${r.course.code} created. Select it from Course Structure → Select Elective Course.`)}`
      : `ok=${encodeURIComponent(`${r.course.code} already exists ("${r.course.title}") — it was reused, nothing was duplicated.`)}`;
  } catch (e) {
    if (!(e instanceof ServiceError)) throw e;
    outcome = `error=${encodeURIComponent(e.message)}`;
  }
  revalidatePath("/dapu/e-learning/add-course");
  redirect(`/dapu/e-learning/add-course?${outcome}`);
}
