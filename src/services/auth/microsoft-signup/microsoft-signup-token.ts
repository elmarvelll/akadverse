import { decode, encode } from "next-auth/jwt";
import { badRequest } from "@/lib/service-error";
import type { MicrosoftSignupIdentity } from "./microsoft-identity";

const PURPOSE = "microsoft-signup";

export async function createMicrosoftSignupToken(identity: MicrosoftSignupIdentity): Promise<string> {
  return encode({ secret: process.env.NEXTAUTH_SECRET!, maxAge: 15 * 60,
    token: { ...identity, purpose: PURPOSE } as never });
}

export async function readMicrosoftSignupToken(token: string): Promise<MicrosoftSignupIdentity> {
  const decoded = typeof token === "string" && token.length <= 12000
    ? await decode({ token, secret: process.env.NEXTAUTH_SECRET! }).catch(() => null) : null;
  const tenant = process.env.AZURE_AD_TENANT_ID?.trim().toLowerCase();
  if (!decoded || decoded.purpose !== PURPOSE || !tenant ||
      decoded.tenantId !== tenant || typeof decoded.objectId !== "string" || !decoded.objectId ||
      typeof decoded.email !== "string" || !decoded.email) {
    throw badRequest("Your Microsoft sign-up link expired. Please continue with Microsoft again.");
  }
  return { email: decoded.email, firstName: String(decoded.firstName ?? ""), lastName: String(decoded.lastName ?? ""), tenantId: tenant, objectId: decoded.objectId };
}
