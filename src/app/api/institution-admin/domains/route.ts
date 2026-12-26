import { NextResponse } from "next/server";
import { readJsonBody, runController } from "@/lib/controller-helpers";
import { assertSameOrigin } from "@/services/institutions/admin";
import { requireSchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { saveDomains } from "@/services/institutions/school-admin/domains.service";
import { cancelDomainChange } from "@/services/institutions/school-admin/domain-changes.service";

export async function PUT(request: Request) {
  return runController(async () => {
    const admin = await requireSchoolAdmin();
    assertSameOrigin(request);
    const body = (await readJsonBody<Record<string, unknown>>(request)) ?? {};
    return NextResponse.json(await saveDomains(admin, body));
  });
}

// Cancels the change waiting for approval: ?role=student|faculty|dapu.
export async function DELETE(request: Request) {
  return runController(async () => {
    const admin = await requireSchoolAdmin();
    assertSameOrigin(request);
    return NextResponse.json(await cancelDomainChange(admin, new URL(request.url).searchParams.get("role")));
  });
}
