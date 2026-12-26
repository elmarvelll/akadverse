import { NextResponse } from "next/server";
import { readJsonBody, runController } from "@/lib/controller-helpers";
import { assertSameOrigin } from "@/services/institutions/admin";
import { requireSchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { previewStudentCsv, saveStudentCsv } from "@/services/institutions/school-admin/student-import.service";

// { csv, save: false } previews; { csv, save: true } saves all rows or none.
export async function POST(request: Request) {
  return runController(async () => {
    const admin = await requireSchoolAdmin();
    assertSameOrigin(request);
    const body = (await readJsonBody<Record<string, unknown>>(request)) ?? {};
    return NextResponse.json(await (body.save === true ? saveStudentCsv(admin, body) : previewStudentCsv(admin, body)));
  });
}
