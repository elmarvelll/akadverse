import { NextResponse } from "next/server";
import { runController } from "@/lib/controller-helpers";
import { browseDirectory } from "@/services/institutions/directory";

// Public: the Nigerian university directory, for the request form's university picker.
export async function GET(request: Request) {
  return runController(async () => {
    const params = new URL(request.url).searchParams;
    const { results, total, page, pageSize } = await browseDirectory(params.get("q") ?? "", Number(params.get("page") || 1));
    return NextResponse.json({ results: results.map(({ key, name, websites }) => ({ key, name, website: websites[0] ?? null })), total, page, pageSize });
  });
}
