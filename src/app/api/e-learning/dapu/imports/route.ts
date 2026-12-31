import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { previewAcademicImport, confirmAcademicImport, publishAcademicImport } from "@/services/e-learning/academic-operations/imports/service";
import { activeOperationPeriod } from "@/services/e-learning/academic-operations/active-period";
import { academicImportTemplate } from "@/services/e-learning/academic-operations/imports/template";
import { assertSameOrigin } from "@/services/institutions/admin";
import { serviceErrorResponse } from "@/lib/controller-helpers";
import { badRequest } from "@/lib/service-error";
import { boundedRequestBody } from "@/lib/http/bounded-body";
export const runtime = "nodejs";
export const maxDuration = 60;
const headers = { "Cache-Control": "no-store" };
function failure(error: unknown) {
  if (["P2021", "P2022"].includes((error as { code?: string }).code ?? "")) return NextResponse.json({ error: "Academic imports need their database migration. Existing institutional records are preserved." }, { status: 503, headers });
  return serviceErrorResponse(error);
}
export async function GET(request: Request) {
  try {
    const ctx = await requireAcademicContext(["dapu"], "VIEW");
    const q = new URL(request.url).searchParams, kind = q.get("kind");
    if (!q.has("template") || kind !== "TIMETABLE") throw badRequest("Calendar uploads use PDF or Word documents. Choose the timetable Excel template.");
    const period = await activeOperationPeriod(ctx, q.get("session") ?? "", q.get("semester") ?? "");
    return new Response(await academicImportTemplate(kind as "TIMETABLE" | "CALENDAR", period), { headers: { ...headers, "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Content-Disposition": `attachment; filename="${kind!.toLowerCase()}-template.xlsx"` } });
  } catch (error) { return failure(error); }
}
export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const bytes = await boundedRequestBody(request);
    if (request.headers.get("content-type")?.startsWith("multipart/form-data")) {
      const ctx = await requireAcademicContext(["dapu"], "EDIT_OPERATIONS");
      const fd = await new Request(request.url, { method: "POST", headers: { "Content-Type": request.headers.get("content-type")! }, body: new Uint8Array(bytes) }).formData();
      const file = fd.get("file"), kind = String(fd.get("kind"));
      if (!(file instanceof File) || kind !== "TIMETABLE") throw badRequest("Choose a timetable Excel file. Calendars use PDF or Word documents.");
      let options;
      try { options = JSON.parse(String(fd.get("options") ?? "{}")); } catch { throw badRequest("Invalid preview options."); }
      if (!options || Array.isArray(options) || typeof options !== "object") throw badRequest("Invalid preview options.");
      return NextResponse.json(await previewAcademicImport(ctx, kind as "TIMETABLE" | "CALENDAR", String(fd.get("sessionId") ?? ""), String(fd.get("semesterId") ?? ""), file, options), { headers });
    }
    let body;
    try { body = JSON.parse(new TextDecoder().decode(bytes)); } catch { throw badRequest("Invalid import request."); }
    if (!body || !["confirm", "publish"].includes(body.action)) throw badRequest("Choose confirm draft or publish.");
    if(body.kind === "CALENDAR" || body.proposal?.kind === "CALENDAR") throw badRequest("Calendars use PDF or Word document uploads.");
    const ctx = await requireAcademicContext(["dapu"], body.action === "publish" ? "PUBLISH_OPERATIONS" : "EDIT_OPERATIONS");
    const result = body.action === "confirm" ? await confirmAcademicImport(ctx, body) : await publishAcademicImport(ctx, body);
    for (const path of ["/dapu/e-learning/calendar-timelines", "/dapu/e-learning/timetables", "/e-learning/academic-updates", "/student/e-learning", "/faculty/e-learning", "/hod/e-learning"]) revalidatePath(path, "layout");
    return NextResponse.json({ ...result, message: body.action === "publish" ? "Published successfully." : "Draft imported. Review it before publication." }, { headers });
  } catch (error) { return failure(error); }
}
