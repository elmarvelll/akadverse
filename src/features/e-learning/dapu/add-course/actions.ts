"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireElearningRole, requireDapuProfile } from "@/services/e-learning/shared/auth";
import { badRequest, ServiceError } from "@/lib/service-error";
import { createCourse } from "@/services/e-learning/courses/course-structure.service";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { deleteUnusedCourse, editCourse, setCourseActive } from "@/services/e-learning/courses/course-management.service";
import { confirmCourseImport, previewCourseImport, type CourseImportPreview } from "@/services/e-learning/courses/course-import.service";

const COURSE_MANAGEMENT = "/dapu/e-learning/course-management";
function revalidateCourses() {
  revalidatePath("/dapu/e-learning", "layout");
  for (const path of [COURSE_MANAGEMENT, "/dapu/e-learning/course-catalogue", "/dapu/e-learning/add-course", "/dapu/e-learning/course-structure", "/dapu/e-learning/curriculum-management", "/dapu/e-learning"]) revalidatePath(path);
}

// Creates a reusable Course only — no curriculum is created or changed.
export async function addCourseAction(fd: FormData) {
  const session = await requireElearningRole(["dapu"]);
  await requireDapuProfile(session);
  let outcome: string;
  try {
    const r = await createCourse(await requireAcademicContext(["dapu"]), {
      code: String(fd.get("code") ?? ""),
      title: String(fd.get("title") ?? ""),
      creditUnits: Number(String(fd.get("creditUnits") ?? "").trim() || NaN),
      departmentId: String(fd.get("departmentId") ?? "") || null,
      programmeId: String(fd.get("programmeId") ?? "") || null,
      description: String(fd.get("description") ?? ""),
    });
    outcome = r.created
      ? `ok=${encodeURIComponent(`${r.course.code} created. It is available for allocation in Curriculum Management.`)}`
      : `ok=${encodeURIComponent(`${r.course.code} already exists ("${r.course.title}") — it was reused, nothing was duplicated.`)}`;
  } catch (e) {
    if (!(e instanceof ServiceError)) throw e;
    outcome = `error=${encodeURIComponent(e.message)}`;
  }
  revalidateCourses();
  redirect(`${COURSE_MANAGEMENT}?${outcome}`);
}

async function changeCourse(work: (scope: Awaited<ReturnType<typeof requireAcademicContext>>) => Promise<string>) {
  await requireElearningRole(["dapu"]).then(requireDapuProfile);
  const scope = await requireAcademicContext(["dapu"]);
  let outcome: string;
  try { outcome = `ok=${encodeURIComponent(await work(scope))}`; }
  catch (error) { if (!(error instanceof ServiceError)) throw error; outcome = `error=${encodeURIComponent(error.message)}`; }
  revalidateCourses();
  redirect(`${COURSE_MANAGEMENT}?${outcome}`);
}

export async function editCourseAction(fd: FormData) {
  return changeCourse(async scope => {
    const course = await editCourse(scope, String(fd.get("courseId") ?? ""), {
      code: String(fd.get("code") ?? ""), title: String(fd.get("title") ?? ""), creditUnits: Number(String(fd.get("creditUnits") ?? "").trim() || NaN),
      departmentId: String(fd.get("departmentId") ?? "") || null,
      programmeId: String(fd.get("programmeId") ?? "") || null, description: String(fd.get("description") ?? ""),
    });
    return `${course.code} updated.`;
  });
}

export async function setCourseStatusAction(fd: FormData) {
  return changeCourse(async scope => {
    const status = String(fd.get("status") ?? "");
    if (status !== "archive" && status !== "restore") throw new ServiceError(400, "Choose archive or restore.");
    await setCourseActive(scope, String(fd.get("courseId") ?? ""), status === "restore");
    return status === "restore" ? "Course restored to active." : "Course archived. Its linked records were preserved.";
  });
}

export async function deleteCourseAction(fd: FormData) {
  return changeCourse(async scope => {
    await deleteUnusedCourse(scope, String(fd.get("courseId") ?? ""));
    return "Unused course permanently deleted.";
  });
}

export async function courseImportAction(fd: FormData): Promise<{ error?: string; message?: string; preview?: CourseImportPreview }> {
  await requireElearningRole(["dapu"]).then(requireDapuProfile);
  const scope = await requireAcademicContext(["dapu"]);
  try {
    const file = fd.get("file");
    if (!(file instanceof File)) throw badRequest("Select an Excel or CSV file.");
    const operation = String(fd.get("operation") ?? "");
    if (operation === "preview") return { preview: await previewCourseImport(scope, file) };
    if (operation !== "confirm") throw badRequest("Preview the file before confirming the import.");
    const result = await confirmCourseImport(scope, file, fd.get("confirmed") === "yes");
    revalidateCourses();
    return { message: `Import complete. ${result.created} courses added; ${result.existing} existing courses kept. No curriculum allocations were created.` };
  } catch (error) {
    if (error instanceof ServiceError) return { error: error.message };
    throw error;
  }
}
