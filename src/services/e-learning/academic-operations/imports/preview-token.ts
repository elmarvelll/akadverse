import { createHash, createHmac, timingSafeEqual, randomUUID } from "node:crypto";
import { conflict, ServiceError } from "@/lib/service-error";
export const proposalHash = (value: unknown) => createHash("sha256").update(JSON.stringify(value)).digest("hex");
export interface PreviewClaims { actor: string; institution: string; session: string; semester: string; revision: string; artifactRevision: string; fileHash: string; proposalHash: string; kind: "CALENDAR" | "TIMETABLE"; nonce: string; expires: number }
function secret() { const value = process.env.NEXTAUTH_SECRET; if (!value) throw new ServiceError(503, "Import signing is not configured."); return value; }
export function signPreview(input: Omit<PreviewClaims, "nonce" | "expires">): string {
  const payload = Buffer.from(JSON.stringify({ ...input, nonce: randomUUID(), expires: Date.now() + 15 * 60 * 1000 })).toString("base64url");
  return `${payload}.${createHmac("sha256", secret()).update(payload).digest("base64url")}`;
}
export function verifyPreview(token: string, expected: Omit<PreviewClaims, "nonce" | "expires" | "fileHash">): PreviewClaims {
  if (typeof token !== "string" || token.length > 4000) throw conflict("Invalid import preview. Preview the workbook again.");
  const [payload, signature, extra] = token.split(".");
  const actual = createHmac("sha256", secret()).update(payload ?? "").digest();
  const supplied = Buffer.from(signature ?? "", "base64url");
  if (extra || actual.length !== supplied.length || !timingSafeEqual(actual, supplied)) throw conflict("The preview was changed. Preview the workbook again.");
  let claims: PreviewClaims;
  try { claims = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")); } catch { throw conflict("Invalid import preview."); }
  if (!Number.isFinite(claims.expires) || claims.expires <= Date.now() || Object.entries(expected).some(([key, value]) => claims[key as keyof PreviewClaims] !== value)) throw conflict("The preview expired or its semester, permissions, curriculum or published version changed. Preview again.");
  return claims;
}
