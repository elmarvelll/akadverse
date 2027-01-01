import { secondaryButtonClass } from "./styles";

type Props = { total: number; page: number; pageSize: number; busy: boolean; label: string; onPageChange: (page: number) => void };

// "N institutions · Page x of y" with Previous / Next, shared by the Approved and Discover grids.
export function InstitutionPager({ total, page, pageSize, busy, label, onPageChange }: Props) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (total === 0) return null;
  return (
    <nav aria-label={label} className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-gray-500">
        {total} {total === 1 ? "institution" : "institutions"} · Page {page} of {Math.max(page, pages)}
      </p>
      <div className="flex gap-2">
        <button type="button" className={secondaryButtonClass} disabled={busy || page <= 1} onClick={() => onPageChange(page - 1)}>Previous</button>
        <button type="button" className={secondaryButtonClass} disabled={busy || page >= pages} onClick={() => onPageChange(page + 1)}>Next</button>
      </div>
    </nav>
  );
}
