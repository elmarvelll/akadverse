// Scope live Marketplace account checks to Marketplace consumers of the shared HTTP helpers.
export { runController, readJsonBody, serviceErrorResponse } from "@/lib/controller-helpers";
import { getActiveSession } from "@/lib/marketplace-session";
import { unauthorized } from "@/lib/service-error";

export async function requireSession() {
  const session = await getActiveSession();
  if (!session?.user?.id) throw unauthorized();
  return session;
}
export async function requireSessionUserId(): Promise<string> {
  return (await requireSession()).user.id;
}
