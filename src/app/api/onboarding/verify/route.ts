import { NextResponse } from "next/server";
import { readJsonBody, runController } from "@/lib/controller-helpers";
import { requestView, verifyRequestCode } from "@/services/institutions/onboarding/request.service";
import { assertBrowserOrigin, setRequesterCookie } from "../shared";

export async function POST(request: Request) {
  return runController(async () => {
    assertBrowserOrigin(request);
    const body = await readJsonBody<{ email?: unknown; code?: unknown }>(request);
    const id = await verifyRequestCode(body?.email, body?.code);
    return setRequesterCookie(NextResponse.json({ request: await requestView(id) }), id);
  });
}
