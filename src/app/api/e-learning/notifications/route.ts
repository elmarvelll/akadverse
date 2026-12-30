import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { dapuNotifications, readDapuNotifications } from "@/services/institutions/academic-notifications";
import { assertSameOrigin } from "@/services/institutions/admin";
import { runController, readJsonBody } from "@/lib/controller-helpers";
import { badRequest } from "@/lib/service-error";
import { NextResponse } from "next/server";

export async function GET() {
  return runController(async () => {
    const ctx = await requireAcademicContext(["dapu"], "VIEW");
    return NextResponse.json(await dapuNotifications(ctx.userId, ctx.institutionId), { headers: { "Cache-Control": "no-store" } });
  });
}

export async function POST(request: Request) {
  return runController(async () => {
    assertSameOrigin(request);
    const ctx = await requireAcademicContext(["dapu"], "VIEW");
    const body = await readJsonBody<{ id?: unknown; all?: unknown }>(request);
    if (!body || typeof body !== "object" || !(body.all === true || (typeof body.id === "string" && body.id.length > 0 && body.id.length <= 200))) throw badRequest("Choose a notification or mark all as read.");
    await readDapuNotifications(ctx.userId, ctx.institutionId, body.all === true ? undefined : body.id as string);
    return NextResponse.json(await dapuNotifications(ctx.userId, ctx.institutionId), { headers: { "Cache-Control": "no-store" } });
  });
}
