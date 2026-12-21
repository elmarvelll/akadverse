import { NextResponse } from "next/server";
import { runController } from "@/lib/controller-helpers";
import { requireInstitutionAdmin } from "@/services/institutions/admin";
import { searchDirectory } from "@/services/institutions/directory";
import { prisma } from "@/lib/database/prisma";
export async function GET(request: Request) {
  return runController(async () => {
    await requireInstitutionAdmin();
    const url = new URL(request.url);
    const rows = await searchDirectory(url.searchParams.get("q") ?? "", url.searchParams.get("country") ?? "NG");
    const approved = await prisma.institution.findMany({ where: { identityKey: { in: rows.map(r => r.key) } }, select: { identityKey: true } });
    const keys = new Set(approved.map(r => r.identityKey));
    return NextResponse.json({ results: rows.map(row => ({ ...row, alreadyApproved: keys.has(row.key) })) }, { headers: { "Cache-Control": "no-store" } });
  });
}
