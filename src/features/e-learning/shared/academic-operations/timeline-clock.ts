export function timelineClock(row: { start: string; end: string; state: string }, now: number) {
  const start = Date.parse(row.start), end = Date.parse(row.end);
  const blocked = ["CANCELLED", "CLOSED", "SUSPENDED", "DRAFT"].includes(row.state);
  const upcoming = now < start;
  const status = blocked ? row.state : now >= end ? "CLOSED" : upcoming ? "UPCOMING" : "ACTIVE";
  const remaining = blocked || now >= end ? 0 : Math.max(0, (upcoming ? start : end) - now);
  const seconds = Math.floor(remaining / 1000);
  return { status, remaining, days: Math.floor(seconds / 86400), hours: Math.floor(seconds / 3600) % 24, minutes: Math.floor(seconds / 60) % 60, seconds: seconds % 60, progress: Math.max(0, Math.min(100, end > start ? (now - start) / (end - start) * 100 : 100)), actionable: status === "ACTIVE" };
}
