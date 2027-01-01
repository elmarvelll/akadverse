"use client";
import { useState } from "react";
import api from "@/lib/http/axios";
import { toast } from "@/components/toast";
import type { AdminOverview } from "@/services/institutions/school-admin/overview.service";
import { Busy, Card, messageOf, primaryButton, secondaryButton } from "./ui";

export default function SignupStage({ overview, onSaved }: { overview: AdminOverview; onSaved: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const { stage } = overview.institution;
  const next = stage === "SETUP" ? "STAFF_OPEN" : stage === "STAFF_OPEN" ? "LIVE" : null;

  async function advance() {
    setBusy(true);
    try { await api.post("/institution-admin/stage", { to: next }); setConfirming(false); toast.success(next === "LIVE" ? "Student sign-up is open" : "Staff sign-up is open", { id: "signup", description: next === "LIVE" ? "Your university is live." : "Lecturers on your staff list can sign up now." }); await onSaved(); }
    catch (err) { toast.error("Sign-up not opened", { id: "signup", description: messageOf(err) }); } finally { setBusy(false); }
  }

  const text = {
    SETUP: { now: "Nobody from your university can sign up yet.", action: "Open staff sign-up", effect: "Lecturers on your staff list can sign up with their school email and start using E-Learning. Then choose who is DAPU on the Staff page." },
    STAFF_OPEN: { now: "Lecturers can sign up. Students can't yet.", action: "Open student sign-up", effect: "Students will see your university when they sign up. This needs at least one programme whose courses DAPU has published." },
    LIVE: { now: "Your university is live: students and lecturers can sign up.", action: "", effect: "" },
  }[stage];

  const unfinished = !overview.checklist.complete;
  const blocked = unfinished || (stage === "STAFF_OPEN" && overview.checklist.publishedProgrammes === 0);
  return (
    <Card id="signup" title="Sign-up" description={text.now}
      side={next && (confirming ? (
        <div className="flex flex-wrap gap-2.5">
          <button type="button" className={secondaryButton} onClick={() => setConfirming(false)}>Cancel</button>
          <button type="button" className={primaryButton} disabled={busy} onClick={() => void advance()}>{busy ? <Busy>Opening…</Busy> : `Yes, ${text.action.toLowerCase()}`}</button>
        </div>
      ) : <button type="button" className={primaryButton} disabled={blocked} onClick={() => setConfirming(true)}>{text.action}</button>)}>
      {next && (
        <div className="space-y-3 py-5 text-sm text-gray-600">
          <p>{text.effect}</p>
          {unfinished && <p className="font-medium text-gray-900">Finish every setup step on the Overview page first.</p>}
          {stage === "STAFF_OPEN" && <p>Programmes with published courses: <strong className="text-gray-900">{overview.checklist.publishedProgrammes}</strong></p>}
        </div>
      )}
    </Card>
  );
}
