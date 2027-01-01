import { NextResponse } from "next/server";
import { readJsonBody, runController } from "@/lib/controller-helpers";
import { assertSameOrigin } from "@/services/institutions/admin";
import { requireSchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { cancelDepartmentMerge, listDepartmentMerges, startDepartmentMerge } from "@/services/e-learning/academic-structure/department-merge.service";

// Department merges (roles plan, phase 7). GET lists them; POST { action: "start", fromDepartmentId,
// intoDepartmentId } or { action: "cancel", mergeId }. DAPU completes a merge from the Heads of Department page.
export async function GET() {
  return runController(async () => {
    const admin = await requireSchoolAdmin();
    // The admin sees where each merge is; the lecturer list is for DAPU only.
    const merges = (await listDepartmentMerges(admin)).map((m) => ({ id: m.id, status: m.status, from: m.from, into: m.into, createdAt: m.createdAt, decidedAt: m.decidedAt, hodName: m.hodName }));
    return NextResponse.json({ merges }, { headers: { "Cache-Control": "no-store" } });
  });
}

export async function POST(request: Request) {
  return runController(async () => {
    const admin = await requireSchoolAdmin();
    assertSameOrigin(request);
    const body = (await readJsonBody<Record<string, unknown>>(request)) ?? {};
    return NextResponse.json(await (body.action === "cancel" ? cancelDepartmentMerge(admin, body) : startDepartmentMerge(admin, body)));
  });
}
