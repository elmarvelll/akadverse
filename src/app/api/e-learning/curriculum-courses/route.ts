import { NextResponse } from "next/server";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { requireElearningRole, requireDapuProfile } from "@/services/e-learning/shared/auth";
import { curriculumPage, getCurriculumVersion, searchCurriculumCourses } from "@/services/e-learning/courses/curriculum-management.service";
import { badRequest, ServiceError } from "@/lib/service-error";

const headers = { "Cache-Control": "private, no-store" };

export async function GET(request: Request) {
  try {
    await requireElearningRole(["dapu"]).then(requireDapuProfile);
    const scope = await requireAcademicContext(["dapu"]);
    const query = new URL(request.url).searchParams;
    const id = query.get("curriculumId") ?? "";
    const search = query.get("search") ?? "";
    const department = query.get("department") ?? "";
    if (!id || id.length > 100 || search.length > 100 || department.length > 100) throw badRequest("Choose a curriculum and search with up to 100 characters.");
    await getCurriculumVersion(scope, id);
    const page = curriculumPage(Number(query.get("page")));
    return NextResponse.json({ ...await searchCurriculumCourses(scope, search, department, page), page }, { headers });
  } catch (error) {
    if (error instanceof ServiceError) return NextResponse.json({ error: error.message }, { status: error.status, headers });
    console.error("[curriculum course search]", error);
    return NextResponse.json({ error: "Courses could not be loaded. Try searching again." }, { status: 500, headers });
  }
}
