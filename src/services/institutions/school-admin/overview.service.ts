// Everything the institution admin area shows, in one read.
import type { SchoolAdmin } from "@/services/e-learning/tenancy/school-admin";
import { readWorkspace } from "@/services/e-learning/tenancy/school-admin";
import { readDomains } from "./domains.service";
import { readStructure } from "./structure.service";
import { listAdmins } from "./admins.service";
import { readChecklist } from "./stage.service";

export async function readOverview(admin: SchoolAdmin) {
  const [checklist, domains, structure, workspace, admins] = await Promise.all([
    readChecklist(admin), readDomains(admin.institutionId), readStructure(admin), readWorkspace(admin.institutionId), listAdmins(admin),
  ]);
  return {
    institution: { name: admin.institution.name, stage: admin.institution.stage, knownDomains: [admin.institution.defaultDomain, ...admin.institution.discoveredDomains].filter(Boolean) },
    checklist, domains, structure, semesterNames: workspace.semesterNames, admins,
  };
}
export type AdminOverview = Awaited<ReturnType<typeof readOverview>>;
