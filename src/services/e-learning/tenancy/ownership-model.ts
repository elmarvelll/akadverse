// src/services/e-learning/tenancy/ownership-model.ts
//
// Which E-Learning records point at which. Used by the write guard (every new record gets
// its school, ownership-guard.ts) and by `npm run elearning:ownership`
// (todo/phase-2-academic-separation.md §2). Academic links come from the Prisma schema. AI records
// point at academic and other AI records by plain text IDs with no foreign key, so those links are
// listed by hand below; a test checks that every ID column of every owned model is either a link, a
// user, a key, or listed in NOT_LINKS with a reason.

import { elearningModels } from "@/lib/database/elearning-runtime";

export type Group = "academic" | "ai" | "buddy";
export type ElearningGroup = Exclude<Group, "buddy">;
export const GROUPS: readonly Group[] = ["academic", "ai", "buddy"];

/** A Prisma field and its database column. */
export interface Column { field: string; column: string }
/** Record → record. A missing target is an error unless `optional` (where a missing target is normal). */
export interface Link {
  columns: Column[];
  target: string;
  targetColumns: Column[];
  optional?: boolean;
  /** Academic to academic: the 54 `(institutionId, parentId)` foreign keys force the same school. */
  foreignKey?: boolean;
}
/** A relation field to another owned model, for nested writes. Both ends always share a school. */
export interface Relation { name: string; target: string; foreignKey: boolean }
export interface ModelSpec {
  name: string;
  table: string;
  group: ElearningGroup;
  keys: Column[];
  links: Link[];
  /** Columns holding a Core User.id: that user's school is evidence of the owner. */
  users: Column[];
  /** May keep an empty institutionId when nothing points at a school (decision 3: alerts). */
  mayStayEmpty?: boolean;
  relations: Relation[];
}

// field -> "Target" (its id) or "Target.field", or a list of those. A trailing "?" marks a link whose target
// may be missing.
const AI_LINKS: Record<string, Record<string, string | string[]>> = {
  AiIngestTask: { materialId: "CourseMaterial" },
  // An attachment can be uploaded before its conversation exists.
  StewartAttachment: { sessionId: "ChatConversation.sessionId?" },
  ChatConversation: { courseId: "Course", offeringId: "CourseOffering", documentId: "CourseMaterial" },
  ChatMessage: { conversationId: "ChatConversation" },
  RevisionWebhookIdempotency: { teachingEventId: "RevisionTeachingEvent" },
  RevisionConcept: { materialId: "CourseMaterial" },
  RevisionConceptAnalysisJob: { materialId: "CourseMaterial" },
  RevisionPracticeAttempt: { conceptId: "RevisionConcept" },
  RevisionTeachingEvent: { conceptId: "RevisionConcept", practiceAttemptId: "RevisionPracticeAttempt" },
  RevisionGenerationJob: { teachingEventId: "RevisionTeachingEvent" },
  RevisionQuestion: { conceptId: "RevisionConcept", variantOfId: "RevisionQuestion" },
  RevisionQuestionEmbedding: { questionId: "RevisionQuestion" },
  RevisionStudentCard: { questionId: "RevisionQuestion" },
  RevisionReviewLog: { studentCardId: "RevisionStudentCard" },
  RevisionQuestionProvenance: { teachingEventId: "RevisionTeachingEvent", questionId: "RevisionQuestion" },
  // Matches a teaching event when the alert is about one; otherwise it's a free-form correlation ID.
  RevisionAdminAlert: { correlationId: "RevisionTeachingEvent?" },
  RevisionQuestionGovernance: { questionId: "RevisionQuestion" },
  RevisionSession: { offeringId: "CourseOffering" },
  RevisionSessionItem: { sessionId: "RevisionSession", questionId: "RevisionQuestion", coverageEventId: "RevisionTeachingEvent", cardId: "RevisionStudentCard", reviewLogId: "RevisionReviewLog" },
  RevisionLearningContext: {},
  // Plan analysis logs its course offering's ID here (learning-ai/plans.ts); every other call logs the course.
  AiCallLog: { courseId: ["Course?", "CourseOffering?"] },
  LearningMaterialVersion: { materialId: "CourseMaterial", offeringId: "CourseOffering" },
  LearningPlan: { materialVersionId: "LearningMaterialVersion" },
  LearningPlanConcept: { planId: "LearningPlan", conceptId: "RevisionConcept" },
  LearningLessonRun: { courseId: "Course", offeringId: "CourseOffering", materialId: "CourseMaterial", planId: "LearningPlan", currentConceptId: "RevisionConcept" },
  LearningLessonAction: { runId: "LearningLessonRun", conceptId: "RevisionConcept", attemptId: "RevisionPracticeAttempt" },
  LearningCoverage: { offeringId: "CourseOffering", conceptId: "RevisionConcept", planId: "LearningPlan", actionId: "LearningLessonAction" },
  LearningMastery: { planId: "LearningPlan", conceptId: "RevisionConcept" },
  LearningEvaluation: { actionId: "LearningLessonAction", reviewLogId: "RevisionReviewLog", planId: "LearningPlan", conceptId: "RevisionConcept", attemptId: "RevisionPracticeAttempt" },
  LearningHintEvent: { actionId: "LearningLessonAction", attemptId: "RevisionPracticeAttempt" },
  LearningSnapshot: { offeringId: "CourseOffering" },
  OrchestratorDecision: { actionId: "LearningLessonAction" },
};

// Academic links that are plain IDs, not relations.
const ACADEMIC_PLAIN_LINKS: Record<string, Record<string, string>> = {
  ClassroomSession: { lessonDocumentId: "CourseMaterial" },
};

const AI_USER_FIELDS = new Set(["userId", "studentId"]);
const isAcademicUserField = (field: string) => field === "userId" || field.endsWith("UserId");

/** ID columns that are not evidence of an owner. */
export const NOT_LINKS: Record<string, Record<string, string>> = {
  Programme: { ccmasProgrammeId: "shared CCMAS reference data, which belongs to no school" },
  CurriculumCourse: { ccmasProgrammeCourseId: "shared CCMAS reference data, which belongs to no school" },
  FacultyProfile: { staffId: "the school's own staff number" },
  StaffRecord: { staffId: "the school's own staff number on its uploaded list" },
  DepartmentMerge: { startedByAdminId: "the institution admin's Core user ID; admin accounts aren't members of the school" },
  AiIngestTask: { documentId: "the AI service's document ID" },
  StewartAttachment: { attachmentId: "the AI service's attachment ID" },
  ChatConversation: { sessionId: "this conversation's own key", pendingRequestId: "a request key" },
  ChatMessage: { requestId: "a request key" },
  RevisionWebhookIdempotency: { eventId: "the sender's event ID" },
  RevisionConcept: { externalId: "the AI service's concept ID" },
  AiCallLog: { requestId: "a request key" },
  LearningPlanConcept: { sourceLocalId: "the concept's ID inside the AI service's plan" },
  LearningLessonAction: { requestId: "a request key" },
  OrchestratorDecision: { requestId: "a request key" },
};

export type DmmfModel = ReturnType<typeof elearningModels>[number];

function columnOf(model: DmmfModel, field: string): Column {
  const found = model.fields.find((f) => f.name === field && f.kind !== "object");
  if (!found) throw new Error(`Ownership map: ${model.name}.${field} is not a column.`);
  return { field, column: found.dbName ?? field };
}

function parseTarget(spec: string) {
  const optional = spec.endsWith("?");
  const [target, field = "id"] = spec.replace(/\?$/, "").split(".");
  return { target, field, optional };
}

/** Every reviewed E-Learning model that gets an institution owner. */
export function buildElearningModels(models: readonly DmmfModel[] = elearningModels()): ModelSpec[] {
  const byName = new Map(models.map((m) => [m.name, m]));
  const owned = models.filter((m) => m.name !== "AcademicWorkspace" && m.fields.some((f) => f.name === "institutionId"));
  const ownedNames = new Set(owned.map((m) => m.name));
  const aiNames = new Set(Object.keys(AI_LINKS));
  for (const name of aiNames) if (!ownedNames.has(name)) throw new Error(`Ownership map: AI model ${name} has no institutionId.`);
  const plainLink = (model: DmmfModel, field: string, spec: string): Link => {
    const { target, field: targetField, optional } = parseTarget(spec);
    const targetModel = byName.get(target);
    if (!targetModel || !ownedNames.has(target)) throw new Error(`Ownership map: ${model.name}.${field} points at ${target}, which has no owner.`);
    return { columns: [columnOf(model, field)], target, targetColumns: [columnOf(targetModel, targetField)], ...(optional ? { optional } : {}) };
  };
  const relationsOf = (model: DmmfModel): Relation[] => model.fields
    .filter((f) => f.kind === "object" && ownedNames.has(f.type))
    .map((f) => ({ name: f.name, target: f.type, foreignKey: !aiNames.has(model.name) && !aiNames.has(f.type) }));
  return owned.map((model): ModelSpec => {
    const group: ElearningGroup = aiNames.has(model.name) ? "ai" : "academic";
    const keyFields = model.primaryKey?.fields ?? model.fields.filter((f) => f.isId).map((f) => f.name);
    const scalars = model.fields.filter((f) => f.kind === "scalar" && f.type === "String" && !f.isList);
    if (group === "ai") {
      return {
        name: model.name, table: model.dbName ?? model.name, group,
        keys: keyFields.map((f) => columnOf(model, f)),
        links: Object.entries(AI_LINKS[model.name]).flatMap(([field, spec]) => [spec].flat().map((one) => plainLink(model, field, one))),
        users: scalars.filter((f) => AI_USER_FIELDS.has(f.name)).map((f) => columnOf(model, f.name)),
        ...(model.name === "RevisionAdminAlert" ? { mayStayEmpty: true } : {}),
        relations: relationsOf(model),
      };
    }
    const relationLinks = model.fields
      .filter((f) => f.kind === "object" && f.relationFromFields?.length && ownedNames.has(f.type) && !aiNames.has(f.type))
      .map((f): Link => {
        const target = byName.get(f.type)!;
        return { columns: f.relationFromFields!.map((name) => columnOf(model, name)), target: f.type, targetColumns: f.relationToFields!.map((name) => columnOf(target, name)), foreignKey: true };
      });
    return {
      name: model.name, table: model.dbName ?? model.name, group,
      keys: keyFields.map((f) => columnOf(model, f)),
      links: [...relationLinks, ...Object.entries(ACADEMIC_PLAIN_LINKS[model.name] ?? {}).map(([field, spec]) => plainLink(model, field, spec))],
      users: scalars.filter((f) => isAcademicUserField(f.name)).map((f) => columnOf(model, f.name)),
      relations: relationsOf(model),
    };
  });
}

export const quote = (identifier: string) => `"${identifier.replaceAll('"', '""')}"`;
