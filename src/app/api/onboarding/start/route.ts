import { NextResponse } from "next/server";
import { readJsonBody, runController } from "@/lib/controller-helpers";
import { conflict } from "@/lib/service-error";
import { emailProblem, normalizeRequestEmail, startRequest } from "@/services/institutions/onboarding/request.service";
import { assertBrowserOrigin } from "../shared";

export async function POST(request: Request) {
  return runController(async () => {
    assertBrowserOrigin(request);
    const body = await readJsonBody<{ email?: unknown }>(request);
    const email = normalizeRequestEmail(body?.email);
    const problem = await emailProblem(email);
    if (problem) throw conflict(problem);
    return NextResponse.json(await startRequest(email));
  });
}
