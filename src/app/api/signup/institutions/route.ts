import { NextResponse } from "next/server";
import { runController } from "@/lib/controller-helpers";
import { institutionRole } from "@/services/institutions/policy";
import { getCurrentInstitutionConfiguration, getCachedInstitutionListPage } from "@/lib/cache/institutions/server";

export async function GET(request: Request) {
  return runController(async () => {
    const params = new URL(request.url).searchParams;
    const id = params.get("id");
    const headers = { "Cache-Control": "no-store" };
    if (id) {
      const configuration = await getCurrentInstitutionConfiguration(id);
      // Compatibility for older callers; current clients resolve all role domains locally.
      const role = params.has("role") ? institutionRole(params.get("role")) : null;
      return NextResponse.json({ ...configuration, ...(role ? { domain: configuration.roleDomains[role] ?? configuration.defaultDomain } : {}) }, { headers });
    }
    // Students see LIVE schools only; staff also see schools whose staff sign-up is open.
    const audience = params.get("audience") === "staff" ? "staff" : "student";
    return NextResponse.json(await getCachedInstitutionListPage(Number(params.get("page") ?? 1), audience), { headers });
  });
}
