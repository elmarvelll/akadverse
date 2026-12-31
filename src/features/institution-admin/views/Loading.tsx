"use client";
// Shown the moment a page of the institution admin area is opened, while the server reads its data. The sidebar and top
// bar stay; the page's own name is already known, so it shows at once with placeholders under it.
import { usePathname } from "next/navigation";
import { Bone, LoadingRegion } from "@/components/skeletons";
import { CardBones, StatBones } from "@/features/institution-admin/components/Skeletons";
import { StaffDetailsBones, StaffEditBones, StudentDetailsBones, StudentEditBones } from "@/features/institution-admin/components/PersonBones";
import { PAGE_HREF, PAGE_LABEL, pageAt, type InstitutionAdminPageKey } from "@/features/institution-admin/components/pages";
import { Page } from "@/features/institution-admin/components/ui";

const CARDS: Record<InstitutionAdminPageKey, React.ReactNode> = {
  overview: <><StatBones /><CardBones rows={5} /></>,
  domains: <CardBones rows={3} field />,
  structure: <><CardBones /><CardBones rows={3} /><CardBones rows={3} /></>,
  semesters: <CardBones rows={2} field />,
  students: <><CardBones /><CardBones rows={6} /></>,
  directory: <><CardBones /><CardBones rows={6} /></>,
  auditLog: <CardBones rows={6} />,
  team: <CardBones rows={3} />,
  configuration: <><CardBones rows={3} field /><CardBones rows={3} /></>,
  faqs: null,
};

export default function Loading() {
  const pathname = usePathname();
  const key = pageAt(pathname);
  // One student's or lecturer's page, or the page for editing them.
  const [person, edit] = key === "students" || key === "directory" ? (pathname ?? "").slice(PAGE_HREF[key].length + 1).split("/") : [];
  if (person && key === "students") return <LoadingRegion label="Loading student">{edit ? <StudentEditBones id={person} /> : <StudentDetailsBones />}</LoadingRegion>;
  if (person) return <LoadingRegion label="Loading lecturer">{edit ? <StaffEditBones id={person} /> : <StaffDetailsBones />}</LoadingRegion>;
  // The FAQs page is only a line of text for now, so there is nothing to outline.
  if (key === "faqs") return <LoadingRegion>{null}</LoadingRegion>;
  return (
    <LoadingRegion label={`Loading ${PAGE_LABEL[key]}`}>
      <Page title={key === "overview" ? <Bone className="h-9 w-96 max-w-full" /> : PAGE_LABEL[key]} description={<Bone className="h-5 w-80 max-w-full" />}>{CARDS[key]}</Page>
    </LoadingRegion>
  );
}
