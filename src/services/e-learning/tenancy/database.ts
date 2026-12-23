import { elearningBaseClient, elearningDb, verifiedMemberships } from "@/lib/database/elearning";
import { ownershipGuard } from "./ownership-guard";
import { prisma } from "@/lib/database/prisma";
import { forbidden } from "@/lib/service-error";
import ownership from "./ownership.json";
import { scopeAcademicQuery } from "@/services/e-learning/tenancy/query-scope";

function identityReferences(model: string, value: unknown): string[] {
  const ids = new Set<string>();
  const models = ownership.models as Record<string, { columns: Record<string, string>; relations: { name: string; type: string }[] }>;
  function visit(name: string, input: unknown) {
    if (Array.isArray(input)) { input.forEach(item => visit(name, item)); return; }
    if (!input || typeof input !== "object" || input instanceof Date) return;
    const meta = models[name];
    if (!meta) return;
    for (const [field, item] of Object.entries(input)) {
      if (meta.columns[field] && (field === "userId" || field.endsWith("UserId"))) {
        if (typeof item === "string") ids.add(item);
        else if (item && typeof item === "object" && "set" in item && typeof item.set === "string") ids.add(item.set);
      }
      const relation = meta.relations.find(entry => entry.name === field);
      if (relation) visit(relation.type, item);
      else if (["data", "create", "createMany", "update", "updateMany", "upsert", "connectOrCreate"].includes(field)) visit(name, item);
    }
  }
  visit(model, value);
  return [...ids];
}

// Infrastructure factory: callers at an authentication boundary must use
// academicDatabaseForUser. This function also supports explicit reviewed migration
// and isolated fixtures without mutable process-wide tenant state.
export function scopeAcademicDatabase(institutionId: string) {
  if (!institutionId || institutionId.length > 100) throw forbidden("An academic institution is required.");
  // The scope runs first and sets the school; the ownership guard then checks the records a
  // write points at agree with it (extensions run in the order they're added).
  return elearningBaseClient.$extends({
    name: "academic-institution-scope",
    query: {
      async $allOperations({ model, operation, args, query }) {
        const scoped = scopeAcademicQuery(model, operation, args, institutionId);
        const ids = model && !operation.startsWith("find") && !["count", "aggregate", "groupBy", "delete", "deleteMany"].includes(operation) ? identityReferences(model, scoped) : [];
        if (ids.length) {
          const members = await prisma.institutionMembership.findMany({ where: { institutionId, userId: { in: ids }, isActive: true, emailVerifiedAt: { not: null } }, select: { userId: true } });
          if (new Set(members.map(member => member.userId)).size !== ids.length) throw forbidden("Referenced academic identities must belong to this institution.");
        }
        return query(scoped as typeof args);
      },
    },
  }).$extends(ownershipGuard(elearningBaseClient, verifiedMemberships));
}

export async function academicDatabaseForUser(userId: string, actualRole: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { role: true, institutionMembership: { include: { institution: true } } } });
  const member = user?.institutionMembership;
  if (!user || user.role !== actualRole || !member?.isActive || !member.emailVerifiedAt || member.requestedRole !== actualRole ||
      !member.institution.isActive || !member.institution.isApproved || !["student", "faculty", "hod", "dapu", "dean", "vc"].includes(actualRole)) {
    throw forbidden("An active verified institutional academic membership is required.");
  }
  const workspace = await elearningDb.academicWorkspace.findUnique({ where: { institutionId: member.institutionId } });
  if (!workspace?.isReady) throw forbidden("Academic workspace onboarding is not complete.");
  return scopeAcademicDatabase(member.institutionId);
}
