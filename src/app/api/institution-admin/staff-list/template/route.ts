import { NextResponse } from "next/server";
import { runController } from "@/lib/controller-helpers";
import { requireSchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { staffTemplate } from "@/services/institutions/school-admin/staff-import.service";

// The staff list template: the column names and two example rows.
export async function GET() {
  return runController(async () => {
    const csv = await staffTemplate(await requireSchoolAdmin());
    return new NextResponse(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="akadverse-staff-template.csv"', "Cache-Control": "no-store" } });
  });
}
