// The institution admin area's frame: sidebar and top bar.
import { cookies } from "next/headers";
import InstitutionAdminShell from "@/features/institution-admin/components/InstitutionAdminShell";
import { INSTITUTION_SIDEBAR_COOKIE } from "@/features/institution-admin/components/pages";
import { THEME_COOKIE } from "@/utils/theme-cookie";
import { readLogoVersion } from "@/services/institutions/school-admin/settings.service";
import { AccessDenied, loadForAdmin } from "@/features/institution-admin/views/access";

export default async function InstitutionAdminLayout({ children }: { children: React.ReactNode }) {
  const result = await loadForAdmin(async ({ name, institution }) => ({ adminName: name, institutionName: institution.name, stage: institution.stage, logo: await readLogoVersion(institution.id) }));
  if ("denied" in result) return <main><AccessDenied message={result.denied} /></main>;
  // Read here so the first paint already has the sidebar and the light or dark theme as the admin left them.
  const saved = await cookies();
  const initialCollapsed = saved.get(INSTITUTION_SIDEBAR_COOKIE)?.value === "collapsed";
  const initialDark = saved.get(THEME_COOKIE)?.value === "dark";
  return <InstitutionAdminShell {...result.data} initialCollapsed={initialCollapsed} initialDark={initialDark}>{children}</InstitutionAdminShell>;
}
