import type { DayOfWeek } from "@/generated/prisma-elearning";
/** Calendar date and weekday in the institution's timezone, independent of the server/browser timezone. */
export function institutionDay(now: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const part = (type: string) => parts.find(item => item.type === type)!.value;
  return {
    isoDate: `${part("year")}-${part("month")}-${part("day")}`,
    weekday: new Intl.DateTimeFormat("en-US", { timeZone, weekday: "long" }).format(now).toUpperCase() as DayOfWeek,
    label: new Intl.DateTimeFormat("en-GB", { timeZone, dateStyle: "full" }).format(now),
  };
}
