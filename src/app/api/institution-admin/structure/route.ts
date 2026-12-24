import { NextResponse } from "next/server";
import { readJsonBody, runController } from "@/lib/controller-helpers";
import { assertSameOrigin } from "@/services/institutions/admin";
import { requireSchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { createStructureItem, renameStructureItem } from "@/services/institutions/school-admin/structure.service";
// { action: "create", kind, code, name, parentId? } or { action: "rename", kind, id, name, code? }

export async function POST(request: Request) {
  return runController(async () => {
    const admin = await requireSchoolAdmin();
    assertSameOrigin(request);
    const body = (await readJsonBody<Record<string, unknown>>(request)) ?? {};
    return NextResponse.json(await (body.action === "rename" ? renameStructureItem(admin, body) : createStructureItem(admin, body)));
  });
}
