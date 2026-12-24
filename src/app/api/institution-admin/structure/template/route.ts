import { runController } from "@/lib/controller-helpers";
import { requireSchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { CSV_TEMPLATE } from "@/services/institutions/school-admin/csv";
import { NextResponse } from "next/server";

// The CSV template: the column names and two example rows.
export async function GET() {
  return runController(async () => {
    await requireSchoolAdmin();
    return new NextResponse(CSV_TEMPLATE, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="akadverse-structure-template.csv"', "Cache-Control": "no-store" } });
  });
}
