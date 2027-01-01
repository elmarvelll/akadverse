import { NextResponse } from "next/server";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { dapuTeams, changeDapuTeam } from "@/services/institutions/dapu-delegations";
import { runController, readJsonBody } from "@/lib/controller-helpers";
import { assertSameOrigin } from "@/services/institutions/admin";
export async function GET(request: Request) { return runController(async () => { const ctx = await requireAcademicContext(["dapu"], "MANAGE_TEAMS"); const q = new URL(request.url).searchParams; return NextResponse.json(await dapuTeams(ctx, q.get("search") ?? "", Number(q.get("page")), q.get("candidates") === "1"), { headers: { "Cache-Control": "no-store" } }); }); }
export async function POST(request: Request) { return runController(async () => { assertSameOrigin(request); const ctx = await requireAcademicContext(["dapu"], "MANAGE_TEAMS"); return NextResponse.json(await changeDapuTeam(ctx, await readJsonBody<Parameters<typeof changeDapuTeam>[1]>(request))); }); }
