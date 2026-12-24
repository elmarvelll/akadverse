import { NextResponse } from "next/server";
import { readJsonBody, runController } from "@/lib/controller-helpers";
import { assertSameOrigin } from "@/services/institutions/admin";
import { requireSchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { setSemesterNames } from "@/services/institutions/school-admin/semesters.service";

export async function PUT(request: Request) {
  return runController(async () => {
    const admin = await requireSchoolAdmin();
    assertSameOrigin(request);
    const body = (await readJsonBody<Record<string, unknown>>(request)) ?? {};
    return NextResponse.json(await setSemesterNames(admin, body));
  });
}
