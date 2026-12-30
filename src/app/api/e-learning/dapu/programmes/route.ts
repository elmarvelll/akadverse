import { NextResponse } from "next/server";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { programmeYearsPage, setProgrammeYears } from "@/services/e-learning/academic-structure/programme-years.service";
import { assertSameOrigin } from "@/services/institutions/admin";
import { runController, readJsonBody } from "@/lib/controller-helpers";
import { invalidateInstitutionSignupCache } from "@/lib/cache/institutions/invalidation.server";

export async function GET(request: Request) {
  return runController(async () => {
    const ctx = await requireAcademicContext(["dapu"]);
    const q = new URL(request.url).searchParams;
    return NextResponse.json(await programmeYearsPage(ctx, q.get("search") ?? "", Number(q.get("page"))), { headers: { "Cache-Control": "no-store" } });
  });
}
export async function POST(request: Request) {
  return runController(async () => {
    assertSameOrigin(request);
    const ctx = await requireAcademicContext(["dapu"]);
    const result = await setProgrammeYears(ctx, await readJsonBody<Record<string, unknown>>(request));
    if (result.changed) invalidateInstitutionSignupCache(ctx.institutionId);
    return NextResponse.json(result);
  });
}
