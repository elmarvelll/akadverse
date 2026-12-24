import { NextResponse } from "next/server";
import { readJsonBody, runController } from "@/lib/controller-helpers";
import { badRequest } from "@/lib/service-error";
import { assertSameOrigin } from "@/services/institutions/admin";
import { requireSchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { removeAdmin, resendInvite } from "@/services/institutions/school-admin/admins.service";

type Context = { params: Promise<{ id: string }> };

// { action: "resend" } sends a new invite link; { action: "remove" } removes the admin.
export async function POST(request: Request, context: Context) {
  return runController(async () => {
    const admin = await requireSchoolAdmin();
    assertSameOrigin(request);
    const id = (await context.params).id;
    const body = (await readJsonBody<Record<string, unknown>>(request)) ?? {};
    if (body.action === "resend") return NextResponse.json(await resendInvite(admin, id));
    if (body.action === "remove") return NextResponse.json(await removeAdmin(admin, id));
    throw badRequest("Choose resend or remove.");
  });
}
