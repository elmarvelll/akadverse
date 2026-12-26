// src/services/e-learning/hod-appointments/convert-hod-accounts.ts
//
// One-time conversion for phase 5: HOD becomes a responsibility on a lecturer account.
//   - An approved account with the old "hod" role becomes a lecturer ("faculty") of the department it heads,
//     keeping its HOD appointment, so it still acts as HOD.
//   - A HOD sign-up still waiting for approval was never appointed: its HOD profile becomes a lecturer profile in
//     the same department, and it waits as a lecturer.
// The E-Learning side is done first, so a run that stops halfway leaves accounts working; running it again
// finishes the rest. Anything it can't convert safely is listed for a person to check, never guessed.

import { prisma } from "@/lib/database/prisma";
import type { AcademicScope } from "@/services/e-learning/tenancy/context";

export interface ConversionTally { converted: string[]; pendingSwapped: string[]; skipped: { userId: string; why: string }[] }

export async function convertHodAccounts(scope: AcademicScope, { dryRun }: { dryRun: boolean }): Promise<ConversionTally> {
  const tally: ConversionTally = { converted: [], pendingSwapped: [], skipped: [] };
  const members = await prisma.user.findMany({
    where: { institutionMembership: { is: { institutionId: scope.institutionId } }, OR: [{ role: "hod" }, { role: "faculty", institutionMembership: { is: { institutionId: scope.institutionId, staffStatus: { not: "APPROVED" } } } }] },
    select: { id: true, role: true, institutionMembership: { select: { staffStatus: true, requestedRole: true } } },
  });
  for (const user of members) {
    const [hod, lecturer] = await Promise.all([
      scope.db.hodProfile.findUnique({ where: { userId: user.id }, select: { id: true, departmentId: true } }),
      scope.db.facultyProfile.findUnique({ where: { userId: user.id }, select: { departmentId: true } }),
    ]);
    const status = user.institutionMembership?.staffStatus;

    if (user.role === "hod" && status === "APPROVED") {
      if (!hod) { tally.skipped.push({ userId: user.id, why: "has the HOD role but heads no department" }); continue; }
      if (lecturer && lecturer.departmentId !== hod.departmentId) { tally.skipped.push({ userId: user.id, why: "is a lecturer of a different department from the one they head" }); continue; }
      if (!dryRun) {
        if (!lecturer) await scope.db.facultyProfile.create({ data: { userId: user.id, departmentId: hod.departmentId } });
        await prisma.$transaction([
          prisma.user.update({ where: { id: user.id }, data: { role: "faculty" } }),
          prisma.institutionMembership.update({ where: { userId: user.id }, data: { requestedRole: "faculty" } }),
        ]);
      }
      tally.converted.push(user.id);
      continue;
    }

    if (user.role === "faculty" && status !== "APPROVED" && hod) {
      if (lecturer) { tally.skipped.push({ userId: user.id, why: "is waiting for approval with both a HOD and a lecturer profile" }); continue; }
      if (!dryRun) {
        await scope.db.$transaction(async (tx) => {
          await tx.hodProfile.delete({ where: { id: hod.id } });
          await tx.facultyProfile.create({ data: { userId: user.id, departmentId: hod.departmentId } });
        });
      }
      tally.pendingSwapped.push(user.id);
      continue;
    }

    if (user.role === "hod") tally.skipped.push({ userId: user.id, why: `has the HOD role but its sign-up is ${String(status ?? "missing").toLowerCase()}` });
  }
  return tally;
}
