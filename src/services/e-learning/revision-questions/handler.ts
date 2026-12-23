import { unstable_rethrow } from "next/navigation";
import { authenticateRevisionRequest } from "@/services/e-learning/revision-questions/security";
import { parseRevisionPayload } from "@/services/e-learning/revision-questions/contract";
import { RevisionWebhookError } from "@/services/e-learning/revision-questions/errors";
import { validateTeachingDelivery, prepareRevisionBatch, persistRevisionBatch } from "@/services/e-learning/revision-questions/processing";
import { reserveRevisionDelivery, releaseRevisionClaim, type RevisionClaim } from "@/services/e-learning/revision-questions/idempotency";
import { queueRevisionAlert } from "@/services/e-learning/revision-questions/worker";
import { revisionLog } from "@/services/e-learning/revision-questions/monitor";
import { systemAcademicDatabase } from "@/services/e-learning/tenancy/database";
import { schoolOfRow } from "@/services/e-learning/tenancy/system-lookups";
import type { AcademicScope } from "@/services/e-learning/tenancy/context";

// The school comes from our own teaching event (or, for a replay after the event has gone, our stored receipt),
// never from the payload. Everything after runs on that school's client, so a payload whose student, concept or
// material belongs to another school is not found.
async function deliverySchool(teachingEventId: string, idempotencyKey: string): Promise<AcademicScope> {
  const institutionId = (await schoolOfRow("revisionTeachingEvent", teachingEventId)) ?? (await schoolOfRow("revisionReceipt", idempotencyKey));
  if (!institutionId) throw new RevisionWebhookError(404, "TEACHING_EVENT_NOT_FOUND", "This teaching event doesn't exist.");
  return { institutionId, db: systemAcademicDatabase(institutionId, "revision delivery") };
}
const receiverEnabled = () => process.env.REVISION_QUESTIONS_ENABLED === "true" || (process.env.AI_V2_ENABLED === "true" && process.env.REVISION_PIPELINE_ENABLED === "true");
const authFailures = new Map<string, number>();
const headers = { "Cache-Control": "no-store", "Content-Type": "application/json" };
export async function handleRevisionWebhook(request: Request) {
  const correlationId = crypto.randomUUID(), start = Date.now();
  let claim: RevisionClaim | undefined;
  let scope: AcademicScope | undefined;
  try {
    const authenticated = await authenticateRevisionRequest(request, undefined, undefined, correlationId);
    const payload = parseRevisionPayload(authenticated.raw, authenticated.idempotencyKey);
    revisionLog("received", { correlationId, eventId: payload.event_id, teachingEventId: payload.teaching_event_id, conceptId: payload.context.concept_id });
    if (!receiverEnabled()) throw new RevisionWebhookError(503, "REVISION_DISABLED", "Revision processing has not been enabled for this deployment.", 60);
    scope = await deliverySchool(payload.teaching_event_id, authenticated.idempotencyKey);
    const event = await validateTeachingDelivery(scope, payload);
    const reservation = await reserveRevisionDelivery(scope, authenticated.idempotencyKey, authenticated.bodyHash, payload.teaching_event_id, payload.event_id, authenticated.raw);
    if (reservation.kind === "replay") { revisionLog("replay", { correlationId, teachingEventId: event.id }); return new Response(reservation.response, { status: 200, headers }); }
    if (reservation.kind === "processing") throw new RevisionWebhookError(503, "DELIVERY_PROCESSING", "This delivery is still processing. Retry the same bytes.", reservation.retryAfter);
    claim = reservation.claim;
    const prepared = await prepareRevisionBatch(scope, payload, event);
    const response = await persistRevisionBatch(scope, payload, event, claim, prepared);
    const results = JSON.parse(response).results as { outcome: string }[];
    revisionLog("processed", { correlationId, teachingEventId: event.id, studentId: payload.student_id, idempotencyKey: authenticated.idempotencyKey, durationMs: Date.now() - start, generatedCount: results.length, createdCount: results.filter(r => r.outcome === "created" || r.outcome === "created_variant").length, reusedCount: results.filter(r => r.outcome === "reused_existing").length, rejectedCount: results.filter(r => r.outcome === "rejected_invalid").length });
    return new Response(response, { status: 200, headers });
  } catch (error) {
    unstable_rethrow(error);
    const known = error instanceof RevisionWebhookError;
    const status = known ? error.status : 500, code = known ? error.code : "INTERNAL_ERROR";
    if (claim && scope) await releaseRevisionClaim(scope, claim, code).catch(() => {});
    if (receiverEnabled()) {
      if (claim && claim.attempts >= 3 && status >= 500) await queueRevisionAlert(code, claim.teachingEventId).catch(() => console.warn("[revision-questions] alert persistence unavailable", { correlationId }));
      if (["INVALID_SIGNATURE", "EXPIRED_TIMESTAMP"].includes(code)) {
        const bucket = `${code}:${Math.floor(Date.now() / 900000)}`;
        const count = (authFailures.get(bucket) || 0) + 1; authFailures.set(bucket, count);
        for (const old of authFailures.keys()) if (!old.endsWith(String(Math.floor(Date.now() / 900000)))) authFailures.delete(old);
        if (count === 5) await queueRevisionAlert("REPEATED_AUTHENTICATION_FAILURE", bucket).catch(() => console.warn("[revision-questions] auth alert persistence unavailable", { correlationId }));
      }
    }
    revisionLog("rejected", { correlationId, failureCode: code, invalidField: known && code === "INVALID_PAYLOAD" ? /^Invalid revision payload field: ([a-zA-Z0-9_.\[\]-]+)\.$/.exec(error.message)?.[1] : undefined, durationMs: Date.now() - start });
    return Response.json({ error: { code, message: known ? error.message : "Revision processing failed. Retry the same delivery after the service recovers.", correlation_id: correlationId } }, { status, headers: { ...headers, ...(known && error.retryAfter ? { "Retry-After": String(error.retryAfter) } : {}) } });
  }
}
