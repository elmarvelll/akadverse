import { NextResponse } from "next/server";
import { runController } from "@/lib/controller-helpers";
import { requireSchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { logoLink } from "@/services/institutions/school-admin/settings.service";

// The signed-in admin's own school's logo, from private storage. ?v= only tells browsers when it changed.
export async function GET(request: Request) {
  return runController(async () => {
    const { url, seconds } = await logoLink(await requireSchoolAdmin());
    return NextResponse.redirect(new URL(url, request.url), { status: 302, headers: { "Cache-Control": `private, max-age=${seconds - 60}` } });
  });
}
