import { LoaderCircle } from "lucide-react";
import { panel } from "./PageParts";
export default function AcademicResultsLoading({ kind }: { kind: "announcements" | "timetable" }) {
  return <div className={`${panel} min-h-96 space-y-6`} role="status" aria-live="polite">
    <p className="flex items-center gap-2 text-sm font-medium text-gray-600"><LoaderCircle size={18} className="animate-spin motion-reduce:animate-none" aria-hidden/>{kind === "timetable" ? "Loading timetable…" : "Loading announcements…"}</p>
    <div className="space-y-4 motion-safe:animate-pulse" aria-hidden="true">
      {kind === "timetable" ? <><div className="h-5 w-40 rounded bg-gray-200"/><div className="grid grid-cols-3 gap-3 sm:grid-cols-5">{Array.from({ length: 10 }, (_, index) => <div key={index} className="h-24 rounded-lg border border-gray-200 bg-gray-100"/>)}</div></> : Array.from({ length: 3 }, (_, index) => <div key={index} className="space-y-3 rounded-xl border border-gray-200 p-4"><div className="h-4 w-2/5 rounded bg-gray-200"/><div className="h-3 w-1/4 rounded bg-gray-100"/><div className="h-3 w-full rounded bg-gray-100"/><div className="h-3 w-3/4 rounded bg-gray-100"/></div>)}
    </div>
  </div>;
}
