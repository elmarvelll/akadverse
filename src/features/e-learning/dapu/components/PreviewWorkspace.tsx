"use client";

import { useState } from "react";
import { Dropdown } from "@/components/dropdown";
import { EmptyState, PreviewNotice, field, panel, primary } from "./PageParts";

export type PreviewField = { label: string; type?: "text" | "textarea" | "date" | "number" | "file"; options?: string[]; required?: boolean };
export type PreviewSection = { title: string; description: string; fields: PreviewField[] };

export default function PreviewWorkspace({ sections }: { sections: PreviewSection[] }) {
  const [selected, setSelected] = useState(0);
  const [draft, setDraft] = useState<{ section: string; values: [string, string][] } | null>(null);
  const section = sections[selected];
  return <section className="space-y-4">
    <PreviewNotice />
    <nav aria-label="Preview sections" className="flex flex-wrap gap-2">{sections.map((item, index) => <button key={item.title} type="button" aria-pressed={index === selected} onClick={() => { setSelected(index); setDraft(null); }} className={`rounded-lg border px-3 py-2 text-xs font-medium ${index === selected ? "border-blue-600 bg-blue-50 text-blue-700" : "border-gray-200 text-gray-600 hover:bg-gray-50"}`}>{item.title}</button>)}</nav>
    <div className={panel}><h2 className="font-semibold text-gray-900">{section.title}</h2><p className="mt-2 text-sm leading-6 text-gray-500">{section.description}</p>
      <form key={section.title} className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={event => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setDraft({ section: section.title, values: [...data].map(([key, value]) => [key, typeof value === "string" ? value : value.name || "No file selected"]) });
      }}>
        {section.fields.map(item => <label key={item.label} className={`text-xs font-semibold text-gray-700 ${item.type === "textarea" ? "sm:col-span-2" : ""}`}>{item.label}
          {item.options ? <Dropdown name={item.label} aria-label={item.label} required={item.required} placeholder="Select an option" options={[...new Set(item.options)].map(option => ({ value: option, label: option }))} className="mt-1" /> : item.type === "textarea" ? <textarea name={item.label} aria-label={item.label} required={item.required} rows={3} className={field} /> : <input name={item.label} aria-label={item.label} required={item.required} type={item.type ?? "text"} min={item.type === "number" ? 0 : undefined} className={field} />}
          {item.type === "file" && <span className="mt-1 block font-normal text-gray-500">File selection preview only; nothing is uploaded or imported.</span>}
        </label>)}
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2"><button className={primary}>Review preview</button><span className="text-xs text-gray-500">This draft exists only on this page.</span></div>
      </form>
    </div>
    {draft ? <div className={panel} role="status"><h3 className="font-semibold text-gray-900">{draft.section} — unsaved preview</h3><p className="mt-1 text-xs text-gray-500">No records were created or changed.</p><dl className="mt-4 grid gap-3 sm:grid-cols-2">{draft.values.map(([key, value]) => <div key={key}><dt className="text-xs text-gray-500">{key}</dt><dd className="mt-1 break-words whitespace-pre-wrap text-sm text-gray-800">{value || "Not specified"}</dd></div>)}</dl></div> : <EmptyState title="No preview prepared" description="Fill in the proposed fields and choose Review preview to inspect the draft without saving it." />}
  </section>;
}
