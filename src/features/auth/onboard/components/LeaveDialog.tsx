// "Back to sign in" on /onboard asks first, because leaving this way deletes the draft (DELETE /api/onboarding). Closing
// the tab doesn't: the draft is kept, to be finished later.

"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/http/axios";
import { Alert } from "@/features/auth/shared/components/ui";
import { messageOf } from "@/features/auth/onboard/components/request";

/** `sentBefore`: a request that was sent back to be fixed. It isn't deleted, so the message says how to return to it. */
export function LeaveDialog({ sentBefore = false, onClose }: { sentBefore?: boolean; onClose: () => void }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { dialog.current?.showModal(); }, []);

  const leave = async () => {
    setBusy(true); setError("");
    try {
      await api.delete("/onboarding");
      router.push("/login");
    } catch (err) { setError(messageOf(err, "We couldn't clear your data. Please try again.")); setBusy(false); }
  };

  return (
    <dialog ref={dialog} className="akv-dialog" aria-labelledby="onboard-leave-title" aria-describedby="onboard-leave-text"
      onClose={onClose} onCancel={(event) => { if (busy) event.preventDefault(); }}>
      <h2 id="onboard-leave-title" className="text-[18px] font-semibold tracking-tight">Back to sign in?</h2>
      <p id="onboard-leave-text" className="mt-2 text-[15px] leading-relaxed text-[var(--akv-ink-2)]">
        {sentBefore ? "To fix this request later, confirm your email here again." : "All the data you've entered will be cleared."}
      </p>
      {error && <div className="mt-4"><Alert>{error}</Alert></div>}
      <div className="mt-6 grid grid-cols-2 gap-3">
        <button type="button" className="akv-btn akv-btn-secondary" disabled={busy} onClick={() => dialog.current?.close()}>Cancel</button>
        <button type="button" className="akv-btn akv-btn-primary" disabled={busy} aria-busy={busy || undefined} onClick={leave}>{busy ? "Leaving…" : sentBefore ? "Leave" : "Clear and leave"}</button>
      </div>
    </dialog>
  );
}
