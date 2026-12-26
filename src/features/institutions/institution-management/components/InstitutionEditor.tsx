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
  const [modules, setModules] = useState({ elearningEnabled: institution.elearningEnabled, productivityEnabled: institution.productivityEnabled, marketplaceEnabled: institution.marketplaceEnabled });

  async function toggleModule(key: keyof typeof modules, label: string) {
    const next = !modules[key];
    if (!next && !window.confirm(`Turn ${label} off for ${institution.name}? Its users lose access straight away. Their data is kept, hidden.`)) return;
    const updated = await onUpdate({ action: "modules", [key]: next }, `${label} turned ${next ? "on" : "off"}.`);
    if (updated) setModules({ elearningEnabled: updated.elearningEnabled, productivityEnabled: updated.productivityEnabled, marketplaceEnabled: updated.marketplaceEnabled });
  }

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
            <label className="block text-sm font-medium">Official website<input className={inputClass} type="url" maxLength={500} value={website} onChange={event => setWebsite(event.target.value)} placeholder="e.g. https://university.edu" /></label>
            <button type="submit" className={primaryButtonClass}>{busy ? "Saving…" : "Save details"}</button>
          </fieldset>
        </form>
        <fieldset disabled={busy} className="space-y-3 border-t border-gray-100 pt-5">
          <legend className="mb-3 font-semibold">Modules</legend>
          <p className="text-sm text-gray-500">Stage: {institution.stage === "SETUP" ? "setting up" : institution.stage === "STAFF_OPEN" ? "staff sign-up open" : "live"}. A module that&apos;s off is hidden and refused on the server; its data is kept.</p>
          {([["elearningEnabled", "E-Learning"], ["productivityEnabled", "Productivity"], ["marketplaceEnabled", "Marketplace"]] as const).map(([key, label]) => (
            <div key={key} className="flex items-center justify-between gap-4 rounded-xl border border-gray-200 p-3">
              <span className="text-sm"><span className="font-medium">{label}</span>{key === "marketplaceEnabled" && <span className="block text-xs text-gray-500">Not separated by university yet: keep it on for Covenant only.</span>}</span>
              <button type="button" role="switch" aria-checked={modules[key]} aria-label={`${label} ${modules[key] ? "on" : "off"}`} onClick={() => void toggleModule(key, label)}
                className={`relative h-6 w-11 rounded-full transition ${modules[key] ? "bg-blue-600" : "bg-gray-300"}`}>
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${modules[key] ? "left-5" : "left-0.5"}`} />
              </button>
            </div>
          ))}
        </fieldset>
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
