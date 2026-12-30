"use server";

import { revalidatePath } from "next/cache";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { ServiceError } from "@/lib/service-error";
import { activateAcademicSession, changeSemesterActivation, completeAcademicSession, configureSemesterDates, createAcademicSession, saveCurriculumAssignments } from "@/services/e-learning/academic-administration/periods.service";

export async function academicPeriodAction(fd: FormData): Promise<{ error?: string; message?: string }> {
  const ctx = await requireAcademicContext(["dapu"]);
  const text = (key: string) => String(fd.get(key) ?? "");
  try {
    switch (text("operation")) {
      case "create": await createAcademicSession(ctx, { startYear: text("startYear"), endYear: text("endYear"), name: text("name") }); break;
      case "activate-session": await activateAcademicSession(ctx, text("sessionId")); break;
      case "complete-session": await completeAcademicSession(ctx, text("sessionId")); break;
      case "dates": await configureSemesterDates(ctx, text("semesterId"), text("startDate"), text("endDate"), text("updatedAt")); break;
      case "activate-semester": await changeSemesterActivation(ctx, text("semesterId"), true); break;
      case "deactivate-semester": await changeSemesterActivation(ctx, text("semesterId"), false); break;
      case "assign": {
        const entries = [...fd.entries()].filter(([key]) => /^level:\d+$/.test(key));
        await saveCurriculumAssignments(ctx, text("sessionId"), entries.map(([key, value]) => ({ level: Number(key.slice(6)), curriculumId: String(value) })));
        break;
      }
      default: return { error: "Choose a valid academic operation." };
    }
    revalidatePath("/dapu/e-learning", "layout");
    revalidatePath("/student/e-learning", "layout");
    revalidatePath("/faculty/e-learning", "layout");
    revalidatePath("/hod/e-learning", "layout");
    return { message: "Academic configuration saved." };
  } catch (error) {
    if (error instanceof ServiceError) return { error: error.message };
    if (error && typeof error === "object" && "code" in error && (error.code === "P2002" || error.code === "P2034")) return { error: "Another administrator changed this configuration. Refresh and review before retrying." };
    console.error("Academic period update failed", error instanceof Error ? error.name : "Unknown error");
    return { error: "The update could not be completed. Refresh, review the configuration and try again." };
  }
}
