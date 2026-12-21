import { emailMatchesDomain, normalizeDomain } from "@/services/institutions/policy";

export interface MicrosoftSignupIdentity {
  email: string;
  firstName: string;
  lastName: string;
  tenantId: string;
  objectId: string;
}

/** Only call with the ID-token profile already validated by NextAuth's OIDC client. */
export function verifiedMicrosoftIdentity(profile: unknown, tenant = process.env.AZURE_AD_TENANT_ID): MicrosoftSignupIdentity | null {
  if (!profile || typeof profile !== "object" || !tenant?.trim()) return null;
  const claims = profile as Record<string, unknown>;
  const expectedTenant = tenant.trim().toLowerCase();
  if (["common", "organizations", "consumers"].includes(expectedTenant) ||
      typeof claims.tid !== "string" || claims.tid.toLowerCase() !== expectedTenant ||
      typeof claims.oid !== "string" || !claims.oid.trim() ||
      typeof claims.sub !== "string" || !claims.sub.trim() ||
      claims.xms_edov !== true || typeof claims.email !== "string") return null;
  const email = claims.email.trim().toLowerCase();
  try {
    const domain = normalizeDomain(email.split("@")[1]);
    if (!emailMatchesDomain(email, domain)) return null;
  } catch { return null; }
  const name = typeof claims.name === "string" ? claims.name.trim().split(/\s+/) : [];
  return {
    email, tenantId: expectedTenant, objectId: claims.oid,
    firstName: typeof claims.given_name === "string" ? claims.given_name : name[0] ?? "",
    lastName: typeof claims.family_name === "string" ? claims.family_name : name.slice(1).join(" "),
  };
}
