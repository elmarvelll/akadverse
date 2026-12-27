// Grey placeholders with the same layout as the real cards and rows, so nothing jumps when the content arrives.
// They are decorative: whatever shows them says "Loading" to screen readers.
import { Bone } from "@/components/skeletons";

/** The lines of a card's list. `field` puts a wide input at the right of each instead of a button. */
export function RowBones({ rows = 5, field = false }: { rows?: number; field?: boolean }) {
  return (
    <div aria-hidden>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className={`flex items-center gap-4 border-b border-gray-200 py-5 last:border-b-0 ${field ? "flex-wrap sm:flex-nowrap" : ""}`}>
          <Bone className="size-10 shrink-0" />
          <div className="min-w-0 flex-1 space-y-2"><Bone className="h-4 w-2/5" /><Bone className="h-3 w-3/5" /></div>
          <Bone className={field ? "h-10 w-full shrink-0 sm:w-80" : "h-8 w-20 shrink-0"} />
        </div>
      ))}
    </div>
  );
}

/** A card: its heading, then a list. With no rows, only the heading. */
export function CardBones({ rows = 0, field = false }: { rows?: number; field?: boolean }) {
  return (
    <div aria-hidden className="rounded-2xl border border-gray-200 bg-surface">
      <div className={`flex items-center justify-between gap-6 px-5 py-5 sm:px-6 ${rows ? "border-b border-gray-200" : ""}`}>
        <div className="min-w-0 flex-1 space-y-3"><Bone className="h-5 w-40 max-w-full" /><Bone className="h-4 w-72 max-w-full" /></div>
        <Bone className="h-10 w-28 shrink-0" />
      </div>
      {rows > 0 && <div className="px-5 sm:px-6"><RowBones rows={rows} field={field} /></div>}
    </div>
  );
}

/** The overview's four number cards. */
export function StatBones() {
  return (
    <div aria-hidden className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="rounded-2xl border border-gray-200/80 bg-surface p-4 shadow-xs sm:p-5">
          <Bone className="h-3 w-20" /><Bone className="mt-3 h-7 w-12" /><Bone className="mt-6 h-4 w-28 max-w-full" />
        </div>
      ))}
    </div>
  );
}
