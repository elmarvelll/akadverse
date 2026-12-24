"use client";
import { useState } from "react";
import api from "@/lib/http/axios";
import type { AdminOverview } from "@/services/institutions/school-admin/overview.service";
import { Notice, Section, messageOf, primaryButton } from "./ui";

export default function SignupStage({ overview, onSaved }: { overview: AdminOverview; onSaved: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const { stage } = overview.institution;
  const next = stage === "SETUP" ? "STAFF_OPEN" : stage === "STAFF_OPEN" ? "LIVE" : null;

  async function advance() {
    setBusy(true); setError("");
    try { await api.post("/institution-admin/stage", { to: next }); setConfirming(false); await onSaved(); }
    catch (err) { setError(messageOf(err)); } finally { setBusy(false); }
  }

  const text = {
    SETUP: { now: "Nobody from your university can sign up yet.", action: "Open staff sign-up", effect: "Lecturers and DAPU will see your university when they sign up, and can start using E-Learning once approved. You approve DAPU." },
    STAFF_OPEN: { now: "Lecturers and DAPU can sign up. Students can't yet.", action: "Open student sign-up", effect: "Students will see your university when they sign up. This needs at least one programme whose courses DAPU has published." },
    LIVE: { now: "Your university is live: students, lecturers and DAPU can all sign up.", action: "", effect: "" },
  }[stage];

  return (
    <Section id="signup" title="Sign-up" description={text.now}>
      {next && (
        <div className="space-y-3">
          <p className="text-sm text-gray-600">{text.effect}</p>
          {stage === "STAFF_OPEN" && <p className="text-sm text-gray-600">Programmes with published courses: <strong>{overview.checklist.publishedProgrammes}</strong></p>}
          <Notice kind="error">{error}</Notice>
          {confirming ? (
            <div className="flex flex-wrap gap-2">
              <button type="button" className={primaryButton} disabled={busy} onClick={() => void advance()}>{busy ? "Opening…" : `Yes, ${text.action.toLowerCase()}`}</button>
              <button type="button" className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50" onClick={() => setConfirming(false)}>Cancel</button>
            </div>
          ) : (
            <button type="button" className={primaryButton} disabled={stage === "STAFF_OPEN" && overview.checklist.publishedProgrammes === 0} onClick={() => setConfirming(true)}>{text.action}</button>
          )}
        </div>
      )}
    </Section>
  );
}
