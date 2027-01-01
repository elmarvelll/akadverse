// Shared short-lived Google identity for signup. Role and institution are selected
// separately and validated against current institution domains on the server.

import { decode, encode } from "next-auth/jwt";
import { badRequest } from "@/lib/service-error";

const PURPOSE = "google-signup";
const PREVIOUS_PURPOSE = "student-google-signup";
const MAX_AGE_SECONDS = 15 * 60;

export interface GoogleSignupIdentity {
  email: string;
  firstName: string;
  lastName: string;
}

export async function createGoogleSignupToken(identity: GoogleSignupIdentity): Promise<string> {
  return encode({ secret: process.env.NEXTAUTH_SECRET!, maxAge: MAX_AGE_SECONDS, // The app augments next-auth's JWT type with session fields; this token is a different, single-purpose payload.
    token: { purpose: PURPOSE, ...identity } as never });
}

export async function readGoogleSignupToken(token: string): Promise<GoogleSignupIdentity> {
  const decoded = await decode({ token, secret: process.env.NEXTAUTH_SECRET! }).catch(() => null);
  if (!decoded || (decoded.purpose !== PURPOSE && decoded.purpose !== PREVIOUS_PURPOSE) || typeof decoded.email !== "string") {
    throw badRequest("Your Google sign-up link expired. Please continue with Google again.");
  }
  return { email: decoded.email, firstName: String(decoded.firstName ?? ""), lastName: String(decoded.lastName ?? "") };
}
