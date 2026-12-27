"use client";

import { useState, type KeyboardEvent } from "react";
import { approveInstitution, updateInstitution } from "../api";
import { useInstitutionManagement } from "../hooks/useInstitutionManagement";
import type { InstitutionView, ManagedInstitution } from "../types";
import { ApprovedInstitutions } from "./ApprovedInstitutions";
import { InstitutionDiscovery } from "./InstitutionDiscovery";
import { InstitutionEditor } from "./InstitutionEditor";
import { InstitutionStats } from "./InstitutionStats";
import { cardClass, inputClass, primaryButtonClass, secondaryButtonClass } from "./styles";
import { ListBones, LoadingRegion } from "@/components/skeletons";

const tabs = [
  { value: "approved", label: "Approved institutions" },
  { value: "discover", label: "Discover institutions" },
] as const;

export default function InstitutionsPanel() {
  const management = useInstitutionManagement();
  const [editing, setEditing] = useState<ManagedInstitution | null>(null);
  const { view, query, page, stats, listing, directory, busy, loading, requestError, mutationError, notice } = management;

  function navigateTabs(event: KeyboardEvent<HTMLButtonElement>, current: InstitutionView) {
    let next: InstitutionView;
    if (event.key === "Home") next = "approved";
    else if (event.key === "End") next = "discover";
    else if (event.key === "ArrowLeft" || event.key === "ArrowRight") next = current === "approved" ? "discover" : "approved";
    else return;
    event.preventDefault();
    management.changeView(next);
    document.getElementById(`institution-tab-${next}`)?.focus();
  }

  function changeStatus(institution: ManagedInstitution) {
    const message = institution.isActive
      ? `Suspend ${institution.name}? This blocks signup and academic access.`
      : `Reactivate ${institution.name}?`;
    if (window.confirm(message)) {
      void management.mutate(() => updateInstitution(institution.id, { action: "status", isActive: !institution.isActive }), "Institution status updated.");
    }
  }

  return (
    <section aria-label="Institution management" className="space-y-6 text-gray-900">
      {stats && <InstitutionStats stats={stats} />}
      <div className={cardClass}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div><h2 className="text-lg font-semibold">Institution management</h2><p className="mt-1 text-sm text-gray-500">Approve universities, manage registration domains, and review access status.</p></div>
          <button type="button" className={secondaryButtonClass} disabled={busy || loading} onClick={management.refresh}>Refresh</button>
        </div>
        <div role="tablist" aria-label="Institution views" className="mt-5 flex flex-wrap gap-2">
          {tabs.map(tab => (
            <button key={tab.value} type="button" role="tab" id={`institution-tab-${tab.value}`} aria-controls={`institution-panel-${tab.value}`} aria-selected={view === tab.value} tabIndex={view === tab.value ? 0 : -1} className={view === tab.value ? primaryButtonClass : secondaryButtonClass} onClick={() => management.changeView(tab.value)} onKeyDown={event => navigateTabs(event, tab.value)}>{tab.label}</button>
          ))}
        </div>
        <label className="mt-5 block text-sm font-medium">{view === "discover" ? "Search Nigerian universities" : "Search approved institutions"}
          <input type="search" className={inputClass} value={query} maxLength={100} placeholder="Search by university name" onChange={event => management.search(event.target.value)} />
        </label>
      </div>
      {!editing && mutationError && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{mutationError}</p>}
      {!editing && notice && <p role="status" className="rounded-xl bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
      <div role="tabpanel" id={`institution-panel-${view}`} aria-labelledby={`institution-tab-${view}`} aria-busy={loading} tabIndex={0}>
        {loading ? (
          <LoadingRegion label="Loading institutions"><ListBones rows={5} /></LoadingRegion>
        ) : requestError ? (
          <div className={cardClass}><p role="alert" className="text-sm text-red-700">{requestError}</p><button type="button" className={`${secondaryButtonClass} mt-3`} onClick={management.refresh}>Try again</button></div>
        ) : view === "discover" ? (
          directory && <InstitutionDiscovery directory={directory} query={query} page={page} busy={busy} onPageChange={management.setPage} onApprove={(institution, domain) => {
            void management.mutate(() => approveInstitution(institution.key, domain), `${institution.name} approved.`);
          }} />
        ) : listing ? (
          <ApprovedInstitutions listing={listing} page={page} busy={busy} onPageChange={management.setPage} onEdit={institution => { management.clearMessages(); setEditing(institution); }} onStatusChange={changeStatus} />
        ) : null}
      </div>
      {editing && <InstitutionEditor key={editing.id} institution={editing} busy={busy} error={mutationError} notice={notice} onClose={() => setEditing(null)} onUpdate={async (update, success) => {
        const result = await management.mutate(() => updateInstitution(editing.id, update), success);
        return result?.value ?? null;
      }} />}
    </section>
  );
}
