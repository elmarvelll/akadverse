import "@tests/helpers/env";
import { after, afterEach, before, it } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/database/prisma";
import { ServiceError } from "@/lib/service-error";
import { createSuperAdmin, enableSuperAdmin, planPlatformAdminConversion, applyPlatformAdminConversion } from "@/services/admin/super-admins";

const created: string[] = [];
let institutionId = "";
const status = (n: number, message?: RegExp) => (error: unknown) => error instanceof ServiceError && error.status === n && (!message || message.test(error.message));
const email = (label: string) => `${label}-${randomUUID().slice(0, 8)}@example.test`;
async function account(data: { isAdmin?: boolean; role?: "student" | "faculty" | "super_admin"; member?: boolean; password?: string }) {
  const user = await prisma.user.create({ data: { firstName: "Command", lastName: "Test", email: email("cmd"), password: data.password ?? "x", role: data.role ?? "student", isAdmin: data.isAdmin ?? false } });
  created.push(user.id);
  if (data.member) await prisma.institutionMembership.create({ data: { userId: user.id, institutionId, requestedRole: user.role } });
  return user;
}

// Leave other files' leftovers out of this file's plans.
let parked: string[] = [];
before(async () => {
  parked = (await prisma.user.findMany({ where: { OR: [{ isAdmin: true, role: { not: "super_admin" } }, { role: "super_admin", isAdmin: false, disabledAt: null }] }, select: { id: true } })).map(u => u.id);
  if (parked.length) await prisma.user.updateMany({ where: { id: { in: parked } }, data: { disabledAt: new Date(), isAdmin: false } });
  const key = randomUUID();
  institutionId = (await prisma.institution.create({ data: { name: "Command Test University", identityKey: key, slug: `command-test-${key}`, country: "Nigeria", countryCode: "NG", defaultDomain: "command.test" } })).id;
});
afterEach(async () => {
  await prisma.adminActionLog.deleteMany({ where: { targetId: { in: created } } });
  await prisma.institutionMembership.deleteMany({ where: { userId: { in: created } } });
  await prisma.user.deleteMany({ where: { id: { in: created.splice(0) } } });
});
after(async () => {
  await prisma.institution.delete({ where: { id: institutionId } });
  if (parked.length) await prisma.user.updateMany({ where: { id: { in: parked } }, data: { disabledAt: null, isAdmin: true } });
  await prisma.$disconnect();
});

it("creates a super admin with no institution, a hashed password, the legacy mirror and an audit record", async () => {
  const address = email("ops");
  const user = await createSuperAdmin({ email: `  ${address.toUpperCase()} `, firstName: " Ada ", lastName: "Obi", password: "long enough password" });
  created.push(user.id);
  const row = await prisma.user.findUniqueOrThrow({ where: { id: user.id }, include: { institutionMembership: true } });
  assert.equal(row.email, address);
  assert.equal(row.role, "super_admin");
  assert.equal(row.isAdmin, true);
  assert.equal(row.institutionMembership, null);
  assert.equal(row.firstName, "Ada");
  assert.notEqual(row.password, "long enough password");
  assert.ok(await bcrypt.compare("long enough password", row.password));
  const [audit] = await prisma.adminActionLog.findMany({ where: { targetId: user.id } });
  assert.equal(audit.action, "SUPER_ADMIN_CREATED");
  assert.equal(audit.adminId, "command:admin:create-super-admin");
});

it("never touches an existing account, and explains each bad input", async () => {
  const student = await account({});
  await assert.rejects(createSuperAdmin({ email: student.email, firstName: "A", lastName: "B", password: "long enough password" }), status(409, /separate account/));
  assert.equal((await prisma.user.findUniqueOrThrow({ where: { id: student.id } })).role, "student");
  await assert.rejects(createSuperAdmin({ email: "not-an-email", firstName: "A", lastName: "B", password: "long enough password" }), status(400, /for example/));
  await assert.rejects(createSuperAdmin({ email: email("x"), firstName: " ", lastName: "B", password: "long enough password" }), status(400, /first and last name/));
  await assert.rejects(createSuperAdmin({ email: email("x"), firstName: "A", lastName: "B", password: "short" }), status(400, /at least 8/));
});

it("previews the conversion without changing anything", async () => {
  const admin = await account({ isAdmin: true, password: "" });
  const plan = await planPlatformAdminConversion();
  assert.deepEqual(plan.convert.map(u => [u.email, u.hasPassword]), [[admin.email, false]]);
  assert.equal((await prisma.user.findUniqueOrThrow({ where: { id: admin.id } })).role, "student");
});

it("changes nothing while any admin belongs to an institution, and lists them", async () => {
  const [platform, member] = [await account({ isAdmin: true }), await account({ isAdmin: true, role: "faculty", member: true })];
  const plan = await planPlatformAdminConversion();
  assert.deepEqual(plan.blocked.map(u => [u.email, u.institution]), [[member.email, "Command Test University"]]);
  await assert.rejects(applyPlatformAdminConversion(), status(409, /belong to an institution/));
  assert.equal((await prisma.user.findUniqueOrThrow({ where: { id: platform.id } })).role, "student");
  assert.equal((await prisma.user.findUniqueOrThrow({ where: { id: member.id } })).role, "faculty");
  assert.equal(await prisma.adminActionLog.count({ where: { targetId: { in: [platform.id, member.id] } } }), 0);
});

it("converts admins with no institution, sets the missing mirror, records each change, and is safe to run twice", async () => {
  const [platform, unmirrored, student] = [await account({ isAdmin: true }), await account({ role: "super_admin" }), await account({})];
  assert.deepEqual(await applyPlatformAdminConversion(), { converted: 1, mirrored: 1 });
  const rows = Object.fromEntries((await prisma.user.findMany({ where: { id: { in: [platform.id, unmirrored.id, student.id] } } })).map(u => [u.id, [u.role, u.isAdmin]]));
  assert.deepEqual(rows, { [platform.id]: ["super_admin", true], [unmirrored.id]: ["super_admin", true], [student.id]: ["student", false] });
  const [audit] = await prisma.adminActionLog.findMany({ where: { targetId: platform.id } });
  assert.deepEqual([audit.action, audit.before, audit.after], ["PLATFORM_ADMIN_CONVERTED", { role: "student", isAdmin: true }, { role: "super_admin", isAdmin: true }]);
  assert.deepEqual(await applyPlatformAdminConversion(), { converted: 0, mirrored: 0 });
});

it("enables a disabled super admin, restores the legacy mirror and records who did it", async () => {
  const disabledAt = new Date("2026-12-20T10:00:00Z");
  const admin = await account({ role: "super_admin" });
  await prisma.user.update({ where: { id: admin.id }, data: { disabledAt, isAdmin: false } });
  const result = await enableSuperAdmin(`  ${admin.email.toUpperCase()} `);
  assert.equal(result.id, admin.id);
  const row = await prisma.user.findUniqueOrThrow({ where: { id: admin.id } });
  assert.equal(row.disabledAt, null);
  assert.equal(row.isAdmin, true);
  assert.equal(row.role, "super_admin");
  const [audit] = await prisma.adminActionLog.findMany({ where: { targetId: admin.id } });
  assert.equal(audit.action, "SUPER_ADMIN_ENABLED");
  assert.equal(audit.adminId, "command:admin:enable-super-admin");
  assert.deepEqual(audit.before, { role: "super_admin", disabledAt: disabledAt.toISOString() });
  assert.deepEqual(audit.after, { role: "super_admin", disabledAt: null });
});

it("enables only a disabled super admin, and changes nothing otherwise", async () => {
  const active = await account({ role: "super_admin", isAdmin: true });
  await assert.rejects(enableSuperAdmin(active.email), status(409, /isn't disabled/));
  const student = await account({});
  await prisma.user.update({ where: { id: student.id }, data: { disabledAt: new Date() } });
  await assert.rejects(enableSuperAdmin(student.email), status(409, /isn't a super admin/));
  assert.ok((await prisma.user.findUniqueOrThrow({ where: { id: student.id } })).disabledAt, "a disabled member stays disabled");
  await assert.rejects(enableSuperAdmin(email("missing")), status(404, /create one/));
  await assert.rejects(enableSuperAdmin("not-an-email"), status(400, /full email address/));
  assert.equal(await prisma.adminActionLog.count({ where: { targetId: { in: [active.id, student.id] } } }), 0);
});

it("enables an account once when two runs happen at the same moment", async () => {
  const admin = await account({ role: "super_admin" });
  await prisma.user.update({ where: { id: admin.id }, data: { disabledAt: new Date() } });
  const outcomes = await Promise.allSettled([enableSuperAdmin(admin.email), enableSuperAdmin(admin.email)]);
  assert.equal(outcomes.filter(o => o.status === "fulfilled").length, 1);
  assert.equal(await prisma.adminActionLog.count({ where: { targetId: admin.id, action: "SUPER_ADMIN_ENABLED" } }), 1);
});
