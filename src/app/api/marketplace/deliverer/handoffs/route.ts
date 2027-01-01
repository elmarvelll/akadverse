// src/app/api/marketplace/deliverer/handoffs/route.ts
//
// GET -> the signed-in deliverer's pending pickup handoffs. Thin route —
// see ./route.controller.ts.

import { listHandoffs } from "@/app/api/marketplace/deliverer/handoffs/route.controller";

export async function GET() {
  return listHandoffs();
}
