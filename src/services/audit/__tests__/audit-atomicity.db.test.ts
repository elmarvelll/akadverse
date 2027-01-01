import "@tests/helpers/env";
import { after, afterEach, before, it, mock } from "node:test";
import assert from "node:assert/strict";
import { prisma } from "@/lib/database/prisma";
import { makeBusiness, makeUser } from "@tests/helpers/fixtures";
import { installFakeProviders } from "@tests/helpers/fake-providers";

// If the audit record can't be saved, the change it describes must not be saved either.
let failAudit = false;
type Tx = { adminActionLog: { create(input: { data: Record<string, unknown> }): Promise<unknown> } };
mock.module("@/services/audit/record-audit", { namedExports: { recordAudit: async (tx: Tx, entry: { actorId: string; action: string; targetType: string; targetId: string }) => {
  if (failAudit) throw new Error("audit store unavailable");
  await tx.adminActionLog.create({ data: { adminId: entry.actorId, action: entry.action, targetType: entry.targetType, targetId: entry.targetId } });
} } });

let approveBusiness: typeof import("@/services/marketplace/admin/approve-business").approveBusiness;
let disableSuperAdmin: typeof import("@/services/admin/super-admins").disableSuperAdmin;
const users: string[] = [];
before(async () => {
  installFakeProviders();
  ({ approveBusiness } = await import("@/services/marketplace/admin/approve-business"));
  ({ disableSuperAdmin } = await import("@/services/admin/super-admins"));
});
afterEach(() => { failAudit = false; });
after(async () => {
  await prisma.business.deleteMany({ where: { userId: { in: users } } });
  await prisma.adminActionLog.deleteMany({ where: { adminId: { in: users } } });
  await prisma.user.deleteMany({ where: { id: { in: users } } });
  await prisma.$disconnect();
});

it("leaves a business unapproved when its audit record can't be saved", async () => {
  const [owner, admin] = [await makeUser(), await makeUser({ superAdmin: true })];
  users.push(owner.id, admin.id);
  const business = await makeBusiness(owner.id, { approvalStatus: "PENDING_APPROVAL" });
  failAudit = true;
  await assert.rejects(approveBusiness(business.id, admin.id), /audit store unavailable/);
  assert.equal((await prisma.business.findUniqueOrThrow({ where: { id: business.id } })).approvalStatus, "PENDING_APPROVAL");
  failAudit = false;
  await approveBusiness(business.id, admin.id);
  assert.equal((await prisma.business.findUniqueOrThrow({ where: { id: business.id } })).approvalStatus, "APPROVED");
  assert.equal(await prisma.adminActionLog.count({ where: { targetId: business.id, action: "BUSINESS_APPROVED" } }), 1);
});

it("leaves a super admin enabled when the audit record for disabling them can't be saved", async () => {
  const [actor, target] = [await makeUser({ superAdmin: true }), await makeUser({ superAdmin: true })];
  users.push(actor.id, target.id);
  failAudit = true;
  await assert.rejects(disableSuperAdmin(target.id, actor.id), /audit store unavailable/);
  const row = await prisma.user.findUniqueOrThrow({ where: { id: target.id } });
  assert.equal(row.disabledAt, null);
  assert.equal(row.isAdmin, true);
});
