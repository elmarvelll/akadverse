import { NextResponse } from "next/server";
import { runController } from "@/lib/controller-helpers";
import { requireSchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { readOverview } from "@/services/institutions/school-admin/overview.service";

// The institution admin area's data: checklist, domains, structure, semester names and admins of their own school.
export async function GET() {
  return runController(async () => NextResponse.json(await readOverview(await requireSchoolAdmin()), { headers: { "Cache-Control": "no-store" } }));
}
