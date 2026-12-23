import { NextResponse } from "next/server";
import { runController } from "@/lib/controller-helpers";
import { requestView } from "@/services/institutions/onboarding/request.service";
import { currentRequester } from "./shared";

// The confirmed requester's request, or null.
export async function GET() {
  return runController(async () => {
    const id = await currentRequester();
    return NextResponse.json({ request: id ? await requestView(id) : null }, { headers: { "Cache-Control": "no-store" } });
  });
}
