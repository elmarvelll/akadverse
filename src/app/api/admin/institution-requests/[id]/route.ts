import { NextResponse } from "next/server";
import { readJsonBody, runController } from "@/lib/controller-helpers";
import { requireSuperAdmin } from "@/lib/admin";
import { assertSameOrigin } from "@/services/institutions/admin";
import { decideRequest, requestDetail, resendSetPasswordLink } from "@/services/institutions/onboarding/review.service";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
  return runController(async () => {
    await requireSuperAdmin();
    return NextResponse.json(await requestDetail((await context.params).id), { headers: { "Cache-Control": "no-store" } });
  });
}

// { action: "approve" | "reject", checks, reason } or { action: "resend-link" }.
export async function POST(request: Request, context: Context) {
  return runController(async () => {
    const session = await requireSuperAdmin();
    assertSameOrigin(request);
    const id = (await context.params).id;
    const body = await readJsonBody<Record<string, unknown>>(request);
    if (body?.action === "resend-link") return NextResponse.json(await resendSetPasswordLink({ id: session.user.id }, id));
    return NextResponse.json(await decideRequest({ id: session.user.id }, id, body ?? {}));
  });
}
