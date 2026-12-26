// .../admin/disputes/[orderId]/resolve/route.controller.ts
//
// Controller for POST .../resolve. See
// src/services/marketplace/admin/resolve-dispute.ts.

import { NextRequest, NextResponse } from "next/server";
import { runController, readJsonBody } from "@/lib/marketplace-controller-helpers";
import { badRequest } from "@/lib/service-error";
import { requireSuperAdmin } from "@/lib/marketplace-admin";
import { resolveDispute, type DisputeResponsibleParty } from "@/services/marketplace/admin/resolve-dispute";

export async function resolve(orderId: string, request: NextRequest): Promise<NextResponse> {
  return runController(async () => {
    const admin = await requireSuperAdmin();
    const body = await readJsonBody<{ resolution?: string; responsibleParty?: DisputeResponsibleParty }>(request);
    if (!body.resolution?.trim()) throw badRequest("A resolution note is required.");
    await resolveDispute(orderId, body.resolution.trim(), admin.user.id, body.responsibleParty);
    return NextResponse.json({ message: "Dispute resolved." });
  });
}
