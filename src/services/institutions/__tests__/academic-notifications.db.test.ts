import "@tests/helpers/env";
import { after, before, it } from "node:test";
import assert from "node:assert/strict";
import { prisma } from "@/lib/database/prisma";
import { elearningDb } from "@/lib/database/elearning";
import { createTestInstitution, testTag, removeTestData } from "@tests/helpers/institution-fixtures";
import { canReceiveDapuNotifications, dapuNotifications, readDapuNotifications, resolveDapuNotificationRecipients, DAPU_APPLICATION_REVIEW } from "../academic-notifications";
import { createNotification, createTransactionalNotification, listNotifications } from "@/services/marketplace/notifications/notification.service";
import { snapshotStreamResponse } from "@/services/marketplace/notifications/snapshot-stream";

const tag = testTag();
let institutionId: string, otherInstitutionId: string;
const ids: string[] = [];
let dapu: string, colleague: string, outsider: string, admin: string, pending: string;
before(async () => {
  institutionId = (await createTestInstitution(tag, "notifications", { elearningEnabled: true })).id;
  otherInstitutionId = (await createTestInstitution(tag, "other-notifications", { elearningEnabled: true })).id;
  const user = async (label: string, institutionId: string, role: "dapu" | "institution_admin" = "dapu", approved = true) => {
    const row = await prisma.user.create({ data: { firstName: label, lastName: tag, email: `${label}-${tag}@example.test`, password: "unusable", role,
      institutionMembership: { create: { institutionId, requestedRole: role, staffStatus: approved ? "APPROVED" : "PENDING", isActive: true, emailVerifiedAt: new Date() } },
    } });
    ids.push(row.id); return row.id;
  };
  dapu = await user("dapu", institutionId);
  colleague = await user("colleague", institutionId);
  outsider = await user("outsider", otherInstitutionId);
  admin = await user("admin", institutionId, "institution_admin");
  pending = await user("pending", institutionId, "dapu", false);
});
after(async () => { await removeTestData(tag); await Promise.all([prisma.$disconnect(), elearningDb.$disconnect()]); });

it("resolves all authorized DAPU recipients and excludes other institutions, roles and unapproved staff", async () => {
  assert.deepEqual((await resolveDapuNotificationRecipients(institutionId)).sort(), [dapu, colleague].sort());
  assert.equal(await canReceiveDapuNotifications(dapu, institutionId), true);
  for (const id of [outsider, admin, pending]) assert.equal(await canReceiveDapuNotifications(id, institutionId), false);
  await prisma.user.update({ where: { id: colleague }, data: { disabledAt: new Date() } });
  assert.equal(await canReceiveDapuNotifications(colleague, institutionId), false);
  await prisma.user.update({ where: { id: colleague }, data: { disabledAt: null } });
});

it("a lecturer the university made DAPU gets them too, until it is taken away", async () => {
  const row = await prisma.user.create({ data: { firstName: "Appointed", lastName: tag, email: `appointed-${tag}@example.test`, password: "unusable", role: "faculty",
    institutionMembership: { create: { institutionId, requestedRole: "faculty", staffStatus: "APPROVED", isActive: true, emailVerifiedAt: new Date() } } } });
  assert.equal(await canReceiveDapuNotifications(row.id, institutionId), false);
  await elearningDb.academicWorkspace.create({ data: { institutionId } });
  await elearningDb.dapuProfile.create({ data: { userId: row.id, institutionId } });
  assert.ok((await resolveDapuNotificationRecipients(institutionId)).includes(row.id));
  assert.equal(await canReceiveDapuNotifications(row.id, institutionId), true);
  await elearningDb.dapuProfile.deleteMany({ where: { userId: row.id, institutionId } });
  assert.equal(await canReceiveDapuNotifications(row.id, institutionId), false);
  await elearningDb.academicWorkspace.deleteMany({ where: { institutionId } });
  await prisma.user.delete({ where: { id: row.id } });
});

const notify = (recipientId: string, institution = institutionId, type = DAPU_APPLICATION_REVIEW) => createNotification({ recipientId, institutionId: institution, scope: "ELEARNING", type, title: "Review application", message: "An application awaits review.", targetUrl: "/dapu/e-learning/applications-approvals" });

it("keeps offline notifications and isolates recipients, institutional history and unrelated categories", async () => {
  const own = await notify(dapu);
  await notify(outsider, otherInstitutionId);
  await notify(dapu, otherInstitutionId); // Historical membership must not leak.
  await notify(dapu, institutionId, "ACADEMIC_DEADLINE");
  const result = await dapuNotifications(dapu, institutionId);
  assert.deepEqual(result.notifications.map(n => n.id), [own.id]);
  assert.equal(result.unreadCount, 1);
  await readDapuNotifications(colleague, institutionId, own.id);
  assert.equal((await dapuNotifications(dapu, institutionId)).unreadCount, 1);
  await readDapuNotifications(dapu, otherInstitutionId, own.id);
  assert.equal((await dapuNotifications(dapu, institutionId)).unreadCount, 1);
  await readDapuNotifications(dapu, institutionId, own.id);
  await readDapuNotifications(dapu, institutionId, own.id);
  const refreshed = await dapuNotifications(dapu, institutionId);
  assert.equal(refreshed.unreadCount, 0);
  assert.equal(refreshed.notifications[0].read, true);
});

it("deduplicates transactional events by transition and recipient and preserves legitimate new cycles", async () => {
  const input = { recipientId: colleague, institutionId, scope: "ELEARNING" as const, type: DAPU_APPLICATION_REVIEW, title: "Application", message: "Review" };
  const cycle = `${tag}:application:cycle-one:${colleague}`;
  await prisma.$transaction(async tx => { await createTransactionalNotification(tx, cycle, input); await createTransactionalNotification(tx, cycle, input); });
  assert.equal((await dapuNotifications(colleague, institutionId)).unreadCount, 1);
  await prisma.$transaction(tx => createTransactionalNotification(tx, `${tag}:application:cycle-two:${colleague}`, input));
  assert.equal((await dapuNotifications(colleague, institutionId)).unreadCount, 2);
  await assert.rejects(prisma.$transaction(async tx => { await createTransactionalNotification(tx, `${tag}:rollback`, input); throw Error("rollback"); }), /rollback/);
  assert.equal((await dapuNotifications(colleague, institutionId)).unreadCount, 2);
  await readDapuNotifications(colleague, institutionId);
  assert.equal((await dapuNotifications(colleague, institutionId)).unreadCount, 0);
});

it("a separate-instance persisted write reaches the stream without the broadcaster", async () => {
  const abort = new AbortController();
  const response = snapshotStreamResponse(new Request("https://test/stream", { signal: abort.signal }), { userId: dapu, pollMs: 30, authorize: () => canReceiveDapuNotifications(dapu, institutionId), load: () => dapuNotifications(dapu, institutionId) });
  const reader = response.body!.getReader();
  try {
    await reader.read();
    const row = await prisma.notification.create({ data: { userId: dapu, institutionId, scope: "ELEARNING", type: DAPU_APPLICATION_REVIEW, title: "Other instance", message: "Persisted only" } });
    const deadline = Date.now() + 3000;
    let found = false;
    while (Date.now() < deadline && !found) {
      const next = await reader.read();
      found = new TextDecoder().decode(next.value).includes(row.id);
    }
    assert.equal(found, true);
  } finally { abort.abort(); await reader.cancel(); }
});

it("shared marketplace snapshots stay scoped and return exact totals beyond the recent page", async () => {
  await prisma.notification.createMany({ data: Array.from({ length: 35 }, (_, index) => ({ userId: dapu, scope: "MARKETPLACE" as const, type: `TEST_${index}`, title: "Marketplace", message: "Preserved", createdAt: new Date("2026-01-01") })) });
  const result = await listNotifications(dapu, "MARKETPLACE");
  assert.equal(result.notifications.length, 30);
  assert.equal(result.unreadCount, 35);
  assert.ok(result.notifications.every(n => n.scope === "MARKETPLACE"));
  assert.equal(new Set(result.notifications.map(n => n.id)).size, 30);
});
