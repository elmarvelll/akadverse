import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { assertSameOrigin } from "@/services/institutions/admin";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { runController } from "@/lib/controller-helpers";
import { DAPU_WORKSPACE_COOKIE } from "@/lib/academic/dapu-capabilities";
export async function DELETE(request: Request) { return runController(async () => { assertSameOrigin(request); await requireAcademicContext(["dapu"], "VIEW"); (await cookies()).delete(DAPU_WORKSPACE_COOKIE); return NextResponse.json({ ok: true }); }); }
