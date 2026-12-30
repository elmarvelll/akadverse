// Read-only migration preflight. Run against the intended database before the academic-administration SQL patch.
// Only aggregate counts are printed; no connection strings, user details or inferred curriculum assignments.
import { elearningBaseClient } from "@/lib/database/elearning";
async function main() {
  const report = await elearningBaseClient.$transaction(async tx => {
    await tx.$executeRaw`SET TRANSACTION READ ONLY`;
    const rows = await tx.$queryRaw<{ check: string; count: bigint }[]>`
      SELECT 'multiple_current_sessions' AS check, count(*) FROM (SELECT "institutionId" FROM "AcademicSession" WHERE "isCurrent" GROUP BY "institutionId" HAVING count(*)>1) x
      UNION ALL SELECT 'multiple_current_semesters', count(*) FROM (SELECT "institutionId" FROM "Semester" WHERE "isCurrent" GROUP BY "institutionId" HAVING count(*)>1) x
      UNION ALL SELECT 'active_semester_without_active_parent',count(*) FROM "Semester" s JOIN "AcademicSession" a ON a.id=s."academicSessionId" WHERE s."isCurrent" AND (NOT a."isCurrent" OR NOT a."isActive" OR s."institutionId"<>a."institutionId")
      UNION ALL SELECT 'overlapping_semester_pairs',count(*) FROM "Semester" a JOIN "Semester" b ON a."institutionId"=b."institutionId" AND a.id<b.id AND a."startDate"<=b."endDate" AND a."endDate">=b."startDate"
      UNION ALL SELECT 'invalid_semester_date_ranges',count(*) FROM "Semester" WHERE "startDate" IS NOT NULL AND "endDate" IS NOT NULL AND "endDate"<="startDate"
      UNION ALL SELECT 'duplicate_legacy_year_ranges',count(*) FROM (SELECT "institutionId",substring(name from 1 for 9) FROM "AcademicSession" WHERE name ~ '^[0-9]{4}/[0-9]{4}( Session)?$' GROUP BY "institutionId",substring(name from 1 for 9) HAVING count(*)>1) x
      UNION ALL SELECT 'sessions_with_unparseable_years',count(*) FROM "AcademicSession" WHERE name !~ '^[0-9]{4}/[0-9]{4}( Session)?$'
      UNION ALL SELECT 'active_sessions_needing_assignment_review',count(*) FROM "AcademicSession" WHERE "isCurrent"`;
    return Object.fromEntries(rows.map(r => [r.check, Number(r.count)]));
  });
  console.log(JSON.stringify(report, null, 2));
  if (report.multiple_current_sessions || report.multiple_current_semesters || report.active_semester_without_active_parent || report.duplicate_legacy_year_ranges) process.exitCode = 1;
}
main().catch(error => { console.error("Preflight could not complete:", error instanceof Error ? error.name : "Unknown error"); process.exitCode = 1; }).finally(() => elearningBaseClient.$disconnect());
