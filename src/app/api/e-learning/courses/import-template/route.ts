import { requireElearningRole, requireDapuProfile } from "@/services/e-learning/shared/auth";
import { courseImportWorkbook } from "@/services/e-learning/courses/course-import-file";
import { COURSE_TEMPLATE_NAME, EXCEL_CONTENT_TYPE } from "@/services/e-learning/courses/course-import-template";
import { ServiceError } from "@/lib/service-error";

const headers = { "Cache-Control": "private, no-store" };
export async function GET() {
  try {
    await requireElearningRole(["dapu"]).then(requireDapuProfile);
    const workbook = await courseImportWorkbook();
    return new Response(workbook, { headers: { ...headers, "Content-Type": EXCEL_CONTENT_TYPE, "Content-Disposition": `attachment; filename="${COURSE_TEMPLATE_NAME}"` } });
  } catch (error) {
    if (error instanceof ServiceError) return Response.json({ error: error.message }, { status: error.status, headers });
    console.error("[course import template]", error);
    return Response.json({ error: "The Excel template could not be downloaded. Try again." }, { status: 500, headers });
  }
}
