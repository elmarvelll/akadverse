// Client-safe labels. Existing CORE database values retain their academic meaning.
export function courseTypeInput(value: string) {
  const normalized = value.trim().toUpperCase();
  return normalized === "CORE" ? "COMPULSORY" : normalized;
}
const labels = { COMPULSORY: "Compulsory", ELECTIVE: "Elective", OPTIONAL: "Optional" };
export const COURSE_TYPE_OPTIONS = Object.entries(labels).map(([value, label]) => ({ value, label }));
export function courseTypeLabel(value: string) {
  return labels[courseTypeInput(value) as keyof typeof labels] ?? value;
}
