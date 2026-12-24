import { NextResponse } from "next/server";
import { runController } from "@/lib/controller-helpers";
import { requireSchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { listPendingStaff, staffReviewHistory } from "@/services/institutions/staff-approval/staff-approval.service";

// Staff waiting for the institution admin, and the school's recent decisions.
export async function GET() {
  return runController(async () => {
    const admin = await requireSchoolAdmin();
    const reviewer = { kind: "admin" as const, userId: admin.userId, institutionId: admin.institutionId };
    const [{ pending }, history] = await Promise.all([listPendingStaff(reviewer), staffReviewHistory(reviewer, 30)]);
    return NextResponse.json({ pending, history }, { headers: { "Cache-Control": "no-store" } });
  });
}
