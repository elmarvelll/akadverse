"use client";
// The institution admin area (roles plan, phase 4). Until the checklist is complete the admin sees only the
// checklist. Every change is checked and audited on the server; this only shows the result.
import { useCallback, useState } from "react";
import { CheckCircle2, Circle } from "lucide-react";
import api from "@/lib/http/axios";
import type { AdminOverview } from "@/services/institutions/school-admin/overview.service";
import SignOutButton from "./SignOutButton";
import DomainsSection from "./DomainsSection";
import StructureSection from "./StructureSection";
import SemestersSection from "./SemestersSection";
import SignupStage from "./SignupStage";
import AdminsSection from "./AdminsSection";
import StaffSection from "./StaffSection";
import MergeSection from "./MergeSection";

const itemLabel = { domains: "Email domains", colleges: "Colleges", departments: "Departments", programmes: "Programmes", semesters: "Semester names" } as const;
const itemTarget = { domains: "domains", colleges: "structure", departments: "structure", programmes: "structure", semesters: "semesters" } as const;
const stageLabel = { SETUP: "Setting up", STAFF_OPEN: "Staff sign-up open", LIVE: "Live" } as const;

export default function AdminArea({ initial }: { initial: AdminOverview }) {
  const [overview, setOverview] = useState(initial);
  const refresh = useCallback(async () => { setOverview((await api.get<AdminOverview>("/institution-admin")).data); }, []);
  const { checklist } = overview;
  const done = checklist.items.filter((item) => item.done).length;

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-gray-500">Institution admin</p>
          <h1 className="text-2xl font-bold text-gray-900">{overview.institution.name}</h1>
          <span className="mt-2 inline-block rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">{stageLabel[overview.institution.stage]}</span>
        </div>
        <SignOutButton />
      </header>

      <section aria-labelledby="checklist-title" className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
        <h2 id="checklist-title" className="text-lg font-semibold text-gray-900">Setup checklist</h2>
        <p className="mt-1 text-sm text-gray-500">{checklist.complete ? "Everything is set up. You can open sign-up below." : `${done} of ${checklist.items.length} done. Finish each item to open sign-up for your staff.`}</p>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {checklist.items.map((item) => (
            <li key={item.key}>
              <a href={`#${itemTarget[item.key]}`} className="flex items-start gap-2 rounded-xl border border-gray-200 p-3 hover:bg-gray-50">
                {item.done ? <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-green-600" aria-hidden /> : <Circle size={18} className="mt-0.5 shrink-0 text-gray-300" aria-hidden />}
                <span><span className="block text-sm font-medium text-gray-900">{itemLabel[item.key]}<span className="sr-only">{item.done ? " (done)" : " (to do)"}</span></span>
                  <span className="text-xs text-gray-500">{item.detail}</span></span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <DomainsSection overview={overview} onSaved={refresh} />
      <StructureSection overview={overview} onSaved={refresh} />
      <SemestersSection initial={overview.semesterNames} onSaved={refresh} />
      {checklist.complete && <SignupStage overview={overview} onSaved={refresh} />}
      {overview.institution.stage !== "SETUP" && <StaffSection />}
      {overview.institution.stage !== "SETUP" && <MergeSection overview={overview} onSaved={refresh} />}
      {checklist.complete && <AdminsSection admins={overview.admins} onSaved={refresh} />}
    </main>
  );
}
