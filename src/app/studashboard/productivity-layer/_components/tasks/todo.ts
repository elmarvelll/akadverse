import { localNow } from "@/services/productivity-layer/shared/schedule/domain";
import { scheduledFor, type Habit } from "@/services/productivity-layer/shared/habits/domain";
import { isTaskListEligible, type Task } from "@/services/productivity-layer/shared/tasks/domain";
import { presetRange } from "@/services/productivity-layer/shared/analytics/periods";

// A display scope only: history, analytics and shared outcome operations must
// continue to read the full task dataset.
export function todoTasks(tasks: readonly Task[], habits: readonly Habit[], timezone: string, instant: Date): Task[] {
  const today = localNow(timezone, instant).date;
  const rules = new Map(habits.map(habit => [habit.id, habit]));
  const seen = new Set<string>();
  return tasks.filter(task => {
    if (task.source.kind !== "habit") return true;
    if (!isTaskListEligible(task, timezone, instant)) return false;
    const recorded = task.status !== "pending";
    const habit = rules.get(task.source.habitId);
    if (!recorded && (!habit || habit.ownerId !== task.ownerId || scheduledFor(habit, today)?.type !== "task")) return false;
    const key = JSON.stringify([task.ownerId, task.source.habitId, task.source.scheduledDate]);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
export type HabitHistoryPeriod = "all" | "today" | "week" | "month";
export function filterHabitHistory(tasks: readonly Task[], period: HabitHistoryPeriod, timezone: string, instant: Date) {
  const today = localNow(timezone, instant).date;
  const range = period === "week" || period === "month" ? presetRange(period, timezone, instant) : { start: today, end: today };
  return tasks.filter(task => task.source.kind !== "habit" || period === "all" || task.source.scheduledDate >= range.start && task.source.scheduledDate <= range.end);
}
