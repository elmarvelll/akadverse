"use client";
// "Updated just now" and a Refresh button, for pages whose numbers change while they are open.
import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { toast } from "@/components/toast";
import { messageOf } from "./ui";

/** How long ago `at` was. Starts at "just now" (the page has just read its data) and is checked twice a minute. */
function UpdatedAgo({ at }: { at: number }) {
  const [minutes, setMinutes] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setMinutes(Math.floor((Date.now() - at) / 60_000)), 30_000);
    return () => clearInterval(timer);
  }, [at]);
  const hours = Math.floor(minutes / 60);
  return <>Updated {minutes < 1 ? "just now" : hours < 1 ? `${minutes} min ago` : `${hours} hr ago`}</>;
}

export default function Freshness({ at, onRefresh }: { at: number; onRefresh: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  async function refresh() {
    setBusy(true);
    // Long enough to see the icon turn, even when the answer is instant.
    try { await Promise.all([onRefresh(), new Promise((done) => setTimeout(done, 600))]); } catch (err) { toast.error("Couldn't refresh", { id: "refresh", description: messageOf(err), action: { label: "Retry", onClick: () => void refresh() } }); } finally { setBusy(false); }
  }
  return (
    <>
      <span><UpdatedAgo key={at} at={at} /></span>
      <button type="button" onClick={() => void refresh()} disabled={busy} aria-busy={busy}
        className="relative -top-0.5 ml-3 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 align-middle transition enabled:hover:bg-gray-100 enabled:hover:text-gray-900 enabled:active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">
        <RefreshCw size={15} aria-hidden className={busy ? "animate-spin motion-reduce:animate-none" : ""} />Refresh
      </button>
    </>
  );
}
