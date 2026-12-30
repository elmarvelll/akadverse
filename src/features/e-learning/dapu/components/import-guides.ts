import { COURSE_IMPORT_HEADERS } from "@/services/e-learning/courses/course-import-template";
import { IMPORT_HEADERS } from "@/services/e-learning/courses/curriculum-import-template";

export type ImportGuideKind = "courses" | "curriculum";
export type ImportReferences = {
  departments: { code: string; name: string }[];
  programmes: { code: string; name: string; durationYears?: number; departmentCode?: string }[];
  semesters?: string[];
};
type GuideColumn = { name: string; required: boolean; description: string };
const commonColumns: GuideColumn[] = [
  { name: "course code", required: true, description: "The institution's course code, up to 40 characters. Codes are converted to uppercase. Reuse the same code for the same course." },
  { name: "course title", required: true, description: "The full course title, up to 300 characters. For an existing course, copy its title exactly, including spelling and capitalisation." },
  { name: "credit units", required: true, description: "A whole number from 0 to 30. Zero is valid; a blank field is not. Existing courses must use their saved credit units." },
  { name: "owning department", required: false, description: "An existing department CODE from the institution's reference list. Leave blank when the course has no owning department." },
];
export const courseTypeGuidance = [
  { value: "COMPULSORY", description: "A course required by the curriculum." },
  { value: "ELECTIVE", description: "A course selected from the programme's approved choices." },
  { value: "OPTIONAL", description: "An additional, non-required course." },
];
const guides = {
  courses: {
    title: "Course Management template guide",
    filename: "AkadVerse_Course_Import_Guide.txt",
    purpose: "Add courses to the institution catalogue. Programme, level and semester allocations are added separately in Curriculum Management.",
    columns: [...commonColumns,
      { name: "owning programme", required: false, description: "An existing programme CODE, not its full name. If an owning department is also entered, the programme must belong to that department. Leave both ownership fields blank for a shared course." },
      { name: "description", required: false, description: "A short description, up to 5,000 characters. Leave blank to keep an existing course's description unchanged." },
    ] satisfies GuideColumn[],
    rules: [
      "Use one row per course code. Repeating a code within the same catalogue file is not allowed.",
      "Matching existing courses are kept without creating duplicates. Imports do not overwrite their titles, units, ownership or descriptions; edit those courses in Course Management first.",
      "An archived course must be restored before it can be imported.",
      "Department and programme ownership are optional. A programme may be entered without a department; leaving both blank creates a shared course.",
    ],
  },
  curriculum: {
    title: "Curriculum allocation template guide",
    filename: "AkadVerse_Curriculum_Allocation_Import_Guide.txt",
    purpose: "Allocate courses to a draft curriculum by programme, academic level and semester. Missing courses are also added to the institution catalogue after confirmation.",
    columns: [...commonColumns,
      { name: "programme name", required: true, description: "The FULL programme name as saved by your institution, for example Electrical and Electronics Engineering. Matching ignores capitalisation and extra spaces. Each name must identify one programme." },
      { name: "level", required: true, description: "A valid academic level for that programme, such as 100, 200 or 500. Use numbers only. A five-year programme supports levels 100 through 500." },
      { name: "semester", required: true, description: "The exact configured semester name from your institution's reference list, including capitalisation." },
      { name: "course type", required: true, description: "Write COMPULSORY, ELECTIVE or OPTIONAL. Compulsory means required by the curriculum; do not mark every course compulsory unless that is its actual classification." },
    ] satisfies GuideColumn[],
    rules: [
      "The same course can appear for different programmes, levels or semesters. Its code, title, units and owning department must remain consistent in every row and match Course Management when it already exists.",
      "Do not repeat the same course, programme, level and semester combination, either within the file or in the destination curriculum.",
      "You can add more allocations later using another file. Include only allocations that are not already in that curriculum version.",
      "Every allocation needs a programme name, including allocations of shared courses. The allocated programme is separate from the course's optional owning programme.",
      "Import into an active draft. Create a new version before changing the academic requirements of a published curriculum.",
      "Older files using the programme header, programme codes or CORE remain compatible. Use programme name and COMPULSORY in new files.",
    ],
  },
};
export const importGuide = (kind: ImportGuideKind) => guides[kind];
const csvCell = (value: string) => /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
export function importGuideExample(kind: ImportGuideKind, references?: ImportReferences) {
  const values = kind === "courses"
    ? ["EXAMPLE101", "Example course", "0", "", "", ""]
    : ["EXAMPLE101", "Example course", "0", "", references?.programmes[0]?.name ?? "Electrical and Electronics Engineering", "100", references?.semesters?.[0] ?? "Configured semester name", "COMPULSORY"];
  const headers = kind === "courses" ? COURSE_IMPORT_HEADERS : IMPORT_HEADERS;
  return [headers.join(","), values.map(csvCell).join(",")].join("\n");
}
export function importGuideText(kind: ImportGuideKind, references?: ImportReferences) {
  const guide = importGuide(kind);
  const lines = [guide.title, "=".repeat(guide.title.length), "", guide.purpose, "", "FILE FORMAT", "- Use the downloaded template and keep its columns in the same order.", "- Accepts Excel (.xlsx) or CSV UTF-8. Save legacy .xls files as .xlsx first.", "- Maximum file size: 512 KB. Maximum data rows: 2,000, excluding the header.", "- Use one populated worksheet. Do not put instruction rows above or below the data.", "- Enter plain text and numbers, without formulas, dates or hyperlinks.", "- In CSV, quote a value that contains a comma, quote or line break. Spreadsheet applications normally do this when saving CSV.", "", "COLUMNS (IN ORDER)"];
  for (const [index, column] of guide.columns.entries()) lines.push(`${index + 1}. ${column.name} — ${column.required ? "Required" : "Optional"}`, `   ${column.description}`);
  if (kind === "curriculum") lines.push("", "COURSE TYPE CHOICES", ...courseTypeGuidance.map(type => `- ${type.value}: ${type.description}`));
  lines.push("", "IMPORTANT RULES", ...guide.rules.map(rule => `- ${rule}`), "", "HOW TO UPLOAD", "1. Download the correct template for this page.", "2. Fill the rows using the rules and institution reference values below.", "3. Select the file and click Preview import. Preview does not save anything.", "4. Correct every reported row error, reselect the corrected file and preview again.", "5. Check the preview, then click Confirm import. The import saves all rows together or rolls the entire attempt back if it fails.", "", "EXAMPLE ONLY", "Replace the example course with your actual course details; do not upload this example unchanged.", importGuideExample(kind, references));
  if (references) {
    lines.push("", "INSTITUTION REFERENCE VALUES", "Owning department codes:", ...references.departments.map(d => `- ${d.code}: ${d.name}`), kind === "courses" ? "Owning programme codes:" : "Full programme names:", ...references.programmes.map(p => kind === "courses" ? `- ${p.code}: ${p.name}${p.departmentCode ? ` [department: ${p.departmentCode}]` : ""}` : `- ${p.name}`));
    if (kind === "curriculum") lines.push("Configured semester names:", ...(references.semesters?.length ? references.semesters.map(name => `- ${name}`) : ["- Ask your institution to configure semester names before importing allocations."]));
  }
  return lines.join("\n") + "\n";
}
