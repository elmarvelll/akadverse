// Everything the institution admin area shows, in one read.
import { prisma } from "@/lib/database/prisma";
import type { SchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { readWorkspace } from "@/services/e-learning/tenancy/school-admin";
import { readDomains } from "./domains.service";
import { readDomainChanges } from "./domain-changes.service";
import { readStructure } from "./structure.service";
import { listAdmins } from "./admins.service";
import { readChecklist } from "./stage.service";
import { membersOf } from "./directory.service";

/** How many people the school has: approved accounts by role, and staff still waiting for approval. */
export async function countPeople(institutionId: string) {
  const [roles, waiting] = await Promise.all([
    prisma.user.groupBy({ by: ["role"], where: membersOf(institutionId, "APPROVED"), _count: { _all: true } }),
    prisma.user.count({ where: { ...membersOf(institutionId, "PENDING"), role: { in: ["faculty", "dapu"] } } }),
  ]);
  const count = (role: string) => roles.find((row) => row.role === role)?._count._all ?? 0;
  // A HOD is a lecturer with a responsibility; accounts from before that change still have the hod role.
  return { students: count("student"), lecturers: count("faculty") + count("hod"), dapu: count("dapu"), waiting };
}

export async function readOverview(admin: SchoolAdmin) {
  const [checklist, domains, domainChanges, structure, workspace, admins, people] = await Promise.all([
    readChecklist(admin), readDomains(admin.institutionId), readDomainChanges(admin.institutionId), readStructure(admin), readWorkspace(admin.institutionId), listAdmins(admin), countPeople(admin.institutionId),
  ]);
  return {
    institution: { name: admin.institution.name, stage: admin.institution.stage },
    checklist, domains, domainChanges, structure, semesterNames: workspace.semesterNames, admins, people,
    // Staff and students can use E-Learning only when AkadVerse has it switched on and the school's workspace is open.
    elearning: { enabled: admin.institution.elearningEnabled, open: admin.institution.elearningEnabled && workspace.isReady },
  };
}
export type AdminOverview = Awaited<ReturnType<typeof readOverview>>;
