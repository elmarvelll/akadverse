import { NextResponse } from "next/server";
import { readJsonBody, runController } from "@/lib/controller-helpers";
import { consumeAccountLink, inspectAccountLink } from "@/services/institutions/onboarding/account-links";
import { assertBrowserOrigin } from "@/app/api/onboarding/shared";

// Public, by one-time link: GET checks the link, POST sets the password once.
export async function GET(request: Request) {
  return runController(async () => NextResponse.json(await inspectAccountLink(new URL(request.url).searchParams.get("token")), { headers: { "Cache-Control": "no-store" } }));
}

export async function POST(request: Request) {
  return runController(async () => {
    assertBrowserOrigin(request);
    const body = await readJsonBody<{ token?: unknown; password?: unknown }>(request);
    const { email } = await consumeAccountLink(body?.token, body?.password);
    return NextResponse.json({ email });
  });
}
