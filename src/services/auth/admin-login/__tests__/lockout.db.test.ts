import "@tests/helpers/env";
import { after, afterEach, it, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import type { Role } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import { authOptions } from "@/auth";

// Signs in through the real credentials provider against the test database.
const PASSWORD = "correct horse battery staple";
const created: string[] = [];
type Authorize = (credentials: Record<string, string>, request: unknown) => Promise<{ id: string } | null>;
const provider = authOptions.providers.find(p => p.id === "credentials") as unknown as { options: { authorize: Authorize } };
const signIn = (email: string, password: string) => provider.options.authorize({ email, password }, {});

async function account(role: Role, extra: { disabledAt?: Date } = {}) {
  const email = `lockout-${randomUUID().slice(0, 8)}@example.test`;
  const user = await prisma.user.create({ data: { firstName: "Lockout", lastName: "Test", email, role, password: await bcrypt.hash(PASSWORD, 4), ...extra } });
  created.push(user.id);
  return user;
}
const minutes = (n: number) => n * 60 * 1000;
const clock = (t: TestContext) => { t.mock.timers.enable({ apis: ["Date"], now: Date.now() }); return (ms: number) => t.mock.timers.tick(ms); };

afterEach(async () => { await prisma.user.deleteMany({ where: { id: { in: created.splice(0) } } }); });
after(() => prisma.$disconnect());

it("locks an admin account for 15 minutes after five wrong passwords in 15 minutes", async (t) => {
  const tick = clock(t);
  for (const role of ["super_admin", "institution_admin"] as const) {
    const admin = await account(role);
    for (let i = 0; i < 5; i++) assert.equal(await signIn(admin.email, "wrong"), null);
    assert.equal(await signIn(admin.email, PASSWORD), null, "the right password is refused while locked");
    tick(minutes(14));
    assert.equal(await signIn(admin.email, PASSWORD), null);
    tick(minutes(1) + 1000);
    assert.equal((await signIn(admin.email, PASSWORD))?.id, admin.id, "the lock ends after 15 minutes");
  }
});

it("does not lock for four wrong passwords, and a right one starts the count again", async () => {
  const admin = await account("super_admin");
  for (let i = 0; i < 4; i++) await signIn(admin.email, "wrong");
  assert.equal((await signIn(admin.email, PASSWORD))?.id, admin.id);
  for (let i = 0; i < 4; i++) await signIn(admin.email, "wrong");
  assert.equal((await signIn(admin.email, PASSWORD))?.id, admin.id);
});

it("only counts wrong passwords from the last 15 minutes", async (t) => {
  const tick = clock(t);
  const admin = await account("super_admin");
  for (let i = 0; i < 4; i++) await signIn(admin.email, "wrong");
  tick(minutes(16));
  for (let i = 0; i < 4; i++) await signIn(admin.email, "wrong");
  assert.equal((await signIn(admin.email, PASSWORD))?.id, admin.id);
});

it("locks when five wrong passwords arrive at the same moment", async () => {
  const admin = await account("super_admin");
  await Promise.all(Array.from({ length: 5 }, () => signIn(admin.email, "wrong")));
  assert.equal(await signIn(admin.email, PASSWORD), null);
  assert.ok((await prisma.user.findUniqueOrThrow({ where: { id: admin.id } })).lockedUntil);
});

it("compares at most five passwords when 20 guesses arrive at the same moment", async (t) => {
  const admin = await account("super_admin");
  const compare = t.mock.method(bcrypt, "compare");
  const results = await Promise.all(Array.from({ length: 20 }, () => signIn(admin.email, "wrong")));
  assert.ok(results.every(result => result === null));
  const checked = compare.mock.calls.filter(call => call.arguments[1] === admin.password).length;
  assert.ok(checked >= 1 && checked <= 5, `compared the real password hash ${checked} times`);
  compare.mock.restore();
  assert.ok((await prisma.user.findUniqueOrThrow({ where: { id: admin.id } })).lockedUntil, "the account is locked");
  assert.equal(await signIn(admin.email, PASSWORD), null, "the right password is refused while locked");
});

it("counts a right password too, so a guess can't slip in between other attempts", async () => {
  const admin = await account("super_admin");
  for (let i = 0; i < 4; i++) await signIn(admin.email, "wrong");
  // The fifth attempt is reserved before it is compared; being right clears the count.
  assert.equal((await signIn(admin.email, PASSWORD))?.id, admin.id);
  assert.equal((await prisma.user.findUniqueOrThrow({ where: { id: admin.id } })).failedLoginCount, 0);
});

it("never locks students or staff, for now", async () => {
  for (const role of ["student", "faculty", "hod", "dapu"] as const) {
    const member = await account(role);
    for (let i = 0; i < 8; i++) await signIn(member.email, "wrong");
    assert.equal((await signIn(member.email, PASSWORD))?.id, member.id, role);
    assert.equal((await prisma.user.findUniqueOrThrow({ where: { id: member.id } })).failedLoginCount, 0);
  }
});

it("refuses a disabled account, even with the right password", async () => {
  const admin = await account("super_admin", { disabledAt: new Date() });
  assert.equal(await signIn(admin.email, PASSWORD), null);
});

it("answers a locked account exactly like an email with no account", async () => {
  const admin = await account("super_admin");
  for (let i = 0; i < 5; i++) await signIn(admin.email, "wrong");
  assert.deepEqual(await signIn(admin.email, PASSWORD), await signIn(`nobody-${randomUUID()}@example.test`, PASSWORD));
});
