"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useDapuAccess } from "@/features/e-learning/shared/components/DapuAccess";
import { saveOperationSettingsAction } from "./actions";
import ConfirmationModal from "../components/ConfirmationModal";
import { field, primary } from "../components/PageParts";
export default function OperationSettings({ initial }: { initial: {timeZone:string} }) {
 const can=useDapuAccess(),router=useRouter();const [zone,setZone]=useState(initial.timeZone),[open,setOpen]=useState(false),[error,setError]=useState(''),[pending,start]=useTransition();
 return <section className="space-y-3"><h3 className="font-semibold">Calendar and timetable defaults</h3><p className="text-sm text-gray-500">Operational timeline boundaries use this institution time zone. Changing these settings invalidates existing previews and timetable drafts.</p><label className="block max-w-md text-sm">IANA time zone<input className={field} value={zone} maxLength={100} onChange={e=>setZone(e.target.value)} placeholder="Area/City"/></label><button type="button" className={primary} disabled={!can('MANAGE_CONFIGURATION')} onClick={()=>setOpen(true)}>Save operation defaults</button><ConfirmationModal open={open} title="Update operation defaults?" description="Review the institution time zone. Existing published schedules and dates are preserved." confirmLabel="Save defaults" pending={pending} error={error} onClose={()=>{if(!pending)setOpen(false);}} onConfirm={()=>start(async()=>{try{const result=await saveOperationSettingsAction(zone);if(result.error)setError(result.error);else{setOpen(false);router.refresh();}}catch{setError('The settings could not be saved.');}})}/></section>;
}
