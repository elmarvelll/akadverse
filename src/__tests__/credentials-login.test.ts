import "@tests/helpers/env";
import { after, before, beforeEach, it, mock } from "node:test";
import assert from "node:assert/strict";
import { AsyncLocalStorage } from "node:async_hooks";
import { createServer } from "node:http";
import type { NextApiRequest, NextApiResponse } from "next";
import type { NextAuthOptions } from "next-auth";
import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { memoryPrisma, resetDatabase, rows } from "@tests/helpers/memory-db";
import { encode } from "next-auth/jwt";
import { hasGoogleCredentials, hasMicrosoftCredentials } from "@/lib/oauth-provider-policy";

const requestContext = new AsyncLocalStorage<{ headers: Headers; cookies: { name: string; value: string }[] }>();
mock.module("@/lib/database/prisma", { namedExports: { prisma: memoryPrisma } });
mock.module("@/services/productivity-layer/academics", { namedExports: { officialClasses: async () => [] } });
mock.module("next/headers", { namedExports: {
  headers: async () => requestContext.getStore()?.headers || new Headers(),
  cookies: async () => ({ getAll: () => requestContext.getStore()?.cookies || [] }),
} });

let authOptions: NextAuthOptions;
let handler: (req: NextApiRequest, res: NextApiResponse) => Promise<void>;
let proxy: typeof import("@/proxy").proxy;
let productivity: typeof import("@/app/api/productivity/route").POST;
let requireProductivityUser: typeof import("@/services/productivity-layer/auth").requireProductivityUser;
let origin = "";
const jar = new Map<string, string>();
const envKeys = ["NODE_ENV", "DATABASE_URL", "DIRECT_URL", "NEXTAUTH_SECRET", "NEXTAUTH_URL", "GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "AZURE_AD_CLIENT_ID", "AZURE_AD_CLIENT_SECRET", "AZURE_AD_TENANT_ID"];
const originalEnv = Object.fromEntries(envKeys.map(key => [key, process.env[key]]));
const localDatabase = "postgresql://test:test@127.0.0.1:5433/akadverse_test";
const setEnv = (name: string, value?: string) => { if (value === undefined) delete process.env[name]; else process.env[name] = value; };
function developmentEnv() {
  setEnv("NODE_ENV", "development");
  setEnv("DATABASE_URL", localDatabase); setEnv("DIRECT_URL", localDatabase);
  setEnv("NEXTAUTH_SECRET", "test-secret-for-credentials-verification-only");
  delete process.env.GOOGLE_CLIENT_ID; delete process.env.GOOGLE_CLIENT_SECRET;
  delete process.env.AZURE_AD_CLIENT_ID; delete process.env.AZURE_AD_CLIENT_SECRET; delete process.env.AZURE_AD_TENANT_ID;
  if (origin) process.env.NEXTAUTH_URL = origin;
}

const server = createServer((req, res) => {
  void (async () => {
    const url = new URL(req.url!, origin);
    const requestCookies = (req.headers.cookie || "").split(";").filter(Boolean).map(part => {
      const index = part.indexOf("="); return { name: part.slice(0, index).trim(), value: decodeURIComponent(part.slice(index + 1)) };
    });
    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) if (value !== undefined) headers.set(key, Array.isArray(value) ? value.join(", ") : value);
    const chunks: Buffer[] = []; for await (const chunk of req) chunks.push(Buffer.from(chunk));
    const body = Buffer.concat(chunks).toString();
    await requestContext.run({ headers, cookies: requestCookies }, async () => {
      if (url.pathname.startsWith("/api/auth/")) {
        const nextReq = req as NextApiRequest;
        nextReq.query = { ...Object.fromEntries(url.searchParams), nextauth: url.pathname.slice("/api/auth/".length).split("/") };
        nextReq.cookies = Object.fromEntries(requestCookies.map(cookie => [cookie.name, cookie.value]));
        nextReq.body = Object.fromEntries(new URLSearchParams(body));
        const nextRes = res as NextApiResponse;
        nextRes.status = status => { res.statusCode = status; return nextRes; };
        nextRes.json = value => { res.setHeader("Content-Type", "application/json"); res.end(JSON.stringify(value)); return nextRes; };
        nextRes.send = value => { if (typeof value === "string") res.end(value); else nextRes.json(value); return nextRes; };
        return handler(nextReq, nextRes);
      }
      if (url.pathname === "/protected/student") {
        const user = await requireProductivityUser(); res.setHeader("Content-Type", "application/json"); res.end(JSON.stringify({ user })); return;
      }
      if (url.pathname === "/api/productivity") {
        const response = await productivity(new Request(url, { method: "POST", headers, body }));
        res.statusCode = response.status; res.setHeader("Content-Type", "application/json"); res.end(await response.text()); return;
      }
      res.statusCode = 404; res.end();
    });
  })().catch(error => { res.statusCode = typeof error.status === "number" ? error.status : 500; res.setHeader("Content-Type", "application/json"); res.end(JSON.stringify({ error: "Request rejected" })); });
});

before(async () => {
  developmentEnv();
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
  origin = `http://127.0.0.1:${(server.address() as { port: number }).port}`; process.env.NEXTAUTH_URL = origin;
  const { default: NextAuth } = await import("next-auth");
  ({ authOptions } = await import("@/auth"));
  // Errors are asserted below; avoid printing session cookies or server internals.
  authOptions = { ...authOptions, logger: { error() {}, warn() {}, debug() {} } };
  handler = NextAuth(authOptions);
  ({ proxy } = await import("@/proxy"));
  ({ POST: productivity } = await import("@/app/api/productivity/route"));
  ({ requireProductivityUser } = await import("@/services/productivity-layer/auth"));
});
beforeEach(() => { developmentEnv(); resetDatabase(); jar.clear(); });
after(async () => {
  await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  for (const key of envKeys) setEnv(key, originalEnv[key]);
});

async function request(path: string, form?: Record<string, string>, json?: unknown) {
  const response = await fetch(origin + path, {
    method: form || json ? "POST" : "GET", redirect: "manual",
    headers: { Cookie: [...jar].map(([key, value]) => `${key}=${value}`).join("; "),
      ...(form ? { "Content-Type": "application/x-www-form-urlencoded" } : {}),
      ...(json ? { "Content-Type": "application/json", Origin: origin } : {}) },
    body: form ? new URLSearchParams(form).toString() : json ? JSON.stringify(json) : undefined,
  });
  for (const cookie of response.headers.getSetCookie()) {
    const pair = cookie.split(";")[0], index = pair.indexOf("="); const key = pair.slice(0, index), value = pair.slice(index + 1);
    if (!value) jar.delete(key); else jar.set(key, value);
  }
  const text = await response.text();
  const body = response.headers.get("content-type")?.includes("application/json") ? JSON.parse(text) : text;
  return { status: response.status, body };
}
async function login(fields: Record<string, string> = {}, provider = "credentials") {
  const { body } = await request("/api/auth/csrf");
  return request(`/api/auth/callback/${provider}`, { csrfToken: body.csrfToken, callbackUrl: origin + "/student/dashboard", json: "true", ...fields });
}
async function protectedProxy(path = "/student/productivity-layer") {
  return proxy(new NextRequest(origin + path, { headers: { Cookie: [...jar].map(([key, value]) => `${key}=${value}`).join("; ") } }));
}


const password = "test-password-only";
async function createAccount() {
  rows("user").push({ id: "ordinary-student", email: "ordinary@example.test", firstName: "Ordinary", lastName: "Student", role: "student", isAdmin: false, password: await bcrypt.hash(password, 4) });
}
it("offers normal credentials without a passwordless test-user provider", async () => {
  const providers = await request("/api/auth/providers");
  assert.equal(providers.status, 200);
  assert.deepEqual(Object.keys(providers.body), ["credentials"]);
  const result = await login({}, "dev-student");
  assert.equal((await request("/api/auth/session")).body.user, undefined);
  assert.equal(rows("user").length, 0);
  assert.ok(result.body.url || result.status >= 400);
});
it("keeps OAuth credential checks independent of database location", () => {
  assert.equal(hasGoogleCredentials(), false);
  setEnv("GOOGLE_CLIENT_ID", "synthetic-client");
  assert.equal(hasGoogleCredentials(), false);
  setEnv("GOOGLE_CLIENT_SECRET", "synthetic-secret");
  assert.equal(hasGoogleCredentials(), true);
  setEnv("AZURE_AD_CLIENT_ID", "synthetic-client");
  setEnv("AZURE_AD_CLIENT_SECRET", "synthetic-secret");
  for (const tenant of [undefined, "common", "organizations", "consumers"]) {
    setEnv("AZURE_AD_TENANT_ID", tenant);
    assert.equal(hasMicrosoftCredentials(), false);
  }
  setEnv("AZURE_AD_TENANT_ID", "university-tenant");
  assert.equal(hasMicrosoftCredentials(), true);
});
it("authenticates existing accounts with passwords, without auto-creating users", async () => {
  await createAccount();
  const result = await login({ email: "ordinary@example.test", password });
  assert.equal(result.status, 200);
  assert.equal(result.body.url, origin + "/student/dashboard");
  const session = (await request("/api/auth/session")).body;
  assert.equal(session.user.id, "ordinary-student");
  assert.equal(session.user.role, "student");
  assert.equal(session.user.isAdmin, undefined);
  assert.equal(session.user.password, undefined);
  assert.equal(rows("user").length, 1);
  assert.equal((await protectedProxy()).headers.get("x-middleware-next"), "1");
  assert.equal((await request("/protected/student")).body.user.id, "ordinary-student");
});
it("rejects missing, incorrect and empty stored passwords", async () => {
  await createAccount();
  const attempts: Record<string, string>[] = [{ email: "missing@example.test", password }, { email: "ordinary@example.test", password: "wrong" }, { email: "ordinary@example.test" }];
  for (const fields of attempts) {
    await login(fields);
    assert.equal((await request("/api/auth/session")).body.user, undefined);
    assert.equal(rows("user").length, 1);
  }
  rows("user")[0].password = "";
  await login({ email: "ordinary@example.test", password });
  assert.equal((await request("/api/auth/session")).body.user, undefined);
});
it("preserves CSRF protection and ordinary logout", async () => {
  await createAccount();
  await request("/api/auth/callback/credentials", { email: "ordinary@example.test", password, json: "true" });
  assert.equal((await request("/api/auth/session")).body.user, undefined);
  await login({ email: "ordinary@example.test", password });
  const { body } = await request("/api/auth/csrf");
  await request("/api/auth/signout", { csrfToken: body.csrfToken, callbackUrl: origin + "/login", json: "true" });
  assert.equal((await request("/api/auth/session")).body.user, undefined);
  assert.equal((await protectedProxy()).status, 307);
  assert.equal((await request("/protected/student")).status, 401);
});
it("rejects already-issued passwordless test-user cookies", async () => {
  const token = await encode({ secret: process.env.NEXTAUTH_SECRET!, token: { id: "retired-test-student", firstName: "Retired", role: "student", devLogin: true, isAdmin: false } });
  jar.set("next-auth.session-token", token);
  assert.equal((await protectedProxy()).status, 307);
  assert.equal((await protectedProxy("/api/productivity")).status, 401);
  assert.equal((await request("/api/auth/session")).body.user, undefined);
  assert.equal(rows("user").length, 0);
});

it("reports a database failure during sign-in differently from wrong details", async (t) => {
  await createAccount();
  const errorCode = (result: { body: { url?: string } }) => new URL(result.body.url!).searchParams.get("error");
  const { credentialsErrorMessage } = await import("@/features/auth/shared/auth-error-message");
  const wrong = await login({ email: "ordinary@example.test", password: "not the password" });
  assert.equal(errorCode(wrong), "CredentialsSignin");
  assert.equal(credentialsErrorMessage(errorCode(wrong)), "That email and password don't match.");
  const missing = await login({ email: "nobody@example.test", password });
  assert.equal(errorCode(missing), "CredentialsSignin", "an unknown email looks the same as a wrong password");
  // memoryPrisma.user is a getter that builds a fresh client each time, so replace the getter.
  t.mock.getter(memoryPrisma, "user", () => ({ findUnique: async () => { throw new Error("Can't reach database server"); } }));
  const down = await login({ email: "ordinary@example.test", password });
  assert.notEqual(errorCode(down), "CredentialsSignin");
  assert.equal(credentialsErrorMessage(errorCode(down)), "Something went wrong on our side. Please try again in a moment.");
  assert.equal((await request("/api/auth/session")).body.user, undefined, "no session was created");
});
