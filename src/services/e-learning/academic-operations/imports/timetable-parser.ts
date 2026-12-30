import type ExcelJS from "exceljs";
import { cellText, issue, type ImportIssue, type readAcademicWorkbook } from "./workbook";
import { badRequest } from "@/lib/service-error";

export const WEEKDAYS = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"] as const;
export type Meeting = { day: string; building: string; venue: string; code: string; qualifiers: { programme: string; level: number }[]; startMinutes: number; endMinutes: number; source: string; raw: string; merged?: boolean; boundaries?: number[] };
export function timeMinutes(value: string): number {
  const text = value.trim().toLowerCase().replace(/\s+/g, "").replace(/noon/g, "pm").replace(/midnight/g, "am");
  const match = text.match(/^(\d{1,2})(?::(\d{2}))?(am|pm)?$/);
  if (!match) throw badRequest(`Invalid time: ${value}. Use HH:MM or an explicit AM/PM time.`);
  let hour = Number(match[1]); const minute = Number(match[2] ?? 0);
  if (minute > 59 || (match[3] ? hour < 1 || hour > 12 : hour > 24 || hour === 24 && minute !== 0)) throw badRequest(`Invalid time: ${value}.`);
  if (match[3]) hour = hour % 12 + (match[3] === "pm" ? 12 : 0);
  return hour * 60 + minute;
}
export function timeInterval(value: string) {
  const parts = value.replace(/[–—−_]/g, "-").split("-");
  if (parts.length !== 2) throw badRequest(`Invalid interval ${value}. Use a start and end time.`);
  if (/am|pm/i.test(parts[0]) !== /am|pm/i.test(parts[1])) throw badRequest("Write AM/PM on both ends of the interval, or use explicit 24-hour times.");
  const start = timeMinutes(parts[0]), end = timeMinutes(parts[1]);
  if (end <= start) throw badRequest(`Interval ${value} must end after it starts.`);
  return { start, end };
}
const normalizedCode = (value: string) => value.replace(/\s+/g, "").toUpperCase();
export function parseTimetable(workbook: Awaited<ReturnType<typeof readAcademicWorkbook>>, legacy = false) {
  const meetings: Meeting[] = [], issues: ImportIssue[] = [];
  const daySheets = new Set<string>();
  const parseGrid = (sheet: ExcelJS.Worksheet, day: string, headerRow: number, first: number, last: number) => {
    const header = sheet.getRow(headerRow);
    const columns = Array.from({ length: sheet.columnCount }, (_, i) => ({ index: i + 1, text: cellText(header.getCell(i + 1)) }));
    const building = columns.filter(c => c.text.toLowerCase() === "building"), venue = columns.filter(c => ["venue", "room/hall/lab", "room"].includes(c.text.toLowerCase().replace(/\s/g, "")));
    if (building.length !== 1 || venue.length !== 1 || (!legacy && (building[0].index !== 1 || venue[0].index !== 2))) { issue(issues, `${sheet.name}!${headerRow}`, "", "Use Building and Venue followed by nonoverlapping time intervals."); return; }
    const slots: { column: number; start: number; end: number }[] = [];
    for (const column of columns.filter(c => c.index !== building[0].index && c.index !== venue[0].index && c.text)) {
      try { const interval = timeInterval(column.text); if (slots.some(s => s.start < interval.end && interval.start < s.end)) throw badRequest("Duplicate or overlapping time intervals."); slots.push({ column: column.index, ...interval }); }
      catch (error) { issue(issues, `${sheet.name}!${header.getCell(column.index).address}`, column.text, error instanceof Error ? error.message : "Invalid time header."); }
    }
    for (const column of columns.filter(c=>c.index!==building[0].index&&c.index!==venue[0].index&&!c.text)) {
      for(let line=first;line<=last;line++)if(cellText(sheet.getRow(line).getCell(column.index))){issue(issues,`${sheet.name}!${header.getCell(column.index).address}`,"","A populated timetable column needs an explicit time-interval header.");break;}
    }
    if (!slots.length) { issue(issues, `${sheet.name}!${headerRow}`, "", "Provide at least one time interval."); return; }
    slots.sort((a, b) => a.start - b.start);
    for (let rowIndex = first; rowIndex <= last; rowIndex++) {
      const row = sheet.getRow(rowIndex), buildingName = cellText(row.getCell(building[0].index)), venueName = cellText(row.getCell(venue[0].index));
      const hasClass = slots.some(slot => { const value = cellText(row.getCell(slot.column)); return value && !/^break\s*time$/i.test(value); });
      if (!hasClass) continue;
      if (!buildingName || !venueName || row.getCell(venue[0].index).isMerged && row.getCell(venue[0].index).master.fullAddress.row !== rowIndex) { issue(issues, `${sheet.name}!${rowIndex}`, `${buildingName} / ${venueName}`, "Every occupied row needs its own venue and an explicit or merged building label."); continue; }
      let previous: Meeting | undefined;
      for (const slot of slots) {
        const cell = row.getCell(slot.column), raw = cellText(cell);
        if (!raw || /^break\s*time$/i.test(raw)) { previous = undefined; continue; }
        if (cell.isMerged) {
          if (cell.master.fullAddress.row !== rowIndex) { issue(issues, `${sheet.name}!${cell.address}`, raw, "Class merges cannot cross venue rows."); previous = undefined; continue; }
          if (!slots.some(s => s.column === cell.master.fullAddress.col)) { issue(issues, `${sheet.name}!${cell.address}`, raw, "Class merge must start within time columns."); continue; }
        }
        const match = raw.match(/^([^\[\]]+?)(?:\s*\[([^\]]+)\])?$/);
        if (!match) { issue(issues, `${sheet.name}!${cell.address}`, raw, "Use CODE or CODE [PROGRAMME_CODE:LEVEL;OTHER_CODE:LEVEL]."); previous = undefined; continue; }
        const qualifiers: Meeting["qualifiers"] = [];
        if (match[2]) for (const value of match[2].split(";")) {
          const qualifier = value.trim().match(/^([^:;]+):(\d{3})$/);
          if (!qualifier || !/^[1-7]00$/.test(qualifier[2])) issue(issues, `${sheet.name}!${cell.address}`, raw, "Audience syntax is PROGRAMME_CODE:100, separated with semicolons.");
          else qualifiers.push({ programme: normalizedCode(qualifier[1]), level: Number(qualifier[2]) });
        }
        const code = normalizedCode(match[1]);
        if (cell.isMerged && previous && previous.endMinutes !== slot.start) issue(issues, `${sheet.name}!${cell.address}`, raw, "Merged class spans must cover contiguous time intervals.");
        if (previous && previous.code === code && JSON.stringify(previous.qualifiers) === JSON.stringify(qualifiers) && previous.endMinutes === slot.start) { previous.endMinutes = slot.end; previous.source = `${previous.source.split(":")[0]}:${cell.address}`; previous.merged ||= cell.isMerged; previous.boundaries!.push(slot.end); }
        else { previous = { day, building: buildingName, venue: venueName, code, qualifiers, startMinutes: slot.start, endMinutes: slot.end, source: `${sheet.name}!${cell.address}`, raw, merged: cell.isMerged, boundaries: [slot.end] }; meetings.push(previous); }
      }
    }
  };
  for (const sheet of workbook.book.worksheets) {
    const day = sheet.name.trim().toUpperCase();
    if (day === "METADATA") continue;
    if (WEEKDAYS.includes(day as typeof WEEKDAYS[number])) {
      if (daySheets.has(day)) { issue(issues, sheet.name, day, "Duplicate day worksheet."); continue; }
      daySheets.add(day); parseGrid(sheet, day, 1, 2, sheet.rowCount); continue;
    }
    if (!legacy) { issue(issues, sheet.name, "", "Unknown data worksheet. Use weekday sheet names or explicitly select legacy day-heading mapping."); continue; }
    const headings: { day: string; row: number }[] = [];
    let header = 0;
    sheet.eachRow((row, index) => {
      const texts = row.values as ExcelJS.CellValue[];
      const plain = texts.slice(1).map(v => typeof v === "string" ? v.trim() : "").filter(Boolean);
      const value = plain.join(" ").replace(/^day\s*:?\s*/i, "").toUpperCase();
      if (WEEKDAYS.includes(value as typeof WEEKDAYS[number])) headings.push({ day: value, row: index });
      if (plain.some(v => v.toLowerCase() === "building") && plain.some(v => ["venue", "room/hall/lab", "room"].includes(v.toLowerCase().replace(/\s/g, "")))) header = header || index;
    });
    if (!header || !headings.length) { issue(issues, sheet.name, "", "Legacy mapping needs explicit day headings and one unambiguous building, venue and time-header row. Use the canonical template to resolve it."); continue; }
    headings.forEach((heading, index) => { daySheets.add(heading.day); parseGrid(sheet, heading.day, header, Math.max(header, heading.row) + 1, (headings[index + 1]?.row ?? sheet.rowCount + 1) - 1); });
  }
  if (!legacy) for (const day of WEEKDAYS.slice(0, 5)) if (!daySheets.has(day)) issue(issues, "Workbook", day, `Missing ${day} worksheet.`);
  if (!meetings.length) issue(issues, "Workbook", "", "No class meetings were found.");
  if (meetings.length > 2000) throw badRequest("Import at most 2,000 meetings per version.");
  return { meetings, issues, metadata: workbook.metadata, fileHash: workbook.fileHash };
}
