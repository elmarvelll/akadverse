// src/services/e-learning/tenancy/database.ts
//
// The school-scoped E-Learning database client (phase 2, todo/phase-2-academic-separation.md).
//   - scopeAcademicDatabase(institutionId): every read, count and write is bound to one school.
//   - academicDatabaseForUser(userId, role): the same, after checking the user's verified membership.
//   - systemAcademicDatabase(institutionId): for cron jobs, webhooks and workers, with the school taken from the
//     job or row being processed. Only the files listed in eslint.config.mjs may import it.
// Requests use requireAcademicContext() (./context.ts), which builds the client once per request.
//
// Another school's record is never "forbidden": a direct ID, a failed connect, a cross-school user reference or
// a foreign key that points at another school all give "not found" (404).

import { elearningBaseClient, elearningDb, verifiedMemberships } from "@/lib/database/elearning";
import { prisma } from "@/lib/database/prisma";
import { forbidden, notFound, ServiceError } from "@/lib/service-error";
import { assertAcademicMembership } from "@/services/institutions/policy";
import { ELEARNING_ROLES, type ElearningRole } from "@/services/e-learning/shared/roles";
import { ownershipGuard } from "./ownership-guard";
import { buildElearningModels } from "./ownership-model";
import ownership from "./ownership.json";
import { assertRawScoped, rawOperations, scopeAcademicQuery } from "./query-scope";

// The user columns of each model (a student, lecturer, creator and so on), from the ownership map.
const userFields = new Map(buildElearningModels().map((spec) => [spec.name, new Set(spec.users.map((user) => user.field))]));

function identityReferences(model: string, value: unknown): string[] {
  const ids = new Set<string>();
  const models = ownership.models as Record<string, { relations: { name: string; type: string }[] }>;
  function visit(name: string, input: unknown) {
    if (Array.isArray(input)) { input.forEach(item => visit(name, item)); return; }
    if (!input || typeof input !== "object" || input instanceof Date) return;
    const meta = models[name];
    if (!meta) return;
    for (const [field, item] of Object.entries(input)) {
      if (userFields.get(name)?.has(field)) {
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

// Prisma's "the record to update, delete or connect wasn't found", "a related record is missing" and foreign key
// failures. Inside a school's client they mean another school's ID (or none at all): not found.
const NOT_FOUND_CODES = new Set(["P2001", "P2003", "P2015", "P2018", "P2025"]);
function asNotFound(error: unknown) {
  const known = error instanceof Error && error.name === "PrismaClientKnownRequestError" && "code" in error && typeof error.code === "string";
  return known && NOT_FOUND_CODES.has((error as { code: string }).code) ? notFound() : error;
}

// Infrastructure factory: request code uses requireAcademicContext(), jobs systemAcademicDatabase(). This also
// serves tests and reviewed commands, without mutable process-wide tenant state.
export function scopeAcademicDatabase(institutionId: string) {
  if (!institutionId || institutionId.length > 100) throw forbidden("An academic institution is required.");
  // The scope runs first and sets the school; the ownership guard then checks the records a
  // write points at agree with it (extensions run in the order they're added).
  return elearningBaseClient.$extends({
    name: "academic-institution-scope",
    query: {
      async $allOperations({ model, operation, args, query }) {
        // Raw SQL only when it filters on this school (see assertRawScoped).
        if (!model && rawOperations.has(operation)) {
          assertRawScoped(args, institutionId);
          return query(args);
        }
        const scoped = scopeAcademicQuery(model, operation, args, institutionId);
        const ids = model && !operation.startsWith("find") && !["count", "aggregate", "groupBy", "delete", "deleteMany"].includes(operation) ? identityReferences(model, scoped) : [];
        if (ids.length) {
          const members = await prisma.institutionMembership.findMany({ where: { institutionId, userId: { in: ids }, isActive: true, emailVerifiedAt: { not: null } }, select: { userId: true } });
          // A user from another school (or no school) is as unknown here as another school's record.
          if (new Set(members.map(member => member.userId)).size !== ids.length) throw notFound();
        }
        try {
          return await query(scoped as typeof args);
        } catch (error) {
          throw asNotFound(error);
        }
      },
    },
  }).$extends(ownershipGuard(elearningBaseClient, verifiedMemberships));
}

export type AcademicDatabase = ReturnType<typeof scopeAcademicDatabase>;
/** The client inside `db.$transaction(async (tx) => ...)` on a school's client. */
export type AcademicTransaction = Omit<AcademicDatabase, "$connect" | "$disconnect" | "$on" | "$transaction" | "$extends">;

/**
 * The school a signed-in user's academic records belong to, checked fresh: one Core query (the user, their
 * membership and institution) and one E-Learning query (the workspace). Refuses an unknown, unverified, inactive
 * or wrong-role membership, a suspended or unapproved school, and a workspace that isn't ready.
 */
// Imported lazily: responsibilities.ts builds on scopeAcademicDatabase() from this file.
async function sessionRole(user: Parameters<typeof import("./responsibilities").sessionRole>[0]) {
  return (await import("./responsibilities")).sessionRole(user);
}

export async function verifiedAcademicSchool(userId: string, role: string): Promise<{ institutionId: string; role: ElearningRole }> {
  if (!(ELEARNING_ROLES as readonly string[]).includes(role)) throw forbidden("This account doesn't have E-Learning access.");
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, role: true, institutionMembership: { include: { institution: true } } } });
  if (!user) throw forbidden("Your permissions changed. Please sign in again.");
  // Staff check first, so a lecturer waiting for approval is told so rather than "permissions changed".
  assertAcademicMembership(user.institutionMembership, user.role);
  // A lecturer appointed HOD acts as "hod" (tenancy/responsibilities.ts); everyone else acts as their role.
  const acting = role === "hod" && user.role === "faculty" ? await sessionRole(user) : user.role;
  if (acting !== role) throw forbidden("Your permissions changed. Please sign in again.");
  const institutionId = user.institutionMembership!.institutionId;
  const workspace = await elearningDb.academicWorkspace.findUnique({ where: { institutionId }, select: { isReady: true } });
  if (!workspace?.isReady) throw forbidden("Your institution's academic workspace is not available. Contact your administrator.");
  return { institutionId, role: role as ElearningRole };
}

export async function academicDatabaseForUser(userId: string, actualRole: string) {
  return scopeAcademicDatabase((await verifiedAcademicSchool(userId, actualRole)).institutionId);
}

export class JobWithoutSchoolError extends ServiceError {
  constructor(what: string) {
    super(500, `This ${what} has no school, so it wasn't run.`);
  }
}

/**
 * For cron jobs, webhooks and workers: the school's client, with the school taken from the job or row being
 * processed (never from a payload). A job with no school is refused, never run unscoped. Only the files listed
 * in eslint.config.mjs may import this.
 */
export function systemAcademicDatabase(institutionId: string | null | undefined, what = "job") {
  if (!institutionId) throw new JobWithoutSchoolError(what);
  return scopeAcademicDatabase(institutionId);
}
