"use client";

import { useState, useTransition } from "react";
import ConfirmationModal from "../components/ConfirmationModal";
import { useDapuAccess } from "@/features/e-learning/shared/components/DapuAccess";
import { field, panel, primary } from "../components/PageParts";

type Values = { minimumCreditUnits: number; maximumCreditUnits: number; minimumAttendancePercentage: number };
export default function PolicyForm({ values, action }: { values: Values | null; action: (data: FormData) => Promise<void> }) {
  const [minimum, setMinimum] = useState(values ? String(values.minimumCreditUnits) : "");
  const [maximum, setMaximum] = useState(values ? String(values.maximumCreditUnits) : "");
  const [attendance, setAttendance] = useState(values ? String(values.minimumAttendancePercentage) : "");
  const [error, setError] = useState<string | null>(null);
  const can = useDapuAccess();
  const [pending, start] = useTransition();
  const [data, setData] = useState<FormData | null>(null);
  return <form className="space-y-5" onSubmit={event => {
    event.preventDefault();
    if (!can("MANAGE_CONFIGURATION")) return;
    if (Number(minimum) > Number(maximum)) { event.preventDefault(); setError("Minimum credit units cannot exceed maximum credit units."); }
    else { setError(null); setData(new FormData(event.currentTarget)); }
  }}>
    <div className="grid gap-5 lg:grid-cols-3">
      <section className={panel}><label className="block text-sm font-semibold text-gray-900" htmlFor="maximum-credits">Maximum credit units</label><p className="mt-2 min-h-12 text-sm text-gray-500">The maximum number of credit units a student may offer.</p><input id="maximum-credits" name="maximumCreditUnits" type="number" required min={1} step={1} max={2147483647} value={maximum} onChange={event => setMaximum(event.target.value)} className={field} placeholder="Enter maximum credits" /></section>
      <section className={panel}><label className="block text-sm font-semibold text-gray-900" htmlFor="minimum-credits">Minimum credit units</label><p className="mt-2 min-h-12 text-sm text-gray-500">The minimum number of credit units a student may offer.</p><input id="minimum-credits" name="minimumCreditUnits" type="number" required min={0} step={1} max={2147483647} value={minimum} onChange={event => setMinimum(event.target.value)} className={field} placeholder="Enter minimum credits" /></section>
      <section className={panel}><label className="block text-sm font-semibold text-gray-900" htmlFor="minimum-attendance">Minimum attendance percentage</label><p className="mt-2 min-h-12 text-sm text-gray-500">The institution&apos;s minimum attendance threshold, from 0 to 100 percent.</p><div className="mt-1 flex items-center gap-2"><input id="minimum-attendance" name="minimumAttendancePercentage" type="number" required min={0} max={100} step={0.01} value={attendance} onChange={event => setAttendance(event.target.value)} className={field} placeholder="Enter attendance percentage" /><span className="text-sm text-gray-500">%</span></div></section>
    </div>
    {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    <div className="flex flex-wrap items-center gap-4"><button className={primary} disabled={pending || !can("MANAGE_CONFIGURATION")}>Save academic policies</button><p className="text-xs text-gray-500">All three values are saved together for your institution.</p></div>
    <ConfirmationModal open={!!data} title="Save academic policies?" description="Institutional credit limits apply to new registration submissions alongside programme limits. Existing registrations are preserved. The attendance threshold is stored for the attendance workflow." confirmLabel="Save policies" pending={pending} error={error ?? ""} onClose={() => { if (!pending) setData(null); }} onConfirm={() => { if (data) start(async () => { await action(data); }); }} />
  </form>;
}
