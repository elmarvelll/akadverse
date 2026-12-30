"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { requireElearningRole, requireDapuProfile } from "@/services/e-learning/shared/auth";
import { ServiceError, badRequest } from "@/lib/service-error";
import { addCurriculumAllocations, archiveCurriculumVersion, changeCurriculumAllocation, createCurriculumDraft, duplicateCurriculumVersion, editCurriculumDraft, publishCurriculumVersion } from "@/services/e-learning/courses/curriculum-management.service";
import { confirmCurriculumImport, previewCurriculumImport, type ImportPreview } from "@/services/e-learning/courses/curriculum-import.service";

export type MutationState = { error?: string; message?: string };
const base = "/dapu/e-learning/curriculum-management";
const field = (fd: FormData, name: string) => String(fd.get(name) ?? "");
const context = (fd: FormData) => ({ programmeId: field(fd, "programmeId"), level: Number(fd.get("level")), semester: field(fd, "semester"), courseType: field(fd, "courseType") });
async function actor() {
  await requireElearningRole(["dapu"]).then(requireDapuProfile);
  return requireAcademicContext(["dapu"]);
}
function refresh(id: string) {
  revalidatePath("/dapu/e-learning", "layout");
  for (const path of [base, `${base}/${id}`, "/dapu/e-learning/course-management", "/dapu/e-learning/course-catalogue", "/dapu/e-learning/add-course", "/dapu/e-learning"]) revalidatePath(path);
}

export async function curriculumMutation(_state: MutationState, fd: FormData): Promise<MutationState> {
  const scope = await actor();
  const id = field(fd, "curriculumId");
  const op = field(fd, "operation");
  let destination: string | undefined;
  try {
    if (op === "create") {
      const c = await createCurriculumDraft(scope, { name: field(fd, "name"), description: field(fd, "description"), source: field(fd, "source") }, field(fd, "requestId"));
      destination = `${base}/${c.id}?ok=Draft+created`;
    } else if (op === "duplicate") {
      const c = await duplicateCurriculumVersion(scope, id);
      destination = `${base}/${c.id}?ok=New+draft+version+created`;
    } else if (op === "metadata") await editCurriculumDraft(scope, id, { name: field(fd, "name"), description: field(fd, "description"), source: field(fd, "source") });
    else if (op === "allocate" || op === "create-course") {
      await addCurriculumAllocations(scope, id, context(fd), fd.getAll("courseIds").map(String), op === "create-course" ? { code: field(fd, "code"), title: field(fd, "title"), creditUnits: Number(field(fd, "creditUnits").trim() || NaN), departmentId: field(fd, "departmentId") || null, description: field(fd, "courseDescription") } : undefined);
    } else if (["remove", "activate", "deactivate", "edit"].includes(op)) await changeCurriculumAllocation(scope, id, field(fd, "allocationId"), op as "remove" | "activate" | "deactivate" | "edit", op === "edit" ? context(fd) : undefined);
    else if (op === "publish") await publishCurriculumVersion(scope, id);
    else if (op === "archive" || op === "restore") await archiveCurriculumVersion(scope, id, op === "restore");
    else throw badRequest("Choose a supported curriculum operation.");
    if (op === "publish") destination = `${base}/${id}?ok=${encodeURIComponent("Published and ready for selection. No sessions or students were assigned.")}`;
    if (op === "archive" || op === "restore") destination = `${base}/${id}?ok=${encodeURIComponent(op === "archive" ? "Curriculum archived. Its allocations and history were preserved." : "Curriculum restored.")}`;
    refresh(id);
  } catch (error) {
    if (error instanceof ServiceError) return { error: error.message };
    if ((error as { code?: string }).code === "P2021" || (error as { code?: string }).code === "P2022") return { error: "Curriculum Management requires its database patch. Contact your administrator." };
    throw error;
  }
  if (destination) redirect(destination);
  return { message: op === "publish" ? "Published and ready for selection. No sessions or students were assigned." : "Changes saved." };
}

export async function curriculumImportAction(fd: FormData): Promise<MutationState & { preview?: ImportPreview }> {
  const scope = await actor();
  const id = field(fd, "curriculumId");
  try {
    const file = fd.get("file");
    if (!(file instanceof File)) throw badRequest("Choose a CSV or Excel file.");
    if (field(fd, "operation") === "preview") return { preview: await previewCurriculumImport(scope, id, file) };
    if (field(fd, "operation") !== "confirm") throw badRequest("Preview before confirming the import.");
    const r = await confirmCurriculumImport(scope, id, file, fd.get("confirmed") === "yes");
    refresh(id);
    return { message: `${r.allocations} course allocations imported; ${r.newCourses} courses added to Course Management.` };
  } catch (error) {
    if (error instanceof ServiceError) return { error: error.message };
    throw error;
  }
}
