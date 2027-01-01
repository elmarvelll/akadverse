"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { timelineClock } from "./timeline-clock";
import type { viewerTimelines } from "@/services/e-learning/academic-operations/viewer-timelines";
import RefreshAcademicData from "./RefreshAcademicData";
export default function TimelineCards({ rows, serverNow, timeZone }: Awaited<ReturnType<typeof viewerTimelines>>) {
  const [now, setNow] = useState(serverNow);
  useEffect(() => {
    const start = performance.now();
    const tick = () => setNow(serverNow + performance.now() - start);
    const id = window.setInterval(tick, 1000);
    window.addEventListener("focus", tick);
    document.addEventListener("visibilitychange", tick);
    return () => { window.clearInterval(id); window.removeEventListener("focus", tick); document.removeEventListener("visibilitychange", tick); };
  }, [serverNow]);
  const date = (value: string) => new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short", timeZone }).format(new Date(value));
  return <section className="space-y-3"><RefreshAcademicData/><h2 className="text-lg font-semibold text-gray-900">Academic Timelines</h2><p className="text-xs text-gray-500">Times shown in {timeZone}. Learning access continues independently of application deadlines.</p>{!rows.length && <p className="text-sm text-gray-500">No applicable timelines for the active semester.</p>}<div className="grid gap-4 md:grid-cols-2">{rows.map(row => { const clock = timelineClock(row, now); return <article key={row.id} className="rounded-xl border border-gray-200 bg-white p-5"><h3 className="font-semibold text-gray-900">{row.title}</h3>{row.name && <p className="text-sm text-gray-600">{row.name}</p>}<p className="mt-2 text-sm text-gray-700">{row.description}</p><p className="mt-2 text-xs text-gray-500">{date(row.start)} → {date(row.end)}</p><p className="mt-3 text-sm font-semibold">{clock.status}</p><p className="font-mono text-lg tabular-nums" aria-label={clock.status === "UPCOMING" ? "Time until opening" : "Time until closing"}>{clock.days}d {clock.hours}h {clock.minutes}m {clock.seconds}s</p>{clock.status === "ACTIVE" && <progress className="my-2 w-full" max={100} value={clock.progress} aria-label="Timeline progress"/>}{row.href && (clock.actionable ? <Link href={row.href} className="mt-3 inline-block text-sm font-semibold text-blue-700 underline">Open {row.title.toLowerCase()}</Link> : <span className="mt-3 block text-xs text-gray-500">{clock.status === "UPCOMING" ? "Available when this window opens" : "Submissions unavailable"}</span>)}</article>; })}</div></section>;
}
