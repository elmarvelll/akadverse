// Everything the institution admin area shows, in one read.
import { prisma } from "@/lib/database/prisma";
import { isDapu } from "@/services/e-learning/tenancy/responsibilities";
import type { SchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { readWorkspace } from "@/services/e-learning/tenancy/school-admin";
import { readDomains } from "./domains.service";
import { readDomainChanges } from "./domain-changes.service";
import { readStructure } from "./structure.service";
import { listAdmins } from "./admins.service";
import { readChecklist } from "./stage.service";
import { membersOf } from "./directory.service";

/** How many people the school has: approved accounts by role, and staff on the list who haven't signed up. */
export async function countPeople({ institutionId, db }: Pick<SchoolAdmin, "institutionId" | "db">) {
  const [roles, staffNotSignedUp, dapu] = await Promise.all([
    prisma.user.groupBy({ by: ["role"], where: membersOf(institutionId, "APPROVED"), _count: { _all: true } }),
    db.staffRecord.count({ where: { userId: null } }),
    isDapu(institutionId).then((holds) => prisma.user.count({ where: { ...membersOf(institutionId, "APPROVED"), ...holds } })),
  ]);
  const count = (role: string) => roles.find((row) => row.role === role)?._count._all ?? 0;
  // HOD and DAPU are lecturers with a responsibility, so they count as lecturers too; older accounts still have those roles.
  return { students: count("student"), lecturers: count("faculty") + count("hod"), dapu, staffNotSignedUp };
}

export async function readOverview(admin: SchoolAdmin) {
  const [checklist, domains, domainChanges, structure, workspace, admins, people] = await Promise.all([
    readChecklist(admin), readDomains(admin.institutionId), readDomainChanges(admin.institutionId), readStructure(admin), readWorkspace(admin.institutionId), listAdmins(admin), countPeople(admin),
  ]);
  return {
    institution: { name: admin.institution.name, stage: admin.institution.stage },
    checklist, domains, domainChanges, structure, semesterNames: workspace.semesterNames, admins, people,
    // Staff and students can use E-Learning only when AkadVerse has it switched on and the school's workspace is open.
    elearning: { enabled: admin.institution.elearningEnabled, open: admin.institution.elearningEnabled && workspace.isReady },
  };
}
export type AdminOverview = Awaited<ReturnType<typeof readOverview>>;
