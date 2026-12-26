import { NextResponse } from "next/server";
import { runController } from "@/lib/controller-helpers";
import { schoolProblem } from "@/services/institutions/onboarding/request.service";
import { requireRequester } from "../shared";

// Whether the chosen university can still be added: { problem: null } or the reason it can't, shown under the field.
export async function GET(request: Request) {
  return runController(async () => {
    const id = await requireRequester();
    const key = new URL(request.url).searchParams.get("key") ?? "";
    return NextResponse.json({ problem: await schoolProblem(id, key) }, { headers: { "Cache-Control": "no-store" } });
  });
}
