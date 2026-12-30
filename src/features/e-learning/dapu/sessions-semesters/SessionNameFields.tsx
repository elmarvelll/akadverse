"use client";
import { useState } from "react";
import { field } from "../components/PageParts";
export default function SessionNameFields() {
  const [start, setStart] = useState(""), [end, setEnd] = useState(""), [name, setName] = useState("");
  return <><div className="grid gap-3 sm:grid-cols-3"><label className="text-sm">Start year<input name="startYear" type="number" min={1900} max={9998} required value={start} onChange={e => setStart(e.target.value)} className={field} /></label><label className="text-sm">End year<input name="endYear" type="number" min={1901} max={9999} required value={end} onChange={e => setEnd(e.target.value)} className={field} /></label><label className="text-sm">Custom session name (optional)<input name="name" maxLength={200} value={name} onChange={e => setName(e.target.value)} className={field} /></label></div><p aria-live="polite" className="text-sm text-blue-800">{name.trim() || (start && end ? `${start}/${end} Session` : "Enter years to preview the session name.")}</p></>;
}
