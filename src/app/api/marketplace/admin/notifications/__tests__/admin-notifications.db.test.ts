import "@tests/helpers/env";
import { signInAs } from "@tests/helpers/session";
import { after, afterEach, before, it } from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/database/prisma";
import { makeUser } from "@tests/helpers/fixtures";
import { createNotification } from "@/services/marketplace/notifications/notification.service";

// The admin bell's own routes: super admins only. The student routes stay students only.
let adminStream: typeof import("@/app/api/marketplace/admin/notifications/stream/route").GET;
let adminRead: typeof import("@/app/api/marketplace/admin/notifications/[id]/read/route").POST;
let adminList: typeof import("@/app/api/marketplace/admin/notifications/route").GET;
let studentStream: typeof import("@/app/api/marketplace/notifications/stream/route").GET;
const users: string[] = [];
before(async () => {
  ({ GET: adminStream } = await import("@/app/api/marketplace/admin/notifications/stream/route"));
  ({ POST: adminRead } = await import("@/app/api/marketplace/admin/notifications/[id]/read/route"));
  ({ GET: adminList } = await import("@/app/api/marketplace/admin/notifications/route"));
  ({ GET: studentStream } = await import("@/app/api/marketplace/notifications/stream/route"));
});
afterEach(() => signInAs(null));
after(async () => {
  await prisma.notification.deleteMany({ where: { userId: { in: users } } });
  await prisma.user.deleteMany({ where: { id: { in: users } } });
  await prisma.$disconnect();
});
async function user(superAdmin = false) { const u = await makeUser({ superAdmin }); users.push(u.id); return u; }
const notify = (recipientId: string, scope: "ADMIN" | "MARKETPLACE", type: string) => createNotification({ recipientId, scope, type, title: type, message: type });
const read = (id: string) => adminRead(new Request(`https://akadverse.test/api/marketplace/admin/notifications/${id}/read`, { method: "POST" }), { params: Promise.resolve({ id }) });

async function nextEvent(reader: ReadableStreamDefaultReader<Uint8Array>): Promise<{ type: string; scope: string }> {
  const decoder = new TextDecoder();
  let text = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) throw new Error("stream closed");
    text += decoder.decode(value);
    const match = text.match(/event: notification\ndata: (.+)\n\n/);
    if (match) return JSON.parse(match[1]);
  }
}

it("streams a super admin's ADMIN notifications only", async () => {
  const admin = await user(true);
  signInAs(admin);
  const abort = new AbortController();
  const response = await adminStream(new NextRequest("https://akadverse.test/api/marketplace/admin/notifications/stream", { signal: abort.signal }));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("content-type"), "text/event-stream");
  const reader = response.body!.getReader();
  await notify(admin.id, "MARKETPLACE", "NOT_FOR_THE_BELL");
  await notify(admin.id, "ADMIN", "FOR_THE_BELL");
  const event = await nextEvent(reader);
  assert.deepEqual([event.type, event.scope], ["FOR_THE_BELL", "ADMIN"]);
  abort.abort();
  await reader.cancel();
});

it("refuses the admin stream and list to anyone but a super admin", async () => {
  signInAs(await user());
  assert.equal((await adminStream(new NextRequest("https://akadverse.test/api/marketplace/admin/notifications/stream"))).status, 403);
  assert.equal((await adminList()).status, 403);
  signInAs(null);
  assert.equal((await adminStream(new NextRequest("https://akadverse.test/api/marketplace/admin/notifications/stream"))).status, 401);
});

it("keeps the student stream for students: a super admin gets 403 there", async () => {
  signInAs(await user(true));
  assert.equal((await studentStream(new NextRequest("https://akadverse.test/api/marketplace/notifications/stream"))).status, 403);
});

it("marks only the super admin's own ADMIN notifications as read", async () => {
  const [admin, other, member] = [await user(true), await user(true), await user()];
  const own = await notify(admin.id, "ADMIN", "OWN");
  const someoneElses = await notify(other.id, "ADMIN", "OTHER");
  const marketplace = await notify(admin.id, "MARKETPLACE", "MARKETPLACE");
  signInAs(member);
  assert.equal((await read(own.id)).status, 403);
  signInAs(admin);
  for (const id of [own.id, someoneElses.id, marketplace.id]) assert.equal((await read(id)).status, 200);
  const state = Object.fromEntries((await prisma.notification.findMany({ where: { id: { in: [own.id, someoneElses.id, marketplace.id] } } })).map(n => [n.id, n.read]));
  assert.deepEqual(state, { [own.id]: true, [someoneElses.id]: false, [marketplace.id]: false });
});
