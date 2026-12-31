"use client";
import { useMemo, useState, type ReactNode } from "react";
import { Building2, SquarePen } from "lucide-react";
import { GraduationCapIcon } from "@/components/graduation-cap-icon";
import { type IconType, OrganizationIcon } from "./icons";
import api from "@/lib/http/axios";
import { toast } from "@/components/toast";
import { Dropdown } from "@/components/dropdown";
import type { AdminOverview } from "@/services/institutions/school-admin/overview.service";
import CsvImport from "./CsvImport";
import type { ImportPlan } from "@/services/institutions/school-admin/structure-import.service";
import { Busy, Card, Empty, Field, IconTile, Page, Row, inputClass, messageOf, primaryButton, roundButton, secondaryButton } from "./ui";

type Kind = "college" | "department" | "programme";
const LABEL: Record<Kind, string> = { college: "College", department: "Department", programme: "Programme" };
const examples: Record<Kind, { code: string; name: string }> = {
  college: { code: "SCI", name: "College of Science" },
  department: { code: "MTH", name: "Mathematics" },
  programme: { code: "STA", name: "Statistics" },
};

function AddForm({ kind, parents, onSaved }: { kind: Kind; parents: { value: string; label: string }[]; onSaved: () => Promise<void> }) {
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [parentId, setParentId] = useState("");
  const [busy, setBusy] = useState(false);
  const parentLabel = kind === "department" ? "College" : "Department";

  async function add(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      await api.post("/institution-admin/structure", { action: "create", kind, code, name, parentId: parentId || undefined });
      toast.success(`${LABEL[kind]} added`, { id: "structure", description: name.trim() });
      setCode(""); setName("");
      await onSaved();
    } catch (err) { toast.error(`${LABEL[kind]} not added`, { id: "structure", description: messageOf(err) }); } finally { setBusy(false); }
  }

  return (
    <form onSubmit={add} className="my-5 space-y-4 rounded-2xl bg-gray-50 p-4 sm:p-5" noValidate>
      <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
        <Field id={`${kind}-code`} label="Code">
          <input id={`${kind}-code`} placeholder={`e.g. ${examples[kind].code}`} className={inputClass} value={code} maxLength={20} autoCapitalize="characters" onChange={(event) => setCode(event.target.value)} />
        </Field>
        <Field id={`${kind}-name`} label="Name">
          <input id={`${kind}-name`} placeholder={`e.g. ${examples[kind].name}`} className={inputClass} value={name} maxLength={120} onChange={(event) => setName(event.target.value)} />
        </Field>
      </div>
      {kind !== "college" && (
        <div>
          <span id={`${kind}-parent-label`} className="block text-sm font-medium text-gray-800">{parentLabel}</span>
          <Dropdown id={`${kind}-parent`} labelId={`${kind}-parent-label`} className="mt-1.5" options={parents} value={parentId} onChange={setParentId}
            placeholder={parents.length ? `Choose the ${parentLabel.toLowerCase()}` : `Add a ${parentLabel.toLowerCase()} first`} disabled={!parents.length} />
        </div>
      )}
      <button type="submit" className={primaryButton} disabled={busy || (kind !== "college" && !parents.length)}>{busy ? <Busy>Saving…</Busy> : `Save ${kind}`}</button>
    </form>
  );
}

function ItemRow({ kind, icon, item, detail, onSaved }: { kind: Kind; icon: IconType; item: { id: string; code: string; name: string }; detail?: string; onSaved: () => Promise<void> }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(item.name);
  const [code, setCode] = useState(item.code);
  const [busy, setBusy] = useState(false);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      await api.post("/institution-admin/structure", { action: "rename", kind, id: item.id, name, code });
      setEditing(false);
      toast.success(`${LABEL[kind]} renamed`, { id: "structure", description: "The new name shows everywhere it appears." });
      await onSaved();
    } catch (err) { toast.error(`${LABEL[kind]} not renamed`, { id: "structure", description: messageOf(err) }); } finally { setBusy(false); }
  }

  if (!editing) {
    return (
      <Row inline id={item.id} tile={<IconTile icon={icon} />} title={item.name} note={item.code} about={detail}>
        <button type="button" className={roundButton} title="Rename" aria-label={`Rename ${item.name}`} onClick={() => setEditing(true)}><SquarePen size={17} aria-hidden /></button>
      </Row>
    );
  }
  return (
    <li className="border-b border-gray-200 py-5 last:border-b-0">
      <form onSubmit={save} className="space-y-3" noValidate>
        <div className="grid gap-3 sm:grid-cols-[10rem_1fr]">
          <input aria-label={`${kind} code`} className={inputClass} value={code} maxLength={20} onChange={(event) => setCode(event.target.value)} />
          <input aria-label={`${kind} name`} className={inputClass} value={name} maxLength={120} onChange={(event) => setName(event.target.value)} />
        </div>
        <p className="text-xs text-gray-500">Renaming changes the name everywhere it appears.</p>
          <div className="flex gap-2">
          <button type="submit" className={primaryButton} disabled={busy}>{busy ? <Busy>Saving…</Busy> : "Save"}</button>
          <button type="button" className={secondaryButton} onClick={() => { setEditing(false); setName(item.name); setCode(item.code); }}>Cancel</button>
        </div>
      </form>
    </li>
  );
}

interface Group { kind: Kind; title: string; about: string; icon: IconType; items: { id: string; code: string; name: string; detail?: string }[]; parents: { value: string; label: string }[] }

/** One level of the structure: its list, and a form to add to it. The form starts open while the list is empty. */
function GroupCard({ group: { kind, title, about, icon, items, parents }, onSaved }: { group: Group; onSaved: () => Promise<void> }) {
  const canAdd = kind === "college" || parents.length > 0;
  const [chosen, setChosen] = useState<boolean | null>(null);
  const open = canAdd && (chosen ?? items.length === 0);
  return (
    <Card id={`${kind}s`} title={<>{title} <span className="font-normal text-gray-500">({items.length})</span></>} description={about}
      side={canAdd && <button type="button" aria-expanded={open} className={secondaryButton} onClick={() => setChosen(!open)}>{open ? "Close" : `Add ${kind}`}</button>}>
      {open && <AddForm kind={kind} parents={parents} onSaved={async () => { setChosen(true); await onSaved(); }} />}
      {items.length > 0
        // Long lists scroll inside the card, so the next one stays within reach.
        ? <ul className={`-mx-5 max-h-[30rem] overflow-y-auto px-5 sm:-mx-6 sm:px-6 ${open ? "border-t border-gray-200" : ""}`}>{items.map((item) => <ItemRow key={item.id} kind={kind} icon={icon} item={item} detail={item.detail} onSaved={onSaved} />)}</ul>
        : !open && <Empty icon={icon} title={`No ${title.toLowerCase()} yet`}>{`Add a ${kind === "department" ? "college" : "department"} first.`}</Empty>}
    </Card>
  );
}

export default function StructureSection({ overview, onSaved, children }: { overview: AdminOverview; onSaved: () => Promise<void>; children?: ReactNode }) {
  const { colleges, departments, programmes } = overview.structure;
  const collegeName = useMemo(() => new Map(colleges.map((item) => [item.id, item.name])), [colleges]);
  const departmentName = useMemo(() => new Map(departments.map((item) => [item.id, item.name])), [departments]);
  const asParents = (items: { id: string; code: string; name: string }[]) => items.map((item) => ({ value: item.id, label: `${item.name} (${item.code})` }));
  const groups: Group[] = [
    { kind: "college", title: "Colleges", about: "The colleges that make up your university", icon: Building2, items: colleges, parents: [] },
    { kind: "department", title: "Departments", about: "Every college needs at least one", icon: OrganizationIcon, items: departments.map((item) => ({ ...item, detail: collegeName.get(item.collegeId) })), parents: asParents(colleges) },
    { kind: "programme", title: "Programmes", about: "What students enrol in. Every department needs at least one", icon: GraduationCapIcon, items: programmes.map((item) => ({ ...item, detail: departmentName.get(item.departmentId) })), parents: asParents(departments) },
  ];
  return (
    <Page title="Colleges & departments" description="Type them in one at a time, or upload them all as a CSV file.">
      <CsvImport<ImportPlan> path="structure" columns={["Programme", "Department"]} onSaved={onSaved}
        notes={["One row per programme.", "Uploading again updates names by their code.", "It never makes duplicates and never deletes anything."]}
        rowsOf={(plan) => plan.programmes.map(({ line, code, name, departmentCode, change }) => ({ line, change, cells: [`${code} · ${name}`, departmentCode] }))} />
      {groups.map((group) => <GroupCard key={group.kind} group={group} onSaved={onSaved} />)}
      {children}
    </Page>
  );
}
