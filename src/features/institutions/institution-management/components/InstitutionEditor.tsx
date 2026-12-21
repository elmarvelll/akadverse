import { useEffect, useRef, useState } from "react";
import { Dropdown } from "@/components/dropdown";
import { INSTITUTION_ROLES, effectiveDomain, type InstitutionRole } from "@/services/institutions/policy";
import type { InstitutionUpdate, ManagedInstitution, UpdatedInstitution } from "../types";
import { inputClass, primaryButtonClass, secondaryButtonClass } from "./styles";

type Props = {
  institution: ManagedInstitution;
  busy: boolean;
  error: string;
  notice: string;
  onClose: () => void;
  onUpdate: (update: InstitutionUpdate, success: string) => Promise<UpdatedInstitution | null>;
};
const roleLabels: Record<InstitutionRole, string> = { student: "Student", faculty: "Faculty", hod: "Head of department", dapu: "DAPU" };

export function InstitutionEditor({ institution, busy, error, notice, onClose, onUpdate }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState(institution.name);
  const [defaultDomain, setDefaultDomain] = useState(institution.defaultDomain);
  const [website, setWebsite] = useState(institution.website ?? "");
  const [roleDomains, setRoleDomains] = useState(institution.roleDomains);
  const [role, setRole] = useState<InstitutionRole>("student");
  const [customDomain, setCustomDomain] = useState(institution.roleDomains.find(item => item.role === "student")?.customDomain ?? "");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog?.open) dialog?.showModal();
    return () => { dialog?.close(); };
  }, []);

  async function saveRoleDomain(reset = false) {
    const updated = await onUpdate({ action: "domain", role, customDomain: reset ? null : customDomain.trim() || null }, "Role domain saved.");
    if (updated) {
      setRoleDomains(updated.roleDomains);
      setCustomDomain(updated.roleDomains.find(item => item.role === role)?.customDomain ?? "");
    }
  }

  return (
    <dialog ref={dialogRef} aria-labelledby="institution-editor-title" onCancel={event => { event.preventDefault(); if (!busy) onClose(); }} className="fixed inset-0 m-auto max-h-[90dvh] w-[min(95vw,40rem)] overflow-y-auto rounded-2xl border border-gray-200 bg-white p-0 text-gray-900 shadow-2xl backdrop:bg-black/50">
      <div className="flex items-start justify-between gap-4 border-b border-gray-100 p-5">
        <div><h2 id="institution-editor-title" className="text-xl font-semibold">Manage institution</h2><p className="mt-1 text-sm text-gray-500">{institution.name}</p></div>
        <button type="button" className={secondaryButtonClass} disabled={busy} onClick={onClose}>Close</button>
      </div>
      <div className="space-y-6 p-5">
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        {notice && <p role="status" className="rounded-xl bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
        <form onSubmit={async event => {
          event.preventDefault();
          const updated = await onUpdate({ action: "details", name, defaultDomain, website: website || null }, "Institution details saved.");
          if (updated) onClose();
        }}>
          <fieldset disabled={busy} className="space-y-4">
            <legend className="mb-3 font-semibold">Institution details</legend>
            <label className="block text-sm font-medium">Institution name<input className={inputClass} required maxLength={200} value={name} onChange={event => setName(event.target.value)} /></label>
            <label className="block text-sm font-medium">Default email domain<input className={inputClass} required maxLength={253} value={defaultDomain} onChange={event => setDefaultDomain(event.target.value)} autoCapitalize="none" spellCheck={false} /><span className="mt-1 block text-xs text-gray-500">Enter the domain only, without @ or https://.</span></label>
            <label className="block text-sm font-medium">Official website<input className={inputClass} type="url" maxLength={500} value={website} onChange={event => setWebsite(event.target.value)} placeholder="https://university.edu" /></label>
            <button type="submit" className={primaryButtonClass}>{busy ? "Saving…" : "Save details"}</button>
          </fieldset>
        </form>
        <form className="border-t border-gray-100 pt-5" onSubmit={event => { event.preventDefault(); void saveRoleDomain(); }}>
          <fieldset disabled={busy} className="space-y-4">
            <legend className="mb-3 font-semibold">Email domains by role</legend>
            <p className="text-sm text-gray-500">Each role uses the saved default domain unless you provide an override.</p>
            <label className="block text-sm font-medium">Academic role
              <Dropdown className="mt-1.5" value={role} disabled={busy} options={INSTITUTION_ROLES.map(value => ({ value, label: roleLabels[value] }))} onChange={value => {
                const next = value as InstitutionRole;
                setRole(next); setCustomDomain(roleDomains.find(item => item.role === next)?.customDomain ?? "");
              }} />
            </label>
            <label className="block text-sm font-medium">Custom email domain<input className={inputClass} value={customDomain} maxLength={253} onChange={event => setCustomDomain(event.target.value)} placeholder="Leave blank to use the default" autoCapitalize="none" spellCheck={false} /></label>
            <p className="break-all rounded-xl bg-gray-50 p-3 text-sm">Saved effective domain: <strong>@{effectiveDomain({ defaultDomain: institution.defaultDomain, roleDomains }, role)}</strong></p>
            <div className="flex flex-wrap gap-2">
              <button type="submit" className={primaryButtonClass}>Save role domain</button>
              <button type="button" className={secondaryButtonClass} onClick={() => void saveRoleDomain(true)}>Reset to default</button>
            </div>
          </fieldset>
        </form>
      </div>
    </dialog>
  );
}
