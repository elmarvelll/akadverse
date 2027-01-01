// Rebuild the checked-in allowlist (src/services/e-learning/tenancy/ownership.json) after schema changes and
// `npm run db:elearning:generate`. SQL patches remain separately reviewed; this command never touches a database.
//
//   node scripts/backfills/generate-academic-ownership.mjs
//
// Only the models reviewed below are written. A model with an institutionId that isn't listed, or a listed model
// without one, stops the command: review it, then add it to the right list. The scoped client gives tenants access
// to exactly these models. `references` lists the academic-to-academic relations that have tenant-qualified foreign
// keys (prisma/elearning/patches/20261213_academic_ownership.sql); AI relations have none.
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ACADEMIC = [
  "TimetableVersion", "TimetableAudience", "AcademicCalendar", "AcademicAnnouncement", "AcademicAnnouncementRead", "AcademicOperationChange", "AcademicSession", "Semester", "College", "Department", "Programme", "StudentProfile", "FacultyProfile", "HodProfile",
  "DapuProfile", "SemesterSlot", "Course", "CourseAssignment", "LearningResource", "Syllabus", "CourseRegistration", "CourseRegistrationItem",
  "Result", "AcademicTimeFrame", "TimetableEntry", "Curriculum", "CurriculumAssignment", "CurriculumCourse", "AcademicRule", "AcademicPolicy", "LevelAdvisorAssignment",
  "LevelAdvisorAssignmentChange", "CourseOffering", "CourseOfferingLecturer", "StudentCourseRegistration",
  "CourseMaterial", "ClassroomSession", "ClassroomQuestion", "ClassroomQuestionVote", "ClassroomPoll", "ClassroomPollResponse",
  "DepartmentMerge", "StudentRecord", "StaffRecord",
];
const AI = [
  "AiIngestTask", "StewartAttachment", "ChatConversation", "ChatMessage", "RevisionWebhookIdempotency", "RevisionConcept",
  "RevisionConceptAnalysisJob", "RevisionPracticeAttempt", "RevisionTeachingEvent", "RevisionGenerationJob", "RevisionQuestion",
  "RevisionQuestionEmbedding", "RevisionStudentCard", "RevisionReviewLog", "RevisionQuestionProvenance", "RevisionAdminAlert",
  "RevisionQuestionGovernance", "RevisionSession", "RevisionSessionItem", "RevisionLearningContext", "AiCallLog",
  "LearningMaterialVersion", "LearningPlan", "LearningPlanConcept", "LearningLessonRun", "LearningLessonAction",
  "LearningCoverage", "LearningMastery", "LearningEvaluation", "LearningHintEvent", "LearningSnapshot", "OrchestratorDecision",
];

const requireFromRoot = createRequire(new URL("../../package.json", import.meta.url));
const { Prisma } = requireFromRoot("./src/generated/prisma-elearning");
const allModels = Prisma.dmmf.datamodel.models;
const reviewed = new Map([...ACADEMIC.map((name) => [name, "academic"]), ...AI.map((name) => [name, "ai"])]);
const withOwner = allModels.filter((model) => model.name !== "AcademicWorkspace" && model.fields.some((field) => field.name === "institutionId"));
const unreviewed = withOwner.filter((model) => !reviewed.has(model.name)).map((model) => model.name);
const missing = [...reviewed.keys()].filter((name) => !withOwner.some((model) => model.name === name));
if (unreviewed.length || missing.length) {
  if (unreviewed.length) console.error(`Not reviewed yet (has institutionId, not listed): ${unreviewed.join(", ")}`);
  if (missing.length) console.error(`Listed but has no institutionId: ${missing.join(", ")}`);
  process.exit(1);
}

const privateModels = withOwner;
const relations = (model) => model.fields.filter((field) => field.kind === "object").map((field) => ({ name: field.name, type: field.type, list: field.isList, required: field.isRequired, from: field.relationFromFields, to: field.relationToFields }));
const models = Object.fromEntries(privateModels.map((model) => [model.name, {
  group: reviewed.get(model.name),
  table: model.dbName ?? model.name,
  keys: model.primaryKey?.fields ?? model.fields.filter((field) => field.isId).map((field) => field.name),
  columns: Object.fromEntries(model.fields.filter((field) => field.kind !== "object").map((field) => [field.name, field.dbName ?? field.name])),
  ownerRequired: model.fields.find((field) => field.name === "institutionId").isRequired,
  relations: relations(model),
}]));
const academic = (name) => reviewed.get(name) === "academic";
const references = privateModels.filter((model) => academic(model.name)).flatMap((model) => relations(model)
  .filter((relation) => academic(relation.type) && relation.from.length)
  .map((relation) => ({ model: model.name, table: models[model.name].table, fields: relation.from, target: relation.type, targetTable: models[relation.type].table, references: relation.to })));
const sharedRelations = Object.fromEntries(allModels.filter((model) => model.name.startsWith("CCMAS")).map((model) => [model.name, relations(model)]));
writeFileSync(fileURLToPath(new URL("../../src/services/e-learning/tenancy/ownership.json", import.meta.url)), JSON.stringify({ models, references, sharedRelations }, null, 2) + "\n");
console.log(`Ownership metadata: ${ACADEMIC.length} academic and ${AI.length} AI models, ${references.length} tenant relations. No database writes.`);
