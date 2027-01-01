import { NextResponse } from "next/server";
import { runController } from "@/lib/controller-helpers";
import { requireSchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { listStudentActivity } from "@/services/institutions/school-admin/student-details.service";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  return runController(async () => {
    const admin = await requireSchoolAdmin();
    const page = Number(new URL(request.url).searchParams.get("page"));
    return NextResponse.json(await listStudentActivity(admin, (await context.params).id, page), { headers: { "Cache-Control": "no-store" } });
  });
}
