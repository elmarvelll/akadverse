import { NextResponse } from "next/server";
import { runController } from "@/lib/controller-helpers";
import { assertSameOrigin } from "@/services/institutions/admin";
import { requireSchoolAdmin, type SchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { clearNotification, clearNotifications, listNotifications } from "@/services/institutions/school-admin/notifications.service";

const answer = async (admin: SchoolAdmin) => NextResponse.json(await listNotifications(admin), { headers: { "Cache-Control": "no-store" } });

export async function GET() {
  return runController(async () => answer(await requireSchoolAdmin()));
}

// Clears one (?id=) or all up to a time (?before=), and answers with what is left.
export async function DELETE(request: Request) {
  return runController(async () => {
    const admin = await requireSchoolAdmin();
    assertSameOrigin(request);
    const params = new URL(request.url).searchParams;
    const id = params.get("id");
    if (id) await clearNotification(admin, id);
    else await clearNotifications(admin, params.get("before") ?? "");
    return answer(admin);
  });
}
