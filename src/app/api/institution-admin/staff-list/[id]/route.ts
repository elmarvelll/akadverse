import { NextResponse } from "next/server";
import { readJsonBody, runController } from "@/lib/controller-helpers";
import { assertSameOrigin } from "@/services/institutions/admin";
import { requireSchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { getStaffDetails } from "@/services/institutions/school-admin/staff-details.service";
import { deleteStaff, getStaffForEdit, updateStaff } from "@/services/institutions/school-admin/staff-edit.service";

// One lecturer on the uploaded list; `id` is the row's id on it, not the account's.
// GET gives their details, or with ?for=edit what the edit form needs.
type Context = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: Context) {
  return runController(async () => {
    const admin = await requireSchoolAdmin();
    const id = (await context.params).id;
    const forEdit = new URL(request.url).searchParams.get("for") === "edit";
    return NextResponse.json(await (forEdit ? getStaffForEdit(admin, id) : getStaffDetails(admin, id)), { headers: { "Cache-Control": "no-store" } });
  });
}

export async function PATCH(request: Request, context: Context) {
  return runController(async () => {
    const admin = await requireSchoolAdmin();
    assertSameOrigin(request);
    return NextResponse.json(await updateStaff(admin, (await context.params).id, (await readJsonBody<Record<string, unknown>>(request)) ?? {}));
  });
}

export async function DELETE(request: Request, context: Context) {
  return runController(async () => {
    const admin = await requireSchoolAdmin();
    assertSameOrigin(request);
    return NextResponse.json(await deleteStaff(admin, (await context.params).id));
  });
}
