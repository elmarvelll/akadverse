import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { canReceiveDapuNotifications, dapuNotifications } from "@/services/institutions/academic-notifications";
import { snapshotStreamResponse } from "@/services/marketplace/notifications/snapshot-stream";
import { serviceErrorResponse } from "@/lib/controller-helpers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function GET(request: Request) {
  try {
    const ctx = await requireAcademicContext(["dapu"], "VIEW");
    return snapshotStreamResponse(request, {
      userId: ctx.userId,
      authorize: () => canReceiveDapuNotifications(ctx.userId, ctx.institutionId),
      load: () => dapuNotifications(ctx.userId, ctx.institutionId),
    });
  } catch (error) { return serviceErrorResponse(error); }
}
