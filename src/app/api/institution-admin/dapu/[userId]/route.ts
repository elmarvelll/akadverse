import { NextResponse } from "next/server";
import { runController } from "@/lib/controller-helpers";
import { assertSameOrigin } from "@/services/institutions/admin";
import { requireSchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { makeDapu, removeDapu } from "@/services/institutions/school-admin/dapu.service";

type Context = { params: Promise<{ userId: string }> };

// PUT makes one of the school's lecturers DAPU; DELETE takes it away. The account stays a lecturer.
export async function PUT(request: Request, context: Context) {
  return runController(async () => {
    const admin = await requireSchoolAdmin();
    assertSameOrigin(request);
    return NextResponse.json(await makeDapu(admin, (await context.params).userId));
  });
}

export async function DELETE(request: Request, context: Context) {
  return runController(async () => {
    const admin = await requireSchoolAdmin();
    assertSameOrigin(request);
    return NextResponse.json(await removeDapu(admin, (await context.params).userId));
  });
}
