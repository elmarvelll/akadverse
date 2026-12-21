import { NextResponse } from "next/server";
import { readJsonBody, runController } from "@/lib/controller-helpers";
import { assertSameOrigin, requireInstitutionAdmin, updateInstitution } from "@/services/institutions/admin";
import { prisma } from "@/lib/database/prisma";
import { notFound } from "@/lib/service-error";
type Context = { params: Promise<{ id: string }> };
export async function GET(_request: Request, context: Context) {
  return runController(async () => {
    await requireInstitutionAdmin();
    const institution = await prisma.institution.findUnique({ where: { id: (await context.params).id }, include: { roleDomains: true, _count: { select: { memberships: true } } } });
    if (!institution) throw notFound("Institution not found.");
    return NextResponse.json(institution, { headers: { "Cache-Control": "no-store" } });
  });
}
export async function PATCH(request: Request, context: Context) {
  return runController(async () => {
    await requireInstitutionAdmin(); assertSameOrigin(request);
    return NextResponse.json(await updateInstitution((await context.params).id, await readJsonBody<Record<string, unknown>>(request)));
  });
}
