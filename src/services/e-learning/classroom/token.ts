// src/services/e-learning/classroom/token.ts
//
// Mints the LiveKit join token. This is the ONLY thing that decides who may publish video:
// the grant is set here, server-side, from the caller's role in this class. A student's
// token can subscribe but not publish (not even data), so "only teachers present" holds
// even against a modified client.
//
// Env (server-only): LIVEKIT_URL (wss://<project>.livekit.cloud), LIVEKIT_API_KEY, LIVEKIT_API_SECRET.

import { AccessToken } from "livekit-server-sdk";
import { ServiceError } from "@/lib/service-error";
import { withAcademicPeriod } from "../academic-administration/periods.service";
import { requireCurrentClassroomOffering, requireClassroomRole, type ClassroomParticipant } from "@/services/e-learning/classroom/access";
import { resolveIdentity, fullName } from "@/services/e-learning/shared/identity";
import type { AcademicScope, AcademicTransactionScope } from "@/services/e-learning/tenancy/context";

// The LiveKit room: the class ID with the school as a prefix, a second guard on top of the scoped lookup above
// (phase 2 plan, section 6). Two schools can never share a room even if an ID were reused.
export const classroomRoomName = (institutionId: string, sessionId: string) => `${institutionId}:${sessionId}`;

export async function createJoinToken(scope: AcademicScope, user: ClassroomParticipant, sessionId: string) {
  return withAcademicPeriod(scope, tx => mintJoinToken({ ...scope, db: tx }, user, sessionId));
}

async function mintJoinToken(scope: AcademicTransactionScope, user: ClassroomParticipant, sessionId: string) {
  const { LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET } = process.env;
  if (!LIVEKIT_URL || !LIVEKIT_API_KEY || !LIVEKIT_API_SECRET) {
    throw new ServiceError(503, "Live classes aren't set up on this server yet.");
  }
  const { classroom, role } = await requireClassroomRole(scope, user, sessionId);
  if (classroom.status !== "LIVE") throw new ServiceError(409, "This class has ended.");
  await requireCurrentClassroomOffering(scope, classroom.courseOfferingId);

  const isTeacher = role === "teacher";
  const at = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, {
    identity: user.id,
    name: fullName(await resolveIdentity(user.id)),
    ttl: "4h",
  });
  at.addGrant({
    room: classroomRoomName(scope.institutionId, sessionId),
    roomJoin: true,
    canSubscribe: true,
    canPublish: isTeacher,
    canPublishData: false,
  });
  return { token: await at.toJwt(), url: LIVEKIT_URL, role };
}
