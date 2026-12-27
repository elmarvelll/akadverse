"use client";
// The audit log: every recorded change at the school, newest first, a page at a time.
import { useEffect, useState } from "react";
import { BookOpenCheck, History, SlidersHorizontal, ShieldCheck, UserCheck, type LucideIcon } from "lucide-react";
import api from "@/lib/http/axios";
import { Dropdown } from "@/components/dropdown";
import type { AuditCategory, AuditPage } from "@/services/institutions/school-admin/audit-log.service";
import { RowBones } from "./Skeletons";
import { Card, Empty, IconTile, LoadFailed, Page, Pager, loadFailed } from "./ui";

const FILTERS: { value: AuditCategory; label: string }[] = [
  { value: "all", label: "All changes" }, { value: "setup", label: "Setup" }, { value: "people", label: "Staff approvals & HODs" }, { value: "team", label: "Team" }, { value: "academic", label: "Results & programmes" },
];
const ICONS: Record<AuditCategory, LucideIcon> = { all: History, setup: SlidersHorizontal, people: UserCheck, team: ShieldCheck, academic: BookOpenCheck };
const when = (value: string) => new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));

export default function AuditLogSection() {
  const [view, setView] = useState<{ category: AuditCategory; page: number }>({ category: "all", page: 1 });
  const [result, setResult] = useState<{ view: typeof view; data?: AuditPage; failed?: boolean } | null>(null);
  useEffect(() => {
    let left = false;
    api.get<AuditPage>("/institution-admin/audit-log", { params: view })
      .then(({ data }) => { if (!left) setResult({ view, data }); })
      .catch((err) => { if (left) return; setResult({ view, failed: true }); loadFailed("the audit log", err); });
    return () => { left = true; };
  }, [view]);
  const loading = result?.view !== view;
  const data = result?.data;

  return (
    <Page title="Audit log" description="Every change made to your university's setup, staff, team and results: who made it and when. Nobody can edit or delete these records here.">
      <Card id="audit-log" title={FILTERS.find(({ value }) => value === view.category)?.label}
        description={<span role="status">{!result ? "Loading…" : data ? `${data.total} ${data.total === 1 ? "change" : "changes"}, newest first` : "Not loaded"}</span>}
        side={<Dropdown aria-label="Show" className="w-full sm:w-60" value={view.category} options={FILTERS} onChange={(value) => setView({ category: value as AuditCategory, page: 1 })} />}>
      {!result && <RowBones rows={6} />}
      {result?.failed && <LoadFailed onRetry={() => setView({ ...view })} />}
      {data && data.items.length === 0 && <Empty icon={History} title="No changes yet">They appear here as soon as someone makes one.</Empty>}
      {data && data.items.length > 0 && (
        <table aria-busy={loading} className={`w-full table-fixed text-left text-sm transition-opacity ${loading ? "opacity-50" : ""}`}>
          <thead className="border-b border-gray-200 text-xs text-gray-500">
            <tr>
              <th scope="col" className="py-3 pr-4 font-medium">What changed</th>
              <th scope="col" className="hidden w-52 py-3 pr-4 font-medium md:table-cell">Who</th>
              <th scope="col" className="hidden w-44 py-3 font-medium md:table-cell">When</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {data.items.map((item) => (
              <tr key={item.id} className="align-middle">
                <td className="break-words py-4 pr-4">
                  <div className="flex items-start gap-4">
                  <IconTile icon={ICONS[item.category]} />
                  <div className="min-w-0 self-center">
                  <span className="block font-semibold text-gray-900">{item.what}</span>
                  {item.detail && <span className="mt-0.5 block text-gray-500">{item.detail}</span>}
                  <span className="mt-0.5 block text-gray-500 md:hidden">{item.who} · {when(item.at)}</span>
                  </div>
                  </div>
                </td>
                <td className="hidden break-words py-4 pr-4 md:table-cell"><span className="block text-gray-900">{item.who}</span>{item.role && <span className="block text-gray-500">{item.role}</span>}</td>
                <td className="hidden whitespace-nowrap py-4 text-gray-700 md:table-cell">{when(item.at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {data && <Pager page={data.page} pages={data.pages} busy={loading} onPage={(page) => setView({ ...view, page })} />}
      </Card>
    </Page>
  );
}
