import { badRequest, forbidden } from "@/lib/service-error";
import { validDate, validSlot, type EventInput, type Slot, type SchedulingOptions } from "@/services/productivity-layer/shared/schedule/domain";
import { validateTaskInput, type TaskInput } from "@/services/productivity-layer/shared/tasks/domain";
import { validateHabit, type HabitInput } from "@/services/productivity-layer/shared/habits/domain";
import type { ProductivityCommand } from "@/services/productivity-layer/types";

export function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw badRequest("The submitted record must be a JSON object. Reload the form or select a valid standalone export.");
  return value as Record<string, unknown>;
}
export function text(value: unknown, max = 200, field = "Record identifier"): string {
  if (typeof value !== "string" || !value.trim() || value.length > max) throw badRequest(`${field} must contain between 1 and ${max} characters.`);
  return value;
}
export const optionalId = (value: unknown) => value === undefined || value === null ? undefined : text(value);
export function boolean(value: unknown) { if (typeof value !== "boolean") throw badRequest("Expected a boolean."); return value; }
export function date(value: unknown) { if (typeof value !== "string" || !validDate(value)) throw badRequest("Choose a valid date."); return value; }
export function timezone(value: unknown) {
  const zone = text(value, 100, "Timezone");
  try { new Intl.DateTimeFormat("en", { timeZone: zone }).format(); } catch { throw badRequest("Timezone is not recognized. Enter an IANA timezone such as Africa/Lagos or Europe/London."); }
  return zone;
}
export function taskInput(value: unknown): TaskInput {
  const o = object(value);
  const input = { title: o.title, description: o.description, priority: o.priority, dueDate: o.dueDate, dueTime: o.dueTime, scheduledSlot: o.scheduledSlot === undefined ? undefined : slot(o.scheduledSlot) } as TaskInput;
  validateTaskInput(input); return input;
}
export function habitInput(value: unknown, zone: string): HabitInput {
  const o = object(value);
  const input = { name: o.name, description: o.description, type: o.type, frequency: o.frequency, weekdays: o.weekdays,
    priority: o.priority, time: o.time, end: o.end, startDate: o.startDate, endDate: o.endDate } as HabitInput;
  validateHabit(input, zone); return input;
}
export function slot(value: unknown): Slot {
  const o = object(value), result = { date: o.date, start: o.start, end: o.end, timezone: o.timezone } as Slot;
  if (!validSlot(result)) throw badRequest("Choose a valid event date and times."); return result;
}
export function eventInput(value: unknown): EventInput {
  const o = object(value);
  if (typeof o.description !== "string" || o.description.length > 10000) throw badRequest("Description must be at most 10,000 characters.");
  return { title: text(o.title, 100, "Event title"), description: o.description, priority: o.priority as EventInput["priority"], mustComplete: boolean(o.mustComplete),
    subScheduleId: optionalId(o.subScheduleId), slot: slot(o.slot), backup: o.backup ? slot(o.backup) : undefined };
}
export function scheduling(value: unknown): SchedulingOptions {
  if (value === undefined || value === null) return { mode: "manual" };
  const o = object(value);
  if (o.mode === "manual") return { mode: "manual", allowConflicts: o.allowConflicts === undefined ? false : boolean(o.allowConflicts) };
  if (o.mode !== "smart" || !Number.isInteger(o.durationMinutes) || Number(o.durationMinutes) < 1 || Number(o.durationMinutes) > 1439) throw badRequest("Choose manual or smart scheduling. Smart scheduling requires a whole-number duration between 1 and 1439 minutes.");
  return { mode: "smart", durationMinutes: Number(o.durationMinutes), earliest: text(o.earliest, 5, "Earliest start time"), latest: text(o.latest, 5, "Latest end time") };
}
export function command(value: unknown): ProductivityCommand {
  const o = object(value);
  if (!Array.isArray(o.args) || o.args.length > 5) throw badRequest("Invalid operation arguments.");
  return { operation: text(o.operation, 60), args: o.args, requestId: optionalId(o.requestId) };
}
export function checkOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) throw forbidden("Cross-origin productivity requests are not allowed.");
  if (!request.headers.get("content-type")?.startsWith("application/json")) throw badRequest("Send a JSON request.");
}
