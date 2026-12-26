import { NextResponse } from "next/server";
import { readJsonBody, runController } from "@/lib/controller-helpers";
import { saveRequestStep } from "@/services/institutions/onboarding/request.service";
import { assertBrowserOrigin, requireRequester } from "../shared";

// Saves one finished step of the form, so the requester can close the page and carry on later.
export async function POST(request: Request) {
  return runController(async () => {
    assertBrowserOrigin(request);
    const id = await requireRequester();
    return NextResponse.json({ request: await saveRequestStep(id, await readJsonBody<Record<string, unknown>>(request)) });
  });
}
