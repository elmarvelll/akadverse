"use client";

import { useState } from "react";
import { Dropdown } from "@/components/dropdown";
import { daysBetween, validateSemesterDates } from "../academic-session";
import { field, primary } from "./PageParts";
import SubmitButton from "@/features/e-learning/shared/components/SubmitButton";

export default function SemesterDatesForm({ action, sessionId, semesterId, names, name, start = "", end = "", sessionStart, sessionEnd }: {
  action: (data: FormData) => Promise<void>; sessionId: string; semesterId?: string; names?: string[]; name?: string;
  start?: string; end?: string; sessionStart: string | null; sessionEnd: string | null;
}) {
  const [from, setFrom] = useState(start);
  const [to, setTo] = useState(end);
  const [error, setError] = useState<string | null>(null);
  const duration = daysBetween(from || null, to || null);
  return <form action={action} onSubmit={event => {
    const message = validateSemesterDates(from, to, sessionStart, sessionEnd);
    setError(message);
    if (message) event.preventDefault();
  }} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
    <input type="hidden" name="academicSessionId" value={sessionId} />
    {semesterId && <input type="hidden" name="semesterId" value={semesterId} />}
    {names ? <label className="text-xs font-semibold text-gray-700">Semester name<Dropdown name="name" required placeholder="Choose a configured semester" options={names.map(name => ({ value: name, label: name }))} className="mt-1" /></label> : <div className="self-center text-sm text-gray-600">{name} · {duration == null ? "Choose dates" : `${duration} days`}</div>}
    <label className="text-xs font-semibold text-gray-700">Start date<input type="date" name="startDate" required aria-label={`${name ?? "New semester"} start date`} value={from} min={sessionStart?.slice(0, 10)} max={sessionEnd?.slice(0, 10)} onChange={event => setFrom(event.target.value)} className={field} /></label>
    <label className="text-xs font-semibold text-gray-700">End date<input type="date" name="endDate" required aria-label={`${name ?? "New semester"} end date`} value={to} min={from || sessionStart?.slice(0, 10)} max={sessionEnd?.slice(0, 10)} onChange={event => setTo(event.target.value)} className={field} /></label>
    <div className="self-end"><SubmitButton className={primary} pendingLabel="Saving…">{semesterId ? "Save semester dates" : "Configure semester"}</SubmitButton>{names && <p className="mt-2 text-xs text-gray-500">Duration: {duration == null ? "Choose dates" : `${duration} days`}</p>}</div>
    {error && <p role="alert" className="text-sm text-red-700 sm:col-span-2 lg:col-span-4">{error}</p>}
  </form>;
}
