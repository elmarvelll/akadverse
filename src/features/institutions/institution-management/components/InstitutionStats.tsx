import type { InstitutionStats as Stats } from "../types";
import { cardClass } from "./styles";

export function InstitutionStats({ stats }: { stats: Stats }) {
  const items = [
    ["Approved institutions", stats.total],
    ["Active institutions", stats.active],
    ["Suspended institutions", stats.suspended],
    ["Role domain overrides", stats.domains],
  ] as const;
  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map(([label, value]) => (
        <div className={cardClass} key={label}>
          <dt className="text-sm text-gray-500">{label}</dt>
          <dd className="mt-2 text-2xl font-semibold tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
