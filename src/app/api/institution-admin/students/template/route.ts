import { NextResponse } from "next/server";
import { runController } from "@/lib/controller-helpers";
import { requireSchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { studentTemplate } from "@/services/institutions/school-admin/student-import.service";

// The student list template: the column names and two example rows.
export async function GET() {
  return runController(async () => {
    const csv = await studentTemplate(await requireSchoolAdmin());
    return new NextResponse(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="akadverse-students-template.csv"', "Cache-Control": "no-store" } });
  });
}
