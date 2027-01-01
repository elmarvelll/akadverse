import { NextResponse } from "next/server";
import { readJsonBody, runController } from "@/lib/controller-helpers";
import { tooManyRequests } from "@/lib/service-error";
import { emailProblem, normalizeRequestEmail } from "@/services/institutions/onboarding/request.service";
import { assertBrowserOrigin } from "../shared";

// Slows down anyone trying a long list of emails to see which have accounts. Kept in memory, so it's per server
// instance: a brake, not a guarantee.
const WINDOW_MS = 60_000;
const MAX_CHECKS = 30;
const checks = new Map<string, { count: number; until: number }>();
function limit(request: Request) {
  const now = Date.now();
  if (checks.size > 5000) for (const [key, item] of checks) if (item.until <= now) checks.delete(key);
  const visitor = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const item = checks.get(visitor);
  if (!item || item.until <= now) { checks.set(visitor, { count: 1, until: now + WINDOW_MS }); return; }
  if (++item.count > MAX_CHECKS) throw tooManyRequests("Too many checks. Please wait a minute.");
}

// Whether an email can be used to add a school: { problem: null } or the reason it can't, shown under the field.
export async function POST(request: Request) {
  return runController(async () => {
    assertBrowserOrigin(request);
    limit(request);
    const { email } = await readJsonBody<{ email?: unknown }>(request);
    return NextResponse.json({ problem: await emailProblem(normalizeRequestEmail(email)) }, { headers: { "Cache-Control": "no-store" } });
  });
}
