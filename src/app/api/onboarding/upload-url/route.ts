import { NextResponse } from "next/server";
import { readJsonBody, runController } from "@/lib/controller-helpers";
import { documentUploadUrl } from "@/services/institutions/onboarding/request.service";
import { assertBrowserOrigin, requireRequester } from "../shared";

export async function POST(request: Request) {
  return runController(async () => {
    assertBrowserOrigin(request);
    const id = await requireRequester();
    return NextResponse.json(await documentUploadUrl(id, await readJsonBody<Record<string, unknown>>(request)));
  });
}
