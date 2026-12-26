import type { AcademicDatabase } from "@/services/e-learning/tenancy/database";
import type { Prisma } from "@/generated/prisma-elearning";
import type { CallRecord, CallStore } from "@/services/e-learning/learning-ai/client";

/** Traceability only: no learning credit tariff/ledger exists, so no guessed financial postings. */
// On the school's client, so every call log carries the school it was made for.
export const learningCallStore = (db: Pick<AcademicDatabase, "aiCallLog">): CallStore => ({
  async claim(record) {
    try {
      await db.aiCallLog.create({ data: { requestId: record.requestId, operation: record.operation, requestHash: record.requestHash, studentId: record.studentId, courseId: record.courseId, status: "PENDING" } });
      return { claimed: true };
    } catch (error) {
      if ((error as { code?: string }).code !== "P2002") throw error;
      const existing = await db.aiCallLog.findUniqueOrThrow({ where: { requestId: record.requestId } });
      return { claimed: false, record: existing as CallRecord };
    }
  },
  async complete(requestId, data) {
    // Only the internal client constructs these fields; JSON values are private backend cache entries.
    await db.aiCallLog.update({ where: { requestId }, data: data as Prisma.AiCallLogUpdateInput });
  },
});
