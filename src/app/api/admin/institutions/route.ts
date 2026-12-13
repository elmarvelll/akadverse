import { NextResponse } from "next/server";
import { readJsonBody, runController } from "@/lib/controller-helpers";
import { approveInstitution, assertSameOrigin, listInstitutions, requireInstitutionAdmin } from "@/services/institutions/admin";
export async function GET(request: Request) {
  return runController(async () => {
    await requireInstitutionAdmin();
    const url = new URL(request.url);
    return NextResponse.json(await listInstitutions(url.searchParams.get("q")?.trim() ?? "", Number(url.searchParams.get("page") ?? 1)), { headers: { "Cache-Control": "no-store" } });
  });
}
export async function POST(request: Request) {
  return runController(async () => {
    const adminId = await requireInstitutionAdmin();
    assertSameOrigin(request);
    return NextResponse.json(await approveInstitution(adminId, await readJsonBody<Record<string, unknown>>(request)), { status: 201 });
  });
}
