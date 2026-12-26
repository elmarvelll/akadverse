import "@tests/helpers/env";
import { after, before, it } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/database/prisma";
import { elearningDb } from "@/lib/database/elearning";
import { consumeAccountLink, inspectAccountLink, issueAccountLink } from "@/services/institutions/onboarding/account-links";
import { removeTestData, testTag } from "@tests/helpers/institution-fixtures";

// Per-run synthetic passwords; never a real credential.
const newPassword = () => randomBytes(18).toString("base64url");
const tag = testTag();
let userId: string;
const tokenOf = (url: string) => new URL(url).searchParams.get("token")!;

before(async () => {
  userId = (await prisma.user.create({ data: { email: `link-${tag}@example.test`, firstName: "Link", lastName: "Owner", password: "unusable", role: "institution_admin" } })).id;
});
after(async () => {
  await removeTestData(tag);
  await Promise.all([prisma.$disconnect(), elearningDb.$disconnect()]);
});

it("stores only a hash of the token, and the link expires after 48 hours", async () => {
  const link = await prisma.$transaction((tx) => issueAccountLink(tx, userId, "set-password", null));
  const token = tokenOf(link.url);
  const rows = await prisma.accountLinkToken.findMany({ where: { userId, usedAt: null } });
  assert.equal(rows.length, 1);
  assert.notEqual(rows[0].tokenHash, token);
  assert.ok(!rows[0].tokenHash.includes(token));
  const hours = (rows[0].expiresAt.getTime() - rows[0].createdAt.getTime()) / 3_600_000;
  assert.ok(hours > 47.9 && hours <= 48.01, `expected 48 hours, got ${hours}`);
  assert.equal((await inspectAccountLink(token)).email, `link-${tag}@example.test`);
});

it("works once: sets the password, signs out older sessions, then refuses a second use", async () => {
  const link = await prisma.$transaction((tx) => issueAccountLink(tx, userId, "set-password", null));
  const token = tokenOf(link.url);
  const chosen = newPassword();
  await consumeAccountLink(token, chosen);
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  assert.ok(await bcrypt.compare(chosen, user.password!));
  assert.ok(user.sessionsRevokedAt);
  await assert.rejects(consumeAccountLink(token, newPassword()), /invalid or has expired/);
  await assert.rejects(inspectAccountLink(token), /invalid or has expired/);
});

it("two submissions of the same link at once: exactly one succeeds", async () => {
  const link = await prisma.$transaction((tx) => issueAccountLink(tx, userId, "set-password", null));
  const token = tokenOf(link.url);
  const results = await Promise.allSettled([consumeAccountLink(token, newPassword()), consumeAccountLink(token, newPassword())]);
  assert.equal(results.filter((result) => result.status === "fulfilled").length, 1);
});

it("resending retires the earlier link", async () => {
  const first = await prisma.$transaction((tx) => issueAccountLink(tx, userId, "set-password", null));
  const second = await prisma.$transaction((tx) => issueAccountLink(tx, userId, "set-password", null));
  await assert.rejects(inspectAccountLink(tokenOf(first.url)), /invalid or has expired/);
  assert.ok(await inspectAccountLink(tokenOf(second.url)));
});

it("refuses an expired link and a link for a disabled account", async () => {
  const expired = await prisma.$transaction((tx) => issueAccountLink(tx, userId, "set-password", null));
  await prisma.accountLinkToken.updateMany({ where: { userId, usedAt: null }, data: { expiresAt: new Date(Date.now() - 1000) } });
  await assert.rejects(consumeAccountLink(tokenOf(expired.url), newPassword()), /invalid or has expired/);

  const live = await prisma.$transaction((tx) => issueAccountLink(tx, userId, "set-password", null));
  await prisma.user.update({ where: { id: userId }, data: { disabledAt: new Date() } });
  try {
    await assert.rejects(inspectAccountLink(tokenOf(live.url)), /invalid or has expired/);
    await assert.rejects(consumeAccountLink(tokenOf(live.url), newPassword()), /invalid or has expired/);
  } finally {
    await prisma.user.update({ where: { id: userId }, data: { disabledAt: null } });
  }
});

it("refuses a password that is too short, without using up the link", async () => {
  const link = await prisma.$transaction((tx) => issueAccountLink(tx, userId, "set-password", null));
  await assert.rejects(consumeAccountLink(tokenOf(link.url), "short"), /Choose a password/);
  assert.ok(await inspectAccountLink(tokenOf(link.url)));
});

it("refuses tokens that were never issued", async () => {
  await assert.rejects(inspectAccountLink("not-a-real-token-but-long-enough"), /invalid or has expired/);
  await assert.rejects(inspectAccountLink(123), /invalid or has expired/);
});
