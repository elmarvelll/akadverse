"use server";

// src/features/e-learning/hod/assignments/actions.ts
//
// Assign / remove lecturers and set the coordinator. The HOD's identity and department come from the
// session; the form's ids are routing only and are re-validated in
// src/services/e-learning/courses/hod-offerings.service.ts against the HOD's own department.

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireElearningRole, requireHodProfile } from "@/services/e-learning/shared/auth";
import { ServiceError } from "@/lib/service-error";
import { assignLecturer, removeLecturer, setCoordinator } from "@/services/e-learning/courses/hod-offerings.service";
import { requireAcademicContext, type AcademicContext } from "@/services/e-learning/tenancy/context";

const PAGE = "/hod/e-learning/assignments/lecturers";
const field = (fd: FormData, k: string) => String(fd.get(k) ?? "");

async function run(fd: FormData, work: (hod: Awaited<ReturnType<typeof requireHodProfile>>, scope: AcademicContext) => Promise<string>) {
  const hod = await requireElearningRole(["hod"]).then(requireHodProfile);
  const scope = await requireAcademicContext(["hod"]);
  let outcome: string;
  try { outcome = `ok=${encodeURIComponent(await work(hod, scope))}`; }
  catch (e) { if (!(e instanceof ServiceError)) throw e; outcome = `error=${encodeURIComponent(e.message)}`; }
  // Keep the HOD's filters after every change.
  const q = new URLSearchParams();
  for (const k of ["session", "semester", "programme", "level"]) if (field(fd, `f_${k}`)) q.set(k, field(fd, `f_${k}`));
  revalidatePath(PAGE);
  redirect(`${PAGE}?${q.toString()}${q.size ? "&" : ""}${outcome}`);
}

export async function assignLecturerAction(fd: FormData) {
  await run(fd, async (hod, scope) => { await assignLecturer(scope, hod, field(fd, "curriculumCourseId"), field(fd, "facultyUserId")); return "Lecturer assigned."; });
}
export async function setCoordinatorAction(fd: FormData) {
  await run(fd, async (hod, scope) => { await setCoordinator(scope, hod, field(fd, "curriculumCourseId"), field(fd, "facultyUserId")); return "Course coordinator set."; });
}
export async function removeLecturerAction(fd: FormData) {
  await run(fd, async (hod, scope) => { await removeLecturer(scope, hod, field(fd, "lecturerId")); return "Lecturer removed."; });
}
