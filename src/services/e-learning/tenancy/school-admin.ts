// src/services/e-learning/tenancy/school-admin.ts
//
// The institution admin's school (roles plan, phase 4). An institution admin isn't an E-Learning member, and their
// school's workspace usually isn't ready yet (they are the ones setting it up), so requireAcademicContext() doesn't
// apply. This is the only way their requests reach academic data: the school comes from their own membership in
// the database, checked fresh on every call, and the client only sees that school.
//
//   const admin = await requireSchoolAdmin();
//   await admin.db.college.findMany();          // that school's colleges only

import { prisma } from "@/lib/database/prisma";
import { elearningDb } from "@/lib/database/elearning";
import { requireInstitutionAdmin } from "@/lib/admin";
import { forbidden } from "@/lib/service-error";
import { scopeAcademicDatabase } from "./database";
import type { AcademicScope } from "./context";

export interface SchoolAdmin extends AcademicScope {
  userId: string;
  name: string;
  institution: { id: string; name: string; stage: "SETUP" | "STAFF_OPEN" | "LIVE"; defaultDomain: string; discoveredDomains: string[]; elearningEnabled: boolean };
}

/** The signed-in institution admin and their school's academic client. Refuses an admin with no active school. */
export async function requireSchoolAdmin(): Promise<SchoolAdmin> {
  const { session, institutionId } = await requireInstitutionAdmin();
  if (!institutionId) throw forbidden("Your admin account isn't linked to a university. Contact AkadVerse.");
  const institution = await prisma.institution.findUnique({
    where: { id: institutionId },
    select: { id: true, name: true, stage: true, defaultDomain: true, discoveredDomains: true, elearningEnabled: true, isActive: true, isApproved: true },
  });
  if (!institution?.isActive || !institution.isApproved) throw forbidden("Your university's account is suspended. Contact AkadVerse.");
  const { id, name, stage, defaultDomain, discoveredDomains, elearningEnabled } = institution;
  return { userId: session.user.id, name: session.user.name || "Admin", institutionId, institution: { id, name, stage, defaultDomain, discoveredDomains, elearningEnabled }, db: scopeAcademicDatabase(institutionId) };
}

// The workspace row has the school as its key, so it is read and written here, always by that key.

export interface WorkspaceState { isReady: boolean; semesterNames: string[] }

export async function readWorkspace(institutionId: string): Promise<WorkspaceState> {
  const row = await elearningDb.academicWorkspace.findUnique({ where: { institutionId }, select: { isReady: true, semesterNames: true } });
  return row ?? { isReady: false, semesterNames: [] };
}

export async function saveSemesterNames(institutionId: string, semesterNames: string[]) {
  await elearningDb.academicWorkspace.upsert({ where: { institutionId }, create: { institutionId, semesterNames }, update: { semesterNames } });
}

/**
 * Makes sure the school has a workspace row, not ready, before its admin adds the structure. A school approved in
 * the onboarding flow has none yet (it lives in the other database), and academic records need it. Never changes one.
 */
export async function ensureWorkspace(institutionId: string) {
  await elearningDb.academicWorkspace.upsert({ where: { institutionId }, create: { institutionId }, update: {} });
}

/** Opens the workspace (staff can start using E-Learning). Never closes it: that's a super admin decision. */
export async function openWorkspace(institutionId: string) {
  await elearningDb.academicWorkspace.upsert({ where: { institutionId }, create: { institutionId, isReady: true }, update: { isReady: true } });
}
