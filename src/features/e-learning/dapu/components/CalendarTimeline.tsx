"use client";

import { Dropdown } from "@/components/dropdown";
import { useState } from "react";
import { EmptyState, panel } from "./PageParts";
export type AcademicEvent = { id: string; title: string; start: string; end: string; description?: string; category?: string; historical?: boolean; allDay?: boolean; cancelled?: boolean; audience?: string; week?: string };
export default function CalendarTimeline({ events, initialMonth, asOf }: { events: AcademicEvent[]; initialMonth: string; asOf: string }) {
  const [category,setCategory]=useState(''),[audience,setAudience]=useState(''),[filterMonth,setFilterMonth]=useState('');
  const orderedEvents = events.filter(e=>(!category||e.category===category)&&(!audience||(e.audience??'ALL')===audience)&&(!filterMonth||e.start.slice(0,7)<=filterMonth&&e.end.slice(0,7)>=filterMonth)).sort((a,b)=>a.start.localeCompare(b.start)||a.title.localeCompare(b.title));
  const status = (event:AcademicEvent) => event.cancelled ? "Cancelled" : event.historical ? "Historical" : (event.allDay ? event.start.slice(0,10) > asOf.slice(0,10) : event.start > asOf) ? "Upcoming" : (event.allDay ? event.end.slice(0,10) < asOf.slice(0,10) : event.end < asOf) ? "Completed" : "Ongoing";
  const colors:Record<string,string>={Upcoming:"bg-blue-50 text-blue-800",Ongoing:"bg-emerald-50 text-emerald-800",Completed:"bg-slate-100 text-slate-600",Historical:"bg-slate-100 text-slate-600",Cancelled:"bg-rose-50 text-rose-800"};
  const timing = (event:AcademicEvent) => event.allDay ? "All day" : `${new Intl.DateTimeFormat("en-GB",{dateStyle:"medium",timeStyle:"short",timeZone:"UTC"}).format(new Date(event.start))} – ${new Intl.DateTimeFormat("en-GB",{dateStyle:"medium",timeStyle:"short",timeZone:"UTC"}).format(new Date(event.end))} UTC`;
  const [view, setView] = useState<"calendar" | "timeline">("timeline");
  const [month, setMonth] = useState(`${initialMonth}-01T00:00:00Z`);
  const date = new Date(month);
  const move = (step: number) => setMonth(new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + step, 1)).toISOString());
  const days = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
  const cells = Array.from({ length: Math.ceil((date.getUTCDay() + days) / 7) * 7 }, (_, i) => i - date.getUTCDay() + 1);
  const dateLabel = (text: string) => new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(text));
  return <section className={`${panel} space-y-5`}><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-semibold text-gray-900">Academic calendar</h2><div className="flex gap-2">{(["timeline", "calendar"] as const).map(mode => <button type="button" key={mode} onClick={() => setView(mode)} aria-pressed={view === mode} className={`rounded-lg border px-3 py-2 text-xs capitalize ${view === mode ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 text-gray-600"}`}>{mode}</button>)}</div></div>
    <div className="grid grid-cols-1 items-end gap-3 text-sm sm:grid-cols-3" data-calendar-filters>
      <label className="flex min-w-0 flex-col gap-1">Month<input type="month" value={filterMonth} onChange={e=>setFilterMonth(e.target.value)} className="h-[38px] w-full min-w-0 rounded-lg border border-gray-300 px-3 py-2"/></label>
      <label className="flex min-w-0 flex-col gap-1">Type<Dropdown value={category} onChange={setCategory} options={[{value:"",label:"All types"},...[...new Set(events.map(e=>e.category).filter((c):c is string=>!!c))].map(c=>({value:c,label:c}))]}/></label>
      <label className="flex min-w-0 flex-col gap-1">Audience<Dropdown value={audience} onChange={setAudience} options={[{value:"",label:"All audiences"},...[...new Set(events.map(e=>e.audience??"ALL"))].map(a=>({value:a,label:a}))]}/></label>
    </div>
    {view === "timeline" ? orderedEvents.length ? <ul className="space-y-4 border-l-2 border-blue-100 pl-5">{orderedEvents.map(event => <li key={event.id} className="relative"><span className="absolute -left-[27px] top-1 size-2.5 rounded-full bg-blue-500" aria-hidden /><details><summary className="cursor-pointer text-sm font-semibold text-gray-800">{event.title}</summary><p className="mt-2 whitespace-pre-line text-sm">{event.description}</p><p className="mt-1 text-xs">{event.category} · {event.audience??"ALL"}{event.week?` · Week ${event.week}`:""} · {timing(event)}</p><span className={`mt-2 inline-block rounded-full px-2 py-1 text-xs ${colors[status(event)]}`}>{status(event)}</span></details><p className="mt-1 text-xs text-gray-500">{dateLabel(event.start)} – {dateLabel(event.end)}</p></li>)}</ul> : <EmptyState title="No calendar events" description="Structured events appear here after the calendar is saved." /> : <>
      <div className="flex items-center justify-between gap-3"><button type="button" onClick={() => move(-1)} className="rounded border px-3 py-1 text-sm" aria-label="Previous month">←</button><p className="text-sm font-semibold text-gray-800">{new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(date)}</p><button type="button" onClick={() => move(1)} className="rounded border px-3 py-1 text-sm" aria-label="Next month">→</button></div>
      <div className="overflow-x-auto"><table className="w-full min-w-[540px] table-fixed text-left text-xs"><caption className="sr-only">Academic periods for the selected month</caption><thead><tr>{["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => <th key={day} className="p-2 font-medium text-gray-500">{day}</th>)}</tr></thead><tbody>{Array.from({ length: cells.length / 7 }, (_, week) => <tr key={week}>{cells.slice(week * 7, week * 7 + 7).map((day, index) => {
        const iso = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), day)).toISOString().slice(0, 10);
        const inMonth = day > 0 && day <= days;
        const items = inMonth ? orderedEvents.filter(event => iso >= event.start.slice(0, 10) && iso <= event.end.slice(0, 10)) : [];
        return <td key={index} className={`h-24 border border-gray-100 p-2 align-top ${inMonth ? "text-gray-700" : "bg-gray-50 text-gray-300"}`}>{inMonth && day}{items.map(event => <details key={event.id} className={`mt-1 rounded p-1 text-[10px] ${colors[status(event)]}`}><summary className="cursor-pointer">{event.title}</summary><p>{event.description}</p><p>{status(event)} · {timing(event)}</p></details>)}</td>;
      })}</tr>)}</tbody></table></div>
    </>}
  </section>;
}
