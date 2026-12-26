import { NextResponse } from "next/server";
import { runController } from "@/lib/controller-helpers";
import { requireSchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { listAuditLog } from "@/services/institutions/school-admin/audit-log.service";

// A page of the school's recorded changes, newest first: ?category=all|setup|people|team|academic&page=
export async function GET(request: Request) {
  return runController(async () => {
    const admin = await requireSchoolAdmin();
    const params = new URL(request.url).searchParams;
    const log = await listAuditLog(admin, { category: params.get("category") ?? "", page: Number(params.get("page")) });
    return NextResponse.json(log, { headers: { "Cache-Control": "no-store" } });
  });
}
