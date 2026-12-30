import { randomUUID } from "node:crypto";
import { calendarDate } from "../../academic-administration/rules";
import { cellText, cellValue, issue, type ImportIssue, type readAcademicWorkbook } from "./workbook";
import { badRequest } from "@/lib/service-error";

import { CALENDAR_HEADERS } from "./columns";
export { CALENDAR_HEADERS } from "./columns";
export const CALENDAR_TYPES = ["SEMESTER_BOUNDARY", "RESUMPTION", "ORIENTATION", "LECTURE", "REGISTRATION", "APPLICATION", "ASSESSMENT", "BREAK", "CEREMONY", "REVISION", "EXAMINATION", "RESULT_PROCESSING", "GENERAL"];
export type CalendarProposalEvent = { id: string; title: string; startDate: string; endDate: string; week: string; audience: string; category: string; operationKey: string; dateStatus: string; source: string };

export function excelDate(value: string | number | Date, date1904 = false): string {
  if (value instanceof Date) { if (!Number.isFinite(value.getTime())) throw badRequest("Invalid Excel date."); return calendarDate(value.toISOString().slice(0, 10)).toISOString().slice(0, 10); }
  if (typeof value === "number") {
    if (!Number.isInteger(value) || value < (date1904 ? 0 : 1) || !date1904 && value === 60 || value > 2958465) throw badRequest("Use a valid date-only Excel serial.");
    const origin = date1904 ? Date.UTC(1904, 0, 1) : value < 60 ? Date.UTC(1899, 11, 31) : Date.UTC(1899, 11, 30);
    return calendarDate(new Date(origin + value * 86400000).toISOString().slice(0, 10)).toISOString().slice(0, 10);
  }
  return calendarDate(value.trim()).toISOString().slice(0, 10);
}

export function traditionalDateRange(raw: string): [string, string] {
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw.trim())) { const day = excelDate(raw); return [day, day]; }
  const months = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
  const text = raw.trim().toLowerCase().replace(/[–—]/g, "-").replace(/(\d)(st|nd|rd|th)\b/g, "$1");
  const match = text.match(/^(\d{1,2})(?:\s*-\s*(\d{1,2}))?\s+([a-z]+),?\s+(\d{4})$/) ?? text.match(/^([a-z]+)\s+(\d{1,2})(?:\s*-\s*(\d{1,2}))?,?\s+(\d{4})$/)?.map((value, index, values) => index === 1 ? values[2] : index === 2 ? values[3] : index === 3 ? values[1] : value);
  if (!match) throw badRequest("Use ISO dates or an unambiguous same-month range with an explicit year, such as 4–8 October 2026. Resolve cross-month/year ranges into Start Date and End Date.");
  const month = months.findIndex(name => name === match[3] || name.slice(0, 3) === match[3]);
  if (month < 0) throw badRequest("Unknown month name.");
  const day = (number: string) => excelDate(`${match[4]}-${String(month + 1).padStart(2, "0")}-${number.padStart(2, "0")}`);
  return [day(match[1]), day(match[2] || match[1])];
}

export function parseCalendar(workbook: Awaited<ReturnType<typeof readAcademicWorkbook>>) {
  const events: CalendarProposalEvent[] = [], issues: ImportIssue[] = [];
  const sheets = workbook.book.worksheets.filter(sheet => sheet.name.trim().toLowerCase() !== "metadata");
  if (sheets.length !== 1 || sheets[0].name.trim().toLowerCase() !== "calendar") throw badRequest("Use one Calendar worksheet and an optional Metadata worksheet.");
  const sheet = sheets[0];
  const headers = Array.from({ length: sheet.columnCount }, (_, i) => cellText(sheet.getRow(1).getCell(i + 1)).toLowerCase());
  const traditional = JSON.stringify(headers) === JSON.stringify(["s/n", "activity", "date", "week"]);
  if (!traditional && JSON.stringify(headers) !== JSON.stringify(CALENDAR_HEADERS.map(v => v.toLowerCase()))) throw badRequest(`Calendar!1: use ${CALENDAR_HEADERS.join(" | ")}, or S/N | Activity | Date | Week.`);
  const keys = new Set<string>();
  sheet.eachRow((row, line) => {
    if (line === 1 || !row.hasValues) return;
    try {
      const title = cellText(row.getCell(2));
      if (!title || title.length > 200) throw badRequest("Activity is required, up to 200 characters.");
      const rawDate = cellValue(row.getCell(3));
      const [startDate, endDate] = traditional
        ? typeof rawDate === "string" ? traditionalDateRange(rawDate) : [excelDate(rawDate, workbook.book.properties.date1904), excelDate(rawDate, workbook.book.properties.date1904)]
        : [excelDate(rawDate, workbook.book.properties.date1904), excelDate(cellValue(row.getCell(4)), workbook.book.properties.date1904)];
      if (endDate < startDate) throw badRequest("End Date must not precede Start Date.");
      const audience = traditional ? "ALL" : cellText(row.getCell(6)).toUpperCase();
      if (!audience) throw badRequest("Audience is required. Choose ALL explicitly for school-wide events.");
      const rawCategory = traditional ? "GENERAL" : cellText(row.getCell(7)).toUpperCase();
      const category = ({ LECTURES: "LECTURE", LECTURE_COMMENCEMENT: "LECTURE", EXAMINATIONS: "EXAMINATION", ACADEMIC_BREAK: "BREAK" } as Record<string, string>)[rawCategory] ?? rawCategory;
      if (!CALENDAR_TYPES.includes(category)) throw badRequest(`Unknown Event Type ${category}. Use the template's controlled categories.`);
      const operationKey = traditional ? "" : cellText(row.getCell(8)).toUpperCase();
      const dateStatus = traditional ? "UNVERIFIED" : cellText(row.getCell(9)).toUpperCase();
      if (dateStatus && !["TEST", "PUBLISHED", "VERIFIED", "PROPOSED", "UNVERIFIED"].includes(dateStatus)) throw badRequest("Date Status must be TEST, PUBLISHED, VERIFIED, PROPOSED or UNVERIFIED; it never publishes an event.");
      const key = JSON.stringify([title.toLowerCase(), startDate, endDate, audience]);
      if (keys.has(key)) throw badRequest("Duplicate activity, dates and audience.");
      keys.add(key);
      events.push({ id: randomUUID(), title, startDate, endDate, audience, category, operationKey, dateStatus, week: cellText(row.getCell(traditional ? 4 : 5)), source: `Calendar!B${line}:I${line}` });
    } catch (error) { issue(issues, `Calendar!${line}`, row.values?.toString() ?? "", error instanceof Error ? error.message : "Invalid calendar row."); }
  });
  if (!events.length) issue(issues, "Calendar", "", "No valid calendar activities were found.");
  if (events.length > 1000) throw badRequest("A calendar supports at most 1,000 activities.");
  return { events, issues, traditional, metadata: workbook.metadata, fileHash: workbook.fileHash };
}

/** A date-only deadline closes at the following local midnight, end-exclusive. */
export function localMidnight(date: string, timeZone: string): Date {
  const target = calendarDate(date).getTime();
  const format = new Intl.DateTimeFormat("en-GB", { timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
  let guess = target;
  for (let i = 0; i < 5; i++) {
    const parts = Object.fromEntries(format.formatToParts(new Date(guess)).filter(p => p.type !== "literal").map(p => [p.type, Number(p.value)]));
    const displayed = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
    if (displayed === target) return new Date(guess);
    guess += target - displayed;
  }
  throw badRequest("This local midnight is ambiguous or unavailable. Configure an explicit operation-window time.");
}
export const nextDate = (value: string) => new Date(calendarDate(value).getTime() + 86400000).toISOString().slice(0, 10);
