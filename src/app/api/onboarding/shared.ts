// Shared by the public onboarding routes (roles plan, phase 3): the requester cookie and the origin check.
import { cookies } from "next/headers";
import { forbidden, unauthorized } from "@/lib/service-error";
import { REQUEST_COOKIE, REQUEST_SESSION_MS } from "@/services/institutions/onboarding/config";
import { readRequestSession, requestSessionValue } from "@/services/institutions/onboarding/request-session";
import type { NextResponse } from "next/server";

/** Browser-only: every onboarding write must come from this site. */
export function assertBrowserOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) throw forbidden("Invalid request origin.");
}

/** The confirmed requester's request ID, from the signed cookie. */
export async function requireRequester(): Promise<string> {
  const id = readRequestSession((await cookies()).get(REQUEST_COOKIE)?.value);
  if (!id) throw unauthorized("Confirm your email to continue.");
  return id;
}

export async function currentRequester(): Promise<string | null> {
  return readRequestSession((await cookies()).get(REQUEST_COOKIE)?.value);
}

export function setRequesterCookie(response: NextResponse, requestId: string) {
  response.cookies.set(REQUEST_COOKIE, requestSessionValue(requestId), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: REQUEST_SESSION_MS / 1000,
  });
  return response;
}
