// Forgot password: no database (prisma is an in-memory fake that honours the conditional writes the service relies on).
import "@tests/helpers/env";
import { before, beforeEach, it, mock } from "node:test";
import assert from "node:assert/strict";
import bcrypt from "bcryptjs";

type Row = { id: string; email: string; userId: string | null; otpHash: string; otpExpiresAt: Date; otpAttempts: number; otpLastSentAt: Date; codesIssued: number; createdAt: Date };
type User = { id: string; email: string; password: string; role?: string; failedLoginCount?: number; failedLoginWindowStart?: Date | null; lockedUntil?: Date | null; disabledAt?: Date | null };
let rows: Row[] = [];
let users: User[] = [];
let nextId = 1;
let failUserWrite = false;

const matches = (row: object, where: Record<string, unknown>) =>
  Object.entries(where).every(([key, want]) => {
    const have = (row as Record<string, unknown>)[key];
    if (want instanceof Date) return (have as Date).getTime() === want.getTime();
    if (want && typeof want === "object" && Array.isArray((want as { in?: unknown[] }).in)) return (want as { in: unknown[] }).in.includes(have);
    if (want && typeof want === "object") {
      const { lt, gte } = want as { lt?: number; gte?: number }; // Dates compare as numbers
      return (lt === undefined || (have as number) < lt) && (gte === undefined || (have as number) >= gte);
    }
    return have === want;
  });
const apply = (row: object, data: Record<string, unknown>) => {
  for (const [key, value] of Object.entries(data)) {
    const inc = value && typeof value === "object" && !(value instanceof Date) ? (value as { increment: number }).increment : undefined;
    (row as Record<string, unknown>)[key] = inc === undefined ? value : ((row as Record<string, number>)[key] += inc);
  }
};
type Args = { where: Record<string, unknown>; data: Record<string, unknown> };
const db = {
  passwordReset: {
    findUnique: async ({ where }: Args) => { const r = rows.find((x) => matches(x, where)); return r ? { ...r } : null; },
    count: async ({ where }: Args) => rows.filter((r) => matches(r, where)).length,
    create: async ({ data }: Args) => {
      if (rows.some((r) => r.email === data.email)) throw Object.assign(new Error("unique"), { code: "P2002" });
      const row = { id: `r${nextId++}`, codesIssued: 1, createdAt: new Date(), ...data } as Row;
      rows.push(row);
      return { ...row };
    },
    updateMany: async ({ where, data }: Args) => { const hit = rows.filter((r) => matches(r, where)); hit.forEach((r) => apply(r, data)); return { count: hit.length }; },
    deleteMany: async ({ where }: Args) => { const n = rows.length; rows = rows.filter((r) => !matches(r, where)); return { count: n - rows.length }; },
    delete: async ({ where }: Args) => { rows = rows.filter((r) => !matches(r, where)); },
  },
  user: {
    findUnique: async ({ where }: Args) => users.find((u) => matches(u, where)) ?? null,
    updateMany: async ({ where, data }: Args) => {
      if (failUserWrite) throw new Error("database down");
      const hit = users.filter((u) => matches(u, where)); hit.forEach((u) => apply(u, data)); return { count: hit.length };
    },
  },
  $transaction: async (run: (tx: unknown) => Promise<unknown>) => {
    const saved = { rows: rows.map((r) => ({ ...r })), users: users.map((u) => ({ ...u })) };
    try { return await run(db); } catch (e) { ({ rows, users } = saved); throw e; }
  },
};
mock.module("@/lib/database/prisma", { namedExports: { prisma: db } });

let issue: typeof import("@/services/auth/password-reset/issue-reset-otp");
let completePasswordReset: typeof import("@/services/auth/password-reset/complete-password-reset").completePasswordReset;
let hashOtp: typeof import("@/services/auth/signup-otp/otp").hashOtp;
before(async () => {
  issue = await import("@/services/auth/password-reset/issue-reset-otp");
  ({ completePasswordReset } = await import("@/services/auth/password-reset/complete-password-reset"));
  ({ hashOtp } = await import("@/services/auth/signup-otp/otp"));
});

const EMAIL = "bolu@university.edu";
const sent: { to: string; code: string }[] = [];
const send = async (to: string, code: string) => { sent.push({ to, code }); };
const fails = (status: number, message: RegExp) => (e: unknown) => {
  assert.equal((e as { status: number }).status, status);
  assert.match((e as Error).message, message);
  return true;
};
const wrong = (code: string) => (code === "000000" ? "111111" : "000000");
const elapse = () => rows.forEach((r) => { r.otpLastSentAt = new Date(r.otpLastSentAt.getTime() - 61_000); });

beforeEach(async () => {
  rows = []; sent.length = 0; failUserWrite = false;
  users = [{ id: "u1", email: EMAIL, password: await bcrypt.hash("old password", 4) }, { id: "u2", email: "other@university.edu", password: "untouched" }];
});

it("emails a code and changes only that account's password, once", async () => {
  const { resetId, resendAfterSeconds } = await issue.startPasswordReset("  Bolu@University.edu ", send);
  assert.equal(resendAfterSeconds, 60);
  assert.equal(sent[0].to, EMAIL);
  assert.match(sent[0].code, /^\d{6}$/);
  assert.ok(!JSON.stringify(rows).includes(sent[0].code), "the code itself is never stored");
  await completePasswordReset({ resetId, code: sent[0].code, password: "new password" });
  assert.ok(await bcrypt.compare("new password", users[0].password));
  assert.equal(users[1].password, "untouched");
  await assert.rejects(completePasswordReset({ resetId, code: sent[0].code, password: "third password" }), fails(404, /start again/));
});

it("a new password clears an admin sign-in lock, and never re-enables a disabled account", async () => {
  const disabledAt = new Date();
  Object.assign(users[0], { role: "super_admin", failedLoginCount: 3, failedLoginWindowStart: new Date(), lockedUntil: new Date(Date.now() + 600_000), disabledAt });
  const { resetId } = await issue.startPasswordReset(EMAIL, send);
  await completePasswordReset({ resetId, code: sent[0].code, password: "new password" });
  assert.equal(users[0].failedLoginCount, 0);
  assert.equal(users[0].failedLoginWindowStart, null);
  assert.equal(users[0].lockedUntil, null);
  assert.equal(users[0].disabledAt, disabledAt);
});

it("answers the same for an email with no account, and emails nobody", async () => {
  const real = await issue.startPasswordReset(EMAIL, send);
  const none = await issue.startPasswordReset("nobody@university.edu", send);
  assert.deepEqual({ ...none, resetId: "" }, { ...real, resetId: "" });
  assert.equal(sent.length, 1);
  const tell = (resetId: string) => completePasswordReset({ resetId, code: wrong(sent[0].code), password: "new password" }).catch((e: Error & { status: number }) => [e.status, e.message]);
  for (let i = 0; i < 6; i++) assert.deepEqual(await tell(none.resetId), await tell(real.resetId));
  const again = (email: string) => issue.startPasswordReset(email, send).catch((e: Error & { status: number }) => [e.status, e.message.replace(/\d+/, "N")]);
  assert.deepEqual(await again("nobody@university.edu"), await again(EMAIL));
});

it("allows five wrong codes, even when they arrive at the same time", async () => {
  const { resetId } = await issue.startPasswordReset(EMAIL, send);
  const tries = await Promise.allSettled(Array.from({ length: 40 }, () => completePasswordReset({ resetId, code: wrong(sent[0].code), password: "new password" })));
  assert.equal(tries.filter((t) => t.status === "rejected" && (t.reason as { status: number }).status === 400).length, 5);
  await assert.rejects(completePasswordReset({ resetId, code: sent[0].code, password: "new password" }), fails(429, /Too many wrong codes/));
});

it("refuses an expired code, and a sign-up code for the same address", async () => {
  const { resetId } = await issue.startPasswordReset(EMAIL, send);
  rows[0].otpExpiresAt = new Date(Date.now() - 1);
  await assert.rejects(completePasswordReset({ resetId, code: sent[0].code, password: "new password" }), fails(400, /expired/));
  assert.notEqual(rows[0].otpHash, hashOtp(sent[0].code, EMAIL));
});

it("a short password doesn't use up a try", async () => {
  const { resetId } = await issue.startPasswordReset(EMAIL, send);
  await assert.rejects(completePasswordReset({ resetId, code: sent[0].code, password: "short" }), fails(400, /at least 8/));
  assert.equal(rows[0].otpAttempts, 0);
});

it("a new code waits out the cooldown, replaces the old one, and is limited per day", async () => {
  const { resetId } = await issue.startPasswordReset(EMAIL, send);
  await assert.rejects(issue.resendPasswordReset(resetId, send), fails(429, /Please wait \d+ seconds/));
  elapse();
  const both = await Promise.allSettled([issue.resendPasswordReset(resetId, send), issue.resendPasswordReset(resetId, send)]);
  assert.equal(both.filter((r) => r.status === "fulfilled").length, 1, "simultaneous resends issue one code");
  if (sent[0].code !== sent[1].code) await assert.rejects(completePasswordReset({ resetId, code: sent[0].code, password: "new password" }), fails(400, /isn't right/));
  for (let i = 2; i < issue.MAX_RESET_CODES_PER_DAY; i++) { elapse(); await issue.resendPasswordReset(resetId, send); }
  elapse();
  await assert.rejects(issue.resendPasswordReset(resetId, send), fails(429, /tomorrow/));
  await assert.rejects(issue.startPasswordReset(EMAIL, send), fails(429, /tomorrow/));
});

it("keeps the code usable when saving the password fails", async () => {
  const { resetId } = await issue.startPasswordReset(EMAIL, send);
  failUserWrite = true;
  await assert.rejects(completePasswordReset({ resetId, code: sent[0].code, password: "new password" }), /database down/);
  failUserWrite = false;
  await completePasswordReset({ resetId, code: sent[0].code, password: "new password" });
  assert.ok(await bcrypt.compare("new password", users[0].password));
});

it("gives a Google account its first password", async () => {
  users[0].password = "";
  const { resetId } = await issue.startPasswordReset(EMAIL, send);
  await completePasswordReset({ resetId, code: sent[0].code, password: "new password" });
  assert.ok(await bcrypt.compare("new password", users[0].password));
});

it("rejects something that isn't an email address", async () => {
  await assert.rejects(issue.startPasswordReset("bolu", send), fails(400, /full email/));
  await assert.rejects(issue.startPasswordReset(undefined, send), fails(400, /full email/));
});
