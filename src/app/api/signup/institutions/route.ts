import { NextResponse } from "next/server";
import { runController } from "@/lib/controller-helpers";
import { prisma } from "@/lib/prisma";
import { badRequest } from "@/lib/service-error";
import { registrationInstitution } from "@/services/institutions/access";
export async function GET(request: Request) {
  return runController(async () => {
    const url = new URL(request.url);
    const id = url.searchParams.get("id");
    if (id) {
      const { domain, academicAvailable } = await registrationInstitution(id, url.searchParams.get("role"));
      return NextResponse.json({ domain, academicAvailable }, { headers: { "Cache-Control": "no-store" } });
    }
    const q = url.searchParams.get("q")?.trim() ?? "";
    if (q.length > 100) throw badRequest("Search is too long.");
    const page = Number(url.searchParams.get("page") ?? 1);
    if (!Number.isSafeInteger(page) || page < 1 || page > 1000) throw badRequest("Invalid institution page.");
    const rows = await prisma.institution.findMany({
      where: { isApproved: true, isActive: true, ...(q ? { name: { contains: q, mode: "insensitive" } } : {}) },
      orderBy: [{ name: "asc" }, { id: "asc" }], skip: (page - 1) * 50, take: 51,
      select: { id: true, name: true, country: true },
    });
    return NextResponse.json({ institutions: rows.slice(0, 50), hasMore: rows.length > 50 }, { headers: { "Cache-Control": "no-store" } });
  });
}
