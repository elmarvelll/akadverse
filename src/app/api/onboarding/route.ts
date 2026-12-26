import { NextResponse } from "next/server";
import { runController } from "@/lib/controller-helpers";
import { discardDraft } from "@/services/institutions/onboarding/cleanup.service";
import { REQUEST_COOKIE } from "@/services/institutions/onboarding/config";
import { requestView } from "@/services/institutions/onboarding/request.service";
import { assertBrowserOrigin, currentRequester } from "./shared";

// The confirmed requester's unfinished request (a draft, or one sent back to be fixed), or null. One that was sent isn't
// returned, so /onboard starts again and another school can be added.
export async function GET() {
  return runController(async () => {
    const id = await currentRequester();
    const request = id ? await requestView(id) : null;
    return NextResponse.json({ request: request?.status === "REQUESTED" ? null : request }, { headers: { "Cache-Control": "no-store" } });
  });
}

// "Back to sign in": deletes the draft with its files, and forgets this browser's requester.
export async function DELETE(request: Request) {
  return runController(async () => {
    assertBrowserOrigin(request);
    const id = await currentRequester();
    if (id) await discardDraft(id);
    const response = NextResponse.json({ cleared: true });
    response.cookies.delete(REQUEST_COOKIE);
    return response;
  });
}
