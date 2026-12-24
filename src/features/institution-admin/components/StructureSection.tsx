"use client";
import { useMemo, useState } from "react";
import api from "@/lib/http/axios";
import { Dropdown } from "@/components/dropdown";
import type { AdminOverview } from "@/services/institutions/school-admin/overview.service";
import CsvImport from "./CsvImport";
import { Field, Notice, Section, inputClass, messageOf, primaryButton, secondaryButton } from "./ui";

type Kind = "college" | "department" | "programme";
const examples: Record<Kind, { code: string; name: string }> = {
  college: { code: "CST", name: "College of Science and Technology" },
  department: { code: "CIS", name: "Computer and Information Sciences" },
  programme: { code: "CSC", name: "Computer Science" },
};

function AddForm({ kind, parents, onSaved }: { kind: Kind; parents: { value: string; label: string }[]; onSaved: () => Promise<void> }) {
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [parentId, setParentId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const parentLabel = kind === "department" ? "College" : "Department";

  async function add(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true); setError("");
    try {
      await api.post("/institution-admin/structure", { action: "create", kind, code, name, parentId: parentId || undefined });
      setCode(""); setName("");
      await onSaved();
    } catch (err) { setError(messageOf(err)); } finally { setBusy(false); }
  }

  return (
    <form onSubmit={add} className="space-y-3 rounded-xl bg-gray-50 p-4" noValidate>
      <p className="text-sm font-medium text-gray-800">Add a {kind}</p>
      <div className="grid gap-3 sm:grid-cols-[8rem_1fr]">
        <Field id={`${kind}-code`} label="Code" hint={`For example ${examples[kind].code}`}>
          <input id={`${kind}-code`} aria-describedby={`${kind}-code-hint`} className={inputClass} value={code} maxLength={20} autoCapitalize="characters" onChange={(event) => setCode(event.target.value)} />
        </Field>
        <Field id={`${kind}-name`} label="Name" hint={`For example ${examples[kind].name}`}>
          <input id={`${kind}-name`} aria-describedby={`${kind}-name-hint`} className={inputClass} value={name} maxLength={120} onChange={(event) => setName(event.target.value)} />
        </Field>
      </div>
      {kind !== "college" && (
        <div>
          <span id={`${kind}-parent-label`} className="block text-sm font-medium text-gray-800">{parentLabel}</span>
          <Dropdown id={`${kind}-parent`} labelId={`${kind}-parent-label`} className="mt-1" options={parents} value={parentId} onChange={setParentId}
            placeholder={parents.length ? `Choose the ${parentLabel.toLowerCase()}` : `Add a ${parentLabel.toLowerCase()} first`} disabled={!parents.length} />
        </div>
      )}
      <Notice kind="error">{error}</Notice>
      <button type="submit" className={primaryButton} disabled={busy || (kind !== "college" && !parents.length)}>{busy ? "Adding…" : `Add ${kind}`}</button>
    </form>
  );
}

function Row({ kind, item, detail, onSaved }: { kind: Kind; item: { id: string; code: string; name: string }; detail?: string; onSaved: () => Promise<void> }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(item.name);
  const [code, setCode] = useState(item.code);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true); setError("");
    try {
      await api.post("/institution-admin/structure", { action: "rename", kind, id: item.id, name, code });
      setEditing(false);
      await onSaved();
    } catch (err) { setError(messageOf(err)); } finally { setBusy(false); }
  }

  if (!editing) {
    return (
      <li className="flex flex-wrap items-center justify-between gap-2 py-2">
        <span><span className="mr-2 rounded bg-gray-100 px-1.5 py-0.5 font-mono text-xs text-gray-700">{item.code}</span><span className="text-sm text-gray-900">{item.name}</span>
          {detail && <span className="ml-2 text-xs text-gray-500">{detail}</span>}</span>
        <button type="button" className="text-sm text-blue-600 hover:text-blue-700" onClick={() => setEditing(true)}>Rename</button>
      </li>
    );
  }
  return (
    <li className="py-2">
      <form onSubmit={save} className="space-y-2" noValidate>
        <div className="grid gap-2 sm:grid-cols-[8rem_1fr]">
          <input aria-label={`${kind} code`} className={inputClass} value={code} maxLength={20} onChange={(event) => setCode(event.target.value)} />
          <input aria-label={`${kind} name`} className={inputClass} value={name} maxLength={120} onChange={(event) => setName(event.target.value)} />
        </div>
        <p className="text-xs text-gray-500">Renaming changes the name everywhere it appears.</p>
        <Notice kind="error">{error}</Notice>
        <div className="flex gap-2">
          <button type="submit" className={primaryButton} disabled={busy}>{busy ? "Saving…" : "Save"}</button>
          <button type="button" className={secondaryButton} onClick={() => { setEditing(false); setName(item.name); setCode(item.code); setError(""); }}>Cancel</button>
        </div>
      </form>
    </li>
  );
}

export default function StructureSection({ overview, onSaved }: { overview: AdminOverview; onSaved: () => Promise<void> }) {
  const { colleges, departments, programmes } = overview.structure;
  const collegeName = useMemo(() => new Map(colleges.map((item) => [item.id, item.code])), [colleges]);
  const departmentName = useMemo(() => new Map(departments.map((item) => [item.id, item.code])), [departments]);
  const columns: { kind: Kind; title: string; items: { id: string; code: string; name: string }[]; detail: (item: never) => string | undefined; parents: { value: string; label: string }[] }[] = [
    { kind: "college", title: "Colleges", items: colleges, detail: () => undefined, parents: [] },
    { kind: "department", title: "Departments", items: departments, detail: (item: { collegeId: string }) => collegeName.get(item.collegeId), parents: colleges.map((item) => ({ value: item.id, label: `${item.name} (${item.code})` })) },
    { kind: "programme", title: "Programmes", items: programmes, detail: (item: { departmentId: string }) => departmentName.get(item.departmentId), parents: departments.map((item) => ({ value: item.id, label: `${item.name} (${item.code})` })) },
  ];
  return (
    <Section id="structure" title="Colleges, departments and programmes" description="Type them in one at a time, or upload them all as a CSV file. Every college needs at least one department, and every department at least one programme.">
      <div className="space-y-6">
        <CsvImport onSaved={onSaved} />
        <div className="grid gap-6 lg:grid-cols-3">
          {columns.map(({ kind, title, items, detail, parents }) => (
            <div key={kind} className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-900">{title} <span className="font-normal text-gray-500">({items.length})</span></h3>
              {items.length ? (
                <ul className="divide-y divide-gray-100">{items.map((item) => <Row key={item.id} kind={kind} item={item} detail={detail(item as never)} onSaved={onSaved} />)}</ul>
              ) : <p className="text-sm text-gray-500">None yet.</p>}
              <AddForm kind={kind} parents={parents} onSaved={onSaved} />
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
