import { NextResponse } from "next/server";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { departmentHodPage, departmentalHodCandidates } from "@/services/e-learning/hod-appointments/hod-directory.service";
import { ServiceError, badRequest } from "@/lib/service-error";
const headers = { "Cache-Control": "private, no-store" };
export async function GET(request: Request) {
  try {
    const scope = await requireAcademicContext(["dapu"]);
    const q = new URL(request.url).searchParams;
    const search = q.get("search") ?? "", departmentId = q.get("department") ?? "";
    if (search.length > 100 || departmentId.length > 100) throw badRequest("Use a search of at most 100 characters.");
    const page = Number(q.get("page"));
    return NextResponse.json(departmentId ? await departmentalHodCandidates(scope, departmentId, search, page) : await departmentHodPage(scope, search, page), { headers });
  } catch (error) {
    if (error instanceof ServiceError) return NextResponse.json({ error: error.message }, { status: error.status, headers });
    return NextResponse.json({ error: "The directory could not be loaded. Try again." }, { status: 500, headers });
  }
}
