import { NextResponse } from "next/server";
import { readJsonBody, runController } from "@/lib/controller-helpers";
import { startRequest } from "@/services/institutions/onboarding/request.service";
import { assertBrowserOrigin } from "../shared";

export async function POST(request: Request) {
  return runController(async () => {
    assertBrowserOrigin(request);
    const body = await readJsonBody<{ email?: unknown }>(request);
    return NextResponse.json(await startRequest(body?.email));
  });
}
