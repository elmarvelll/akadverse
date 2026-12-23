import "@tests/helpers/env";
import { signInAs } from "@tests/helpers/session";
import { after, afterEach, before, it } from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/database/prisma";
import { makeUser } from "@tests/helpers/fixtures";
import { ServiceError } from "@/lib/service-error";
import { disableSuperAdmin } from "@/services/admin/super-admins";
import { requireSuperAdmin } from "@/lib/admin";
import { notifyAdmins } from "@/services/marketplace/notifications/notification.service";

let disableRoute: typeof import("@/app/api/marketplace/admin/users/[userId]/disable/route").POST;
const created: string[] = [];
const status = (n: number, message?: RegExp) => (error: unknown) => error instanceof ServiceError && error.status === n && (!message || message.test(error.message));
async function superAdmin() { const user = await makeUser({ superAdmin: true }); created.push(user.id); return user; }
async function student() { const user = await makeUser(); created.push(user.id); return user; }
const row = (id: string) => prisma.user.findUniqueOrThrow({ where: { id }, select: { role: true, isAdmin: true, disabledAt: true } });
const audits = (targetId: string) => prisma.adminActionLog.findMany({ where: { targetId, action: "SUPER_ADMIN_DISABLED" } });

// Other test files may leave active super admins behind; keep this file's counts its own.
let others: string[] = [];
before(async () => {
  others = (await prisma.user.findMany({ where: { role: "super_admin", disabledAt: null }, select: { id: true } })).map(u => u.id);
  if (others.length) await prisma.user.updateMany({ where: { id: { in: others } }, data: { disabledAt: new Date() } });
  ({ POST: disableRoute } = await import("@/app/api/marketplace/admin/users/[userId]/disable/route"));
});
afterEach(async () => {
  await prisma.notification.deleteMany({ where: { userId: { in: created } } });
  await prisma.adminActionLog.deleteMany({ where: { targetId: { in: created } } });
  await prisma.user.deleteMany({ where: { id: { in: created.splice(0) } } });
  signInAs(null);
});
after(async () => {
  if (others.length) await prisma.user.updateMany({ where: { id: { in: others } }, data: { disabledAt: null } });
  await prisma.$disconnect();
});

it("disables another super admin: no access, legacy flag cleared, and one audit record", async () => {
  const [actor, target] = [await superAdmin(), await superAdmin()];
  await disableSuperAdmin(target.id, actor.id);
  const after = await row(target.id);
  assert.ok(after.disabledAt);
  assert.equal(after.isAdmin, false);
  assert.equal(after.role, "super_admin");
  signInAs(target);
  await assert.rejects(requireSuperAdmin(), status(403));
  const [record] = await audits(target.id);
  assert.equal(record.adminId, actor.id);
  assert.equal(record.actorRole, "super_admin");
  assert.deepEqual(record.before, { role: "super_admin", disabledAt: null });
  assert.equal((record.after as { disabledAt: string }).disabledAt, after.disabledAt!.toISOString());
});

it("refuses to disable yourself, and changes nothing", async () => {
  const [actor] = [await superAdmin(), await superAdmin()];
  await assert.rejects(disableSuperAdmin(actor.id, actor.id), status(400, /your own account/));
  assert.equal((await row(actor.id)).disabledAt, null);
  assert.equal((await audits(actor.id)).length, 0);
});

it("refuses to disable the last active super admin", async () => {
  const [actor, target] = [await superAdmin(), await superAdmin()];
  await disableSuperAdmin(target.id, actor.id);
  // Only the actor is active now; another admin who is already disabled can't act either.
  await assert.rejects(disableSuperAdmin(actor.id, target.id), status(409, /no longer an active super admin/));
  assert.equal((await row(actor.id)).disabledAt, null);
});

it("lets only one of two admins who disable each other at the same moment succeed", async () => {
  for (let round = 0; round < 5; round++) {
    const [a, b] = [await superAdmin(), await superAdmin()];
    const results = await Promise.allSettled([disableSuperAdmin(b.id, a.id), disableSuperAdmin(a.id, b.id)]);
    assert.equal(results.filter(r => r.status === "fulfilled").length, 1, `round ${round}`);
    const stillActive = await prisma.user.count({ where: { id: { in: [a.id, b.id] }, disabledAt: null } });
    assert.equal(stillActive, 1);
    assert.equal((await audits(a.id)).length + (await audits(b.id)).length, 1);
    await prisma.user.updateMany({ where: { id: { in: [a.id, b.id] } }, data: { disabledAt: new Date() } });
  }
});

it("only disables super admin accounts, and not one that is already disabled", async () => {
  const [actor, other, member] = [await superAdmin(), await superAdmin(), await student()];
  await assert.rejects(disableSuperAdmin(member.id, actor.id), status(409, /Only super admin/));
  await disableSuperAdmin(other.id, actor.id);
  await assert.rejects(disableSuperAdmin(other.id, actor.id), status(409, /already disabled/));
  await assert.rejects(disableSuperAdmin("no-such-user", actor.id), status(404));
});

it("disable route: super admins only, same origin only, the target from the URL", async () => {
  const [actor, target, member] = [await superAdmin(), await superAdmin(), await student()];
  const call = (origin?: string) => disableRoute(new NextRequest(`https://akadverse.test/api/marketplace/admin/users/${target.id}/disable`, { method: "POST", headers: origin ? { origin } : {} }), { params: Promise.resolve({ userId: target.id }) });
  signInAs(member);
  assert.equal((await call("https://akadverse.test")).status, 403);
  signInAs(actor);
  assert.equal((await call("https://evil.test")).status, 403);
  assert.equal((await row(target.id)).disabledAt, null);
  assert.equal((await call("https://akadverse.test")).status, 200);
  assert.ok((await row(target.id)).disabledAt);
});

it("sends admin notifications to active super admins only, never to the legacy flag alone", async () => {
  const [active, disabled, legacy] = [await superAdmin(), await superAdmin(), await student()];
  await prisma.user.update({ where: { id: disabled.id }, data: { disabledAt: new Date() } });
  await prisma.user.update({ where: { id: legacy.id }, data: { isAdmin: true } });
  await notifyAdmins({ type: "TEST_ADMIN_NOTICE", title: "Test", message: "Test notice" });
  const recipients = (await prisma.notification.findMany({ where: { type: "TEST_ADMIN_NOTICE", userId: { in: [active.id, disabled.id, legacy.id] } }, select: { userId: true } })).map(n => n.userId);
  assert.deepEqual(recipients, [active.id]);
});
