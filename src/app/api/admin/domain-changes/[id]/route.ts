import { NextResponse } from "next/server";
import { readJsonBody, runController } from "@/lib/controller-helpers";
import { requireSuperAdmin } from "@/lib/admin";
import { assertSameOrigin } from "@/services/institutions/admin";
import { decideDomainChange } from "@/services/institutions/school-admin/domain-changes.service";

// { action: "approve" } or { action: "reject", reason }.
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  return runController(async () => {
    const session = await requireSuperAdmin();
    assertSameOrigin(request);
    const body = (await readJsonBody<Record<string, unknown>>(request)) ?? {};
    return NextResponse.json(await decideDomainChange({ id: session.user.id }, (await context.params).id, body));
  });
}
