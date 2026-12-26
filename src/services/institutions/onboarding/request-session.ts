// src/services/institutions/onboarding/request-session.ts
//
// After a requester confirms their email code, they get a short-lived, signed, httpOnly cookie naming their
// request. Everything after that (uploads, sending the form) reads the request from this cookie, never from the
// browser's body, so nobody can edit another person's request.

import { createHmac, timingSafeEqual } from "node:crypto";
import { REQUEST_SESSION_MS } from "@/services/institutions/onboarding/config";

function secret() {
  const value = process.env.NEXTAUTH_SECRET;
  if (!value) throw new Error("NEXTAUTH_SECRET is not set");
  return value;
}
const sign = (body: string) => createHmac("sha256", secret()).update(`onboarding:${body}`).digest("base64url");

export function requestSessionValue(requestId: string, now = Date.now()) {
  const body = `${requestId}.${now + REQUEST_SESSION_MS}`;
  return `${body}.${sign(body)}`;
}

/** The request ID in a valid, unexpired cookie value, or null. */
export function readRequestSession(value: string | undefined | null, now = Date.now()): string | null {
  if (!value || value.length > 300) return null;
  const parts = value.split(".");
  if (parts.length !== 3) return null;
  const [id, expires, signature] = parts;
  const expected = Buffer.from(sign(`${id}.${expires}`));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  if (!/^\d+$/.test(expires) || Number(expires) < now) return null;
  return id;
}
