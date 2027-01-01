// The setup checklist and the school's stage (roles plan, phase 4):
//   SETUP      -> the admin sees only the checklist: email domains, colleges, departments, programmes, semester names
//   STAFF_OPEN -> "Open staff sign-up": lecturers on the staff list can sign up; the academic workspace opens for them
//   LIVE       -> "Open student sign-up": once DAPU has published at least one programme's courses
// Stages only move forward here. Going back is a super admin decision.
import { prisma } from "@/lib/database/prisma";
import { badRequest, conflict } from "@/lib/service-error";
import { recordAudit } from "@/services/audit/record-audit";
import { invalidateInstitutionSignupCache } from "@/lib/cache/institutions/invalidation.server";
import { openWorkspace, readWorkspace, type SchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { DOMAIN_ROLES, readDomains } from "./domains.service";

export interface Checklist {
  stage: "SETUP" | "STAFF_OPEN" | "LIVE";
  items: { key: "domains" | "colleges" | "departments" | "programmes" | "semesters"; done: boolean; detail: string }[];
  complete: boolean;
  publishedProgrammes: number;
}

export async function readChecklist(admin: SchoolAdmin): Promise<Checklist> {
  const [domains, workspace, colleges, departments, programmes, emptyColleges, emptyDepartments, published] = await Promise.all([
    readDomains(admin.institutionId),
    readWorkspace(admin.institutionId),
    admin.db.college.count(),
    admin.db.department.count(),
    admin.db.programme.count(),
    admin.db.college.count({ where: { departments: { none: {} } } }),
    admin.db.department.count({ where: { programmes: { none: {} } } }),
    admin.db.curriculum.findMany({ where: { status: "PUBLISHED" }, distinct: ["programmeId"], select: { programmeId: true } }),
  ]);
  const domainCount = DOMAIN_ROLES.filter((role) => domains[role]).length;
  const items: Checklist["items"] = [
    { key: "domains", done: domainCount === DOMAIN_ROLES.length, detail: `${domainCount} of ${DOMAIN_ROLES.length} saved` },
    { key: "colleges", done: colleges > 0 && emptyColleges === 0, detail: emptyColleges ? `${emptyColleges} with no department` : `${colleges} added` },
    { key: "departments", done: departments > 0 && emptyDepartments === 0, detail: emptyDepartments ? `${emptyDepartments} with no programme` : `${departments} added` },
    { key: "programmes", done: programmes > 0, detail: `${programmes} added` },
    { key: "semesters", done: workspace.semesterNames.length > 0, detail: workspace.semesterNames.length ? workspace.semesterNames.join(", ") : "Not saved" },
  ];
  return { stage: admin.institution.stage, items, complete: items.every((item) => item.done), publishedProgrammes: published.length };
}

/** { to: "STAFF_OPEN" | "LIVE" } */
export async function advanceStage(admin: SchoolAdmin, input: Record<string, unknown>) {
  const to = input.to;
  if (to !== "STAFF_OPEN" && to !== "LIVE") throw badRequest("Choose which sign-up to open.");
  const checklist = await readChecklist(admin);
  if (!checklist.complete) throw conflict("Finish every item on the checklist first.");
  const from = to === "STAFF_OPEN" ? "SETUP" : "STAFF_OPEN";
  if (to === "LIVE" && checklist.publishedProgrammes === 0) throw conflict("Student sign-up opens once DAPU has published the courses for at least one programme.");
  // Staff need the academic workspace from their first day; opening it twice is harmless.
  if (to === "STAFF_OPEN") await openWorkspace(admin.institutionId);
  await prisma.$transaction(async (tx) => {
    const moved = await tx.institution.updateMany({ where: { id: admin.institutionId, stage: from }, data: { stage: to } });
    if (moved.count !== 1) throw conflict(to === "STAFF_OPEN" ? "Staff sign-up is already open." : "Student sign-up is already open, or staff sign-up isn't open yet.");
    await recordAudit(tx, { actorId: admin.userId, actorRole: "institution_admin", institutionId: admin.institutionId, action: "INSTITUTION_STAGE_CHANGED", targetType: "Institution", targetId: admin.institutionId, before: { stage: from }, after: { stage: to } });
  });
  invalidateInstitutionSignupCache(admin.institutionId);
  return { stage: to };
}
