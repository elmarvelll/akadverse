"use client";

import { useEffect, useRef, useState } from "react";
import { isAxiosError } from "axios";
import api from "@/lib/axios";
import { INSTITUTION_ROLES, effectiveDomain, type InstitutionRole } from "@/services/institutions/policy";
import type { DirectoryInstitution } from "@/services/institutions/directory";

type Institution = { id: string; name: string; country: string; website: string | null; defaultDomain: string; approvedAt: string | null; isActive: boolean; legacyWorkspaceKey: string | null; roleDomains: { role: string; customDomain: string }[]; _count: { memberships: number } };
type Listing = { institutions: Institution[]; filteredTotal: number; stats: { total: number; active: number; suspended: number; domains: number } };
type Result = DirectoryInstitution & { alreadyApproved: boolean };
const errorMessage = (error: unknown) => isAxiosError<{ error: string }>(error) ? error.response?.data.error ?? "Request failed. Try again." : "Request failed. Try again.";
const field = "w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900";
const button = "rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50";

export default function InstitutionsPanel() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState<"approved" | "discover">("approved");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [listing, setListing] = useState<Listing | null>(null);
  const [results, setResults] = useState<Result[]>([]);
  const [chosenDomains, setChosenDomains] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [revision, setRevision] = useState(0);
  const [editing, setEditing] = useState<Institution | null>(null);
  const [role, setRole] = useState<InstitutionRole>("student");
  const [customDomain, setCustomDomain] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setError("");
      if (tab === "discover" && query.trim().length < 2) { setResults([]); setLoading(false); return; }
      setLoading(true);
      try {
        const response = await api.get(tab === "discover" ? "/admin/institutions/search" : "/admin/institutions", { params: { q: query, page }, signal: controller.signal, timeout: 12000 });
        if (!controller.signal.aborted) {
          if (tab === "discover") setResults(response.data.results); else setListing(response.data);
        }
      } catch (e) { if (!controller.signal.aborted) setError(errorMessage(e)); }
      finally { if (!controller.signal.aborted) setLoading(false); }
    }, 350);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [tab, query, page, revision]);

  useEffect(() => { if (editing && dialogRef.current && !dialogRef.current.open) dialogRef.current.showModal(); }, [editing]);

  async function mutate(work: () => Promise<unknown>, success: string) {
    setBusy(true); setError(""); setNotice("");
    try { await work(); setNotice(success); setRevision(v => v + 1); return true; }
    catch (e) { setError(errorMessage(e)); return false; }
    finally { setBusy(false); }
  }
  function openEdit(institution: Institution) {
    setEditing(institution); setRole("student"); setCustomDomain(institution.roleDomains.find(d => d.role === "student")?.customDomain ?? "");
  }
  async function saveDomain(reset = false) {
    if (!editing) return;
    const next = reset ? "" : customDomain;
    if (await mutate(() => api.patch(`/admin/institutions/${editing.id}`, { action: "domain", role, customDomain: next || null }), "Role domain saved.")) {
      setEditing({ ...editing, roleDomains: [...editing.roleDomains.filter(d => d.role !== role), ...(next ? [{ role, customDomain: next.trim().toLowerCase() }] : [])] });
      setCustomDomain(next);
    }
  }

  return <section className="space-y-5 text-gray-900">
    {listing && <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{Object.entries({ "Approved institutions": listing.stats.total, Active: listing.stats.active, Suspended: listing.stats.suspended, "Role domains": listing.stats.domains }).map(([label, value]) => <div key={label} className="rounded-2xl border border-gray-200 bg-white p-4"><p className="text-sm text-gray-600">{label}</p><p className="text-2xl font-bold">{value}</p></div>)}</div>}
    <div className="flex flex-wrap gap-2" role="tablist" aria-label="Institution views">{([ ["approved", "Approved Institutions"], ["discover", "Discover Institutions"] ] as const).map(([value, label]) => <button key={value} role="tab" aria-selected={tab === value} className={tab === value ? button : "rounded-xl border border-gray-300 px-4 py-2 text-sm"} onClick={() => { setTab(value); setQuery(""); setPage(1); setError(""); }}>{label}</button>)}</div>
    <label className="block text-sm font-medium">{tab === "discover" ? "Search Nigerian universities" : "Search approved institutions"}<input type="search" value={query} maxLength={100} onChange={e => { setQuery(e.target.value); setPage(1); }} className={`${field} mt-2`} placeholder="University name" /></label>
    {tab === "discover" && <p className="text-sm text-gray-600">Directory inclusion is for discovery and does not establish accreditation. Approval enables account registration; academic onboarding is required separately.</p>}
    {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    {notice && <p role="status" className="rounded-xl bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
    {loading ? <div role="status" className="animate-pulse rounded-2xl bg-gray-200 p-8">Loading institutions…</div> : tab === "discover" ? <div className="space-y-3">
      {results.map(row => <article key={row.key} className="rounded-2xl border border-gray-200 bg-white p-5"><h2 className="font-semibold">{row.name}</h2><p className="text-sm text-gray-600">{row.country}</p>{row.websites.map(url => <a key={url} className="mr-3 block break-all text-sm text-blue-700 underline" href={url} target="_blank" rel="noopener noreferrer">{url}</a>)}<div className="mt-3 flex flex-wrap items-end gap-3"><label className="min-w-0 flex-1 text-sm">Primary default domain<select aria-label={`Default domain for ${row.name}`} className={field} value={chosenDomains[row.key] ?? row.domains[0] ?? ""} onChange={e => setChosenDomains(v => ({ ...v, [row.key]: e.target.value }))}>{row.domains.map(d => <option key={d}>{d}</option>)}</select></label>{row.alreadyApproved ? <span className="text-sm font-semibold text-green-700">Already approved</span> : <button className={button} disabled={busy || !row.domains.length} onClick={() => mutate(() => api.post("/admin/institutions", { directoryKey: row.key, defaultDomain: chosenDomains[row.key] ?? row.domains[0] }), `${row.name} approved.`)}>Approve</button>}</div>{!row.domains.length && <p className="text-sm text-amber-800">No usable domain returned; approval unavailable.</p>}</article>)}
      {!results.length && <p className="py-8 text-sm text-gray-600">{query.length < 2 ? "Enter at least two characters to discover institutions." : "No matching institutions."}</p>}
    </div> : <>
      <div className="space-y-3">{listing?.institutions.map(row => <article key={row.id} className="rounded-2xl border border-gray-200 bg-white p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold">{row.name}</h2><p className="break-all text-sm text-gray-600">{row.country} · {row.defaultDomain}</p></div><span className={row.isActive ? "text-sm text-green-700" : "text-sm text-amber-800"}>{row.isActive ? "Active" : "Suspended"}</span></div>{row.website && <a href={row.website} target="_blank" rel="noopener noreferrer" className="break-all text-sm text-blue-700 underline">{row.website}</a>}<p className="my-2 text-sm text-gray-600">Approved {row.approvedAt ? new Date(row.approvedAt).toLocaleDateString() : "—"} · {row._count.memberships} users · {row.legacyWorkspaceKey ? "Existing academic workspace" : "Academic onboarding pending"}</p><div className="flex flex-wrap gap-3"><button className={button} onClick={() => openEdit(row)}>View details / Edit</button><button disabled={busy} className="rounded-xl border border-gray-300 px-4 py-2 text-sm" onClick={() => { if (window.confirm(`${row.isActive ? "Suspend" : "Reactivate"} ${row.name}? Suspension blocks signup and academic access.`)) void mutate(() => api.patch(`/admin/institutions/${row.id}`, { action: "status", isActive: !row.isActive }), "Institution status updated."); }}>{row.isActive ? "Suspend" : "Reactivate"}</button></div></article>)}</div>
      {!listing?.institutions.length && <p className="py-8 text-sm text-gray-600">No approved institutions found.</p>}
      <div className="flex items-center gap-4"><button disabled={page === 1 || loading} onClick={() => setPage(p => p - 1)}>Previous</button><span className="text-sm">Page {page}</span><button disabled={!listing || page * 25 >= listing.filteredTotal || loading} onClick={() => setPage(p => p + 1)}>Next</button></div>
    </>}
    {editing && <dialog ref={dialogRef} aria-modal="true" aria-labelledby="institution-edit-title" onCancel={() => setEditing(null)} className="fixed inset-0 z-50 m-auto max-h-[90vh] w-[min(95vw,36rem)] overflow-y-auto rounded-2xl border border-gray-300 bg-white p-6 shadow-2xl"><h2 id="institution-edit-title" className="mb-4 text-xl font-bold">Edit institution</h2><form className="space-y-3" onSubmit={async e => { e.preventDefault(); if (await mutate(() => api.patch(`/admin/institutions/${editing.id}`, { action: "details", name: editing.name, defaultDomain: editing.defaultDomain, website: editing.website }), "Institution details saved.")) setEditing(null); }}><label className="block text-sm">Institution name<input className={field} required maxLength={200} value={editing.name} onChange={e => setEditing({ ...editing, name: e.target.value })} /></label><label className="block text-sm">Default domain<input className={field} required value={editing.defaultDomain} onChange={e => setEditing({ ...editing, defaultDomain: e.target.value })} /></label><label className="block text-sm">Official website<input className={field} type="url" value={editing.website ?? ""} onChange={e => setEditing({ ...editing, website: e.target.value })} /></label><button className={button} disabled={busy}>Save details</button></form><hr className="my-5" /><label className="block text-sm">Institutional role<select className={field} value={role} onChange={e => { const value = e.target.value as InstitutionRole; setRole(value); setCustomDomain(editing.roleDomains.find(d => d.role === value)?.customDomain ?? ""); }}>{INSTITUTION_ROLES.map(r => <option key={r} value={r}>{r}</option>)}</select></label><label className="mt-3 block text-sm">Custom email domain<input className={field} value={customDomain} onChange={e => setCustomDomain(e.target.value)} placeholder="Use default domain" /></label><p className="my-3 break-all text-sm">Current effective domain: <strong>{effectiveDomain(editing, role)}</strong></p><div className="flex flex-wrap gap-3"><button className={button} disabled={busy} onClick={() => saveDomain()}>Save role domain</button><button className="text-sm underline" disabled={busy} onClick={() => saveDomain(true)}>Reset to default</button><button className="text-sm underline" disabled={busy} onClick={() => setEditing(null)}>Close</button></div>{error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}{notice && <p role="status" className="mt-3 text-sm text-green-700">{notice}</p>}</dialog>}
  </section>;
}
