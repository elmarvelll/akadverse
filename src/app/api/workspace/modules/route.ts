import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { runController } from "@/lib/controller-helpers";
import { unauthorized } from "@/lib/service-error";
import { workspaceModules } from "@/services/institutions/modules";

/** The signed-in user's workspace cards. Display only: each module also checks its switch on the server. */
export async function GET() {
  return runController(async () => {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) throw unauthorized("Sign in to open your workspace.");
    return NextResponse.json(await workspaceModules(session.user.id), { headers: { "Cache-Control": "no-store" } });
  });
}
