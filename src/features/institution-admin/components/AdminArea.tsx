"use client";
// The institution admin area's pages (roles plan, phase 4). Every change is checked and audited on the server; this
// only shows the result. Pages that open later in setup say so until then.
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import api from "@/lib/http/axios";
import type { AdminOverview } from "@/services/institutions/school-admin/overview.service";
import DomainsSection from "./DomainsSection";
import StructureSection from "./StructureSection";
import SemestersSection from "./SemestersSection";
import AuditLogSection from "./AuditLogSection";
import TeamSection from "./TeamSection";
import StaffSection from "./StaffSection";
import ConfigurationSection from "./ConfigurationSection";
import DirectorySection from "./DirectorySection";
import MergeSection from "./MergeSection";
import OverviewSection from "./OverviewSection";
import { PAGE_HREF, type InstitutionAdminPageKey } from "./pages";
import { Card, Page, primaryButton } from "./ui";

function NotOpenYet({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Page title={title} description="This page opens later in your setup.">
      <Card id="not-open" title="Not open yet" side={<Link href={PAGE_HREF.overview} className={primaryButton}>Go to your setup steps</Link>} description={children} />
    </Page>
  );
}

export default function AdminArea({ initial, page }: { initial: AdminOverview; page: InstitutionAdminPageKey }) {
  const router = useRouter();
  const [overview, setOverview] = useState(initial);
  const [updatedAt, setUpdatedAt] = useState(() => Date.now());
  const show = useCallback((data: AdminOverview) => { setOverview(data); setUpdatedAt(Date.now()); }, []);
  // Shows the saved change here, then drops the browser's cached copies of the area's pages.
  const refresh = useCallback(async () => {
    show((await api.get<AdminOverview>("/institution-admin")).data);
    router.refresh();
  }, [router, show]);
  // The change is already saved by now, so failing to read the page again must not say it wasn't.
  const afterSave = useCallback(() => refresh().catch(() => {}), [refresh]);
  // The browser's Back button shows a page as it was when it was left, so the numbers are read again on opening.
  // If that fails, the page keeps what it already has.
  useEffect(() => {
    let left = false;
    api.get<AdminOverview>("/institution-admin").then(({ data }) => { if (!left) show(data); }).catch(() => {});
    return () => { left = true; };
  }, [show]);
  const inSetup = overview.institution.stage === "SETUP";

  switch (page) {
    // Not built yet. Fills the space under the top bar (72px) and the page's padding.
    case "configuration": return <ConfigurationSection overview={overview} onSaved={afterSave} />;
    case "faqs": return <div className="flex min-h-[calc(100dvh-72px-3rem)] items-center justify-center lg:min-h-[calc(100dvh-72px-5.5rem)]"><p className="text-2xl font-semibold text-gray-900">Build in progress</p></div>;
    case "overview": return <OverviewSection overview={overview} updatedAt={updatedAt} onSaved={refresh} />;
    case "domains": return <DomainsSection overview={overview} onSaved={afterSave} />;
    case "structure": return (
      <StructureSection overview={overview} onSaved={afterSave}>{!inSetup && <MergeSection overview={overview} onSaved={afterSave} />}</StructureSection>
    );
    case "semesters": return <SemestersSection initial={overview.semesterNames} inSetup={inSetup} onSaved={afterSave} />;
    case "students": return <DirectorySection kind="students" />;
    case "directory": return <DirectorySection kind="staff" />;
    case "staff": return inSetup
      ? <NotOpenYet title="Staff approvals">Nobody can sign up yet. Once you open staff sign-up, DAPU and lecturers waiting for approval appear here.</NotOpenYet>
      : <StaffSection />;
    case "auditLog": return <AuditLogSection />;
    case "team": return inSetup && !overview.checklist.complete
      ? <NotOpenYet title="Team">Finish the setup steps first, then you can invite other admins here.</NotOpenYet>
      : <TeamSection admins={overview.admins} onSaved={afterSave} />;
  }
}
