import { timingSafeEqual } from "node:crypto";
import { invalidateInstitutionSignupCache } from "@/lib/cache/institutions/invalidation.server";

const tables = new Set(["Institution", "InstitutionRoleDomain", "AcademicFaculty", "Department", "Program"]);
export async function POST(request: Request) {
  const expected = process.env.SIGNUP_CACHE_WEBHOOK_SECRET;
  const supplied = request.headers.get("x-signup-cache-secret");
  if (!expected?.trim()) return Response.json({ error: "Cache webhook is not configured." }, { status: 503 });
  if (!supplied || Buffer.byteLength(supplied) !== Buffer.byteLength(expected) || !timingSafeEqual(Buffer.from(supplied), Buffer.from(expected))) {
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  }
  const event = await request.json().catch(() => null);
  if (!event || event.schema !== "public" || !tables.has(event.table) || !["INSERT", "UPDATE", "DELETE"].includes(event.type)) {
    return Response.json({ error: "Invalid cache event." }, { status: 400 });
  }
  // Broad invalidation handles deletes and updates that move a record between institutions.
  invalidateInstitutionSignupCache();
  return Response.json({ invalidated: true });
}
