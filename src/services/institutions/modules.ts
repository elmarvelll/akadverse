import { prisma } from "@/lib/database/prisma";

/**
 * What each workspace card shows for a user (roles plan, phase 3).
 * - "off": the university switched the module off; no card, and the server refuses its pages and APIs.
 * - "setting-up": E-Learning is on but the university isn't LIVE yet.
 * - "ready": normal card.
 * Users without a university membership keep the modules they had before
 * the switches existed (Productivity and Marketplace); E-Learning needs a school.
 */
export type ModuleState = "off" | "setting-up" | "ready";
export interface WorkspaceModules { productivity: ModuleState; marketplace: ModuleState; elearning: ModuleState }

export async function workspaceModules(userId: string): Promise<WorkspaceModules> {
  const membership = await prisma.institutionMembership.findUnique({
    where: { userId },
    select: { isActive: true, institution: { select: { isActive: true, stage: true, elearningEnabled: true, productivityEnabled: true, marketplaceEnabled: true } } },
  });
  if (!membership) return { productivity: "ready", marketplace: "ready", elearning: "off" };
  const school = membership.institution;
  const usable = membership.isActive && school.isActive;
  return {
    productivity: school.productivityEnabled ? "ready" : "off",
    marketplace: school.marketplaceEnabled ? "ready" : "off",
    elearning: !usable || !school.elearningEnabled ? "off" : school.stage === "LIVE" ? "ready" : "setting-up",
  };
}
