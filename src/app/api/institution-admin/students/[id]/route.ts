import { NextResponse } from "next/server";
import { readJsonBody, runController } from "@/lib/controller-helpers";
import { assertSameOrigin } from "@/services/institutions/admin";
import { requireSchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { getStudentDetails } from "@/services/institutions/school-admin/student-details.service";
import { deleteStudent, getStudentForEdit, updateStudent } from "@/services/institutions/school-admin/student-edit.service";

// One student on the uploaded list; `id` is the row's id on it, not the account's.
// GET gives their details, or with ?for=edit what the edit form needs.
type Context = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: Context) {
  return runController(async () => {
    const admin = await requireSchoolAdmin();
    const id = (await context.params).id;
    const forEdit = new URL(request.url).searchParams.get("for") === "edit";
    return NextResponse.json(await (forEdit ? getStudentForEdit(admin, id) : getStudentDetails(admin, id)), { headers: { "Cache-Control": "no-store" } });
  });
}

export async function PATCH(request: Request, context: Context) {
  return runController(async () => {
    const admin = await requireSchoolAdmin();
    assertSameOrigin(request);
    return NextResponse.json(await updateStudent(admin, (await context.params).id, (await readJsonBody<Record<string, unknown>>(request)) ?? {}));
  });
}

export async function DELETE(request: Request, context: Context) {
  return runController(async () => {
    const admin = await requireSchoolAdmin();
    assertSameOrigin(request);
    return NextResponse.json(await deleteStudent(admin, (await context.params).id));
  });
}
