import { readImportTable, type ImportFile } from "./tabular-import-file";
import { IMPORT_HEADERS, IMPORT_HEADER_ALIASES } from "./curriculum-import-template";
import { courseTypeInput } from "./curriculum-course-types";
export { IMPORT_HEADERS, IMPORT_TEMPLATE } from "./curriculum-import-template";
export { IMPORT_MAX_BYTES, IMPORT_MAX_ROWS } from "./tabular-import-file";

export type ImportRow = { line: number; code: string; title: string; creditUnits: number; department: string; programme: string; level: number; semester: string; courseType: string };

export async function readCurriculumImport(file: ImportFile): Promise<ImportRow[]> {
  const rows = await readImportTable(file, IMPORT_HEADERS, { recordName: "allocation", headerAliases: IMPORT_HEADER_ALIASES });
  return rows.map(({ cells, line }) => {
    const [code, title, units, department, programme, level, semester, courseType] = cells;
    return { line, code: code.toUpperCase(), title, creditUnits: Number(units || NaN), department: department.toUpperCase(), programme, level: Number(level), semester, courseType: courseTypeInput(courseType) };
  });
}
