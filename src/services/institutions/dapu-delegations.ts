import { prisma } from "@/lib/database/prisma";
import { readAcademicIdentity } from "./academic-identity";
import { assertAcademicMembership } from "./policy";
import { assertDapuCapability, delegationCapabilities, type DapuCapability, type DapuAuthority } from "@/lib/academic/dapu-capabilities";
import { badRequest, forbidden, notFound, ServiceError } from "@/lib/service-error";
import { dapuUserIds, sessionRole } from "@/services/e-learning/tenancy/responsibilities";
import { recordAudit } from "@/services/audit/record-audit";

function missingDelegationTable(error: unknown) {
  const value = error as { code?: string; meta?: { table?: string } };
  return value?.code === "P2021" && value.meta?.table?.includes("DapuDelegation");
}
function delegationStorageError(error: unknown): never {
  if (missingDelegationTable(error)) throw new ServiceError(503, "Teams needs its database update before staff access can be managed. Existing staff accounts and permissions are preserved.");
  throw error;
}

export async function delegatedDapuAccess(userId: string, institutionId?: string): Promise<{ institutionId: string; capabilities: DapuCapability[] } | null> {
  const user = await readAcademicIdentity(userId);
  if (!user || user.disabledAt || !["faculty", "hod"].includes(user.role)) return null;
  try { assertAcademicMembership(user.institutionMembership, user.role); } catch { return null; }
  const school = user.institutionMembership!.institutionId;
  if (institutionId && institutionId !== school) return null;
  const grant = await prisma.dapuDelegation.findUnique({ where: { institutionId_userId: { institutionId: school, userId } }, select: { isActive: true, capabilities: true } }).catch(error => {
    if (missingDelegationTable(error)) return null;
    throw error;
  });
  if (!grant?.isActive) return null;
  const capabilities = grant.capabilities.filter((v): v is DapuCapability => ["VIEW", "EDIT_OPERATIONS", "PUBLISH_OPERATIONS"].includes(v));
  return capabilities.includes("VIEW") ? { institutionId: school, capabilities } : null;
}

type Owner = DapuAuthority & { userId: string; institutionId: string };
async function primary(owner: Owner) {
  assertDapuCapability(owner, "MANAGE_TEAMS");
  const identity = await readAcademicIdentity(owner.userId);
  if (!identity || identity.disabledAt || identity.institutionMembership?.institutionId !== owner.institutionId || await sessionRole(identity) !== "dapu") throw forbidden("Only the primary DAPU role can manage Teams.");
  assertAcademicMembership(identity.institutionMembership, identity.role);
}
export async function dapuTeams(owner: Owner, search = "", requestedPage = 1, candidates = false) {
  await primary(owner);
  const query = search.trim().slice(0, 100);
  // DAPU themselves already have full access.
  const eligible = { id: { notIn: await dapuUserIds(owner.institutionId) }, disabledAt: null, role: { in: ["faculty", "hod"] as ("faculty" | "hod")[] }, institutionMembership: { is: { institutionId: owner.institutionId, isActive: true, staffStatus: "APPROVED" as const, emailVerifiedAt: { not: null } } }, ...(query ? { OR: [{ firstName: { contains: query, mode: "insensitive" as const } }, { lastName: { contains: query, mode: "insensitive" as const } }, { email: { contains: query, mode: "insensitive" as const } }] } : {}) };
  const where = { ...eligible, ...(!candidates ? { id: undefined, disabledAt: undefined, role: undefined, institutionMembership: { is: { institutionId: owner.institutionId } }, dapuDelegations: { some: { institutionId: owner.institutionId } } } : {}) };
  const total = await prisma.user.count({ where }).catch(delegationStorageError);
  const pages = Math.max(1, Math.ceil(total / 10));
  const page = Math.min(pages, Math.max(1, Math.trunc(requestedPage) || 1));
  const rows = await prisma.user.findMany({ where, orderBy: [{ lastName: "asc" }, { id: "asc" }], take: 10, skip: (page - 1) * 10,
    select: { id: true, firstName: true, lastName: true, email: true, role: true, dapuDelegations: { where: { institutionId: owner.institutionId }, select: { preset: true, capabilities: true, isActive: true, createdAt: true, updatedAt: true } } },
  }).catch(delegationStorageError);
  return { rows: rows.map(row => ({ ...row, delegation: row.dapuDelegations[0] ?? null, dapuDelegations: undefined })), total, page, pages };
}

export async function changeDapuTeam(owner: Owner, input: { userId: string; operation: string; preset?: string; publishing?: boolean; expectedUpdatedAt?: string }) {
  await primary(owner);
  if (!input || typeof input.userId !== "string" || !input.userId || typeof input.operation !== "string" || input.preset !== undefined && typeof input.preset !== "string" || input.publishing !== undefined && typeof input.publishing !== "boolean") throw badRequest("Choose a valid staff member and team action.");
  if(input.preset!==undefined&&!["VIEW_ONLY","OPERATOR"].includes(input.preset))throw badRequest("Choose View-only or Secretary / Operator.");
  if (input.userId === owner.userId) throw forbidden("The primary DAPU role cannot delegate or revoke itself.");
  if (!["grant", "revoke", "restore", "update"].includes(input.operation)) throw badRequest("Choose a valid team action.");
  if (input.operation !== "revoke" && (await dapuUserIds(owner.institutionId)).includes(input.userId)) throw badRequest("This lecturer is DAPU, so they already have full access.");
  return prisma.$transaction(async tx => {
    await tx.$queryRaw`SELECT id FROM "Institution" WHERE id = ${owner.institutionId} FOR UPDATE`;
    const staff = await tx.user.findFirst({ where: { id: input.userId, ...(input.operation === "revoke" ? { institutionMembership: { is: { institutionId: owner.institutionId } } } : { disabledAt: null, role: { in: ["faculty" as const, "hod" as const] }, institutionMembership: { is: { institutionId: owner.institutionId, isActive: true, staffStatus: "APPROVED" as const, emailVerifiedAt: { not: null } } } }) }, select: { id: true } });
    if (!staff) throw notFound("Choose an approved existing staff member from this institution. Ask Institution Admin to add new staff.");
    const where = { institutionId_userId: { institutionId: owner.institutionId, userId: staff.id } };
    const before = await tx.dapuDelegation.findUnique({ where });
    if (input.expectedUpdatedAt && before?.updatedAt.toISOString() !== input.expectedUpdatedAt) throw badRequest("This team member changed. Refresh and review before retrying.");
    if (input.operation !== "grant" && !before) throw notFound("Team member not found.");
    if (input.operation === "grant" && before?.isActive) throw badRequest("This staff member already has DAPU access. Edit their existing permissions.");
    const capabilities = input.operation === "revoke" ? before!.capabilities : delegationCapabilities(input.preset ?? before?.preset ?? "VIEW_ONLY", input.publishing === true);
    const data = { preset: input.preset ?? before?.preset ?? "VIEW_ONLY", capabilities, isActive: input.operation !== "revoke", revokedAt: input.operation === "revoke" ? new Date() : null, revokedByUserId: input.operation === "revoke" ? owner.userId : null };
    const saved = await tx.dapuDelegation.upsert({ where, create: { ...data, institutionId: owner.institutionId, userId: staff.id, grantedByUserId: owner.userId }, update: data });
    await recordAudit(tx, { actorId: owner.userId, actorRole: "dapu", institutionId: owner.institutionId, action: `DAPU_TEAM_${input.operation.toUpperCase()}`, targetType: "DapuDelegation", targetId: saved.id, before: before ? { preset: before.preset, capabilities: before.capabilities, isActive: before.isActive } : {}, after: { preset: saved.preset, capabilities: saved.capabilities, isActive: saved.isActive } });
    return { id: saved.id, isActive: saved.isActive };
  }).catch(delegationStorageError);
}
