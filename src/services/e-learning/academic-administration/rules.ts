import { badRequest } from "@/lib/service-error";

export function sessionInput(input: { startYear: unknown; endYear: unknown; name?: unknown }) {
  const startYear = Number(input.startYear), endYear = Number(input.endYear);
  if (!Number.isInteger(startYear) || !Number.isInteger(endYear) || startYear < 1900 || endYear > 9999 || endYear <= startYear) throw badRequest("Enter valid start and end years; the end year must be later.");
  const custom = typeof input.name === "string" ? input.name.trim() : "";
  if (custom.length > 200) throw badRequest("Session names must be at most 200 characters.");
  return { startYear, endYear, name: custom || `${startYear}/${endYear} Session` };
}
export function calendarDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw badRequest("Choose valid calendar dates.");
  const date = new Date(`${value}T00:00:00.000Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) throw badRequest("Choose valid calendar dates.");
  return date;
}
export function validRange(start: Date | null, end: Date | null) { return !!start && !!end && Number.isFinite(start.getTime()) && Number.isFinite(end.getTime()) && end > start; }
export function assertDateRange(start: Date | null, end: Date | null) { if (!validRange(start, end)) throw badRequest("Configure both semester dates; the end must be after the start."); }

export function semesterDatesWithinSession(start: Date | null, end: Date | null, session: { startYear: number | null; endYear: number | null }) {
  return validRange(start, end) && session.startYear !== null && session.endYear !== null
    && start!.getUTCFullYear() >= session.startYear && end!.getUTCFullYear() <= session.endYear;
}
