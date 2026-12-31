import type { AcademicScope } from "../tenancy/context";

export async function readOperationSettings(scope: Pick<AcademicScope, "institutionId"> & { db: Pick<AcademicScope["db"], "$queryRaw"> }) {
  // JSON projection tolerates a staged rollout where the time-zone column does not
  // exist yet. Absence disables this section; it never invents saved settings.
  const [row] = await scope.db.$queryRaw<{ timeZone: string | null }[]>`
    SELECT to_jsonb(w)->>'timeZone' AS "timeZone"
    FROM "AcademicWorkspace" w WHERE w."institutionId" = ${scope.institutionId}
  `;
  if (!row || typeof row.timeZone !== "string") {
    return { available: false as const, message: "Calendar and timetable defaults need the DAPU database update before they can be configured. Academic policies, programme settings and appearance remain available." };
  }
  return { available: true as const, values: { timeZone: row.timeZone } };
}
