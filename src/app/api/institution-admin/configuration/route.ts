import { NextResponse } from "next/server";
import { readJsonBody, runController } from "@/lib/controller-helpers";
import { assertSameOrigin } from "@/services/institutions/admin";
import { requireSchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { logoUploadUrl, readSettings, saveSettings } from "@/services/institutions/school-admin/settings.service";

// The Configuration Panel. GET reads the settings; POST changes one group of them (see saveSettings), or with
// { action: "logo-upload", mimeType, size } returns a link to upload a new logo to.
export async function GET() {
  return runController(async () => NextResponse.json(await readSettings(await requireSchoolAdmin()), { headers: { "Cache-Control": "no-store" } }));
}

export async function POST(request: Request) {
  return runController(async () => {
    const admin = await requireSchoolAdmin();
    assertSameOrigin(request);
    const body = (await readJsonBody<Record<string, unknown>>(request)) ?? {};
    return NextResponse.json(await (body.action === "logo-upload" ? logoUploadUrl(admin, body) : saveSettings(admin, body)));
  });
}
