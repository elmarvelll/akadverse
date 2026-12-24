// Colleges, departments and programmes, typed in one at a time (roles plan, phase 4 checklist). Codes are unique
// within the school. Renaming changes the name everywhere, because every record points at the ID. Nothing is
// deleted here: a typo is fixed by renaming.
import { badRequest, conflict, notFound } from "@/lib/service-error";
import { ensureWorkspace, type SchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { auditAcademicChange, isUniqueViolation, readCode, readName } from "./shared";
import { invalidateInstitutionSignupCache } from "@/lib/cache/institutions/invalidation.server";

export type StructureKind = "college" | "department" | "programme";

export async function readStructure(admin: SchoolAdmin) {
  const [colleges, departments, programmes] = await Promise.all([
    admin.db.college.findMany({ orderBy: [{ name: "asc" }, { id: "asc" }], select: { id: true, code: true, name: true } }),
    admin.db.department.findMany({ orderBy: [{ name: "asc" }, { id: "asc" }], select: { id: true, code: true, name: true, collegeId: true } }),
    admin.db.programme.findMany({ orderBy: [{ name: "asc" }, { id: "asc" }], select: { id: true, code: true, name: true, departmentId: true } }),
  ]);
  return { colleges, departments, programmes };
}

const duplicate = (kind: StructureKind) => conflict(`Another ${kind} at your university already uses this code or name. Choose a different one.`);
const readKind = (value: unknown): StructureKind => {
  if (value === "college" || value === "department" || value === "programme") return value;
  throw badRequest("Choose college, department or programme.");
};

/** { kind, code, name, parentId? }: parentId is the college for a department, the department for a programme. */
export async function createStructureItem(admin: SchoolAdmin, input: Record<string, unknown>) {
  const kind = readKind(input.kind);
  const examples = { college: ["CST", "College of Science and Technology"], department: ["CIS", "Computer and Information Sciences"], programme: ["CSC", "Computer Science"] } as const;
  const code = readCode(input.code, kind, examples[kind][0]);
  const name = readName(input.name, kind, examples[kind][1]);
  const parentId = typeof input.parentId === "string" ? input.parentId : "";
  await ensureWorkspace(admin.institutionId);
  try {
    let created: { id: string };
    if (kind === "college") {
      created = await admin.db.college.create({ data: { code, name }, select: { id: true } });
    } else if (kind === "department") {
      if (!parentId || !(await admin.db.college.findUnique({ where: { id: parentId }, select: { id: true } }))) throw badRequest("Choose the college this department belongs to.");
      created = await admin.db.department.create({ data: { code, name, collegeId: parentId }, select: { id: true } });
    } else {
      if (!parentId || !(await admin.db.department.findUnique({ where: { id: parentId }, select: { id: true } }))) throw badRequest("Choose the department this programme belongs to.");
      created = await admin.db.programme.create({ data: { code, name, departmentId: parentId }, select: { id: true } });
    }
    await auditAcademicChange(admin, { action: `${kind.toUpperCase()}_CREATED`, targetType: kind, targetId: created.id, after: { code, name, parentId: parentId || null } });
    invalidateInstitutionSignupCache(admin.institutionId);
    return created;
  } catch (error) {
    if (isUniqueViolation(error)) throw duplicate(kind);
    throw error;
  }
}

/** { kind, id, name, code? }: renames, and optionally changes the code. */
export async function renameStructureItem(admin: SchoolAdmin, input: Record<string, unknown>) {
  const kind = readKind(input.kind);
  const id = typeof input.id === "string" ? input.id : "";
  const name = readName(input.name, kind, "Computer Science");
  const code = input.code === undefined ? undefined : readCode(input.code, kind, "CSC");
  const select = { id: true, code: true, name: true } as const;
  const delegate = kind === "college" ? admin.db.college : kind === "department" ? admin.db.department : admin.db.programme;
  const before = await (delegate as typeof admin.db.college).findUnique({ where: { id }, select });
  if (!before) throw notFound(`That ${kind} wasn't found.`);
  try {
    const after = await (delegate as typeof admin.db.college).update({ where: { id }, data: { name, ...(code ? { code } : {}) }, select });
    await auditAcademicChange(admin, { action: `${kind.toUpperCase()}_RENAMED`, targetType: kind, targetId: id, before, after });
    invalidateInstitutionSignupCache(admin.institutionId);
    return after;
  } catch (error) {
    if (isUniqueViolation(error)) throw duplicate(kind);
    throw error;
  }
}
