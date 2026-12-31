"use client";
// What a student's page and a lecturer's page share: the grid of details, and the list of what they did and when.
import { useEffect, useState, type ReactNode } from "react";
import { BookOpenCheck, FileUp, LogIn, Pencil, UserCheck, type LucideIcon } from "lucide-react";
import api from "@/lib/http/axios";
import type { ActivityItem, ActivityPage } from "@/services/institutions/school-admin/person-activity";
import { ActivityBones } from "./PersonBones";
import { Card, IconTile, LoadFailed, Pager, loadFailed } from "./ui";

const ICONS: Record<ActivityItem["kind"], LucideIcon> = { "sign-in": LogIn, account: UserCheck, registration: BookOpenCheck, material: FileUp, change: Pencil };
// Always the person's own doing, so it isn't said again.
const OWN: ActivityItem["kind"][] = ["sign-in", "account", "material"];
export const day = (value: string) => new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" }).format(new Date(value));
export const moment = (value: string) => new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));

export function Details({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="grid gap-x-8 gap-y-5 py-5 sm:grid-cols-2 lg:grid-cols-3">
      {rows.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-sm text-gray-500">{label}</dt>
          <dd className="mt-1 break-words font-medium text-gray-900">{value || <span className="font-normal text-gray-500">Not set</span>}</dd>
        </div>
      ))}
    </dl>
  );
}

/** `url` is where the pages of activity are read from, `about` says what is in it. */
export function Activity({ url, about }: { url: string; about: string }) {
  const [view, setView] = useState({ page: 1 });
  const [result, setResult] = useState<{ view: typeof view; data?: ActivityPage; failed?: boolean } | null>(null);
  useEffect(() => {
    let left = false;
    api.get<ActivityPage>(url, { params: view })
      .then(({ data }) => { if (!left) setResult({ view, data }); })
      .catch((err) => { if (left) return; setResult({ view, failed: true }); loadFailed("their activity", err); });
    return () => { left = true; };
  }, [url, view]);
  const data = result?.data, loading = result?.view !== view;
  return (
    <Card id="activity" title="Activity" description={about}>
      {!result && <ActivityBones />}
      {result?.failed && <LoadFailed onRetry={() => setView({ ...view })} />}
      {data && (
        <ul aria-busy={loading} className={`divide-y divide-gray-200 transition-opacity ${loading ? "opacity-50" : ""}`}>
          {data.items.map((item) => (
            <li key={item.id} className="flex items-start gap-4 py-4 text-sm">
              <IconTile icon={ICONS[item.kind]} />
              <div className="min-w-0 flex-1 self-center">
                <p className="break-words font-semibold text-gray-900">{item.what}</p>
                <p className="mt-0.5 break-words text-gray-500">{[item.detail, OWN.includes(item.kind) ? null : `By ${item.who}`].filter(Boolean).join(" · ")}</p>
                <time dateTime={item.at} className="mt-0.5 block text-gray-500 sm:hidden">{moment(item.at)}</time>
              </div>
              <time dateTime={item.at} className="hidden shrink-0 self-center whitespace-nowrap text-gray-700 sm:block">{moment(item.at)}</time>
            </li>
          ))}
        </ul>
      )}
      {data && <Pager page={data.page} pages={data.pages} busy={loading} onPage={(page) => setView({ page })} />}
    </Card>
  );
}
