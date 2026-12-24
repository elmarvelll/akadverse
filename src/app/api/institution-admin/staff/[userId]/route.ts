import { NextResponse } from "next/server";
import { readJsonBody, runController } from "@/lib/controller-helpers";
import { assertSameOrigin } from "@/services/institutions/admin";
import { requireSchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { decideStaff } from "@/services/institutions/staff-approval/staff-approval.service";

type Context = { params: Promise<{ userId: string }> };

// { action: "approve" | "reject", reason }
export async function POST(request: Request, context: Context) {
  return runController(async () => {
    const admin = await requireSchoolAdmin();
    assertSameOrigin(request);
    const body = (await readJsonBody<Record<string, unknown>>(request)) ?? {};
    return NextResponse.json(await decideStaff({ kind: "admin", userId: admin.userId, institutionId: admin.institutionId }, (await context.params).userId, body));
  });
}
